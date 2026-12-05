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
 * the list published on kumply.xyz.
 */
export const PQ_ISSUER_KEYS: { fuji: PqIssuerKeyMap } = {
  fuji: {
    // KUMPLY's Fuji verifier. Registered in PqKeyRegistry by tx
    // 0x6a6eeb9ffa81b7368d31c6da70fd2acfbede5ef54d86b6a3101d0dff8428840a.
    "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076": {
      keyId: "0x0df1f6f31bd0dda86a74871e674c597d5c2fde4d403223c734466b69eb55a7fa",
      publicKey:
        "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",
    },
  },
};

/** PqKeyRegistry address per network (Fuji only). Source-verified on Snowtrace. */
export const PQ_KEY_REGISTRY: { fuji: string | null } = {
  fuji: "0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87",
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
