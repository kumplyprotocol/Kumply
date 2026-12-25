# Changelog

## 1.7.2 - 2026-12-24

### Fixed
- `ATTESTATION_STORE_ABI` matches the contract deployed on mainnet since 1.7.1, where a read fee is capped and takes 7 days to change. Added `proposeVerificationFee`, `applyVerificationFee`, `cancelVerificationFeeChange`, `MAX_VERIFICATION_FEE`, `FEE_CHANGE_DELAY`, `pendingVerificationFee`, `pendingFeeEffectiveAt`, `totalFeesWithdrawn`, `withdrawableFees` and their two events, which exist only on mainnet, plus the fee errors.
- `setVerificationFee` stays in the ABI for the Fuji deployment, which still has it. Mainnet does not.
- The README said mainnet attestations were issued manually. None has been issued there.

No change to `KumplyClient`: every read works the same on both networks.

## 1.7.1 - 2026-12-22

### Changed
- `DEPLOYMENTS.mainnet` points to the contracts redeployed on Avalanche C-Chain, whose admin is a Safe that needs 2 signatures out of 3: `attestationStore` `0xe796e3dF685Fd9C813948aC6f993597a198B9596`, `complianceGate` `0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601`. The earlier mainnet contracts never held an attestation. Fuji is unchanged.

## 1.7.0 - 2026-12-05

