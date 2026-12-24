import { decodeEventLog, parseAbiItem, toEventSelector } from "viem";

/**
 * Public C-Chain RPCs only accept 100 blocks per eth_getLogs call, so the full
 * history of AttestationIssued is read from the explorer's log API instead.
 */
export const ATTESTATION_ISSUED = parseAbiItem(
  "event AttestationIssued(address indexed subject, uint32 tier, uint64 expiry, address indexed verifier)"
);

export const RECENT_LIMIT = 50;
/** Page size of the explorer's log API (its maximum). */
export const LOG_PAGE_SIZE = 1000;

export interface RecentAttestation {
  subject: `0x${string}`;
  tier: number;
  /** Unix seconds. */
  expiry: number;
  verifier: `0x${string}`;
  txHash: `0x${string}`;
}

export interface AttestationSummary {
  /** Every AttestationIssued event, renewals included. */
  issued: number;
  byTier: Record<number, number>;
  /** Newest first. */
  recent: RecentAttestation[];
}

interface ExplorerLog {
  topics: (`0x${string}` | null)[];
  data: `0x${string}`;
  transactionHash: `0x${string}`;
}

export function attestationLogsUrl(chainId: 43113 | 43114, address: string, page = 1): string {
  const net = chainId === 43114 ? "mainnet" : "testnet";
  const query = new URLSearchParams({
    module: "logs",
    action: "getLogs",
    address,
    fromBlock: "0",
    toBlock: "latest",
    topic0: toEventSelector(ATTESTATION_ISSUED),
    page: String(page),
    offset: String(LOG_PAGE_SIZE),
  });
  return `https://api.routescan.io/v2/network/${net}/evm/${chainId}/etherscan/api?${query}`;
}

/** Oldest-first explorer logs in, totals and the newest entries out. */
export function summarizeAttestations(logs: ExplorerLog[]): AttestationSummary {
  const byTier: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const all: RecentAttestation[] = logs.map((log) => {
    const { args } = decodeEventLog({
      abi: [ATTESTATION_ISSUED],
      data: log.data,
      topics: log.topics.filter(Boolean) as [`0x${string}`, ...`0x${string}`[]],
    });
    byTier[args.tier] = (byTier[args.tier] ?? 0) + 1;
    return {
      subject: args.subject,
      tier: args.tier,
      expiry: Number(args.expiry),
      verifier: args.verifier,
      txHash: log.transactionHash,
    };
  });
  return { issued: all.length, byTier, recent: all.slice(-RECENT_LIMIT).reverse() };
}

/** Reads every page. Throws if the explorer fails, so callers never show a false zero. */
export async function fetchAttestationSummary(
  chainId: 43113 | 43114,
  address: string,
  fetchFn: (url: string) => Promise<Response>
): Promise<AttestationSummary> {
  const logs: ExplorerLog[] = [];
  for (let page = 1; ; page++) {
    const res = await fetchFn(attestationLogsUrl(chainId, address, page));
    if (!res.ok) throw new Error(`Explorer answered HTTP ${res.status}`);
    const body = (await res.json()) as { result?: unknown };
    if (!Array.isArray(body.result)) throw new Error("Explorer answered without a log list");
    logs.push(...(body.result as ExplorerLog[]));
    if (body.result.length < LOG_PAGE_SIZE) return summarizeAttestations(logs);
  }
}
