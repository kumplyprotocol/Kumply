import { describe, expect, it, vi } from "vitest";
import { encodeAbiParameters, pad } from "viem";
import { attestationLogsUrl, fetchAttestationSummary, LOG_PAGE_SIZE, RECENT_LIMIT, summarizeAttestations } from "../src/lib/attestation-logs";

const SUBJECT = "0x1F98431c8aD98523631AE4a59f267346ea31F984";
const VERIFIER = "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076";
// Real topic0 of AttestationIssued on Fuji.
const TOPIC0 = "0x49b264ea30cf0cdcaf5bba806281163e25fe5c05ebb8b452f921a13b32237496";

function log(tier: number, n: number) {
  return {
    topics: [TOPIC0, pad(SUBJECT), pad(VERIFIER), null] as (`0x${string}` | null)[],
    data: encodeAbiParameters([{ type: "uint32" }, { type: "uint64" }], [tier, 1_800_000_000n]),
    transactionHash: pad(`0x${n.toString(16)}`) as `0x${string}`,
  };
}

const reply = (result: unknown, status = 200) => new Response(JSON.stringify({ status: "1", result }), { status });

describe("attestation history", () => {
  it("counts by tier and returns the newest first, up to the limit", () => {
    const s = summarizeAttestations(Array.from({ length: 60 }, (_, i) => log(i === 59 ? 4 : 2, i + 1)));
    expect(s.issued).toBe(60);
    expect(s.byTier).toEqual({ 1: 0, 2: 59, 3: 0, 4: 1, 5: 0 });
    expect(s.recent).toHaveLength(RECENT_LIMIT);
    expect(s.recent[0]).toEqual({ subject: SUBJECT, tier: 4, expiry: 1_800_000_000, verifier: VERIFIER, txHash: pad("0x3c") });
  });

  it("asks for the right network and event", () => {
    const url = attestationLogsUrl(43113, VERIFIER);
    expect(url).toContain("/testnet/evm/43113/");
    expect(url).toContain(TOPIC0);
    expect(attestationLogsUrl(43114, VERIFIER)).toContain("/mainnet/evm/43114/");
  });

  it("reads every page", async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(reply(Array.from({ length: LOG_PAGE_SIZE }, (_, i) => log(2, i))))
      .mockResolvedValueOnce(reply([log(5, 1)]));
    const s = await fetchAttestationSummary(43113, VERIFIER, fetchFn);
    expect(s.issued).toBe(LOG_PAGE_SIZE + 1);
    expect(fetchFn.mock.calls[1][0]).toContain("page=2");
  });

  it("returns zeros only when the explorer says there is nothing", async () => {
    expect((await fetchAttestationSummary(43114, VERIFIER, async () => reply([]))).issued).toBe(0);
    await expect(fetchAttestationSummary(43114, VERIFIER, async () => reply("Max rate limit reached"))).rejects.toThrow();
    await expect(fetchAttestationSummary(43114, VERIFIER, async () => reply([], 500))).rejects.toThrow("500");
  });
});
