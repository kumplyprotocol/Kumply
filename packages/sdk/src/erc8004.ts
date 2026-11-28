/**
 * Read-only bridge between ERC-8004 ("Trustless Agents") and KUMPLY attestations.
 *
 * ERC-8004's Identity Registry gives each agent an ERC-721 token: the token owner is the agent's
 * owner, and the reserved `agentWallet` is the address the agent uses, proven with an EIP-712 or
 * ERC-1271 signature. ERC-8004 does not say whether that owner or wallet passed KYC, KYB or KYA.
 * KUMPLY attestations answer exactly that, so reading both side by side tells a contract or an app
 * whether a registered agent has a verified principal behind it.
 *
 * Nothing here writes, signs or holds keys. It also does not limit what an agent can do: spending
 * limits and mandates are enforced by the protocol the agent calls, or by the agent's smart account.
 */
import { TIER } from "./constants";

/**
 * ERC-8004 reference deployments on Avalanche, from github.com/erc-8004/erc-8004-contracts.
 * Checked on-chain (contract code present, `name()` = "AgentIdentity") on 2026-11-28.
 */
export const ERC8004_DEPLOYMENTS = {
  mainnet: {
    identityRegistry: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
    reputationRegistry: "0x8004BAa17C55a88189AE136b182e5fdA19dE9b63",
  },
  fuji: {
    identityRegistry: "0x8004A818BFB912233c491871b3d84c89A494BD9e",
    reputationRegistry: "0x8004B663056A597Dffe9eCcC1965A193B7388713",
  },
} as const;

/** The two ERC-8004 Identity Registry reads this SDK uses. */
export const ERC8004_IDENTITY_ABI = [
  {
    inputs: [{ name: "tokenId", type: "uint256" }],
    name: "ownerOf",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "agentId", type: "uint256" }],
    name: "getAgentWallet",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export type KumplyCategory = "person" | "business" | "agent" | "none";

/** Category of a tier number: 1-3 person, 4 business, 5 agent, anything else none. */
export function categoryOfTier(tier: number): KumplyCategory {
  if (tier >= TIER.BASIC && tier <= TIER.ENHANCED) return "person";
  if (tier === TIER.KYB) return "business";
  if (tier === TIER.KYA) return "agent";
  return "none";
}

/** KUMPLY's view of one address. `verified` false means never issued, expired or revoked. */
export interface AttestedParty {
  address: string;
  verified: boolean;
  tier: number;
  category: KumplyCategory;
  /** UNIX seconds, 0 when not verified. */
  expiry: number;
}

export interface Erc8004AgentCheck {
  agentId: bigint;
  identityRegistry: string;
  /** The ERC-721 owner of the agent token: the agent's principal under ERC-8004. */
  owner: AttestedParty;
  /** The agent's verified wallet in ERC-8004, or null when it is unset (zero address). */
  agentWallet: AttestedParty | null;
  /** The owner holds a valid KUMPLY attestation as a person (tiers 1-3) or a business (tier 4). */
  principalVerified: boolean;
  /** The owner holds a valid KUMPLY business (KYB, tier 4) attestation. */
  principalIsVerifiedBusiness: boolean;
  /** The agentWallet holds a valid KUMPLY agent (KYA, tier 5) attestation. */
  walletIsVerifiedAgent: boolean;
}
