import { ethers } from "hardhat";

/**
 * Deploys AttestationStore and ComplianceGate with a Safe as the only admin.
 *
 *   SAFE_ADDRESS=0x... npx hardhat run scripts/deploy-with-safe.ts --network avalanche
 *   SAFE_ADDRESS=0x... SEND=1 npx hardhat run scripts/deploy-with-safe.ts --network avalanche
 *
 * Without SEND=1 it only checks the Safe and estimates the cost. The deployer never holds a role
 * in the store and nobody is a verifier until the Safe adds one. The gate's admin is the deployer
 * until the Safe calls acceptAdmin().
 */
const REQUIRED_TIER = 2;
const SAFE_ABI = [
  "function getOwners() view returns (address[])",
  "function getThreshold() view returns (uint256)",
  "function VERSION() view returns (string)",
];

async function main() {
  const { SAFE_ADDRESS, SEND } = process.env;
  if (!SAFE_ADDRESS) throw new Error("Set SAFE_ADDRESS");
  const [deployer] = await ethers.getSigners();
  const { chainId } = await ethers.provider.getNetwork();

  if ((await ethers.provider.getCode(SAFE_ADDRESS)) === "0x") throw new Error(`No contract at ${SAFE_ADDRESS} on chain ${chainId}`);
  const safe = new ethers.Contract(SAFE_ADDRESS, SAFE_ABI, ethers.provider);
  const [owners, threshold, version] = await Promise.all([safe.getOwners(), safe.getThreshold(), safe.VERSION()]);
  console.log(`Chain ${chainId} · Safe ${SAFE_ADDRESS} (${version}), ${threshold} of ${owners.length}`);
  for (const owner of owners) console.log(`  owner ${owner}`);
  if (threshold < 2n) throw new Error("The Safe must need at least 2 signatures");
  if (BigInt(owners.length) === threshold) throw new Error("One lost key would lock the Safe: use fewer signatures than owners");
  if (owners.includes(deployer.address)) throw new Error("The deployer key must not be an owner of the Safe");

  const Store = await ethers.getContractFactory("AttestationStore");
  const Gate = await ethers.getContractFactory("ComplianceGate");
  const [storeTx, gateTx, fees, balance] = await Promise.all([
    Store.getDeployTransaction(SAFE_ADDRESS, ethers.ZeroAddress),
    Gate.getDeployTransaction(SAFE_ADDRESS, REQUIRED_TIER),
    ethers.provider.getFeeData(),
    ethers.provider.getBalance(deployer.address),
  ]);
  const gas = (await deployer.estimateGas(storeTx)) + (await deployer.estimateGas(gateTx)) + 60_000n;
  const cost = gas * (fees.maxFeePerGas ?? fees.gasPrice ?? 0n);
  console.log(`Deployer ${deployer.address}, ${ethers.formatEther(balance)} AVAX`);
  console.log(`Three transactions, about ${gas} gas, at most ${ethers.formatEther(cost)} AVAX`);
  if (balance < cost) throw new Error("Not enough AVAX");
  if (SEND !== "1") return console.log("Nothing sent. Set SEND=1 to deploy.");

  const store = await Store.deploy(SAFE_ADDRESS, ethers.ZeroAddress);
  await store.waitForDeployment();
  const gate = await Gate.deploy(await store.getAddress(), REQUIRED_TIER);
  await gate.waitForDeployment();
  const proposal = await gate.proposeAdmin(SAFE_ADDRESS);
  await proposal.wait();

  const admin = await store.DEFAULT_ADMIN_ROLE();
  const verifier = await store.VERIFIER_ROLE();
  const checks: [string, boolean][] = [
    ["the Safe is admin of the store", await store.hasRole(admin, SAFE_ADDRESS)],
    ["the deployer has no role in the store", !(await store.hasRole(admin, deployer.address)) && !(await store.hasRole(verifier, deployer.address))],
    ["the Safe is the proposed admin of the gate", (await gate.pendingAdmin()) === ethers.getAddress(SAFE_ADDRESS)],
    ["the read fee is 0", (await store.verificationFee()) === 0n],
  ];
  for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  console.log(`AttestationStore ${await store.getAddress()}  tx ${store.deploymentTransaction()?.hash}`);
  console.log(`ComplianceGate   ${await gate.getAddress()}  tx ${gate.deploymentTransaction()?.hash}`);
  console.log(`proposeAdmin     tx ${proposal.hash}`);
  console.log("Next, from the Safe: call acceptAdmin() on the gate.");
  if (checks.some(([, ok]) => !ok)) throw new Error("A check failed");
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
