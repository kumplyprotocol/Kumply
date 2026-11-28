import { describe, it, expect, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer, type ReadClient, type Network } from "../src/server.js";

const ADDR = "0x1111111111111111111111111111111111111111";
const VERIFIER = "0x2222222222222222222222222222222222222222";

function fakeClient(tier: number): ReadClient {
  const verified = tier > 0;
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

async function connect(tier: number, defaultNetwork?: Network) {
  const networks: Network[] = [];
  const server = createServer({
    defaultNetwork,
    clientFactory: (network) => {
      networks.push(network);
      return fakeClient(tier);
    },
  });
  const client = new Client({ name: "test", version: "0.0.0" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  return { client, networks };
}

async function call(client: Client, name: string, args: Record<string, unknown> = {}) {
  const res = (await client.callTool({ name, arguments: args })) as {
    isError?: boolean;
    content: { type: string; text: string }[];
  };
  const text = res.content[0]?.text ?? "";
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    // error messages are plain text
  }
  return { isError: res.isError === true, body };
}

describe("@kumply/mcp", () => {
  it("exposes only read-only tools", async () => {
    const { client } = await connect(2);
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "check_requirement",
      "get_deployments",
      "list_tiers",
      "network_stats",
      "verify_address",
    ]);
    for (const t of tools) {
      expect(t.annotations?.readOnlyHint).toBe(true);
      expect(t.annotations?.destructiveHint).toBe(false);
    }
  });

  it("verify_address defaults to mainnet and returns the attestation", async () => {
    const { client, networks } = await connect(5);
    const { isError, body } = await call(client, "verify_address", { address: ADDR });
    expect(isError).toBe(false);
    expect(networks).toEqual(["mainnet"]);
    expect(body).toMatchObject({
      network: "mainnet",
      chainId: 43114,
      verified: true,
      tier: 5,
      tierName: "Agent",
      category: "agent",
      verifier: VERIFIER,
    });
  });

  it("honours the default network and a per-call override", async () => {
    const { client, networks } = await connect(2, "fuji");
    await call(client, "verify_address", { address: ADDR });
    await call(client, "verify_address", { address: ADDR, network: "mainnet" });
    expect(networks).toEqual(["fuji", "mainnet"]);
  });

  it("rejects a malformed address before any read", async () => {
    const { client, networks } = await connect(2);
    const { isError } = await call(client, "verify_address", { address: "0x1234" });
    expect(isError).toBe(true);
    expect(networks).toEqual([]);
  });

  it("check_requirement keeps business and agent out of person checks", async () => {
    for (const tier of [4, 5]) {
      const { client } = await connect(tier);
      const { body } = await call(client, "check_requirement", { address: ADDR, requirement: "person", min_level: 1 });
      expect(body).toMatchObject({ passes: false });
    }
    const { client } = await connect(3);
    const { body } = await call(client, "check_requirement", { address: ADDR, requirement: "person", min_level: 2 });
    expect(body).toMatchObject({ passes: true, requirement: { kind: "person", minLevel: 2 } });
  });

  it("check_requirement treats business and agent as exact categories", async () => {
    expect((await call((await connect(4)).client, "check_requirement", { address: ADDR, requirement: "business" })).body)
      .toMatchObject({ passes: true });
    expect((await call((await connect(5)).client, "check_requirement", { address: ADDR, requirement: "business" })).body)
      .toMatchObject({ passes: false });
    expect((await call((await connect(5)).client, "check_requirement", { address: ADDR, requirement: "agent" })).body)
      .toMatchObject({ passes: true });
    expect((await call((await connect(0)).client, "check_requirement", { address: ADDR, requirement: "agent" })).body)
      .toMatchObject({ passes: false, verified: false, category: "none" });
  });

  it("check_requirement validates min_level", async () => {
    const { client } = await connect(2);
    expect((await call(client, "check_requirement", { address: ADDR, requirement: "person" })).isError).toBe(true);
    expect((await call(client, "check_requirement", { address: ADDR, requirement: "agent", min_level: 2 })).isError)
      .toBe(true);
  });

  it("surfaces read failures as tool errors", async () => {
    const server = createServer({
      clientFactory: () => ({
        ...fakeClient(2),
        verify: async () => {
          throw new Error("RPC unavailable");
        },
      }),
    });
    const client = new Client({ name: "test", version: "0.0.0" });
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(a), client.connect(b)]);
    const { isError, body } = await call(client, "verify_address", { address: ADDR });
    expect(isError).toBe(true);
    expect(body).toBe("RPC unavailable");
  });

  it("network_stats, list_tiers and get_deployments", async () => {
    const { client } = await connect(2);
    expect((await call(client, "network_stats", { network: "fuji" })).body).toEqual({
      network: "fuji",
      chainId: 43113,
      totalAttestations: 13,
      verificationFeeWei: "0",
    });
    const tiers = (await call(client, "list_tiers")).body as { tier: number; category: string }[];
    expect(tiers.map((t) => t.category)).toEqual(["person", "person", "person", "business", "agent"]);
    const deployments = (await call(client, "get_deployments")).body as { fuji: { attestationStore: string } };
    expect(deployments.fuji.attestationStore).toMatch(/^0x[0-9a-fA-F]{40}$/);
  });
});
