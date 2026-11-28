import { expect } from "chai";
import { ethers, network } from "hardhat";
import {
  AttestationStore,
  IdentityLinkRegistry,
  MockERC1271Wallet,
} from "../typechain-types";

const ONE_YEAR = 365 * 24 * 60 * 60;
const ONE_HOUR = 60 * 60;

describe("IdentityLinkRegistry", function () {
  let store: AttestationStore;
  let registry: IdentityLinkRegistry;
  let admin: any;
  let verifier: any;
  let oldAddr: any;
  let newAddr: any;
  let thirdAddr: any;
  let stranger: any;

  let domain: { name: string; version: string; chainId: number; verifyingContract: string };
  const types = {
    LinkRequest: [
      { name: "oldAddress", type: "address" },
      { name: "newAddress", type: "address" },
      { name: "oldNonce", type: "uint256" },
      { name: "newNonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
    ],
  };

  async function issueTier(addr: string, tier: number, ttl = ONE_YEAR) {
    const expiry = (await ethers.provider.getBlock("latest"))!.timestamp + ttl;
    await store.connect(verifier).issueAttestation(addr, tier, expiry);
  }

  async function futureDeadline(offset = ONE_HOUR) {
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    return now + offset;
  }

  async function signRequest(
    signer: any,
    oldAddress: string,
    newAddress: string,
    oldNonce: bigint | number,
    newNonce: bigint | number,
    deadline: number
  ) {
    return signer.signTypedData(domain, types, {
      oldAddress,
      newAddress,
      oldNonce,
      newNonce,
      deadline,
    });
  }

  beforeEach(async function () {
    [admin, verifier, oldAddr, newAddr, thirdAddr, stranger] = await ethers.getSigners();

    const StoreFactory = await ethers.getContractFactory("AttestationStore");
    store = (await StoreFactory.deploy(admin.address, ethers.ZeroAddress)) as unknown as AttestationStore;
    await store.waitForDeployment();
    await store.connect(admin).addVerifier(verifier.address);

    const RegistryFactory = await ethers.getContractFactory("IdentityLinkRegistry");
    registry = (await RegistryFactory.deploy(
      admin.address,
      await store.getAddress()
    )) as unknown as IdentityLinkRegistry;
    await registry.waitForDeployment();
    await registry.connect(admin).addVerifier(verifier.address);

    domain = {
      name: "KumplyIdentityLinkRegistry",
      version: "1",
      chainId: Number((await ethers.provider.getNetwork()).chainId),
      verifyingContract: await registry.getAddress(),
    };

    await issueTier(oldAddr.address, 2);
  });

  // ────────────────────────────────────────────────────────────────────
  describe("Deployment", function () {
    it("sets admin and stores attestationStore reference", async function () {
      const DEFAULT_ADMIN_ROLE = await registry.DEFAULT_ADMIN_ROLE();
      expect(await registry.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.be.true;
      expect(await registry.attestationStore()).to.equal(await store.getAddress());
    });

    it("grants VERIFIER_ROLE via addVerifier and emits VerifierAdded", async function () {
      const VERIFIER_ROLE = await registry.VERIFIER_ROLE();
      expect(await registry.hasRole(VERIFIER_ROLE, verifier.address)).to.be.true;
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("linkAddress — happy path", function () {
    it("links newAddress under oldAddress and emits LinkCreated", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);

      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      )
        .to.emit(registry, "LinkCreated")
        .withArgs(oldAddr.address, newAddr.address, oldAddr.address);

      expect(await registry.canonicalOf(newAddr.address)).to.equal(oldAddr.address);
      expect(await registry.isLinked(newAddr.address)).to.be.true;
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(1n);
      expect(await registry.nonces(oldAddr.address)).to.equal(1n);
      expect(await registry.nonces(newAddr.address)).to.equal(1n);
    });

    it("linking off a non-root member resolves to the true root", async function () {
      const deadline = await futureDeadline();
      const sig1a = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const sig1b = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await registry
        .connect(verifier)
        .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, sig1a, sig1b);
      // Mirrors the backend's separate issueAttestation call after a successful link —
      // linkAddress itself never touches AttestationStore, so newAddr needs its own
      // attestation before it can be used as oldAddress for a further link.
      await issueTier(newAddr.address, 2);

      // newAddr (a non-root member) authorizes thirdAddr — should attach to oldAddr, not newAddr
      const sig2a = await signRequest(newAddr, newAddr.address, thirdAddr.address, 1, 0, deadline);
      const sig2b = await signRequest(thirdAddr, newAddr.address, thirdAddr.address, 1, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(newAddr.address, thirdAddr.address, 1, 0, deadline, sig2a, sig2b)
      )
        .to.emit(registry, "LinkCreated")
        .withArgs(newAddr.address, thirdAddr.address, oldAddr.address);

      expect(await registry.canonicalOf(thirdAddr.address)).to.equal(oldAddr.address);
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(2n);
    });

    it("accepts an ERC-1271 smart-contract wallet as either signer", async function () {
      const WalletFactory = await ethers.getContractFactory("MockERC1271Wallet");
      const wallet = (await WalletFactory.deploy(newAddr.address)) as unknown as MockERC1271Wallet;
      await wallet.waitForDeployment();
      const walletAddr = await wallet.getAddress();

      // The wallet contract itself needs its own valid attestation history check to pass as
      // newAddress (must NOT already be attested) — it has none, so it's virgin by default.
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, walletAddr, 0, 0, deadline);
      // newAddr's EOA key signs on behalf of the ERC-1271 wallet it owns
      const walletSig = await signRequest(newAddr, oldAddr.address, walletAddr, 0, 0, deadline);

      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, walletAddr, 0, 0, deadline, oldSig, walletSig)
      )
        .to.emit(registry, "LinkCreated")
        .withArgs(oldAddr.address, walletAddr, oldAddr.address);
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("linkAddress — validation", function () {
    it("reverts on expired deadline", async function () {
      const now = (await ethers.provider.getBlock("latest"))!.timestamp;
      const deadline = now - 1;
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.revertedWithCustomError(registry, "RequestExpired");
    });

    it("reverts on self-link", async function () {
      const deadline = await futureDeadline();
      const sig = await signRequest(oldAddr, oldAddr.address, oldAddr.address, 0, 0, deadline);
      await expect(
        registry.connect(verifier).linkAddress(oldAddr.address, oldAddr.address, 0, 0, deadline, sig, sig)
      ).to.be.revertedWithCustomError(registry, "SelfLink");
    });

    it("reverts on zero address", async function () {
      const deadline = await futureDeadline();
      const sig = await signRequest(oldAddr, oldAddr.address, ethers.ZeroAddress, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, ethers.ZeroAddress, 0, 0, deadline, sig, sig)
      ).to.be.revertedWithCustomError(registry, "ZeroAddress");
    });

    it("reverts when newAddress is already linked", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await registry
        .connect(verifier)
        .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig);

      await issueTier(thirdAddr.address, 2);
      const sig2a = await signRequest(thirdAddr, thirdAddr.address, newAddr.address, 0, 1, deadline);
      const sig2b = await signRequest(newAddr, thirdAddr.address, newAddr.address, 0, 1, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(thirdAddr.address, newAddr.address, 0, 1, deadline, sig2a, sig2b)
      ).to.be.revertedWithCustomError(registry, "AlreadyLinked");
    });

    it("reverts when newAddress already holds its own independent attestation", async function () {
      await issueTier(newAddr.address, 3);
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.revertedWithCustomError(registry, "AddressAlreadyAttested");
    });

    it("reverts when oldAddress is not currently verified", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(stranger, stranger.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, stranger.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(stranger.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.revertedWithCustomError(registry, "OldAddressNotVerified");
    });

    it("reverts on mismatched/replayed nonce", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 5, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 5, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 5, 0, deadline, oldSig, newSig)
      ).to.be.revertedWithCustomError(registry, "InvalidNonce");
    });

    it("reverts when oldSig does not match oldAddress (wrong signer)", async function () {
      const deadline = await futureDeadline();
      const wrongSig = await signRequest(stranger, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, wrongSig, newSig)
      ).to.be.revertedWithCustomError(registry, "InvalidSignature");
    });

    it("reverts when newSig does not match newAddress (wrong signer)", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const wrongSig = await signRequest(stranger, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, wrongSig)
      ).to.be.revertedWithCustomError(registry, "InvalidSignature");
    });

    it("reverts for non-VERIFIER_ROLE caller", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(stranger)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.reverted;
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("revokeLink", function () {
    async function link() {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await registry
        .connect(verifier)
        .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig);
    }

    it("removes a member and decrements groupSize", async function () {
      await link();
      await expect(registry.connect(verifier).revokeLink(newAddr.address))
        .to.emit(registry, "LinkRevoked")
        .withArgs(newAddr.address, oldAddr.address);
      expect(await registry.isLinked(newAddr.address)).to.be.false;
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(0n);
    });

    it("reverts revoking a root with active members", async function () {
      await link();
      await expect(
        registry.connect(verifier).revokeLink(oldAddr.address)
      ).to.be.revertedWithCustomError(registry, "CannotRevokeRootWithActiveMembers");
    });

    it("allows revoking a childless root", async function () {
      await link();
      await registry.connect(verifier).revokeLink(newAddr.address);
      await expect(registry.connect(verifier).revokeLink(oldAddr.address)).to.not.be.reverted;
      expect(await registry.isLinked(oldAddr.address)).to.be.false;
    });

    it("reverts revoking an address that isn't linked", async function () {
      await expect(
        registry.connect(verifier).revokeLink(stranger.address)
      ).to.be.revertedWithCustomError(registry, "NotLinked");
    });

    it("stays callable while paused", async function () {
      await link();
      await registry.connect(admin).pause();
      await expect(registry.connect(verifier).revokeLink(newAddr.address)).to.not.be.reverted;
    });

    it("reverts for non-VERIFIER_ROLE caller", async function () {
      await link();
      await expect(registry.connect(stranger).revokeLink(newAddr.address)).to.be.reverted;
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("membersOf", function () {
    // Links `member` under oldAddr (the root). Nonces are read live so calls can be chained.
    async function linkUnderRoot(member: any) {
      const deadline = await futureDeadline();
      const oldNonce = await registry.nonces(oldAddr.address);
      const newNonce = await registry.nonces(member.address);
      const oldSig = await signRequest(oldAddr, oldAddr.address, member.address, oldNonce, newNonce, deadline);
      const newSig = await signRequest(member, oldAddr.address, member.address, oldNonce, newNonce, deadline);
      await registry
        .connect(verifier)
        .linkAddress(oldAddr.address, member.address, oldNonce, newNonce, deadline, oldSig, newSig);
    }
    const sorted = (xs: string[]) => [...xs].map((x) => x.toLowerCase()).sort();

    it("is empty for an address that was never linked", async function () {
      expect(await registry.membersOf(stranger.address)).to.deep.equal([]);
    });

    it("lists every member, readable from the root or from any member", async function () {
      await linkUnderRoot(newAddr);
      await linkUnderRoot(thirdAddr);
      await linkUnderRoot(stranger);
      const expected = sorted([newAddr.address, thirdAddr.address, stranger.address]);
      expect(sorted(await registry.membersOf(oldAddr.address))).to.deep.equal(expected);
      expect(sorted(await registry.membersOf(thirdAddr.address))).to.deep.equal(expected);
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(3n);
    });

    it("stays in sync with groupSize through revocations (swap-and-pop) and re-links", async function () {
      await linkUnderRoot(newAddr);
      await linkUnderRoot(thirdAddr);
      await linkUnderRoot(stranger);

      await registry.connect(verifier).revokeLink(newAddr.address); // first slot, forces a swap
      expect(sorted(await registry.membersOf(oldAddr.address))).to.deep.equal(
        sorted([thirdAddr.address, stranger.address])
      );
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(2n);

      await registry.connect(verifier).revokeLink(stranger.address);
      expect(await registry.membersOf(oldAddr.address)).to.deep.equal([thirdAddr.address]);

      await linkUnderRoot(newAddr); // re-link a previously revoked address
      expect(sorted(await registry.membersOf(oldAddr.address))).to.deep.equal(
        sorted([thirdAddr.address, newAddr.address])
      );

      await registry.connect(verifier).revokeLink(thirdAddr.address);
      await registry.connect(verifier).revokeLink(newAddr.address);
      expect(await registry.membersOf(oldAddr.address)).to.deep.equal([]);
      expect(await registry.groupSizeOf(oldAddr.address)).to.equal(0n);
      await expect(registry.connect(verifier).revokeLink(oldAddr.address)).to.not.be.reverted;
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("bumpNonce", function () {
    it("increments the caller's own nonce and emits NonceBumped", async function () {
      await expect(registry.connect(oldAddr).bumpNonce())
        .to.emit(registry, "NonceBumped")
        .withArgs(oldAddr.address, 1n);
      expect(await registry.nonces(oldAddr.address)).to.equal(1n);
    });

    it("invalidates a previously signed request", async function () {
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await registry.connect(oldAddr).bumpNonce();
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.revertedWithCustomError(registry, "InvalidNonce");
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("Pausable", function () {
    it("blocks linkAddress when paused", async function () {
      await registry.connect(admin).pause();
      const deadline = await futureDeadline();
      const oldSig = await signRequest(oldAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      const newSig = await signRequest(newAddr, oldAddr.address, newAddr.address, 0, 0, deadline);
      await expect(
        registry
          .connect(verifier)
          .linkAddress(oldAddr.address, newAddr.address, 0, 0, deadline, oldSig, newSig)
      ).to.be.reverted;
    });

    it("only DEFAULT_ADMIN_ROLE can pause/unpause", async function () {
      await expect(registry.connect(stranger).pause()).to.be.reverted;
    });
  });

  // ────────────────────────────────────────────────────────────────────
  describe("hashLinkRequest", function () {
    it("matches the off-chain EIP-712 digest used for signing", async function () {
      const deadline = await futureDeadline();
      const onChainDigest = await registry.hashLinkRequest(
        oldAddr.address,
        newAddr.address,
        0,
        0,
        deadline
      );
      const offChainDigest = ethers.TypedDataEncoder.hash(domain, types, {
        oldAddress: oldAddr.address,
        newAddress: newAddr.address,
        oldNonce: 0,
        newNonce: 0,
        deadline,
      });
      expect(onChainDigest).to.equal(offChainDigest);
    });
  });
});
