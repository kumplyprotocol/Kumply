import type { NetworkConfig, TierConfig } from "./types";
import type { PqIssuerKeyMap } from "./pq";

/** AVAX uses 18 decimal places (same as ETH wei). Divide by this to convert wei → AVAX. */
export const AVAX_DECIMALS = 18n;

/** Avalanche Fuji testnet configuration */
export const FUJI_CONFIG: NetworkConfig = {
  chainId: 43113,
  rpcUrl: "https://api.avax-test.network/ext/bc/C/rpc",
  name: "Avalanche Fuji Testnet",
  explorerUrl: "https://testnet.snowtrace.io",
};

/** Avalanche mainnet configuration */
export const MAINNET_CONFIG: NetworkConfig = {
  chainId: 43114,
  rpcUrl: "https://api.avax.network/ext/bc/C/rpc",
  name: "Avalanche Mainnet",
  explorerUrl: "https://snowtrace.io",
  live: true,
  symbol: "AVAX",
};

/**
 * KUMPLY Compliance L1 — chain registered on Fuji; validator activation pending.
 *
 * Custom Avalanche L1 designed so only KYB-verified institutions (banks, funds, ...)
 * can validate. Built per ACP-77 (Reinventing Subnets) and ACP-99 (ValidatorSetManager).
 * See {@link https://build.avax.network/docs/acps/77-reinventing-subnets ACP-77}
 * and {@link https://build.avax.network/docs/acps/99-validatorsetmanager-contract ACP-99}.
 */
export const KUMPLY_L1_CONFIG: NetworkConfig = {
  chainId: 43210,
  rpcUrl: "https://subnets.avax.network/2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b/rpc",
  name: "KUMPLY Compliance L1",
  explorerUrl: "https://testnet.avascan.info/blockchain/2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b",
  // Not converted to an L1 yet: no validators, and the public RPC answers HTTP 405.
  live: false,
  symbol: "KMP",
};

/**
 * Tier constants matching the smart contract (1–5).
 *
 * @example
 * ```typescript
 * import { TIER } from "@kumply/sdk";
 * await client.hasTier(address, TIER.KYB); // true if tier >= 4
 * ```
 */
export const TIER = {
  BASIC: 1,
  STANDARD: 2,
  ENHANCED: 3,
  KYB: 4,
  KYA: 5,
} as const;

/**
 * Official KUMPLY deployments — source-verified on Snowtrace.
 *
 * Mainnet C-Chain runs as a read-only beta with `verificationFee = 0`.
 * Fuji hosts the full suite, including the automated Sumsub KYC flow.
 */
export const DEPLOYMENTS = {
  mainnet: {
    attestationStore: "0xa116261Ed3a848A9E1cd34923D5A0442D1455F71",
    complianceGate: "0x01BEEA13A485c7bAD58f926E345325e9e3773bEe",
  },
  fuji: {
    attestationStore: "0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD",
    complianceGate: "0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF",
    validatorSetManager: "0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64",
    /** Multi-address identity linking (Fuji only). Pass as `identityLinkRegistryAddress`. */
    identityLinkRegistry: "0x5853e1582Adb38301DF87b415f481A2d37c79DAc",
  },
} as const;

/**
 * Pinned post-quantum (ML-DSA-65) keys of KUMPLY's attestation issuers, by verifier address.
 *
 * A signature only counts as valid when it comes from the key pinned here for the exact
 * verifier that issued the record. The on-chain PqKeyRegistry is the public cross-check;
 * pinning is what stops a new verifier, added later by whoever controls the admin key, from
 * bringing its own key. Changing or rotating a key means a new SDK release and an update to
 * the list published on kumply.xyz. Empty until the first issuer key is registered on Fuji.
 */
export const PQ_ISSUER_KEYS: { fuji: PqIssuerKeyMap } = {
  fuji: {},
};

/** PqKeyRegistry address per network. `null` until it is deployed (Fuji only). */
export const PQ_KEY_REGISTRY: { fuji: string | null } = {
  fuji: null,
};

/** KYC tier definitions matching the smart contract */
export const TIER_DEFINITIONS: TierConfig[] = [
  {
    tier: 1,
    name: "Basic",
    description: "Email + phone verification",
    requiredChecks: ["email", "phone"],
  },
  {
    tier: 2,
    name: "Standard",
    description: "Government ID + liveness detection",
    requiredChecks: ["email", "phone", "governmentId", "liveness"],
  },
  {
    tier: 3,
    name: "Enhanced",
    description: "Proof of address + source of funds",
    requiredChecks: ["email", "phone", "governmentId", "liveness", "proofOfAddress", "sourceOfFunds"],
  },
  {
    tier: 4,
    name: "Business",
    description: "KYB — Company registration + UBO disclosure",
    requiredChecks: ["companyRegistration", "uboDisclosure", "directorId", "proofOfAddress"],
  },
  {
    tier: 5,
    name: "Agent",
    description: "KYA — Know Your Agent bot verification",
    requiredChecks: ["botRegistration", "developerIdentity", "smartContractAudit"],
  },
];
