# KUMPLY - Institutional Compliance Infrastructure for Avalanche

**Litepaper · v1.2 · first published May 2026, updated 24 December 2026**

> One-line: KUMPLY writes KYC, KYB and KYA (Know Your Agent) attestations on Avalanche, so an app can ask for a verified person, business or agent before it lets a wallet act. Reading them is free. A Compliance L1, whose validators would need a KYB attestation, is planned.

| | |
|---|---|
| **Category** | Identity · Enterprise · Infrastructure |
| **Network** | Avalanche (C-Chain + dedicated L1, ACP-77/99 compliant) |
| **Stage** | Fuji testnet deployed · Mainnet C-Chain read-only beta live, with no attestations issued there yet · issuance on mainnet planned, no date committed |
| **Tests** | More than 400, passing in CI (186 for the contracts) |
| **Repo** | https://github.com/kumplyprotocol/Kumply |
| **Live** | https://kumply.xyz (site, documentation and the demo KYC flow on Fuji) |

---

## 1. The Problem

LatAm financial institutions face a structural blocker to adopting Web3: **regulatory uncertainty around counterparty identity**. A bank cannot interact with an EVM address without knowing who controls it. An enterprise cannot route a stablecoin payment without confirming the recipient passed KYC. A tokenization platform cannot list assets to qualified investors without verifying accreditation.

Today the workarounds are all bad:

- **Off-chain whitelists** - sit outside the chain, require trust in a centralized issuer, and don't compose with smart contracts.
- **Per-DApp KYC** - every protocol re-onboards the same user, fragmenting compliance data and creating duplicate AML risk for institutions.
- **Wrapped permissioned chains** (e.g. Quorum, Hyperledger) - break composability with the wider DeFi ecosystem and lock institutions into walled gardens.

There is also a legal cost that compounds. Under Mexico's LFPDPPP, every party that decides to collect and store identity documents takes on its own data-protection obligations - so each of the workarounds above doesn't merely add friction, it duplicates a standing exposure across every counterparty in the flow. An attestation layer inverts this: the *proof* goes on-chain and public, the *documents* stay with a single independent processor.

### 1.1 Demand thesis - what we can and cannot evidence

We state this plainly, because a grant reader will find it anyway: **KUMPLY is pre-revenue. We have no users, no signed counterparties, and no production KYC has run with an institutional client.** The argument above is *structural* - the regulatory and cost conditions that make this layer necessary - and structural arguments are not proof of committed demand.

What we can point to that is not our own claim:

- **Regulatory.** LFPDPPP puts obligations on whoever decides to collect and use personal data. We read it as applying to us and to any integrator that keeps documents. That is our own reading of the law; a written legal opinion is still pending.
- **Ecosystem.** Avalanche's [LatAm Institutional Hackathon](https://build.avax.network/events/8a8ee2e9-d91d-4087-adba-c1221b72e407) (May 2026) was organized around institutional challenges defined by **Arkangeles** and **Bankaool**, with Legal & Compliance mentorship from Ledger Leaders Week. That is the ecosystem sourcing institutional deployment paths for this region - a signal that belongs to Avalanche, not to us. *(KUMPLY participated; we did not place.)*
- **Cost structure.** Per-DApp KYC re-charges the same verification for the same user at every protocol they touch. The unit cost is knowable from public identity-provider pricing, and it repeats. That repetition is the market.

Converting this into named design partners is a dated deliverable, not an assumption - see milestone **M0** in §7.

## 2. The Solution

KUMPLY has **two layers on Avalanche**, one live and one planned:

### Layer 1 - AttestationStore on C-Chain (live, deployed)
A smart contract that stores KYC/KYB/KYA attestations on Avalanche C-Chain, written by an authorized verifier. Each attestation is a tuple `(address, tier, issue time, expiry, issuer)`. Five tiers map to real-world verification depth:

