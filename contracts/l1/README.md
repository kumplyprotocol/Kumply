# KUMPLY Compliance L1 — Configuration

This folder holds the genesis, configuration and node image of the **KUMPLY Compliance L1**. The design follows **ACP-77** (Reinventing Subnets) and **ACP-99** (ValidatorSetManager).

> **Status:** Chain registered on Fuji · not activated · no validators

> **Deployed Fuji manager predates the KYB-gating fix.** `KumplyValidatorSetManager` at [`0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64`](https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64) (uninitialized, 0 validators) was deployed from the earlier code. That code accepts any attestation of Tier 4 or higher, can't purge a still-valid downgrade below Tier 4, and doesn't re-check KYB on weight updates. The current source here requires exactly Tier 4 and fixes all three. The fix ships with the manager's redeploy before the L1 is activated; `attestationStore` is immutable, so there is no in-place upgrade.

---

## Files

| File | Purpose | Reference |
|---|---|---|
| `genesis.json` | Subnet-EVM genesis state — chain ID, fee config, allocations, Warp config | [Subnet-EVM docs](https://build.avax.network/docs/nodes/chain-configs/avalanche-l1s/subnet-evm) |
| `l1-config.json` | KUMPLY-specific L1 metadata — validator set, consensus, compliance hooks | [L1 configs](https://build.avax.network/docs/nodes/chain-configs/avalanche-l1s/avalanche-l1-configs) |
| `subnet-config.json` | Per-chain runtime config for AvalancheGo validators | [Chain configs](https://build.avax.network/docs/nodes/chain-configs/primary-network/c-chain) |
| `../scripts/deploy-l1.sh` | Script used with Avalanche CLI in May 2026. The step that reads the IDs is broken: see the note inside it | [Avalanche CLI source](https://github.com/ava-labs/avalanche-cli) |
| `.deployment/` | What was registered on Fuji: IDs, and the genesis without comments | |
| `node/` | Validator node image | [node/README.md](node/README.md) |
| `../scripts/deploy-validator-manager.ts` | Hardhat script to deploy `KumplyValidatorSetManager.sol` | [ACP-99](https://build.avax.network/docs/acps/99-validatorsetmanager-contract) |

---

## Chain Identity

- **Name:** KUMPLY Compliance L1
- **Symbol:** KMP
- **Chain ID:** 43210. This is the genesis registered on Fuji (see `.deployment/deployment.json`). The mainnet genesis is redefined by governance before launch (see the [litepaper roadmap](../../LITEPAPER.md)).
- **VM:** Subnet-EVM. The config was written for v0.7.0; the node image was tested with v0.8.0
- **Gas token:** KMP
- **Consensus:** Snowman (k=20, β=15, ACP-77 compliant)
- **Block time:** 2s target

---

## Architectural decisions

### Why these parameters?

1. **Quorum 67%** in `warpConfig` — the share of stake that must sign a Warp message before this chain accepts it. The P-Chain applies the same 67% to the messages it receives (ACP-77).
2. **`contractDeployerAllowList` enabled** — only KYB-verified institutions can deploy contracts on the L1. KYB is checked off-chain and an admin adds each address to the list; the genesis starts with one admin, the KUMPLY deployer.
3. **`txAllowList` disabled** — any wallet can transact (we don't gate at the network level; gating happens at the application level via `ComplianceGate.sol`).
4. **PoA validator set** — initially run by KUMPLY Protocol, with KYB-verified institutional validators onboarding into open slots. PoS migration via ACP-99 ValidatorManager contract upgrade path is supported.
5. **`requirePrimaryNetworkSigners: true`** — Warp messages that come from the C-Chain are checked against the Primary Network's validators, not only this L1's own set. It is our choice, not an ACP-77 requirement; messages from the P-Chain do not need it.

---

## Deployment flow

**Done on Fuji.** The chain was registered on 17 May 2026 with Avalanche CLI, and `KumplyValidatorSetManager` is deployed on C-Chain. The IDs are in `.deployment/deployment.json`.

```bash
# How they were created. Do not run this again for the same chain.
avalanche blockchain create kumply-l1 --evm --genesis ./genesis.json
avalanche blockchain deploy kumply-l1 --testnet
pnpm --filter @kumply/contracts exec hardhat run scripts/deploy-validator-manager.ts --network fuji
```

**Still to do, in this order:**

1. Update the node image to the AvalancheGo version Fuji requires on that day.
2. Redeploy the manager from the current source, which requires exactly Tier 4.
3. Convert the subnet to an L1 with `ConvertSubnetToL1Tx`, pointing the P-Chain at the new manager.
4. Call `initializeValidatorSet` on the manager with the P-Chain's answer.
5. Validators register with `initiateValidatorRegistration()`. Each one needs a valid Tier 4 (KYB) attestation.

> Avalanche's documentation now covers these P-Chain operations with [Platform CLI](https://build.avax.network/docs/tooling/platform-cli) (checked 24 December 2026). Check the commands there before step 3.

---

## Cost & timing

| Network | Setup time | Cost (AVAX) | Hardware/validator |
|---|---|---|---|
| **Fuji L1** | ~3 hours (P2P bootstrap) | $0 | 4 cores, 8 GB RAM, 500 GB NVMe |
| **Mainnet L1** | ~6 hours | Continuous P-Chain fee per validator (ACP-77 dynamic, no more 2000 AVAX lock) | 8 cores, 16 GB RAM, 1 TB NVMe |

---

## Why a dedicated L1?

The C-Chain works for **today's** attestation reads. But:

1. **Validator-level compliance.** A validator needs a KYB attestation to register.
2. **Cost predictability.** Fees on the L1 would not depend on C-Chain congestion.
3. **Cross-L1 reads (planned).** Attestations could be read from other Avalanche L1s through ICM.
4. **Known validators.** Each block would come from a company that passed KYB. That is an identity check, not a financial license.

See [`../../L1.md`](../../L1.md) for the full architectural rationale and roadmap.
