import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * Deploys IdentityLinkRegistry.sol — Fuji only for this pass (mirrors the
 * KumplyValidatorSetManager Fuji-first precedent). Requires CONTRACT_ATTESTATION_STORE
 * already set in .env. Grants the deployer VERIFIER_ROLE on the new registry (same
 * pattern deploy.ts uses for AttestationStore — the deployer key doubles as the
 * backend's verifier key).
 *
 * Usage:
 *   npx hardhat run scripts/deploy-identity-link-registry.ts --network fuji
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("═══════════════════════════════════════════════════════════════");
  console.log("  Deploying IdentityLinkRegistry");
  console.log("═══════════════════════════════════════════════════════════════");
  console.log("  Deployer:       ", deployer.address);
  console.log("  Balance:        ", (await ethers.provider.getBalance(deployer.address)).toString(), "wei");
  console.log("  Chain:          ", (await ethers.provider.getNetwork()).chainId.toString());

  const attestationStore = process.env.CONTRACT_ATTESTATION_STORE;
  if (!attestationStore) {
    throw new Error("CONTRACT_ATTESTATION_STORE not set in .env — deploy AttestationStore first.");
  }
  console.log("  AttestationStore:", attestationStore);

  console.log("\n🚀 Deploying IdentityLinkRegistry…");
  const RegistryFactory = await ethers.getContractFactory("IdentityLinkRegistry");
  const registry = await RegistryFactory.deploy(deployer.address, attestationStore);
  await registry.waitForDeployment();
  const registryAddr = await registry.getAddress();

  console.log("\n2. Adding deployer as verifier...");
  const tx = await registry.addVerifier(deployer.address);
  await tx.wait();
  console.log("   Deployer added as verifier");

  console.log("\n✅ IdentityLinkRegistry deployed:");
  console.log("   Address:        ", registryAddr);
  console.log("   Admin+Verifier: ", deployer.address);
  console.log("   AttestationStore:", attestationStore);

  const outFile = path.join(__dirname, "../.deployment/identity-link-registry.json");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        address: registryAddr,
        admin: deployer.address,
        verifier: deployer.address,
        attestationStore,
        chainId: (await ethers.provider.getNetwork()).chainId.toString(),
        deployedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  console.log("\nUpdate your .env with:");
  console.log(`  CONTRACT_IDENTITY_LINK_REGISTRY=${registryAddr}`);
  console.log("\nAnd add DEPLOYMENTS.fuji.identityLinkRegistry in packages/sdk/src/constants.ts");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
