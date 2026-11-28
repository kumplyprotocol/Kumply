import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { setFee, FEE_CHANGE_DELAY } from "./helpers/fees";

// Issue #4 (value that gets stuck or miscounted) and the stable-price fee schedule.
// These tests fail against the contracts as deployed on 2026-11-28 and pass after the fix.
describe("Fees: issue #4 and the fee schedule", function () {
  const ONE_YEAR = 365 * 24 * 60 * 60;
  const FEE = 100n;
  const ONE_AVAX = ethers.parseEther("1");

  let store: any;
  let gate: any;
  let admin: any, verifier: any, verified: any, unverified: any, dapp: any, eerc: any;

  beforeEach(async function () {
    [admin, verifier, verified, unverified, dapp, eerc] = await ethers.getSigners();
    store = await (await ethers.getContractFactory("AttestationStore")).deploy(admin.address, eerc.address);
    await store.waitForDeployment();
    gate = await (await ethers.getContractFactory("ComplianceGate")).deploy(await store.getAddress(), 2);
    await gate.waitForDeployment();
    await store.connect(admin).addVerifier(verifier.address);
    const block = await ethers.provider.getBlock("latest");
    await store.connect(verifier).issueAttestation(verified.address, 3, BigInt(block!.timestamp) + BigInt(ONE_YEAR));
  });

  const bal = async (c: any) => ethers.provider.getBalance(await c.getAddress());

  describe("issue #4: ComplianceGate never keeps AVAX", function () {
    it("free path (fee 0): sending value reverts UnexpectedValue, gate stays at 0", async function () {
      await expect(gate.connect(verified).protectedAction({ value: ONE_AVAX }))
        .to.be.revertedWithCustomError(gate, "UnexpectedValue");
      expect(await bal(gate)).to.equal(0n);
    });

    it("free path (subscribed gate): sending value reverts UnexpectedValue", async function () {
      await setFee(store, admin, FEE);
      await store.connect(admin).setSubscription(await gate.getAddress(), true);
      await expect(gate.connect(verified).protectedAction({ value: FEE }))
        .to.be.revertedWithCustomError(gate, "UnexpectedValue");
    });

    it("paid path: must send exactly the fee; it all reaches the store", async function () {
      await setFee(store, admin, FEE);
      await expect(gate.connect(verified).protectedAction({ value: FEE + 1n }))
        .to.be.revertedWithCustomError(gate, "IncorrectFee").withArgs(FEE, FEE + 1n);
      await expect(gate.connect(verified).protectedAction({ value: 0 }))
        .to.be.revertedWithCustomError(gate, "IncorrectFee").withArgs(FEE, 0n);
      await gate.connect(verified).protectedAction({ value: FEE });
      expect(await bal(gate)).to.equal(0n);
      expect(await bal(store)).to.equal(FEE);
      expect(await store.totalFeesCollected()).to.equal(FEE);
    });
  });

  describe("issue #4: AttestationStore counts exactly what it keeps", function () {
    it("no charge (fee 0): value is refunded, store keeps nothing", async function () {
      const before = await ethers.provider.getBalance(dapp.address);
      const tx = await store.connect(dapp).checkCompliance(verified.address, { value: ONE_AVAX });
      const r = await tx.wait();
      const gas = r!.gasUsed * r!.gasPrice;
      expect(await bal(store)).to.equal(0n);
      expect(await ethers.provider.getBalance(dapp.address)).to.equal(before - gas);
    });

    it("no charge (unverified subject, fee set): value is refunded and the call still answers false", async function () {
      await setFee(store, admin, FEE);
      const [ok, tier] = await store.connect(dapp).checkCompliance.staticCall(unverified.address, { value: FEE });
      expect(ok).to.equal(false);
      expect(tier).to.equal(0n);
      await store.connect(dapp).checkCompliance(unverified.address, { value: FEE });
      expect(await bal(store)).to.equal(0n);
      expect(await store.totalFeesCollected()).to.equal(0n);
    });

    it("charge: an overpayment reverts IncorrectFee instead of being kept", async function () {
      await setFee(store, admin, FEE);
      await expect(store.connect(dapp).checkCompliance(verified.address, { value: ONE_AVAX }))
        .to.be.revertedWithCustomError(store, "IncorrectFee").withArgs(FEE, ONE_AVAX);
    });

    it("plain AVAX transfers to the store revert", async function () {
      await expect(dapp.sendTransaction({ to: await store.getAddress(), value: ONE_AVAX })).to.be.reverted;
    });

    it("withdrawFees pays out exactly the fees collected and not yet withdrawn", async function () {
      await setFee(store, admin, FEE);
      await store.connect(dapp).checkCompliance(verified.address, { value: FEE });
      await store.connect(dapp).checkCompliance(verified.address, { value: FEE });
      expect(await store.withdrawableFees()).to.equal(2n * FEE);
      await expect(store.connect(admin).withdrawFees()).to.emit(store, "FeesWithdrawn").withArgs(admin.address, 2n * FEE);
      expect(await store.totalFeesWithdrawn()).to.equal(2n * FEE);
      expect(await bal(store)).to.equal(0n);
      await expect(store.connect(admin).withdrawFees()).to.be.revertedWithCustomError(store, "NoFeesToWithdraw");
    });
  });

  describe("stable price: capped fee, changed in two steps", function () {
    it("the old one-step setter is gone", async function () {
      expect(store.setVerificationFee).to.equal(undefined);
    });

    it("propose -> wait 7 days -> anyone applies; events on both steps", async function () {
      const now = await time.latest();
      await expect(store.connect(admin).proposeVerificationFee(FEE))
        .to.emit(store, "VerificationFeeChangeProposed");
      expect(await store.pendingVerificationFee()).to.equal(FEE);
      expect(await store.pendingFeeEffectiveAt()).to.be.closeTo(BigInt(now + FEE_CHANGE_DELAY), 5n);
      expect(await store.verificationFee()).to.equal(0n);

      await expect(store.connect(dapp).applyVerificationFee())
        .to.be.revertedWithCustomError(store, "FeeChangeNotReady");
      await time.increase(FEE_CHANGE_DELAY);
      await expect(store.connect(dapp).applyVerificationFee())
        .to.emit(store, "VerificationFeeUpdated").withArgs(0n, FEE);
      expect(await store.verificationFee()).to.equal(FEE);
      await expect(store.applyVerificationFee()).to.be.revertedWithCustomError(store, "NoPendingFeeChange");
    });

    it("a fee above the fixed cap is rejected", async function () {
      const max = await store.MAX_VERIFICATION_FEE();
      await expect(store.connect(admin).proposeVerificationFee(max + 1n))
        .to.be.revertedWithCustomError(store, "FeeAboveMax").withArgs(max + 1n, max);
      await expect(store.connect(admin).proposeVerificationFee(max)).to.not.be.reverted;
    });

    it("admin can cancel a pending change; only admin can propose or cancel", async function () {
      await store.connect(admin).proposeVerificationFee(FEE);
      await expect(store.connect(dapp).cancelVerificationFeeChange()).to.be.reverted;
      await expect(store.connect(admin).cancelVerificationFeeChange())
        .to.emit(store, "VerificationFeeChangeCancelled").withArgs(FEE);
      await time.increase(FEE_CHANGE_DELAY);
      await expect(store.applyVerificationFee()).to.be.revertedWithCustomError(store, "NoPendingFeeChange");
      await expect(store.connect(dapp).proposeVerificationFee(FEE)).to.be.reverted;
    });

    it("a new proposal restarts the 7-day wait", async function () {
      await store.connect(admin).proposeVerificationFee(FEE);
      await time.increase(FEE_CHANGE_DELAY - 60);
      await store.connect(admin).proposeVerificationFee(FEE * 2n);
      await time.increase(120);
      await expect(store.applyVerificationFee()).to.be.revertedWithCustomError(store, "FeeChangeNotReady");
      await time.increase(FEE_CHANGE_DELAY);
      await store.applyVerificationFee();
      expect(await store.verificationFee()).to.equal(FEE * 2n);
    });
  });
});
