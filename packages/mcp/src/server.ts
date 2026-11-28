import { createRequire } from "node:module";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  KumplyClient,
  DEPLOYMENTS,
  FUJI_CONFIG,
  MAINNET_CONFIG,
  TIER_DEFINITIONS,
  meetsTierRequirement,
} from "@kumply/sdk";
import type { AttestationResult, TierRequirement } from "@kumply/sdk";

/** Networks this server reads from. The KUMPLY L1 is left out until it is activated. */
export type Network = "mainnet" | "fuji";

/** The read-only subset of KumplyClient this server uses. Nothing here signs or writes. */
export interface ReadClient {
  verify(address: string): Promise<AttestationResult>;
  getAttestation(address: string): Promise<{ verifier: string } | null>;
  getTotalAttestations(): Promise<number>;
  getVerificationFee(): Promise<bigint>;
}

export type ClientFactory = (network: Network, rpcUrl?: string) => ReadClient;

export const defaultClientFactory: ClientFactory = (network, rpcUrl) =>
  new KumplyClient({
    network,
    rpcUrl,
    contractAddress: DEPLOYMENTS[network].attestationStore,
  });

export interface ServerOptions {
  /** Network used when a tool call does not pass one. Default: mainnet. */
  defaultNetwork?: Network;
  /** Optional RPC endpoint override, applied to every read. */
  rpcUrl?: string;
  /** Injected for tests. Defaults to a real KumplyClient per network. */
  clientFactory?: ClientFactory;
}

const require = createRequire(import.meta.url);
const VERSION = (require("../package.json") as { version: string }).version;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true } as const;

const TIER_RULES =
  "Tiers 1-3 are a ladder for people (Basic, Standard, Enhanced). Tier 4 (business, KYB) and Tier 5 " +
  "(AI agent, KYA) are separate categories, not higher levels: a business or an agent never passes a person check. " +
  "Attestations are public on-chain data (address, tier, timestamps, verifier); they are not private and not a token.";

const addressSchema = z
  .string()
  .regex(/^0x[0-9a-fA-F]{40}$/, "must be a 0x-prefixed 20-byte EVM address")
  .describe("EVM address to look up. For ERC-4337 smart accounts, pass the smart account itself, not its owner EOA.");

const networkSchema = z
  .enum(["mainnet", "fuji"])
  .optional()
  .describe("Avalanche C-Chain network. mainnet is the real network; fuji is the testnet with test data.");

function categoryOf(tier: number): "person" | "business" | "agent" | "none" {
  if (tier >= 1 && tier <= 3) return "person";
  if (tier === 4) return "business";
  if (tier === 5) return "agent";
  return "none";
}

function isoOrNull(seconds: number): string | null {
  return seconds > 0 ? new Date(seconds * 1000).toISOString() : null;
}

function json(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}

function failure(err: unknown) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: err instanceof Error ? err.message : String(err) }],
  };
}