| Tier | Type | Use Case |
|---|---|---|
| 1 | Basic KYC | Wallet onboarding, low-risk DeFi |
| 2 | Standard KYC | Stablecoin payments, peer-to-peer transfers |
| 3 | Enhanced KYC | Lending, derivatives, tokenized assets |
| 4 | Business / KYB | Institutional accounts, validators |
| 5 | Agent / KYA | Autonomous AI agents and bots |

Tiers 1 to 3 are a ladder for people. Tier 4 (business) and Tier 5 (agent) are separate categories, not higher levels.

DApps call `verify()` and compare the tier by category. That read is free. The sample `ComplianceGate` contract enforces a minimum tier before a protected action; the deployed ones still use the old single ladder, so a business or an agent passes them too. `AttestationStore` also has an optional paid read, `checkCompliance()`, whose fee is 0 today. Only an address with `VERIFIER_ROLE` can write. On Fuji that is KUMPLY's verifier; on mainnet nobody holds the role yet.

### Layer 2 - KUMPLY Compliance L1 (planned, chain registered on Fuji)
A dedicated Avalanche L1 (Subnet-EVM, chainId 43210), not activated yet. Once activated it is designed to be **open to all 5 tiers as users**, with KYB gating only at the security layer:

| Role on the L1 | Tier requirement | Why |
|---|---|---|
| **Validators** (block producers) | Tier 4 (KYB) | When the L1 is activated, verified businesses would provide network security. None are committed yet |
| **Contract deployers** | Tier 4 (KYB) | When the L1 is activated, every deployed contract would have a verified, accountable deployer |
| **Transactors** (gas payers) | Any tier 0-5 | Retail KYC users, institutional accounts, and autonomous agents all transact freely |
| **Attestation readers** | Open | Public, free, permissionless |

The validator set is governed by `KumplyValidatorSetManager.sol`, our ACP-99-compliant ValidatorSetManager that requires an attestation of Tier 4 (KYB) or higher on validator registration and lets anyone permissionlessly purge a validator whose attestation expired or was revoked (not automatic: someone has to call it). A fix that restricts registration to exactly Tier 4 is already in the code and ships with the manager's redeploy before the L1 is activated. The L1 is not activated yet. DApps deployed on the L1 would use tier-aware `ComplianceGate` contracts to admit Tier-1 retail users into peer-to-peer flows, Tier-3 enhanced-KYC users into lending markets, Tier-4 institutional accounts into qualified pools, and Tier-5 autonomous agents into agentic DeFi.

That combination is the design goal: an L1 whose **security** is gated by on-chain compliance attestations *and* whose **applications** can tier-gate user actions without forcing the network into a permissioned walled garden. Avalanche's Evergreen L1s already permission validators at the chain level; KUMPLY's design does it with attestations checked in contract code. Once activated, a company could run a validator knowing that every other validator had to show a KYB attestation when it registered, while users at every tier transact freely.

## 3. Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER / DApp                              │
└────────────────┬──────────────────────────┬─────────────────────┘
                 │                          │
        Verify KYC tier              Check counterparty
                 │                          │
                 ▼                          ▼
   ┌──────────────────────┐    ┌────────────────────────┐
   │   Sumsub WebSDK      │    │   ComplianceGate.sol    │
   │  (off-chain KYC)     │    │  (DApp-side gateway)    │
   └─────────┬────────────┘    └──────────┬──────────────┘
             │ webhook                     │ verify(addr)
             ▼                             ▼
   ┌─────────────────────────────────────────────────────┐
   │            AttestationStore.sol  (C-Chain)          │
   │   (tier · expiry · issuer · revocation status)      │
   └─────────────────────┬───────────────────────────────┘
                         │ KYB Tier-4 gate
                         ▼
   ┌─────────────────────────────────────────────────────┐
   │      KumplyValidatorSetManager.sol  (ACP-99)        │
   │   Two-phase Warp lifecycle: initiate → P-Chain ack  │
   └─────────────────────┬───────────────────────────────┘
                         │ sendWarpMessage (ACP-30)
                         ▼
   ┌─────────────────────────────────────────────────────┐
   │       Avalanche P-Chain  (ACP-77 L1 manager)        │
   └─────────────────────┬───────────────────────────────┘
                         │ ConvertSubnetToL1Tx /
                         │ RegisterL1ValidatorTx
                         ▼
   ┌─────────────────────────────────────────────────────┐
   │     KUMPLY Compliance L1  (Subnet-EVM, planned)     │
   │   KYB-only validators & deployers · open transact   │
   │   Tier-aware ComplianceGate on every L1 DApp        │
   │   KMP gas · ICM-mirrored AttestationStore (planned) │
   └─────────────────────────────────────────────────────┘
