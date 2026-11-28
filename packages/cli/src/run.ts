import { parseArgs } from "node:util";
import {
  KumplyClient,
  DEPLOYMENTS,
  FUJI_CONFIG,
  MAINNET_CONFIG,
  TIER_DEFINITIONS,
  meetsTierRequirement,
} from "@kumply/sdk";
import type { AttestationResult, TierRequirement } from "@kumply/sdk";

/** Networks this CLI reads from. The KUMPLY L1 is left out until it is activated. */
export type Network = "mainnet" | "fuji";

/** The read-only subset of KumplyClient this CLI uses. Nothing here signs or writes. */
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

export interface RunResult {
  /** 0 = ok (or requirement met), 1 = requirement not met, 2 = usage or network error */
  code: number;
  stdout: string;
  stderr: string;
}

export const HELP = `kumply - read KUMPLY attestations on Avalanche (read-only, no keys)

Usage:
  kumply verify <address>        Show the attestation for an address
  kumply check <address> <req>   Exit 0 if the address meets the requirement, 1 if not
  kumply stats                   Total attestations issued and current read fee
  kumply tiers                   List the five tiers and what each one requires
  kumply deployments             List the contract addresses this tool reads from

Requirement for "check" (pick exactly one):
  --person <1|2|3>   A verified person at this KYC level or higher (Tiers 1-3)
  --business         A verified business (Tier 4, KYB)
  --agent            A verified AI agent (Tier 5, KYA)

Options:
  -n, --network <mainnet|fuji>   Default: mainnet
      --rpc <url>                Use your own RPC endpoint
      --json                     Print JSON instead of text
  -h, --help                     Show this help
  -v, --version                  Show the version

Tiers 1-3 are a ladder for people. Tier 4 (business) and Tier 5 (agent) are
separate categories, so a business or an agent never passes a person check.
Attestations are public on-chain data: address, tier, timestamps, verifier.
`;

type Category = "person" | "business" | "agent" | "none";

export function categoryOf(tier: number): Category {
  if (tier >= 1 && tier <= 3) return "person";
  if (tier === 4) return "business";
  if (tier === 5) return "agent";
  return "none";
}

function tierName(tier: number): string | null {
  return TIER_DEFINITIONS.find((t) => t.tier === tier)?.name ?? null;
}

function isoOrNull(seconds: number): string | null {
  return seconds > 0 ? new Date(seconds * 1000).toISOString() : null;
}

function networkConfig(network: Network) {
  return network === "mainnet" ? MAINNET_CONFIG : FUJI_CONFIG;
}

function describeRequirement(req: TierRequirement): string {
  if (req.kind === "person") return `a person at level ${req.minLevel} or higher (Tier ${req.minLevel}-3)`;
  if (req.kind === "business") return "a business (Tier 4, KYB)";
  return "an agent (Tier 5, KYA)";
}

function readVersion(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require("../package.json") as { version: string }).version;
  } catch {
    return "unknown";
  }
}

function usage(message: string): RunResult {
  return { code: 2, stdout: "", stderr: `kumply: ${message}\nRun "kumply --help" for usage.` };
}

function parseRequirement(values: {
  person?: string;
  business?: boolean;
  agent?: boolean;
}): TierRequirement | string {
  const picked = [values.person !== undefined, values.business === true, values.agent === true].filter(Boolean).length;
  if (picked !== 1) return "check needs exactly one of --person <1|2|3>, --business or --agent";
  if (values.business) return { kind: "business" };
  if (values.agent) return { kind: "agent" };
  const level = Number(values.person);
  if (!Number.isInteger(level) || level < 1 || level > 3) {
    return `--person must be 1, 2 or 3 (got "${values.person}"). Use --business for Tier 4 and --agent for Tier 5.`;
  }
  return { kind: "person", minLevel: level as 1 | 2 | 3 };
}