export function createServer(options: ServerOptions = {}): McpServer {
  const factory = options.clientFactory ?? defaultClientFactory;
  const defaultNetwork: Network = options.defaultNetwork ?? "mainnet";
  const clients = new Map<Network, ReadClient>();
  const clientFor = (network: Network): ReadClient => {
    let client = clients.get(network);
    if (!client) {
      client = factory(network, options.rpcUrl);
      clients.set(network, client);
    }
    return client;
  };

  async function lookup(address: string, network: Network) {
    const config = network === "mainnet" ? MAINNET_CONFIG : FUJI_CONFIG;
    const client = clientFor(network);
    const result = await client.verify(address);
    const attestation = result.verified ? await client.getAttestation(address) : null;
    return {
      network,
      chainId: config.chainId,
      address,
      verified: result.verified,
      tier: result.tier,
      tierName: result.verified ? TIER_DEFINITIONS.find((t) => t.tier === result.tier)?.name ?? null : null,
      category: result.verified ? categoryOf(result.tier) : "none",
      issuedAt: isoOrNull(result.timestamp),
      expiresAt: isoOrNull(result.expiry),
      verifier: attestation?.verifier ?? null,
    };
  }

  const server = new McpServer({ name: "kumply", version: VERSION });

  server.registerTool(
    "verify_address",
    {
      title: "Look up a KUMPLY attestation",
      description:
        "Read the KUMPLY attestation for an address on Avalanche C-Chain: whether it is verified, its tier and " +
        "category, issue and expiry dates, and the verifier. verified=false means never issued, expired or revoked " +
        "(the three are indistinguishable). " +
        TIER_RULES,
      inputSchema: { address: addressSchema, network: networkSchema },
      annotations: READ_ONLY,
    },
    async ({ address, network }) => {
      try {
        return json(await lookup(address, network ?? defaultNetwork));
      } catch (err) {
        return failure(err);
      }
    }
  );

  server.registerTool(
    "check_requirement",
    {
      title: "Check an address against a KUMPLY requirement",
      description:
        "Answer yes or no: does this address hold a valid KUMPLY attestation that meets the requirement? " +
        "requirement=person needs min_level 1-3 and passes for a person at that level or higher. " +
        "requirement=business passes only for Tier 4. requirement=agent passes only for Tier 5. " +
        TIER_RULES,
      inputSchema: {
        address: addressSchema,
        requirement: z.enum(["person", "business", "agent"]).describe("Which category the address must belong to."),
        min_level: z
          .number()
          .int()
          .min(1)
          .max(3)
          .optional()
          .describe("Required for requirement=person: minimum KYC level, 1 Basic, 2 Standard, 3 Enhanced."),
        network: networkSchema,
      },
      annotations: READ_ONLY,
    },
    async ({ address, requirement, min_level, network }) => {
      let req: TierRequirement;
      if (requirement === "person") {
        if (min_level === undefined) return failure("min_level (1, 2 or 3) is required when requirement is person.");
        req = { kind: "person", minLevel: min_level as 1 | 2 | 3 };
      } else {
        if (min_level !== undefined) return failure("min_level only applies when requirement is person.");
        req = { kind: requirement };
      }
      try {
        const found = await lookup(address, network ?? defaultNetwork);
        const passes = found.verified && meetsTierRequirement(found.tier, req);
        return json({ ...found, requirement: req, passes });
      } catch (err) {
        return failure(err);
      }
    }
  );

  server.registerTool(
    "network_stats",
    {
      title: "KUMPLY network stats",
      description:
        "Total attestations ever issued on a network and the current per-read verification fee in wei (0 means reads are free).",
      inputSchema: { network: networkSchema },
      annotations: READ_ONLY,
    },
    async ({ network }) => {
      const net = network ?? defaultNetwork;
      try {
        const client = clientFor(net);
        const [total, fee] = await Promise.all([client.getTotalAttestations(), client.getVerificationFee()]);
        const config = net === "mainnet" ? MAINNET_CONFIG : FUJI_CONFIG;
        return json({ network: net, chainId: config.chainId, totalAttestations: total, verificationFeeWei: fee.toString() });
      } catch (err) {
        return failure(err);
      }
    }
  );

  server.registerTool(
    "list_tiers",
    {
      title: "List KUMPLY tiers",
      description: "The five KUMPLY tiers, their category and the checks each one requires. " + TIER_RULES,
      inputSchema: {},
      annotations: { ...READ_ONLY, openWorldHint: false },
    },
    async () => json(TIER_DEFINITIONS.map((t) => ({ ...t, category: categoryOf(t.tier) })))
  );

  server.registerTool(
    "get_deployments",
    {
      title: "KUMPLY contract addresses",
      description: "The source-verified KUMPLY contract addresses on Avalanche mainnet and Fuji that this server reads from.",
      inputSchema: {},
      annotations: { ...READ_ONLY, openWorldHint: false },
    },
    async () => json(DEPLOYMENTS)
  );

  return server;
}
