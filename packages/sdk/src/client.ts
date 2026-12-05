import { createPublicClient, http, defineChain, isAddress, type PublicClient, type Chain } from "viem";
import { avalancheFuji, avalanche } from "viem/chains";
import type {
  AttestationResult,
  Attestation,
  TierConfig,
  KumplyClientOptions,
  KumplyNetwork,
  LinkedIdentity,
} from "./types";
import { ATTESTATION_STORE_ABI, IDENTITY_LINK_REGISTRY_ABI, PQ_KEY_REGISTRY_ABI } from "./contracts";
import { FUJI_CONFIG, MAINNET_CONFIG, KUMPLY_L1_CONFIG, TIER_DEFINITIONS, TIER, PQ_ISSUER_KEYS, PQ_KEY_REGISTRY } from "./constants";
import { getPublishedPqSignature } from "./pq-chain";
import {
  evaluatePqAttestation,
  type PqAttestationBundle,
  type PqAttestationCheck,
  type PqIssuerKeyMap,
} from "./pq";
import { meetsTierRequirement } from "./tier";
import { buildLinkRequestTypedData, type LinkRequestTypedData } from "./link";
import {
  ERC8004_DEPLOYMENTS,
  ERC8004_IDENTITY_ABI,
  categoryOfTier,
  type AttestedParty,
  type Erc8004AgentCheck,
} from "./erc8004";

/**
 * Viem chain definition for the KUMPLY Compliance L1 (Deploy-Ready).
 * Resolved from {@link KUMPLY_L1_CONFIG} at runtime.
 */
const kumplyL1Chain: Chain = defineChain({
  id: KUMPLY_L1_CONFIG.chainId,
  name: KUMPLY_L1_CONFIG.name,
  nativeCurrency: { name: "KMP", symbol: "KMP", decimals: 18 },
  rpcUrls: {
    default: { http: [KUMPLY_L1_CONFIG.rpcUrl] },
    public: { http: [KUMPLY_L1_CONFIG.rpcUrl] },
  },
  blockExplorers: {
    default: { name: "KUMPLY Explorer", url: KUMPLY_L1_CONFIG.explorerUrl },
  },
  testnet: false,
});

/**
 * KumplyClient — Main SDK entry point for interacting with KUMPLY smart contracts.
 *
 * @example
 * ```typescript
 * import { KumplyClient, DEPLOYMENTS, TIER } from '@kumply/sdk';
 *
 * const client = new KumplyClient({
 *   network: 'mainnet',
 *   contractAddress: DEPLOYMENTS.mainnet.attestationStore,
 * });
 * const result = await client.verify('0x...');
 * console.log(result.verified); // true
 * ```
 */
export class KumplyClient {
  /** Underlying viem client — exposed for advanced use (custom reads, logs). */
  readonly publicClient: PublicClient;
  /** AttestationStore address this client reads from. */
  readonly contractAddress: `0x${string}`;
  /** IdentityLinkRegistry address this client reads from (Fuji only), if provided. */
  readonly identityLinkRegistryAddress?: `0x${string}`;
  /** Network this client is connected to. */
  readonly network: KumplyNetwork;
  private chain: Chain;

  constructor(options: KumplyClientOptions) {
    let config;
    if (options.network === "mainnet") {
      config = MAINNET_CONFIG;
      this.chain = avalanche;
      this.network = "mainnet";
    } else if (options.network === "kumply-l1") {
      if (!KUMPLY_L1_CONFIG.live && !options.rpcUrl) {
        throw new Error(
          '@kumply/sdk: network "kumply-l1" is not active yet (the L1 has not been converted and its public RPC does not serve requests). Use "fuji" or "mainnet", or pass rpcUrl to point at your own node.'
        );
      }
      config = KUMPLY_L1_CONFIG;
      this.chain = kumplyL1Chain;
      this.network = "kumply-l1";
    } else {
      config = FUJI_CONFIG;
      this.chain = avalancheFuji;
      this.network = "fuji";
    }

    this.publicClient = createPublicClient({
      chain: this.chain,
      transport: http(options.rpcUrl || config.rpcUrl),
    });


    if (!options.contractAddress) {
      throw new Error('@kumply/sdk: contractAddress is required. Deploy AttestationStore first or pass the deployed address.');
    }
    this.contractAddress = options.contractAddress as `0x${string}`;

    if (options.identityLinkRegistryAddress) {
      if (!isAddress(options.identityLinkRegistryAddress)) {
        throw new Error(`@kumply/sdk: "${options.identityLinkRegistryAddress}" is not a valid identityLinkRegistryAddress.`);
      }
      this.identityLinkRegistryAddress = options.identityLinkRegistryAddress as `0x${string}`;
    }
  }

