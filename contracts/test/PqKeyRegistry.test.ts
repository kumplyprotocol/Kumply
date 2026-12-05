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
    expect(names).to.deep.equal(["firstKeyOf", "register"]);
  });
});