### Added
- Post-quantum signatures on attestations (Fuji only, off-chain check). An issuer can add a second signature, ML-DSA-65 (NIST FIPS 204, pure, empty context), over the statement `kumply-attest-v1:<sha256 hex>`, where the hash covers `abi.encode(string "kumply-attest-v1", uint256 chainId, address attestationStore, address subject, uint32 tier, uint64 issuedAt, uint64 expiresAt, address verifier)`. Every field is already public in AttestationStore.
  - `checkPqAttestation(address, bundle, { issuerKeys?, pqKeyRegistryAddress? })`: returns `attestation` (`active` / `expired` / `none`) and `pq` (`valid` / `stale` / `unsigned` / `unrecognized-key` / `invalid-signature` / `not-applicable`). Read `attestation` first: a valid signature does not mean the record is still active.
  - Pure helpers: `pqAttestationStatement`, `pqAttestationDigest`, `encodePqAttestation`, `pqKeyId`, `verifyPqSignature`, `evaluatePqAttestation`, plus issuer-side `pqKeygen` and `signPqAttestation`.
  - `PQ_ISSUER_KEYS`: pinned issuer keys by verifier address (Fuji: KUMPLY's verifier). `PQ_KEY_REGISTRY`: PqKeyRegistry address per network (Fuji only). `PQ_KEY_REGISTRY_ABI` for the on-chain first-key registry.

- `publishPqAttestation()`: issuer side. Reads the mined record, signs it, and publishes the signature through `PqKeyRegistry.publishSignature`. Never throws, so issuance never depends on it. Both issuing routes use it.
- `PqAttestationBundle.digest` (optional): the digest published with the signature. `GET /api/attestation/:address/pq` returns it, and when present a signature for an earlier version of the record reads `stale` instead of `invalid-signature`.
- `getPublishedPqSignature()`: reads the last signature a verifier published about a subject (one view call, one single-block getLogs). `checkPqAttestation` uses it when no bundle is passed.

### Notes
- Avalanche C-Chain has no native ML-DSA verification, so nothing here checks the signature on-chain.
- ML-DSA comes from `@noble/post-quantum`, loaded on first use. Post-quantum methods need Node >= 20.19 (or a bundler); every other method works as before.

## 1.6.0 - 2026-11-28

### Added
- `checkErc8004Agent(agentId, { identityRegistry? })`: reads an ERC-8004 agent's owner and `agentWallet` from the Identity Registry and checks both against KUMPLY attestations. Returns `principalVerified`, `principalIsVerifiedBusiness`, `walletIsVerifiedAgent` and the details of each party. Read-only.
- `ERC8004_DEPLOYMENTS`: ERC-8004 reference Identity and Reputation registries on Avalanche mainnet and Fuji.
- `ERC8004_IDENTITY_ABI`, `categoryOfTier()`.

## 1.5.0 - 2026-11-28

### Added
- Multi-address identity linking on Fuji (`IdentityLinkRegistry`, `DEPLOYMENTS.fuji.identityLinkRegistry`). Pass `identityLinkRegistryAddress` to `KumplyClient` to use:
  - `canonicalOf`, `isLinked`, `groupSizeOf`, `getLinkNonce`, `getLinkedIdentity`, `getLinkedAddresses` (reads the contract's `membersOf()`, no event-log scan).
  - `prepareLinkRequest(oldAddress, newAddress, validForSeconds?)`: reads both nonces and returns the EIP-712 `LinkRequest` both wallets sign.
  - `buildLinkRequestTypedData()` and `LINK_REQUEST_TYPES`: the same payload, built without network calls.
- `IDENTITY_LINK_REGISTRY_ABI`.

### Notes
- An EOA (MetaMask, Core, a Privy embedded wallet) signs the request with `signTypedData`. A smart account (0xGasless, a Privy smart wallet, a Safe) signs through its own SDK and is checked on-chain with ERC-1271, so it must already be deployed. A counterfactual account's ERC-6492 signature is not accepted.
- Linking is Fuji only. Nothing changes on mainnet.

## 1.4.1 - 2026-11-12

### Docs
- README: quick start runs against Fuji (where attestations exist today); new "How a wallet gets an attestation" section (the SDK only reads; Fuji attestations come from kumply.xyz/verify, mainnet ones are manual); documents `getTierConfig()` and `listTiers()`, which were public but undocumented.
- No code changes.

## 1.4.0 - 2026-11-12

### Packaging
- The npm package now ships `LICENSE`, `NOTICE` and `CHANGELOG.md`.
- `homepage` points to kumply.xyz/developers and `repository.directory` is set, so npm links resolve to `packages/sdk`.

### Added
- `meetsTierRequirement(tier, req)`: pure helper to test whether a tier number satisfies a `TierRequirement` (`{ kind: "person", minLevel: 1 | 2 | 3 }`, `{ kind: "business" }`, or `{ kind: "agent" }`). Useful when you already have a tier number (e.g. from `verify()` or cached verification records) without making an RPC call.
- `TierRequirement`: type descriptor for tier requirement specifications.

## 1.3.0 - 2026-09-30

### Added
- `isPersonAtLeast(address, level)`: a verified person whose tier is between `level` and 3 (`level` is 1, 2 or 3). Tier 4 and 5 never pass. Throws for any other `level`.
- `isBusiness(address)`: exactly Tier 4 (KYB).
- `isAgent(address)`: exactly Tier 5 (KYA).

### Deprecated
- `hasTier(address, tier)`. It compares tiers as one ladder, so a Tier 5 agent passes `hasTier(x, TIER.KYB)`. Its behavior is unchanged; use the three methods above.

### Docs
- Tier rule: 1-3 are a ladder for people; 4 (business) and 5 (agent) are separate categories. Never gate with a bare `tier >= X`.
- The Solidity example uses `onlyPersonAtLeast` / `onlyBusiness` / `onlyAgent` instead of `tier >= requiredTier`.
- The deployed `ComplianceGate` contracts (Fuji and Mainnet C-Chain, `requiredTier = 2`) still use the ladder.

## 1.2.0 - 2026-09-30

### Changed
- **`network: "kumply-l1"` now throws a clear `@kumply/sdk` error at construction** while the KUMPLY Compliance L1 is not active, unless you pass your own `rpcUrl` (for example a local devnet). Before, the constructor succeeded and every call failed later with an opaque transport error, because the L1 isn't converted yet and its public RPC answers HTTP 405. If you build a `kumply-l1` client without `rpcUrl`, catch the error or switch to `"fuji"`/`"mainnet"`.
- **`KUMPLY_L1_CONFIG.live` is now `false`.** It said `true` even though the L1 has no validators.

### Docs
- **Paymasters and ERC-7562:** don't call `verify()` inside `validatePaymasterUserOp`. It reads `block.timestamp`, which ERC-7562 (rule OP-011) blocks during validation. Read `attestations(sender)` instead and return `expiry` as `validUntil`. See kumply.xyz/developers#paymasters.
- **KUMPLY Compliance L1 marked not active:** it is registered on Fuji but not converted, has no validators, and its RPC does not serve requests.
- **Validator gate described as deployed:** Tier 4 (KYB) or higher. A fix that restricts it to exactly Tier 4 is in the code and ships with the manager's redeploy before activation.

## 1.1.3 - 2026-09-29

### Fixed
- **`getAttestation()` now returns `null` for expired attestations.** Previously it read the raw
  `attestations` mapping, which keeps `verified = true` after expiry, so an expired attestation
  came back as a valid-looking record. It now applies the same rule as the contract's `verify()`
  (valid only while `expiry` is in the future). `verify()`, `isVerified()` and `hasTier()` are
  unchanged. If you relied on reading expired records through `getAttestation()`, read
  `attestations(address)` directly via `client.publicClient` instead.
- `DEPLOYMENTS.fuji.validatorSetManager` now points to the live `0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64`.
  1.1.2 still shipped the superseded `0x7Dc03c4Af8a604E602A0237eb2f6868B95097333`.

### Docs
- Documented `verify()` semantics: `timestamp` is issuance time and `expiry` is expiration time (UNIX
  seconds); `verified` is `false` for expired, revoked, or never-issued addresses with all other
  fields `0`; it is a free `view` call and works while the contract is paused.
- Added a note on smart accounts (ERC-4337): attest and query the exact address that signs or is sponsored.
- Removed a redundant `exp > block.timestamp` check from the Solidity example.