export async function run(argv: string[], factory: ClientFactory = defaultClientFactory): Promise<RunResult> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        network: { type: "string", short: "n" },
        rpc: { type: "string" },
        json: { type: "boolean" },
        person: { type: "string" },
        business: { type: "boolean" },
        agent: { type: "boolean" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
    });
  } catch (err) {
    return usage(err instanceof Error ? err.message : String(err));
  }

  const { values, positionals } = parsed;
  if (values.version) return { code: 0, stdout: readVersion(), stderr: "" };
  const [command, ...rest] = positionals;
  if (values.help || !command || command === "help") return { code: 0, stdout: HELP, stderr: "" };

  const network = (values.network ?? "mainnet") as string;
  if (network !== "mainnet" && network !== "fuji") {
    return usage(`unknown network "${network}". Use mainnet or fuji.`);
  }
  const json = values.json === true;
  const config = networkConfig(network);

  if (command === "tiers") {
    if (json) return { code: 0, stdout: JSON.stringify(TIER_DEFINITIONS, null, 2), stderr: "" };
    const lines = TIER_DEFINITIONS.map(
      (t) => `Tier ${t.tier}  ${t.name.padEnd(9)} ${categoryOf(t.tier).padEnd(9)} ${t.description}`
    );
    return { code: 0, stdout: lines.join("\n"), stderr: "" };
  }

  if (command === "deployments") {
    if (json) return { code: 0, stdout: JSON.stringify(DEPLOYMENTS, null, 2), stderr: "" };
    const lines: string[] = [];
    for (const [net, contracts] of Object.entries(DEPLOYMENTS)) {
      lines.push(`${net}:`);
      for (const [name, address] of Object.entries(contracts)) lines.push(`  ${name.padEnd(20)} ${address}`);
    }
    return { code: 0, stdout: lines.join("\n"), stderr: "" };
  }

  if (command !== "verify" && command !== "check" && command !== "stats") {
    return usage(`unknown command "${command}"`);
  }

  let client: ReadClient;
  try {
    client = factory(network, values.rpc);
  } catch (err) {
    return usage(err instanceof Error ? err.message : String(err));
  }

  try {
    if (command === "stats") {
      const [total, fee] = await Promise.all([client.getTotalAttestations(), client.getVerificationFee()]);
      const out = { network, chainId: config.chainId, totalAttestations: total, verificationFeeWei: fee.toString() };
      if (json) return { code: 0, stdout: JSON.stringify(out, null, 2), stderr: "" };
      return {
        code: 0,
        stdout: [
          `Network:             ${config.name} (${config.chainId})`,
          `Total attestations:  ${total}`,
          `Read fee:            ${fee === 0n ? "free" : `${fee} wei`}`,
        ].join("\n"),
        stderr: "",
      };
    }

    const address = rest[0];
    if (!address) return usage(`${command} needs an address`);

    let requirement: TierRequirement | undefined;
    if (command === "check") {
      const req = parseRequirement(values);
      if (typeof req === "string") return usage(req);
      requirement = req;
    }

    const result = await client.verify(address);
    const attestation = result.verified ? await client.getAttestation(address) : null;
    const out = {
      network,
      chainId: config.chainId,
      address,
      verified: result.verified,
      tier: result.tier,
      tierName: result.verified ? tierName(result.tier) : null,
      category: result.verified ? categoryOf(result.tier) : "none",
      issuedAt: isoOrNull(result.timestamp),
      expiresAt: isoOrNull(result.expiry),
      verifier: attestation?.verifier ?? null,
    };

    if (command === "verify") {
      if (json) return { code: 0, stdout: JSON.stringify(out, null, 2), stderr: "" };
      const lines = [`Network:   ${config.name} (${config.chainId})`, `Address:   ${address}`];
      if (!result.verified) {
        lines.push("Verified:  no (never issued, expired, or revoked)");
      } else {
        lines.push(
          "Verified:  yes",
          `Tier:      ${result.tier} (${out.tierName}, ${out.category})`,
          `Issued:    ${out.issuedAt}`,
          `Expires:   ${out.expiresAt}`,
          `Verifier:  ${out.verifier ?? "unknown"}`
        );
      }
      return { code: 0, stdout: lines.join("\n"), stderr: "" };
    }

    const req = requirement as TierRequirement;
    const passes = result.verified && meetsTierRequirement(result.tier, req);
    if (json) {
      return {
        code: passes ? 0 : 1,
        stdout: JSON.stringify({ ...out, requirement: req, passes }, null, 2),
        stderr: "",
      };
    }
    const why = !result.verified
      ? "no valid attestation"
      : `holds Tier ${result.tier} (${out.tierName}, ${out.category})`;
    return {
      code: passes ? 0 : 1,
      stdout: `${passes ? "PASS" : "FAIL"}  ${address} on ${network}: needs ${describeRequirement(req)}, ${why}`,
      stderr: "",
    };
  } catch (err) {
    return { code: 2, stdout: "", stderr: `kumply: ${err instanceof Error ? err.message : String(err)}` };
  }
}
