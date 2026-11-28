import { describe, it, expect, vi } from "vitest";
import { run, categoryOf, type ReadClient, type ClientFactory } from "../src/run";

const ADDR = "0x1111111111111111111111111111111111111111";
const VERIFIER = "0x2222222222222222222222222222222222222222";

function fakeClient(tier: number, verified = tier > 0): ReadClient {
  return {
    verify: vi.fn(async () => ({
      verified,
      tier: verified ? tier : 0,
      timestamp: verified ? 1_758_700_000 : 0,
      expiry: verified ? 1_790_236_000 : 0,
    })),
    getAttestation: vi.fn(async () => (verified ? { verifier: VERIFIER } : null)),
    getTotalAttestations: vi.fn(async () => 13),
    getVerificationFee: vi.fn(async () => 0n),
  };
}

function factoryFor(client: ReadClient): ClientFactory & { calls: unknown[][] } {
  const calls: unknown[][] = [];
  const f = ((network, rpcUrl) => {
    calls.push([network, rpcUrl]);
    return client;
  }) as ClientFactory & { calls: unknown[][] };
  f.calls = calls;
  return f;
}

describe("categoryOf", () => {
  it("maps tiers to categories", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map(categoryOf)).toEqual([
      "none", "person", "person", "person", "business", "agent", "none",
    ]);
  });
});

describe("help and usage", () => {
  it("prints help with no command", async () => {
    const r = await run([]);
    expect(r.code).toBe(0);
    expect(r.stdout).toContain("read-only, no keys");
  });

  it("rejects unknown commands and networks with exit 2", async () => {
    expect((await run(["frobnicate"])).code).toBe(2);
    expect((await run(["verify", ADDR, "--network", "kumply-l1"])).code).toBe(2);
  });

  it("rejects unknown flags", async () => {
    const r = await run(["verify", ADDR, "--private-key", "0xabc"]);
    expect(r.code).toBe(2);
  });
});

describe("verify", () => {
  it("defaults to mainnet and prints the attestation", async () => {
    const f = factoryFor(fakeClient(2));
    const r = await run(["verify", ADDR], f);
    expect(f.calls[0]).toEqual(["mainnet", undefined]);
    expect(r.code).toBe(0);
    expect(r.stdout).toContain("Avalanche Mainnet (43114)");
    expect(r.stdout).toContain("Tier:      2 (Standard, person)");
    expect(r.stdout).toContain(VERIFIER);
  });

  it("passes network and rpc through", async () => {
    const f = factoryFor(fakeClient(5));
    await run(["verify", ADDR, "-n", "fuji", "--rpc", "http://localhost:9650"], f);
    expect(f.calls[0]).toEqual(["fuji", "http://localhost:9650"]);
  });

  it("reports an unverified address without failing", async () => {
    const r = await run(["verify", ADDR, "--json"], factoryFor(fakeClient(0)));
    expect(r.code).toBe(0);
    const out = JSON.parse(r.stdout);
    expect(out).toMatchObject({ verified: false, tier: 0, category: "none", issuedAt: null, verifier: null });
  });

  it("returns exit 2 when the read fails", async () => {
    const client = fakeClient(2);
    client.verify = vi.fn(async () => {
      throw new Error('@kumply/sdk: "0xnope" is not a valid address.');
    });
    const r = await run(["verify", "0xnope"], factoryFor(client));
    expect(r.code).toBe(2);
    expect(r.stderr).toContain("not a valid address");
  });
});

describe("check", () => {
  it("passes a person at or above the level", async () => {
    const r = await run(["check", ADDR, "--person", "2"], factoryFor(fakeClient(3)));
    expect(r.code).toBe(0);
    expect(r.stdout).toMatch(/^PASS/);
  });

  it("never lets a business or an agent pass a person check", async () => {
    expect((await run(["check", ADDR, "--person", "1"], factoryFor(fakeClient(4)))).code).toBe(1);
    expect((await run(["check", ADDR, "--person", "1"], factoryFor(fakeClient(5)))).code).toBe(1);
  });

  it("business and agent are exact categories", async () => {
    expect((await run(["check", ADDR, "--business"], factoryFor(fakeClient(4)))).code).toBe(0);
    expect((await run(["check", ADDR, "--business"], factoryFor(fakeClient(5)))).code).toBe(1);
    expect((await run(["check", ADDR, "--agent"], factoryFor(fakeClient(5)))).code).toBe(0);
    expect((await run(["check", ADDR, "--agent"], factoryFor(fakeClient(3)))).code).toBe(1);
  });

  it("fails an unverified address", async () => {
    const r = await run(["check", ADDR, "--agent", "--json"], factoryFor(fakeClient(0)));
    expect(r.code).toBe(1);
    expect(JSON.parse(r.stdout)).toMatchObject({ passes: false, requirement: { kind: "agent" } });
  });

  it("needs exactly one valid requirement", async () => {
    const f = factoryFor(fakeClient(2));
    expect((await run(["check", ADDR], f)).code).toBe(2);
    expect((await run(["check", ADDR, "--business", "--agent"], f)).code).toBe(2);
    expect((await run(["check", ADDR, "--person", "4"], f)).code).toBe(2);
  });
});

describe("offline commands", () => {
  it("lists tiers and deployments without a client", async () => {
    const boom: ClientFactory = () => {
      throw new Error("should not connect");
    };
    expect((await run(["tiers"], boom)).stdout).toContain("Tier 5");
    const dep = JSON.parse((await run(["deployments", "--json"], boom)).stdout);
    expect(dep.mainnet.attestationStore).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });

  it("stats reads total and fee", async () => {
    const r = await run(["stats", "--json", "-n", "fuji"], factoryFor(fakeClient(2)));
    expect(JSON.parse(r.stdout)).toEqual({
      network: "fuji",
      chainId: 43113,
      totalAttestations: 13,
      verificationFeeWei: "0",
    });
  });
});
