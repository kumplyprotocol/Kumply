# KUMPLY 🛡️

**KYC, KYB, and KYA (AI agent verification) in one on-chain attestation layer for AVALANCHE®**

KUMPLY provides non-custodial, on-chain identity verification (KYC/KYB/KYA) for the AVALANCHE® network. An app can ask for a verified person, business or agent before it lets a wallet act, without seeing anyone's documents.

*Live on the AVALANCHE® Fuji Testnet, with a read-only beta on Mainnet C-Chain.*

> **Trademark Notice:** The AVALANCHE® and AVAX® trademarks are owned by Ava Labs, Inc. KUMPLY is an independent project — not endorsed by, sponsored by, or affiliated with Ava Labs, Inc. or the Avalanche Foundation.

[![CI](https://github.com/kumplyprotocol/Kumply/actions/workflows/ci.yml/badge.svg)](https://github.com/kumplyprotocol/Kumply/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@kumply/sdk)](https://www.npmjs.com/package/@kumply/sdk)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

## 🌐 Live Contracts

All contracts are deployed and verified. The full test suite (contracts, SDK, CLI, MCP, API and site) runs on every pull request and every push to `main`.

### Mainnet C-Chain (read-only beta)

The read layer is live on mainnet. `verificationFee` is currently **0**, so compliance reads and the SDK are free. Calling `verify()` stays free by contract design. The planned revenue is a fee for issuing an attestation, not for reading it: see the [litepaper](LITEPAPER.md#5-business-model---software-only-b2b).

| Contract | Address |
|---|---|
| AttestationStore | [`0xe796e3dF685Fd9C813948aC6f993597a198B9596`](https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596) |
| ComplianceGate | [`0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601`](https://snowtrace.io/address/0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601) |
| Safe (admin of both) | [`0xc57b3A291e84FA0274d5A037836E7641AEe6dB50`](https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50) |

Redeployed on 22 December 2026. The admin of both contracts is now a Safe that needs 2 signatures out of 3, instead of a single key, and a change to the verification fee waits 7 days before it can apply. The key that deployed them holds no role, and nobody can issue on mainnet until the Safe adds a verifier. This is a first step, not yet the 3-of-5 multisig the litepaper commits to before any fee is turned on. The earlier contracts (`0xa116261Ed3a848A9E1cd34923D5A0442D1455F71` and `0x01BEEA13A485c7bAD58f926E345325e9e3773bEe`) never held an attestation and are no longer used.

The transactions, all sent by the KUMPLY team:

| Step | Transaction |
|---|---|
| Deploy `AttestationStore`, with the Safe as admin | [`0x6eb629a6…3a00`](https://snowtrace.io/tx/0x6eb629a664f1ef5f48dcaf691dff10f258143745aff4c701f199bae878823a00) |
| Deploy `ComplianceGate` | [`0xd4d21f31…3a1c`](https://snowtrace.io/tx/0xd4d21f31940c0fa803fd14d1128ccce7fa49119f8d4e833043c6fe825c5c3a1c) |
| Propose the Safe as admin of the gate | [`0x74dc8b77…7ea6`](https://snowtrace.io/tx/0x74dc8b7767fa09fe24dfbedf3cb8ccdb90124d4d69361d84b89f4702ab687ea6) |
| The Safe accepts (`acceptAdmin`) | [`0x34b292c4…03d8`](https://snowtrace.io/tx/0x34b292c4d74b8a781fdc204e39448b80d07a0a302cfababe0efd352b035903d8) |
| The Safe pauses and resumes the store, as a test | [`0xfcd834a7…2c2e`](https://snowtrace.io/tx/0xfcd834a765e3826b1cf79ea4200e622e18a4c065b5fe314750264fe408782c2e) |

### Fuji Testnet

Full read/write environment — this is where the KYC flow at [kumply.xyz/verify](https://kumply.xyz/verify) issues attestations.

| Contract | Address |
|---|---|
| AttestationStore | [`0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD`](https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD) |
| ComplianceGate | [`0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF`](https://testnet.snowtrace.io/address/0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF) |
| KumplyValidatorSetManager | [`0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64`](https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64) |
| IdentityLinkRegistry | [`0x5853e1582Adb38301DF87b415f481A2d37c79DAc`](https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc) |
| PqKeyRegistry | [`0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87`](https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87) |

## ⚡ The Problem

Some apps need to know that a wallet belongs to a verified person or company. If each app runs its own check, users repeat the same process and their documents end up in many places. AI agents that act on-chain add a question: *who is behind this agent?*

## 💡 The Solution

KUMPLY is a "Verify Once, Use Everywhere" protocol.
1. Users/Businesses/Agents complete identity verification through Sumsub, an independent identity provider.
2. We issue an **on-chain attestation credential** to their wallet. The credential holds only `(address, tier, issue time, expiry, verifier)` and is public; revoking it removes the record from contract storage, though the issuance event stays in the chain's history. **No name or document is ever written on-chain**. Documents stay with Sumsub; KUMPLY never stores them.
3. Avalanche Smart Contracts can check a user's compliance Tier (`1-5`) natively via our `AttestationStore` or `ComplianceGate` without touching personal data.

### Verification Tiers
- **Tier 1 (Basic)**: Email & Phone Verification
- **Tier 2 (Standard)**: Government ID + Liveness Check (KYC)
- **Tier 3 (Enhanced)**: Proof of Address + Source of Funds
- **Tier 4 (Business)**: Corporate Verification (KYB) + UBO Disclosure
- **Tier 5 (Agentic)**: AI Agent Verification (KYA) - Linking autonomous software to verified owners.

> **Note:** "KYA" here is KUMPLY's own tier name (Know Your Agent). It's a different, unrelated thing from [KYA-OS](https://github.com/decentralized-identity/kya-os-mcp), the DIF-governed identity protocol for MCP agents — same acronym, different standard, no relationship between the two.

## 🏗️ Architecture

What is live and what is planned:

- **Software-Only Protocol** *(shipped)*: We never store user documents. Sumsub processes them; KUMPLY only writes the on-chain record. It never holds user funds.
- **PII-free attestations** *(shipped)*: `AttestationStore` records only tier, issue time, expiry and verifier against an address; revoking deletes the record. Reads are public and free.
- **Avalanche L1 Interoperability via ICM** *(designed, not yet shipped)*: The architecture targets Interchain Messaging so a credential issued on C-Chain can be read from any Avalanche L1 without a bridge. `AttestationStoreL1.sol` (the ICM-mirrored reader) is on the [litepaper roadmap](LITEPAPER.md#7-roadmap) with no date committed yet. Today, cross-chain reads are not live.
- **Encrypted ERC (eERC)** *(Phase 2, on hold, not shipped)*: `AttestationStore` has an admin-only `setEercToken()` hook for a future link to AvaCloud's EncryptedERC. It is set to `address(0)`: attestations today are public tier records, not encrypted tokens. We put this phase on hold on 16 December 2026, because EncryptedERC proofs use the BN254 curve and the Ethereum Foundation [advises treating BN254 as insecure](https://blog.ethereum.org/2026/12/06/bn254-security-warning). No KUMPLY contract verifies BN254 proofs. We will review this phase again if EncryptedERC moves to another curve.

> We list roadmap items explicitly as roadmap. If it says *shipped*, you can verify it on Snowtrace or in the test suite right now.

## ⛓️ KUMPLY Compliance L1 (Registered on Fuji — Activation Pending)

We are building an Avalanche L1 where validators must hold a KUMPLY attestation to register: **Tier 4 (KYB) or higher** in the deployed manager. A fix that restricts registration to exactly Tier 4 is already in the code and ships with the manager's redeploy before the L1 is activated. The L1 is not activated yet and has no validators.

**Live status:** [kumply.xyz/l1](https://kumply.xyz/l1) | **Design:** [L1.md](L1.md) | **Genesis and node operation:** [contracts/l1/README.md](contracts/l1/README.md) | **Manager source:** [KumplyValidatorSetManager.sol](contracts/contracts/KumplyValidatorSetManager.sol)

- **Validator Architecture (ACP-77 + ACP-99)**: Uses `KumplyValidatorSetManager.sol` to require a valid attestation of Tier 4 (KYB) or higher as a prerequisite for registering a validator.
- **Own Gas Token** *(planned)*: fees on the L1 would not depend on C-Chain congestion.
- **Cross-L1 via Warp + ICM** *(planned, not shipped)*: Attestations would propagate natively without bridges or third-party trust assumptions.
- **Permissionless Validator Purge**: If a validator's attestation expires or is revoked, anyone can call `disableExpiredValidator()` to start its removal, no admin needed. It is not automatic: someone has to make the call.

### L1 Network Details (Fuji — chain registered, validator activation pending)
- **Network Name:** KUMPLY Compliance L1
- **RPC URL:** `https://subnets.avax.network/2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b/rpc` (does not serve the chain until activation)
- **Chain ID:** `43210`
- **Currency Symbol:** `KMP`
- **Subnet ID:** [`2buHAwNvaybnQ6vQYRS4TeXizZhAo33bhpnonAJu21CKYLZoST`](https://subnets-test.avax.network/subnets/2buHAwNvaybnQ6vQYRS4TeXizZhAo33bhpnonAJu21CKYLZoST)
- **Blockchain ID:** `2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b`
- **Validator Set Manager:** [`0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64`](https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64) (Fuji C-Chain, deployed and source-verified, not initialized)
- **P-Chain status:** permissioned subnet, not converted to an L1 yet (`platform.getSubnet` returns no `conversionID` and no manager)

## 💻 Tech Stack

- **Smart Contracts**: Solidity 0.8.28, Hardhat, OpenZeppelin
- **Frontend**: Next.js 16 (App Router), React 19, Vanilla CSS (custom design system)
- **Web3 Interaction**: Wagmi v3, Viem v2, MetaMask / Core Wallet
- **API**: Express + TypeScript, Zod validation, HMAC-SHA256 webhooks
- **SDK**: [`@kumply/sdk`](https://www.npmjs.com/package/@kumply/sdk) (TypeScript package for DApps)
- **CLI**: [`@kumply/cli`](https://www.npmjs.com/package/@kumply/cli) (read-only checks from the terminal or CI)
- **MCP server**: [`@kumply/mcp`](https://www.npmjs.com/package/@kumply/mcp) (read-only tools for AI assistants), listed in the [official MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply) as `io.github.kumplyprotocol/kumply`

## 📦 Monorepo Layout

pnpm workspaces. Each package is independently testable and CI-gated.

```
kumply/
├── contracts/          # @kumply/contracts — Solidity 0.8.28 + Hardhat
│   ├── contracts/      #   AttestationStore · ComplianceGate · KumplyValidatorSetManager
│   │                   #   IdentityLinkRegistry · PqKeyRegistry
│   └── l1/             #   KUMPLY Compliance L1: genesis, ACP-77 config, validator node
├── packages/sdk/       # @kumply/sdk — TypeScript SDK (viem-based), published to npm
├── packages/cli/       # @kumply/cli - read-only command line tool, published to npm
├── packages/mcp/       # @kumply/mcp - read-only MCP server, published to npm and the MCP Registry
├── apps/
│   ├── api/            # @kumply/api — Express API (Sumsub token proxy + webhook)
│   └── web/            # Next.js 16 frontend — kumply.xyz (EN/ES via next-intl)
├── examples/           # Experiments: private credential · Safe with a post-quantum owner
└── docs/diagrams/      # Architecture diagrams (Mermaid)
```

## 🧪 Tests

Build the SDK once first: the API and the site import it.

```bash
pnpm --filter @kumply/sdk build        # needed once after pnpm install
pnpm test                              # everything
pnpm --filter @kumply/contracts test   # Hardhat + Chai
pnpm --filter @kumply/sdk test         # Vitest
pnpm --filter @kumply/cli test         # Vitest
pnpm --filter @kumply/mcp test         # Vitest
pnpm --filter @kumply/api test         # Vitest + Supertest
pnpm --filter web test                 # Vitest
```

There are more than 400 tests. Contract coverage includes roles and access control, pausability, the five tiers, revocation and expiry, the fee/subscription billing paths, and a bit-exact Avalanche-codec round-trip for the ACP-99 Warp payloads.

## 🔍 Security Reviews by the Team

These are our own reviews, not a third-party audit. A formal audit is planned.

Before attempting to activate KUMPLY's L1 on Fuji, we compared `KumplyValidatorSetManager` with the real source of [ava-labs/icm-contracts](https://github.com/ava-labs/icm-contracts), not just its documentation. We found that our port of `ValidatorMessages.computeConversionID` was missing the 4-byte length prefix the real P-Chain wire format requires: the hash it computed would never have matched the conversionID the network actually signs, so `initializeValidatorSet` would have reverted every time. The existing 27 tests didn't catch this because the Warp mock reimplemented the same error as the contract. Fixed, redeployed, and re-verified on Fuji ([`0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64`](https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64)), with a test that now exercises the real P-Chain format.

The same review, over three passes, also verified and filed real gaps upstream in AVAXSKILLS (a community skills package for Avalanche), none of them KUMPLY's own bugs:

| Where | What | Status |
|---|---|---|
| [avaxskills#2](https://github.com/Ayomisco/avaxskills/issues/2) | `subnet-deployment` skill documents CLI commands (`platform subnet create`, and others) that don't exist in the real `ava-labs/avalanche-cli` | [PR #5 open](https://github.com/Ayomisco/avaxskills/pull/5) |
| [avaxskills#2 (comment)](https://github.com/Ayomisco/avaxskills/issues/2#issuecomment-5320383561) | `validator-management` skill: same issue, `avalanche primaryNetwork addValidator` / `avalanche subnet addValidator` don't exist | [PR #5 open](https://github.com/Ayomisco/avaxskills/pull/5) |
| [avaxskills#2 (comment)](https://github.com/Ayomisco/avaxskills/issues/2#issuecomment-5321360572) | `custom-vm` skill: same issue again, `avalanche subnet create/deploy` | [PR #5 open](https://github.com/Ayomisco/avaxskills/pull/5) |
| [avaxskills#3](https://github.com/Ayomisco/avaxskills/issues/3) | `precompiles` skill: wrong genesis key for TxAllowList (`transactionAllowListConfig` vs. the real `txAllowListConfig`), confirmed against `ava-labs/subnet-evm` source | [PR #6 open](https://github.com/Ayomisco/avaxskills/pull/6) |
| [avaxskills#4](https://github.com/Ayomisco/avaxskills/issues/4) | `wagmi` skill: claims v2 is latest (v3 has shipped) and its example uses `useAccount`, deprecated in wagmi's own types in favor of `useConnection` | [PR #7 open](https://github.com/Ayomisco/avaxskills/pull/7) |

Also checked, with nothing genuine to report: `kyc-aml-integration`, `subnet-governance`, `security`, `audit`, `contract-verification`, `viem`, OpenZeppelin `contracts`, and `ava-labs/precompile-evm`. "Nothing found" was treated as a valid, honest result throughout, not a gap to force-fill.

**Post-quantum signature, checked in Ava Labs' own tests (14 December 2026).** Ava Labs is developing a proposed ML-DSA precompile for the EVM. Its author merged two signatures made with our TypeScript library (`@noble/post-quantum`) into the precompile's test vectors: [ava-labs/libevm#335](https://github.com/ava-labs/libevm/pull/335), merge commit [`1521175`](https://github.com/ava-labs/libevm/commit/1521175495a240e4e010e15bf869c97ac0d05c6f). One is a real KUMPLY attestation signature, published on Fuji in [`0x371ba0ed...`](https://testnet.snowtrace.io/tx/0x371ba0eda352e72c527eebf201d81d19da725ca16cb0dd02825a72a36759b68f). The author [wrote](https://github.com/ava-labs/libevm/pull/335#issuecomment-7702891959): "I'm really glad to see that it works with an independent code base."

What this does not mean: it was merged into the author's work branch, not libevm's main branch. The precompile is experimental and not active on C-Chain or Fuji. Our post-quantum signatures are a Fuji demo, and they protect the attestation record, not the wallet. It is a code contribution, not an Ava Labs audit or endorsement of KUMPLY. Writeup: [kumply.xyz/blog](https://kumply.xyz/blog/post-quantum-signatures-avalanche-ml-dsa-precompile).

**Attestations issued by a Safe with a post-quantum owner (22 December 2026).** We deployed `AttestationStore`, unchanged, on the test L1 of [Quill](https://quill.avalanche.com), Ava Labs' post-quantum signing for Safe multisigs. A Safe that needs an ordinary signature and an ML-DSA-87 signature issued an attestation ([`0x9cd4e3a3...`](https://explorer.quill.avalanche.com/tx/0x9cd4e3a310104c3503dd7384a9020b960229cb500e373d230429da93d355451a)) and revoked it. In simulated calls, the Safe refuses it without the ML-DSA signature. Transactions, limits and a read-only check anyone can run: [examples/quill-safe](examples/quill-safe). This is our own test with a random address as the subject. Our contracts on C-Chain and Fuji are not administered this way today, C-Chain has no native ML-DSA verification yet, and Ava Labs did not take part.

Full writeup: [docs/audits/avalanche-ecosystem-audit-2026-08-17.md](docs/audits/avalanche-ecosystem-audit-2026-08-17.md). AI-assistance disclosure: [docs/AI-USAGE.md](docs/AI-USAGE.md).

## 📖 Documentation

| Document | What it covers |
|---|---|
| [LITEPAPER.md](LITEPAPER.md) | Problem, architecture, tiers, business model, roadmap |
| [L1.md](L1.md) | KUMPLY Compliance L1 design and deployment path |
| [docs/diagrams/architecture.md](docs/diagrams/architecture.md) | Mermaid architecture diagrams |
| [contracts/l1/README.md](contracts/l1/README.md) | L1 genesis and node operation |
| [contracts/l1/node/README.md](contracts/l1/node/README.md) | Validator node image and what to update before activation |
| [packages/sdk/README.md](packages/sdk/README.md) | SDK API reference ([changelog](packages/sdk/CHANGELOG.md)) |
| [packages/cli/README.md](packages/cli/README.md) | Command line tool: commands, options and exit codes |
| [packages/mcp/README.md](packages/mcp/README.md) | MCP server: setup and tools |
| [examples/quill-safe](examples/quill-safe) | Our test of a Safe with a post-quantum owner issuing an attestation |
| [examples/private-credential](examples/private-credential) | Experiment: prove age and level without sharing them |
| [apps/api/openapi.yaml](apps/api/openapi.yaml) | OpenAPI 3.1 spec for the REST API |
| [kumply.xyz/llms.txt](https://kumply.xyz/llms.txt) | Summary for AI assistants: rules, snippets, addresses and links |
| [docs/audits/avalanche-ecosystem-audit-2026-08-17.md](docs/audits/avalanche-ecosystem-audit-2026-08-17.md) | Our own review of the contracts and docs against official Avalanche tooling (not a formal third-party audit) |
| [docs/AI-USAGE.md](docs/AI-USAGE.md) | AI-assistance disclosure |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setup, tests, commit style, PRs |
| [SETUP.md](SETUP.md) | Optional: Avalanche reference repos for reviews, and their licenses |
| [SECURITY.md](SECURITY.md) | How to report a vulnerability privately |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Contributor Covenant 2.1 |

### Links

- Website: [kumply.xyz](https://kumply.xyz). Docs: [kumply.xyz/docs](https://kumply.xyz/docs). Developers: [kumply.xyz/developers](https://kumply.xyz/developers). Tiers: [kumply.xyz/tiers](https://kumply.xyz/tiers)
- SDK on npm: [`@kumply/sdk`](https://www.npmjs.com/package/@kumply/sdk) (`isPersonAtLeast` / `isBusiness` / `isAgent` since 1.3.0, the pure `meetsTierRequirement` helper since 1.4.0, multi-address identity linking on Fuji since 1.5.0, post-quantum signature check on Fuji since 1.7.0, current mainnet addresses since 1.7.1; tiers 1-3 are a ladder for people, 4 and 5 are separate categories)
- CLI on npm: [`@kumply/cli`](https://www.npmjs.com/package/@kumply/cli). MCP server on npm: [`@kumply/mcp`](https://www.npmjs.com/package/@kumply/mcp), listed in the [MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply)
- Try it: [check a wallet](https://kumply.xyz/check), [demo](https://kumply.xyz/demo), [dashboard](https://kumply.xyz/dashboard), [network status](https://kumply.xyz/network). Grant deck: [kumply.xyz/pitch](https://kumply.xyz/pitch)
- Contact: hello@kumply.xyz. X: [@kumplyavax](https://x.com/kumplyavax). [Discord](https://discord.gg/fuSpmPa9dc). [Telegram](https://t.me/+1X7jBa3Avb84NWU5)

## 🚀 Getting Started

### Prerequisites
- Node.js >= 20.0.0
- pnpm >= 10.0.0

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/kumplyprotocol/Kumply.git
   cd Kumply
   ```

2. Install dependencies:
   ```bash
   pnpm install
   pnpm --filter @kumply/sdk build   # the site and the API import the SDK
   ```

3. Run the site:
   ```bash
   pnpm dev
   ```
   It opens at `http://localhost:3000`. The pages that only read the chain work with no configuration.

4. To work on the API, the contracts or the verification flow, set your own keys:
   ```bash
   cp .env.example .env              # contracts and API; never commit it
   ```
   The site reads its variables from `apps/web/.env.local`, not from the root `.env`: see [apps/web/README.md](apps/web/README.md).

## 🔐 For Developers: Using the Kumply SDK

Install the package and check a wallet:

```bash
pnpm add @kumply/sdk    # or npm / yarn
```

```typescript
import { KumplyClient, DEPLOYMENTS, TIER } from '@kumply/sdk';

// `contractAddress` is required — use DEPLOYMENTS for the canonical addresses.
const client = new KumplyClient({
  network: 'fuji', // live attestations are issued on Fuji today
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

// Tiers 1-3 are a ladder for people; 4 (business) and 5 (agent) are separate categories.
if (await client.isPersonAtLeast('0xUserAddress', TIER.STANDARD)) {
    // A person with Standard (2) or Enhanced (3) KYC: allow deposit
} else {
    // Block action
}
```

Reads are free while `verificationFee` is 0. For production, swap in `network: 'mainnet'` with `DEPLOYMENTS.mainnet.attestationStore` (read-only beta: no attestations have been issued on mainnet yet, so every check there returns not verified).

Or enforce it directly in your Solidity contracts:

```solidity
interface IAttestationStore {
    function verify(address subject) external view returns (
        bool verified, uint32 tier, uint64 timestamp, uint64 expiry
    );
}

contract MyDeFiVault {
    IAttestationStore public immutable kumply;

    constructor(address _attestationStore) {
        kumply = IAttestationStore(_attestationStore);
    }

    // verify() is free and returns verified == false once expired or revoked.
    // Tiers 1-3: a ladder for people. 4: business (KYB). 5: agent (KYA).
    function deposit() external {
        (bool ok, uint32 tier, , ) = kumply.verify(msg.sender);
        require(ok && tier >= 2 && tier <= 3, "person KYC required");
        // ... execute deposit
    }
}
```

**About the deployed `ComplianceGate`.** The `ComplianceGate` contracts in the tables above (Fuji and Mainnet C-Chain) check `tier >= requiredTier` with `requiredTier = 2`. That is the old single-ladder rule, so a Tier 4 business or a Tier 5 agent passes them. Their code cannot be changed; the admin can only change the number. A category-aware gate is planned for mainnet hardening.

## 📜 Compliance & Brand Alignment

How we apply the Ava Labs Trademark Usage Policy (May 2026) and our own rules:

- ✅ Uses **AVALANCHE®** and **AVAX®** as adjectives (never as nouns or verbs)
- ✅ Uses the official **"AVALANCHE® L1"** nomenclature (not "Subnets")
- ✅ Stores **no identity data on-chain**: attestations are tier records, documents stay with Sumsub
- ⏸️ **eERC** (Encrypted ERC) is on hold and not active. See the note in the feature list above
- ✅ Categorizes autonomous actors as **"AI Agents"** with KYA verification
- ✅ Follows **responsible disclosure** practices for security vulnerabilities
- ✅ Designed to operate as **software only**: non-custodial, it never holds user funds. A formal legal opinion is planned before any fee is activated on mainnet
- ✅ Published under the **Apache License 2.0** — permissive, with an explicit patent grant and no trademark license

## 📚 Official Avalanche Resources & References

Official Avalanche documentation and ACPs (Avalanche Community Proposals) used in the design:

- **Architecture & Ecosystem:** [Avalanche Network](https://www.avax.network/), [Developer Hub](https://www.avax.network/build/developer-hub), [Primary Network & Consensus](https://build.avax.network/docs/primary-network/avalanche-consensus)
- **Nodes & Validation:** [Run a Node](https://build.avax.network/docs/nodes/run-a-node), [Staking for Institutions](https://build.avax.network/docs/primary-network/validate/staking-for-finance-professionals), [Subnet-EVM Configs](https://build.avax.network/docs/nodes/chain-configs/avalanche-l1s/subnet-evm)
- **Avalanche L1s:** [L1 Nodes](https://build.avax.network/docs/nodes/run-a-node/avalanche-l1-nodes), [L1 Architecture](https://build.avax.network/docs/nodes/architecture)
- **Interoperability (ICM/Warp):** [Avalanche Interchain Messaging](https://build.avax.network/docs/tooling/avalanche-sdk/interchain/icm), [Warp Building & Parsing](https://build.avax.network/docs/tooling/avalanche-sdk/interchain/warp)
- **Data API:** [Avalanche Data API](https://build.avax.network/docs/api-reference/data-api)
- **Smart Contract Verification:** [Verify on Snowtrace](https://build.avax.network/docs/primary-network/verify-contract/snowtrace), [Hardhat Integration](https://build.avax.network/docs/primary-network/verify-contract/hardhat)
- **ACPs used:** 
  - [ACP-99: ValidatorSetManager Contract](https://build.avax.network/docs/acps/99-validatorsetmanager-contract)
  - [ACP-77: Reinventing Subnets](https://build.avax.network/docs/acps/77-reinventing-subnets)
  - [ACP-30: Avalanche Warp X EVM](https://build.avax.network/docs/acps/30-avalanche-warp-x-evm)

## 🤝 Program Participation

We applied to the **Team1 Mini Grants** program in September 2026 and have no
decision yet, so we do not claim it as an award. Both founders are Team1 LatAm
members. What we asked for and how it would be spent:
[kumply.xyz/pitch](https://kumply.xyz/pitch).

## 📄 License

This project is licensed under the **Apache License 2.0** — see [LICENSE](LICENSE) and [NOTICE](NOTICE).

Apache 2.0 was chosen over MIT deliberately: it carries an express patent grant (important for institutional adopters integrating a compliance primitive) and explicitly does not license trademarks.

> **Note on already-deployed contracts:** the contracts on Fuji deployed before the license change were compiled and verified on Snowtrace under MIT, and remain verified as such. The license change affects only the Solidity `SPDX` identifier, which lives in contract metadata — it does not alter executable logic (verified: recompiling changes only the 86-byte CBOR metadata trailer, 99.24% of the bytecode is byte-identical). The Mainnet C-Chain contracts redeployed on 22 December 2026 carry Apache 2.0.

---

*Built with ❤️ for the AVALANCHE® ecosystem.*

*The AVALANCHE® and AVAX® trademarks are owned by Ava Labs, Inc. KUMPLY is not endorsed by, sponsored by, or affiliated with Ava Labs, Inc.*