  /** Chain ID of the connected network (43113 Fuji · 43114 Mainnet · 43210 KUMPLY L1). */
  get chainId(): number {
    return this.chain.id;
  }

  /**
   * Validate that a string is a well-formed EVM address before it's used in
   * a contract call. Throws a clear `@kumply/sdk` error naming the bad input
   * instead of letting an unvalidated string reach `readContract`, where
   * viem or the RPC would otherwise throw an opaque low-level error.
   */
  private assertAddress(address: string): asserts address is `0x${string}` {
    if (!isAddress(address)) {
      throw new Error(`@kumply/sdk: "${address}" is not a valid address.`);
    }
  }

  /** Throws if this client wasn't constructed with an identityLinkRegistryAddress. */
  private requireIdentityLinkRegistryAddress(): `0x${string}` {
    if (!this.identityLinkRegistryAddress) {
      throw new Error(
        "@kumply/sdk: identityLinkRegistryAddress was not provided to this client. Pass it in KumplyClientOptions."
      );
    }
    return this.identityLinkRegistryAddress;
  }

  /**
   * Verify the attestation status for a given address (free `view` read; works while the
   * contract is paused).
   *
   * `verified` is already `false` when the attestation is expired, revoked, or never issued,
   * and in that case `tier`, `timestamp` and `expiry` are all `0` — there is no need to compare
   * `expiry` against the current time yourself. The three cases are indistinguishable here.
   *
   * For smart accounts (ERC-4337), pass the exact address that signs or is sponsored — the
   * smart account itself, not its owner EOA.
   *
   * @param address - The wallet address to verify
   * @returns `{ verified, tier, timestamp, expiry }` — `timestamp` is the issuance time and
   *          `expiry` the expiration time, both in UNIX seconds
   */
  async verify(address: string): Promise<AttestationResult> {
    this.assertAddress(address);

    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "verify",
      args: [address],
    });

    const [verified, tier, timestamp, expiry] = result as [boolean, number, bigint, bigint];

    return {
      verified,
      tier: Number(tier),
      timestamp: Number(timestamp),
      expiry: Number(expiry),
    };
  }

  /**
   * Get full attestation details for an address, including the issuing `verifier`.
   * @param address - The wallet address to query
   * @returns Full attestation data, or `null` if none exists, it was revoked, or it has expired
   *          (same validity rule as {@link verify}). `timestamp`/`expiry` are UNIX seconds.
   */
  async getAttestation(address: string): Promise<Attestation | null> {
    this.assertAddress(address);

    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "attestations",
      args: [address],
    });

    const [verified, tier, timestamp, expiry, verifier] = result as [
      boolean,
      number,
      bigint,
      bigint,
      `0x${string}`,
    ];

    // The raw `attestations` mapping keeps `verified = true` after expiry, so apply the same
    // validity rule the contract's verify() uses: unexpired only.
    if (!verified || Number(expiry) <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      subject: address,
      verified,
      tier: Number(tier),
      timestamp: Number(timestamp),
      expiry: Number(expiry),
      verifier,
    };
  }

  /**
   * Checks the post-quantum (ML-DSA-65) signature of an attestation, off-chain.
   *
   * Read `attestation` first: `expired` or `none` means the record is not active, whatever
   * `pq` says. `pq` is `valid` only when the verifier's pinned key (see {@link PQ_ISSUER_KEYS})
   * signed this exact record and, if `pqKeyRegistryAddress` is given, that key is the first one
   * the verifier registered on-chain.
   *
   * Fuji only for now. Needs Node >= 20.19 or a bundler (ML-DSA is loaded on first use).
   *
   * @param address - Attested address
   * @param bundle - The signature to check, or null for none. Leave it `undefined` and pass
   *   `pqKeyRegistryAddress` to read the last one the verifier published on-chain.
   * @param options.issuerKeys - Override the pinned keys (tests, self-hosted issuers)
   * @param options.pqKeyRegistryAddress - PqKeyRegistry to read from and cross-check the key against
   *   (defaults to the Fuji deployment)
   */
  async checkPqAttestation(
    address: string,
    bundle: PqAttestationBundle | null | undefined,
    options: { issuerKeys?: PqIssuerKeyMap; pqKeyRegistryAddress?: string } = {}
  ): Promise<PqAttestationCheck> {
    this.assertAddress(address);
    if (this.network !== "fuji" && !options.issuerKeys) {
      throw new Error("@kumply/sdk: post-quantum checks are only set up on Fuji. Pass issuerKeys to use them elsewhere.");
    }

    const raw = (await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "attestations",
      args: [address],
    })) as [boolean, number, bigint, bigint, `0x${string}`];
    const record = { verified: raw[0], tier: Number(raw[1]), timestamp: raw[2], expiry: raw[3], verifier: raw[4] };

    // On Fuji the deployed registry is the default; pass pqKeyRegistryAddress to override it.
    const registry = options.pqKeyRegistryAddress ?? (this.network === "fuji" ? PQ_KEY_REGISTRY.fuji ?? undefined : undefined);
    let publishedDigest: `0x${string}` | undefined;
    if (bundle === undefined && registry && record.verified) {
      this.assertAddress(registry);
      const published = await getPublishedPqSignature(this.publicClient, registry, record.verifier, address);
      bundle = published;
      publishedDigest = published?.digest;
    }

    let registryFirstKeyId: `0x${string}` | null | undefined;
    if (registry && record.verified && bundle) {
      this.assertAddress(registry);
      const [keyId] = (await this.publicClient.readContract({
        address: registry,
        abi: PQ_KEY_REGISTRY_ABI,
        functionName: "firstKeyOf",
        args: [record.verifier],
      })) as readonly [`0x${string}`, bigint];
      registryFirstKeyId = /^0x0{64}$/.test(keyId) ? null : keyId;
    }

    return evaluatePqAttestation({
      chainId: this.chainId,
      attestationStore: this.contractAddress,
      subject: address,
      record,
      bundle,
      issuerKeys: options.issuerKeys ?? PQ_ISSUER_KEYS.fuji,
      registryFirstKeyId,
      publishedDigest,
    });
  }

  /**
   * Check if an address is verified (any tier).
   * @param address - The wallet address to check
   * @returns True if the address has a valid, non-expired attestation
   */
  async isVerified(address: string): Promise<boolean> {
    const result = await this.verify(address);
    return result.verified;
  }

  /**
   * Check if an address holds a valid attestation at or above the given tier number.
   * @param address - The wallet address to check
   * @param tier - Minimum tier number
   * @returns True if verified and tier >= the requested tier
   *
   * @deprecated Compares tiers as a single ladder, so a Tier 5 agent passes
   * `hasTier(address, TIER.KYB)` and a Tier 4 business passes a Tier 2 person check.
   * Tiers 1-3 are a ladder for people; Tier 4 (business, KYB) and Tier 5 (agent, KYA)
   * are separate categories. Use {@link isPersonAtLeast}, {@link isBusiness} or
   * {@link isAgent} instead. Behavior is unchanged for backward compatibility.
   */
  async hasTier(address: string, tier: number): Promise<boolean> {
    const result = await this.verify(address);
    return result.verified && result.tier >= tier;
  }

  /**
   * Check if an address is a verified person at or above a KYC level.
   * Tiers 1-3 form a ladder for people (Basic < Standard < Enhanced). Businesses
   * (Tier 4) and agents (Tier 5) are separate categories and never satisfy this check.
   * @param address - The wallet address to check
   * @param level - Minimum person level: 1 (Basic), 2 (Standard) or 3 (Enhanced)
   * @returns True if verified with a tier between `level` and 3
   *
   * @example
   * ```typescript
   * import { TIER } from "@kumply/sdk";
   * const canDeposit = await client.isPersonAtLeast("0x...", TIER.STANDARD); // Tier 2 or 3
   * ```
   */
  async isPersonAtLeast(address: string, level: number): Promise<boolean> {
    if (!Number.isInteger(level) || level < TIER.BASIC || level > TIER.ENHANCED) {
      throw new Error(
        `@kumply/sdk: person level must be 1, 2 or 3 (got ${level}). Use isBusiness() for Tier 4 and isAgent() for Tier 5.`
      );
    }
    const result = await this.verify(address);
    return result.verified && meetsTierRequirement(result.tier, { kind: "person", minLevel: level as 1 | 2 | 3 });
  }

  /**
   * Check if an address is a verified business (exactly Tier 4, KYB).
   * @param address - The wallet address to check
   */
  async isBusiness(address: string): Promise<boolean> {
    const result = await this.verify(address);
    return result.verified && meetsTierRequirement(result.tier, { kind: "business" });
  }

  /**
   * Check if an address is a verified agent (exactly Tier 5, KYA).
   * @param address - The wallet address to check
   */
  async isAgent(address: string): Promise<boolean> {
    const result = await this.verify(address);
    return result.verified && meetsTierRequirement(result.tier, { kind: "agent" });
  }

  /**
   * Check an agent registered under ERC-8004 against KUMPLY attestations: is its owner (the
   * principal) a verified person or business, and is its agentWallet a verified agent (tier 5)?
   * Read-only. Uses the ERC-8004 reference Identity Registry for this client's network unless
   * `identityRegistry` is given.
   *
   * KUMPLY answers who is behind the agent. It does not limit what the agent can do.
   *
   * @example
   * ```typescript
   * const check = await client.checkErc8004Agent(374n);
   * if (check.principalIsVerifiedBusiness && check.walletIsVerifiedAgent) {
   *   // a KYA-attested agent wallet owned by a KYB-attested business
   * }
   * ```
   */
  async checkErc8004Agent(agentId: bigint | number, options: { identityRegistry?: string } = {}): Promise<Erc8004AgentCheck> {
    const id = BigInt(agentId);
    if (id < 0n) throw new Error(`@kumply/sdk: agentId must be a non-negative integer (got ${agentId}).`);
    let registry = options.identityRegistry;
    if (!registry) {
      if (this.network === "kumply-l1") {
        throw new Error("@kumply/sdk: no ERC-8004 deployment is known for kumply-l1. Pass options.identityRegistry.");
      }
      registry = ERC8004_DEPLOYMENTS[this.network].identityRegistry;
    }
    this.assertAddress(registry);

    let ownerAddress: string;
    try {
      ownerAddress = (await this.publicClient.readContract({
        address: registry,
        abi: ERC8004_IDENTITY_ABI,
        functionName: "ownerOf",
        args: [id],
      })) as string;
    } catch {
      throw new Error(`@kumply/sdk: ERC-8004 agent ${id} not found in ${registry}.`);
    }
    const walletAddress = (await this.publicClient.readContract({
      address: registry,
      abi: ERC8004_IDENTITY_ABI,
      functionName: "getAgentWallet",
      args: [id],
    })) as string;
    const hasWallet = walletAddress.toLowerCase() !== "0x0000000000000000000000000000000000000000";

    const describe = async (address: string): Promise<AttestedParty> => {
      const r = await this.verify(address);
      return {
        address,
        verified: r.verified,
        tier: r.tier,
        category: r.verified ? categoryOfTier(r.tier) : "none",
        expiry: r.expiry,
      };
    };
    const [owner, agentWallet] = await Promise.all([
      describe(ownerAddress),
      hasWallet ? describe(walletAddress) : Promise.resolve(null),
    ]);

    return {
      agentId: id,
      identityRegistry: registry,
      owner,
      agentWallet,
      principalVerified: owner.verified && (owner.category === "person" || owner.category === "business"),
      principalIsVerifiedBusiness: owner.verified && owner.category === "business",
      walletIsVerifiedAgent: !!agentWallet && agentWallet.verified && agentWallet.category === "agent",
    };
  }

  /**
   * Get the configuration for a specific tier.
   * @param tier - The tier number (1-5)
   * @returns Tier configuration from on-chain data
   */
  async getTierConfig(tier: number): Promise<TierConfig> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "getTier",
      args: [tier],
    });

    const [name, description] = result as [string, string];
    const tierDef = TIER_DEFINITIONS.find((t) => t.tier === tier);

    return {
      tier,
      name,
      description,
      requiredChecks: tierDef?.requiredChecks || [],
    };
  }

  /**
   * List all available tiers with their configurations.
   * @returns Array of all tier configurations
   */
  async listTiers(): Promise<TierConfig[]> {
    return TIER_DEFINITIONS;
  }

  /**
   * Get the total number of attestations ever issued.
   * @returns Total attestation count
   */
  async getTotalAttestations(): Promise<number> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "totalAttestations",
    });

    return Number(result);
  }

  /**
   * Get the current per-call read fee for the "Verify Once" model.
   * @returns Fee in wei (0n means free)
   */
  async getVerificationFee(): Promise<bigint> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "verificationFee",
    });
    return result as bigint;
  }

  /**
   * Get the cumulative fees collected by the Kumply protocol.
   * @returns Total fees collected in wei (historical, not current balance)
   */
  async getTotalFeesCollected(): Promise<bigint> {
    const result = await this.publicClient.readContract({
      address: this.contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: "totalFeesCollected",
    });
    return result as bigint;
  }

  // ──────────────────────────────────────────────────────────────────
  //  IdentityLinkRegistry (Fuji only) — requires identityLinkRegistryAddress
  // ──────────────────────────────────────────────────────────────────

  /**
   * Resolve an address to its link group's canonical root (itself if never linked).
   * @param address - The wallet address to resolve
   */
  async canonicalOf(address: string): Promise<string> {
    this.assertAddress(address);
    const registryAddress = this.requireIdentityLinkRegistryAddress();

    const result = await this.publicClient.readContract({
      address: registryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: "canonicalOf",
      args: [address],
    });
    return result as string;
  }

  /**
   * Check whether an address currently participates in a link group (root or member).
   * @param address - The wallet address to check
   */
  async isLinked(address: string): Promise<boolean> {
    this.assertAddress(address);
    const registryAddress = this.requireIdentityLinkRegistryAddress();

    const result = await this.publicClient.readContract({
      address: registryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: "isLinked",
      args: [address],
    });
    return result as boolean;
  }

  /**
   * Get the active linked-member count for an address's group root.
   * @param address - Any address in the group (root or member)
   */
  async groupSizeOf(address: string): Promise<number> {
    this.assertAddress(address);
    const registryAddress = this.requireIdentityLinkRegistryAddress();

    const result = await this.publicClient.readContract({
      address: registryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: "groupSizeOf",
      args: [address],
    });
    return Number(result);
  }

  /**
   * Get the current replay-protection nonce for an address — needed to construct a
   * LinkRequest for signing (see IdentityLinkRegistry.linkAddress).
   * @param address - The wallet address to query
   */
  async getLinkNonce(address: string): Promise<bigint> {
    this.assertAddress(address);
    const registryAddress = this.requireIdentityLinkRegistryAddress();

    const result = await this.publicClient.readContract({
      address: registryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: "nonces",
      args: [address],
    });
    return result as bigint;
  }

  /**
   * Read both registry nonces and build the EIP-712 LinkRequest that both wallets must sign.
   * Each wallet signs the returned object as-is: an EOA with `signTypedData`, a smart account
   * through its own SDK (checked on-chain with ERC-1271, so it must already be deployed).
   * @param oldAddress - Address that already holds a valid attestation
   * @param newAddress - Address to link to that identity
   * @param validForSeconds - How long the signatures stay valid. Default 15 minutes.
   */
  async prepareLinkRequest(
    oldAddress: string,
    newAddress: string,
    validForSeconds = 15 * 60
  ): Promise<LinkRequestTypedData> {
    this.assertAddress(oldAddress);
    this.assertAddress(newAddress);
    if (oldAddress.toLowerCase() === newAddress.toLowerCase()) {
      throw new Error("@kumply/sdk: oldAddress and newAddress must be different.");
    }
    if (!Number.isInteger(validForSeconds) || validForSeconds <= 0) {
      throw new Error(`@kumply/sdk: validForSeconds must be a positive integer (got ${validForSeconds}).`);
    }
    const registryAddress = this.requireIdentityLinkRegistryAddress();
    const [oldNonce, newNonce] = await Promise.all([this.getLinkNonce(oldAddress), this.getLinkNonce(newAddress)]);
    return buildLinkRequestTypedData({
      chainId: this.chainId,
      registryAddress,
      message: {
        oldAddress,
        newAddress,
        oldNonce,
        newNonce,
        deadline: BigInt(Math.floor(Date.now() / 1000) + validForSeconds),
      },
    });
  }

  /**
   * Get an address's resolved link group: its canonical root and current member count.
   * @param address - The wallet address to query
   */
  async getLinkedIdentity(address: string): Promise<LinkedIdentity> {
    const [canonical, groupSize] = await Promise.all([
      this.canonicalOf(address),
      this.groupSizeOf(address),
    ]);
    return { canonical, groupSize };
  }

  /**
   * Enumerate every address currently linked in an address's group, root first.
   * Returns an empty array if the address isn't part of any link group. Reads the registry's
   * on-chain `membersOf()` list in one call: no event-log scan, which public RPCs cap to small
   * block ranges (Fuji's public endpoint allows 100 blocks per eth_getLogs).
   * @param address - Any address in the group (root or member)
   */
  async getLinkedAddresses(address: string): Promise<string[]> {
    this.assertAddress(address);
    const registryAddress = this.requireIdentityLinkRegistryAddress();

    const linked = await this.isLinked(address);
    if (!linked) return [];
    const root = await this.canonicalOf(address);

    const members = (await this.publicClient.readContract({
      address: registryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: "membersOf",
      args: [root as `0x${string}`],
    })) as readonly string[];

    return [root, ...members];
  }
}