```

**Post-quantum signatures (Fuji only, December 2026).** After an attestation is issued on Fuji, the issuer also publishes an ML-DSA-65 signature (NIST FIPS 204) over that record in `PqKeyRegistry`, where its public key is registered. The signature is checked in the browser or with the SDK, not on-chain: C-Chain has no native ML-DSA verification. It adds no personal data; every signed field is already public in `AttestationStore`. On 14 December 2026 the author of Ava Labs' proposed ML-DSA precompile merged one of these Fuji signatures into its test vectors ([ava-labs/libevm#335](https://github.com/ava-labs/libevm/pull/335)), on his work branch; the precompile is experimental and not active on C-Chain or Fuji. On 22 December 2026 we tested the other side, who may issue: on the test L1 of [Quill](https://quill.avalanche.com), Ava Labs' post-quantum signing for Safe multisigs, a Safe that needs an ordinary and an ML-DSA-87 signature issued and revoked an attestation on an unchanged `AttestationStore` ([test and limits](examples/quill-safe)). It is our own test; the live contracts are not administered this way today.

**Standards the design follows.** The contract tests cover ACP-99 and the Avalanche codec:

- **ACP-30** - Avalanche Warp × EVM (WarpMessenger precompile at `0x05`)
- **ACP-77** - Reinventing Subnets (continuous fee L1 validators)
- **ACP-99** - ValidatorSetManager contract (two-phase init/complete flow)
- **ACP-103** - Dynamic fees on the P-Chain (roadmap, after the L1 is activated)
- **Avalanche codec** - bit-exact `RegisterL1ValidatorMessage`, `L1ValidatorRegistrationMessage`, `L1ValidatorWeightMessage`, `SubnetToL1ConversionMessage` (re-implemented in the test harness for round-trip validation)

## 4. Why This Matters for Avalanche

What KUMPLY adds, and what is still only a design:

1. **🤖 KYA - Know Your Agent** - Tier 5 is designed to verify autonomous AI agents and bots before they touch capital on-chain. As agentic DeFi grows (LangChain-style on-chain agents, autonomous market makers, AI portfolio managers), protocols need a way to distinguish trusted, bounded agents from anonymous scripts. KUMPLY's focus is agent verification tied to a KYB-verified owner, inside the same attestation system as KYC and KYB. Section 4.1 below details the design.
2. **A network with known validators (planned)** - the KYB-gated L1, once activated, is meant to let a company run infrastructure where every validator showed a KYB attestation. This is designed against the regulatory constraints described in §1, not against requirements gathered from named institutions - we have not yet run that discovery, and M0 (§7.1) is where we do.
3. **Open to retail users, not just institutions** - In the L1 design, verified people (Tiers 1–3) transact freely, businesses (Tier 4) can deploy contracts and validate, and agents (Tier 5) operate within declared limits. Compliance composes at the application layer via `ComplianceGate`, not by walling off the chain.
4. **Composable with existing Avalanche DeFi** - a C-Chain contract can call `verify()` and set its own rule in a few lines, for example a pool only for verified companies or a lending market only for verified people.
5. **Cross-L1 reads via ICM (planned)** - the goal is that an attestation issued on C-Chain can be read from another Avalanche L1 through Interchain Messaging. It is not built yet.
6. **An open-source ACP-99 manager** - `KumplyValidatorSetManager.sol` is public and tested, and other L1 builders can reuse it. It is deployed on Fuji, not initialized, and has no validators.

### 4.1 KYA - Know Your Agent (Tier 5)

> **Terminology note:** "KYA" is KUMPLY's own tier name. It's unrelated to [KYA-OS](https://github.com/decentralized-identity/kya-os-mcp) (Know Your Agent Operating System), the DIF-governed identity protocol for MCP agents that donated its spec to DIF TAAWG in 2026 — same acronym, different standard, no shared code or governance.

Autonomous agents present a verification problem that **classic KYC cannot solve**. An AI agent doesn't have a passport. A bot doesn't have a tax ID. But protocols still need to know: *"Can this address transact $50K of stablecoin in my pool? Is the entity behind it accountable? Does this agent have permission to do what it's trying to do?"*

KUMPLY Tier 5 (KYA) is designed as a structured attestation specifically for autonomous actors. Today only the tier itself exists on-chain (tier and expiry in `AttestationStore`); the fields below are the planned `AgentRegistry.sol` design:

| KYA Field | What it captures | Verified by |
|---|---|---|
| **Model fingerprint** | Hash of model weights (open models) or pinned API endpoint + version (closed models) | KUMPLY attestor |
| **Owner attestation** | EVM address of the Tier-4 (KYB) business declared as the agent's owner | On-chain proof of Tier-4 |
| **Behavior bounds** | Max tx/day, max value/tx, allowed contract allowlist, allowed assets, time-of-day windows | Owner-declared, immutable until reissued |
| **Provenance** | Training data jurisdiction, ToS hash, behavior policy URI | Owner-declared, IPFS-pinned |
| **Liveness signal** | Heartbeat oracle from the agent's runtime (proves it's still operating) | Off-chain runtime → on-chain timestamp |

DApps gate agent actions through an extended `ComplianceGate`:
```solidity
require(agentRegistry.canExecute(msg.sender, action, value), "AGENT_BOUND_EXCEEDED");
```

The goal is agents with declared limits: a market-making bot would operate inside them, and counterparties would know which verified business stands behind it. The attestation identifies that business; it does not decide who is legally liable.

**Why this lands on Avalanche specifically:** Avalanche's sub-second finality and low fees suit agents that transact often. An ACP-77 L1 would let us run a chain optimized for agent throughput separately from the broader institutional chain.

**Tier 5 exists in `AttestationStore.sol` today, and the KYC webhook maps a Sumsub level named `agent-kya` to it; that level is not configured in Sumsub yet.** The `AgentRegistry.sol` extension is planned, with no date committed yet.

## 5. Business Model - Software-Only, B2B

KUMPLY is designed to operate as **infrastructure software**, not as a financial institution. We do not custody funds, exchange fiat or crypto, or sell any token. A formal legal opinion is planned before any fee is activated on mainnet.

**Free reads. Verification is the product.** Integrators call `verify()` for free, with no subscription, on Fuji and Mainnet C-Chain. It is a view function that never touches the fee settings, so reads are free by contract design, not only by policy. Revenue sits on the issuance side:

| Stream | Customer | Pricing | Status |
|---|---|---|---|
| **Issuance fee** | Businesses (Tier 4, KYB) and agent owners (Tier 5, KYA) | Fee per verified business or agent, paid by the owner, covering the identity-provider check and review | Planned for M3. No fee is active today |
| **Service plans** | Integrators that depend on KUMPLY in production | Optional: support and response times, priority issuance for their users, revocation alerts. Billed off-chain; nothing in the contracts gates reads | Planned |
| **L1 gas (KMP)** | DApps deploying on the KUMPLY L1 | Native gas fees on L1 transactions | Planned, after L1 activation |
| **Verifier-as-a-Service** | KYC providers wanting on-chain distribution | License + revenue share | Planned |

Why issuance and not reads: the identity-provider check is the real cost, and it happens once. After that, the attestation is readable by every Avalanche DApp the user touches at no charge, so no integrator pays again for a check that was already done.

## 6. Token: KMP

KMP is the **native gas token of the KUMPLY Compliance L1**. Its role is strictly utility - paying for computation and storage on the L1. KMP is not:

- not designed as a security or as e-money; its legal classification is pending a written legal opinion
- not staked for validator rewards (under ACP-77, L1 validators pay a continuous fee in AVAX on the P-Chain; they are not paid from it)
- not listed on any DEX, AMM, or CEX
- not sold to the public

Testnet (Fuji) genesis allocation: **1,000,000,000 KMP, 100% to the KUMPLY operator wallet** for testnet faucet, demo grants, and validator gas top-ups. **Mainnet allocation is explicitly deferred** until: (a) on-chain traction is demonstrated, (b) institutional validator agreements are formalized, and (c) there is a written Mexican legal opinion on the software-only design. The same commitment is written in the comments of [`contracts/l1/genesis.json`](contracts/l1/genesis.json). The genesis registered on Fuji is the version without comments, so it is not on-chain.

## 7. Roadmap

| Quarter | Milestone | Status |
|---|---|---|
| **Q1 2026** | AttestationStore + ComplianceGate deployed and verified on Fuji | ✅ Done |
| **Q2 2026** | ACP-99 ValidatorSetManager refactor · 110 contract tests passing · litepaper published | ✅ Done |
| **Q2 2026** | KUMPLY Compliance L1 chain registered on Fuji (validator activation pending) · Sumsub integration end-to-end · institutional demo presented | ✅ Done |
| **Q3 2026** | Mainnet C-Chain read-only beta: `AttestationStore` + `ComplianceGate` deployed with query fee = 0, free SDK reads | ✅ Done |
| **Q4 2026** | Mainnet contracts redeployed with a 2-of-3 Safe as admin and a capped read fee that waits 7 days (22 December) · post-quantum issuer signatures on Fuji · CLI and MCP server published · terms of service and regulatory position published | ✅ Done |
| **2027, no date committed** (moved from 2026) | Written Mexican legal opinion · corporate structure final · full privacy notice · third-party smart-contract audit · Verifier-as-a-Service program · **AttestationStoreL1.sol** (ICM-mirrored attestation read on the L1, sub-second tier lookups for L1-native DApps) · **AgentRegistry.sol** (KYA Tier-5 extension with model fingerprint, behavior bounds, liveness oracle) · agentic-DeFi pilot DApp | 📋 Planned |
| **After that, no date committed** | Full mainnet: issuance fees enabled on C-Chain (reads stay free) · KUMPLY L1 mainnet (KMP genesis re-defined by governance) · first three institutional validators · live attestations for a first institutional partner's customers · live KYA attestations for at least one autonomous-agent DeFi protocol on the L1 · cross-L1 attestation propagation demo across 3 Avalanche L1s | 📋 Planned |
| **Later** | Multi-jurisdiction tier expansion (Colombia, Brazil, Chile) · stablecoin partnership · ICTT KMP↔AVAX bridge (if governance approves) | 📋 Planned |

### 7.1 M0 - Demand validation (weeks 1–2, $0)

The weakest part of this project is unproven demand (§1.1), so closing it is the first milestone rather than a hoped-for side effect - and it is the one milestone that runs whether or not any grant is awarded, because it costs nothing but sequencing.

**Scope:** 5 structured interviews with Avalanche L1 operators, on-chain payment platforms, and identity/KYC providers serving LatAm. The question is not "will you buy" but "how do you resolve counterparty identity today, and what does it cost you."

**Deliverable:** a published findings document with attributable quotes, and either (a) 2 confirmed pilot integrators - Avalanche builders or startups willing to test `ComplianceGate` or the SDK, KUMPLY's actual near-term buyer, not necessarily a regulated institution - or (b) a documented decision to re-target the ideal customer profile. Outcome (b) is a valid result, not a failure - it is cheaper to learn it in week two than in month six. Outcome (a)'s integrators are the candidates for M4's pilot integrations - the demand-validation and proof-of-concept work share one pipeline, not two.

**Status (24 December 2026):** M0 is already producing signal, not just plans. A technical pilot with an external infrastructure team ran live on Fuji on Sep 30, 2026 (gas sponsorship gated by KUMPLY attestations, details at [kumply.xyz/pitch](https://kumply.xyz/pitch)). Nothing is signed yet, and the findings document is not published yet. A separate early conversation closed with a clear "not yet": no real funds at stake today, revisit once third parties can publish paid agents on the platform. That answer is itself real-time M0 evidence, not a setback.

## 8. Team & Traction

- **Two co-founders.** Giovanny Amador - Engineering Lead: smart contracts, L1, SDK and infrastructure (authorship visible in the public commit history); also a hackathon winner outside Avalanche - ETH Uruguay 2025, 1st place at ETH Mexico Monterrey (Creator Economies track), 3rd place Arbitrum Innovation track. Monserrat Mendoza - Dev Lead: frontend UX/UI and backend developer; also a hackathon winner outside Avalanche - ETH Uruguay 2025. Both are Team1 Network Collaborators (accepted July 2026).
- **Bus factor.** Most shipped code still runs through one founder today (Giovanny - every commit attributable to him, verifiable in the repo's public history). Monserrat reviews and merges: as of December 24, 2026, 63 of the 107 merged pull requests were merged from the M0nsxx account. On code, Monserrat has shipped one fix so far (commit `49177e0`, address validation before `readContract`), with a [home page redesign](https://github.com/kumplyprotocol/Kumply/pull/112) in review. An outside contributor (not on the team) has also had three pull requests merged, each closing a "good first issue": [an ESLint fix](https://github.com/kumplyprotocol/Kumply/pull/24), [removal of an unused config file and image](https://github.com/kumplyprotocol/Kumply/pull/25) and a pure `meetsTierRequirement()` helper in the SDK, with tests, that follows the tier rule ([PR #26](https://github.com/kumplyprotocol/Kumply/pull/26)). That is one outside contributor with three PRs, not a contributor community.
- **Code:** monorepo with pnpm workspaces - contracts, SDK, CLI, MCP server, API, site - full test suite, CI on every pull request and push to `main` (GitHub Actions, 5 jobs).
- **Go-to-market:** targeting Mexican digital banks, venture funds and LatAm enterprises. No commercial agreements are signed to date; a partner is named only with their written permission.
- **Open source:** Apache 2.0 licensed (express patent grant, no trademark license), public GitHub, no proprietary lock-in.
- **Public commitment:** admin roles on the deployed contracts move to a 3-of-5 multisig before any fee is activated on Mainnet C-Chain (part of M3's cold-key treasury). As a first step, since 22 December 2026 the admin of the two mainnet contracts is a Safe that needs 2 signatures out of 3; KMP mainnet genesis defined by community governance; quarterly treasury transparency reports once a fee is active.

## 9. Grant Programs & Funding Asks

We applied to the Team1 Mini Grants program in September 2026 and have no decision yet. The other two are options for later; nothing is agreed with either.

| Program | Amount | Use of funds |
|---|---|---|
| **Team1 Mini-Grant** | $10,000 USD, modular | Five milestones, fundable in tranches: **M0 ($0)** demand validation - 5 structured interviews with published findings, runs regardless of funding and is not a disbursement gate (§7.1) · **M1 ($2,000)** security hardening of `AttestationStore` + `ComplianceGate` (Slither, Aderyn, fuzzing, threat model) plus failure detection and alerting on the issuance path · **M2 ($3,000)** Mexican legal entity incorporated (a hard prerequisite for Sumsub's production tier), Sumsub production activated, first real KYC on-chain - includes a ring-fenced reserve against the pending Enterprise quote for Tier-4 KYB; anything left over moves to M1's security work, with the program's approval · **M3 ($2,000)** issuance fee activation on Mainnet C-Chain (reads stay free), written Mexican fintech legal opinion, IMPI trademark, cold-key treasury · **M4 ($3,000)** Fuji L1 validator activation, ICM integration, 2 integration pilots. $5,000 funds M1–M2; $7,000 adds M3; $10,000 completes M4. Excludes formal L1 audit. Full itemisation at [kumply.xyz/pitch](https://kumply.xyz/pitch). |
| **Avalanche Retro9000** (C-Chain, future round) | Retroactive | Bringing KUMPLY to mainnet as compliance infrastructure: institutional validator-set bootstrap and formal smart-contract audit |
| **Blizzard Fund** | Seed round, terms TBD | Operating runway 12 months (legal, audits, BD) and engineering hires |

Capital efficiency is core: reads are view calls that any Avalanche RPC serves, so KUMPLY's operating cost scales with issuance, which is also where revenue sits.

## 10. What Sets Us Apart

Four bets, none proven yet:

1. **KYA tied to verified owners.** Agent identity is an active space: Kite AI's Agent Passport runs on its own Avalanche L1, and DIF's KYA-OS covers related ground for MCP agents. KUMPLY's focus is narrower: agent verification tied to a KYB-verified owner, inside one attestation system shared with KYC and KYB. The Tier-5 attestation exists in `AttestationStore.sol` today; the `AgentRegistry.sol` extension and the reference DApp integration are next (no date committed yet).
2. **Network effects on compliance data.** Every additional institution that trusts KUMPLY attestations makes the next institution's onboarding decision easier. If one integrator accepts an attestation, the next one can reuse it without asking the user for documents again. The same would hold for agents. We have no production integrators today.
3. **A software-only design.** The software-only design - no custody, no exchange, no transmission of funds - is intended to keep KUMPLY outside regulated financial activity, and to be reviewed country by country as we expand. A written Mexican legal opinion is still pending; we make no legal determination ahead of it.
4. **An open-source ACP-99 manager with a KYB check.** Other L1s that want known validators can reuse ours instead of writing their own.

## 11. Resources

| | |
|---|---|
| **Live demo** | https://kumply.xyz/verify |
| **Repository** | https://github.com/kumplyprotocol/Kumply |
| **Mainnet AttestationStore** (C-Chain, beta) | https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596 |
| **Mainnet ComplianceGate** (C-Chain, beta) | https://snowtrace.io/address/0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601 |
| **Safe, admin of both mainnet contracts** (2 of 3) | https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50 |
| **Snowtrace AttestationStore** | https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD |
| **Snowtrace ComplianceGate** | https://testnet.snowtrace.io/address/0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF |
| **Snowtrace ValidatorSetManager** | https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64 |
| **L1 Subnet ID** | `2buHAwNvaybnQ6vQYRS4TeXizZhAo33bhpnonAJu21CKYLZoST` |
| **L1 Blockchain ID** | `2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b` |
| **L1 RPC URL** | None yet: available after activation |
| **IdentityLinkRegistry** (Fuji) | https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc |
| **PqKeyRegistry** (Fuji) | https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87 |
| **Tests CI status** | https://github.com/kumplyprotocol/Kumply/actions |
| **Twitter / X** | [@kumplyavax](https://x.com/kumplyavax) |
| **Contact** | hello@kumply.xyz |

---

**Disclaimers.** This litepaper is informational. KUMPLY is independent and not endorsed by Ava Labs, Inc. AVALANCHE® is a trademark of Ava Labs, Inc. KMP is the L1's gas token and is not offered for sale and is not meant as an investment. No representation is made about future market value. Forward-looking statements (roadmap, partnerships, traction) are subject to change. A written legal opinion is still pending; no fee is turned on before it.
