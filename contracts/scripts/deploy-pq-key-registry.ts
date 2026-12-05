import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deploys PqKeyRegistry.sol. Fuji only: the script refuses any other chain.
 * The contract has no constructor arguments, no admin and no roles, so the deployer gets no
 * special power over it. Registering the issuer's key is a separate step, sent from the
 * verifier address itself.
 *
 * Usage:
 *   npx hardhat run scripts/deploy-pq-key-registry.ts --network fuji
 */
async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId !== 43113n) {
    throw new Error(`PqKeyRegistry is Fuji only for now (chain ${chainId} refused).`);
  }
  const [deployer] = await ethers.getSigners();
  console.log("Deploying PqKeyRegistry on Fuji");
  console.log("  Deployer:", deployer.address);

  const registry = await (await ethers.getContractFactory("PqKeyRegistry")).deploy();
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  const txHash = registry.deploymentTransaction()?.hash;

  console.log("  Address: ", address);
  console.log("  Tx:      ", txHash);

  const outFile = path.join(__dirname, "../.deployment/pq-key-registry.json");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(
    outFile,
    JSON.stringify({ address, txHash, chainId: chainId.toString(), deployedAt: new Date().toISOString() }, null, 2)
  );

  console.log("\nNext: add DEPLOYMENTS.fuji.pqKeyRegistry in packages/sdk/src/constants.ts");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
