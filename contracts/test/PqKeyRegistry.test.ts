import { expect } from "chai";
import { ethers } from "hardhat";
import { PqKeyRegistry } from "../typechain-types";

const KEY_A = ethers.sha256(ethers.toUtf8Bytes("ml-dsa-65 public key A"));
const KEY_B = ethers.sha256(ethers.toUtf8Bytes("ml-dsa-65 public key B"));

describe("PqKeyRegistry", function () {
  let registry: PqKeyRegistry;
  let issuer: any;
  let attacker: any;

  beforeEach(async function () {
    [issuer, attacker] = await ethers.getSigners();
    registry = await (await ethers.getContractFactory("PqKeyRegistry")).deploy();
    await registry.waitForDeployment();
  });

  it("returns zero values for an address that never registered", async function () {
    const [keyId, registeredAt] = await registry.firstKeyOf(issuer.address);
    expect(keyId).to.equal(ethers.ZeroHash);
    expect(registeredAt).to.equal(0n);
  });

  it("stores the caller's first key with its block time and emits the event", async function () {
    const tx = await registry.connect(issuer).register(KEY_A);
    const block = await ethers.provider.getBlock((await tx.wait())!.blockNumber);
    await expect(tx).to.emit(registry, "PqKeyRegistered").withArgs(issuer.address, KEY_A);
    const [keyId, registeredAt] = await registry.firstKeyOf(issuer.address);
    expect(keyId).to.equal(KEY_A);
    expect(registeredAt).to.equal(BigInt(block!.timestamp));
  });

  it("only the first key counts: a second registration reverts and changes nothing", async function () {
    await registry.connect(issuer).register(KEY_A);
    await expect(registry.connect(issuer).register(KEY_B))
      .to.be.revertedWithCustomError(registry, "AlreadyRegistered")
      .withArgs(issuer.address, KEY_A);
    await expect(registry.connect(issuer).register(KEY_A)).to.be.revertedWithCustomError(registry, "AlreadyRegistered");
    const [keyId] = await registry.firstKeyOf(issuer.address);
    expect(keyId).to.equal(KEY_A);
  });

  it("an address can only register for itself: another caller does not touch the issuer's record", async function () {
    await registry.connect(issuer).register(KEY_A);
    await registry.connect(attacker).register(KEY_B);
    expect((await registry.firstKeyOf(issuer.address))[0]).to.equal(KEY_A);
    expect((await registry.firstKeyOf(attacker.address))[0]).to.equal(KEY_B);
  });

  it("rejects a zero key id", async function () {
    await expect(registry.connect(issuer).register(ethers.ZeroHash)).to.be.revertedWithCustomError(registry, "ZeroKeyId");
  });

  it("holds no value: plain transfers revert and register is not payable", async function () {
    await expect(issuer.sendTransaction({ to: await registry.getAddress(), value: 1n })).to.be.reverted;
    const fragment = registry.interface.getFunction("register");
    expect(fragment!.payable).to.equal(false);
  });

  it("has no admin surface", async function () {
    const names = registry.interface.fragments
      .filter((f) => f.type === "function")
      .map((f: any) => f.name)
      .sort();
    expect(names).to.deep.equal(["ML_DSA_65_SIGNATURE_BYTES", "firstKeyOf", "lastSignatureBlock", "publishSignature", "register"]);
  });

  describe("publishSignature", function () {
    const SIG = "0x" + "ab".repeat(3309);
    const DIGEST = ethers.sha256(ethers.toUtf8Bytes("statement"));
    let subject: string;

    beforeEach(async function () {
      subject = ethers.Wallet.createRandom().address;
    });

    it("needs a registered key", async function () {
      await expect(registry.connect(issuer).publishSignature(subject, DIGEST, SIG))
        .to.be.revertedWithCustomError(registry, "NotRegistered")
        .withArgs(issuer.address);
    });

    it("emits the signature with the signer's first key and stores the block number", async function () {
      await registry.connect(issuer).register(KEY_A);
      const tx = await registry.connect(issuer).publishSignature(subject, DIGEST, SIG);
      const rc = await tx.wait();
      await expect(tx).to.emit(registry, "PqSignaturePublished").withArgs(issuer.address, subject, DIGEST, KEY_A, SIG);
      expect(await registry.lastSignatureBlock(issuer.address, subject)).to.equal(BigInt(rc!.blockNumber));

      // One getLogs call on that block, filtered by the indexed signer and subject, finds it.
      const filter = registry.filters.PqSignaturePublished(issuer.address, subject);
      const logs = await registry.queryFilter(filter, rc!.blockNumber, rc!.blockNumber);
      expect(logs.length).to.equal(1);
      expect((logs[0] as any).args.signature).to.equal(SIG);
    });

    it("the last publication wins the pointer", async function () {
      await registry.connect(issuer).register(KEY_A);
      await registry.connect(issuer).publishSignature(subject, DIGEST, SIG);
      const rc = await (await registry.connect(issuer).publishSignature(subject, ethers.ZeroHash, SIG)).wait();
      expect(await registry.lastSignatureBlock(issuer.address, subject)).to.equal(BigInt(rc!.blockNumber));
    });

    it("another signer cannot move the issuer's pointer", async function () {
      await registry.connect(issuer).register(KEY_A);
      const rc = await (await registry.connect(issuer).publishSignature(subject, DIGEST, SIG)).wait();
      await registry.connect(attacker).register(KEY_B);
      await registry.connect(attacker).publishSignature(subject, DIGEST, SIG);
      expect(await registry.lastSignatureBlock(issuer.address, subject)).to.equal(BigInt(rc!.blockNumber));
    });

    it("rejects a wrong signature length and a zero subject", async function () {
      await registry.connect(issuer).register(KEY_A);
      await expect(registry.connect(issuer).publishSignature(subject, DIGEST, "0x" + "ab".repeat(3308)))
        .to.be.revertedWithCustomError(registry, "BadSignatureLength")
        .withArgs(3308);
      await expect(registry.connect(issuer).publishSignature(ethers.ZeroAddress, DIGEST, SIG)).to.be.revertedWithCustomError(
        registry,
        "ZeroSubject"
      );
    });

    it("is not payable", async function () {
      expect(registry.interface.getFunction("publishSignature")!.payable).to.equal(false);
    });
  });
});
