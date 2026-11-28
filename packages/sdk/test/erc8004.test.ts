import { describe, it, expect } from "vitest";
import { KumplyClient, ERC8004_DEPLOYMENTS, categoryOfTier } from "../src/index";

const STORE = "0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD";
const OWNER = "0x1111111111111111111111111111111111111111";
const WALLET = "0x2222222222222222222222222222222222222222";
const ZERO = "0x0000000000000000000000000000000000000000";

type Reads = { owner?: string; wallet?: string; ownerMissing?: boolean };

function client(reads: Reads, tiers: Record<string, number>, network: "fuji" | "mainnet" = "fuji") {
  const c = new KumplyClient({ network, contractAddress: STORE });
  const calls: { address: string; functionName: string; args: unknown[] }[] = [];
  (c.publicClient as unknown as Record<string, unknown>).readContract = async (p: { address: string; functionName: string; args: unknown[] }) => {
    calls.push(p);
    if (p.functionName === "ownerOf") {
      if (reads.ownerMissing) throw new Error("ERC721NonexistentToken");
      return reads.owner ?? OWNER;
    }
    if (p.functionName === "getAgentWallet") return reads.wallet ?? WALLET;
    throw new Error("unexpected read " + p.functionName);
  };
  (c as unknown as Record<string, unknown>).verify = async (a: string) => {
    const tier = tiers[a.toLowerCase()] ?? 0;
    return { verified: tier > 0, tier, timestamp: tier ? 1 : 0, expiry: tier ? 2_000_000_000 : 0 };
  };
  return { c, calls };
}

describe("ERC-8004 bridge", () => {
  it("knows the reference registries on both networks", () => {
    expect(ERC8004_DEPLOYMENTS.fuji.identityRegistry).toBe("0x8004A818BFB912233c491871b3d84c89A494BD9e");
    expect(ERC8004_DEPLOYMENTS.mainnet.identityRegistry).toBe("0x8004A169FB4a3325136EB29fA0ceB6D2e539a432");
  });

  it("maps tiers to categories", () => {
    expect([0, 1, 3, 4, 5, 6].map(categoryOfTier)).toEqual(["none", "person", "person", "business", "agent", "none"]);
  });

  it("verified business owner + verified agent wallet", async () => {
    const { c, calls } = client({}, { [OWNER]: 4, [WALLET]: 5 });
    const r = await c.checkErc8004Agent(374);
    expect(r).toMatchObject({
      agentId: 374n,
      identityRegistry: ERC8004_DEPLOYMENTS.fuji.identityRegistry,
      principalVerified: true,
      principalIsVerifiedBusiness: true,
      walletIsVerifiedAgent: true,
    });
    expect(r.owner).toMatchObject({ address: OWNER, tier: 4, category: "business" });
    expect(r.agentWallet).toMatchObject({ address: WALLET, tier: 5, category: "agent" });
    expect(calls.every((x) => x.address === ERC8004_DEPLOYMENTS.fuji.identityRegistry)).toBe(true);
  });

  it("a person can be the principal, but is not a business", async () => {
    const { c } = client({}, { [OWNER]: 2, [WALLET]: 5 });
    const r = await c.checkErc8004Agent(1n);
    expect(r.principalVerified).toBe(true);
    expect(r.principalIsVerifiedBusiness).toBe(false);
  });

  it("an agent-tier owner is not a verified principal, and a business wallet is not an agent", async () => {
    const { c } = client({}, { [OWNER]: 5, [WALLET]: 4 });
    const r = await c.checkErc8004Agent(1n);
    expect(r.principalVerified).toBe(false);
    expect(r.walletIsVerifiedAgent).toBe(false);
  });

  it("unattested owner and unset agentWallet", async () => {
    const { c } = client({ wallet: ZERO }, {});
    const r = await c.checkErc8004Agent(1n);
    expect(r.owner).toMatchObject({ verified: false, category: "none" });
    expect(r.agentWallet).toBeNull();
    expect(r.walletIsVerifiedAgent).toBe(false);
  });

  it("uses the mainnet registry on mainnet, or an explicit one", async () => {
    const a = client({}, {}, "mainnet");
    await a.c.checkErc8004Agent(1n);
    expect(a.calls[0].address).toBe(ERC8004_DEPLOYMENTS.mainnet.identityRegistry);
    const custom = "0x3333333333333333333333333333333333333333";
    const b = client({}, {});
    await b.c.checkErc8004Agent(1n, { identityRegistry: custom });
    expect(b.calls[0].address).toBe(custom);
  });

  it("clear errors for a missing agent and bad input", async () => {
    await expect(client({ ownerMissing: true }, {}).c.checkErc8004Agent(99999n)).rejects.toThrow(/not found/);
    await expect(client({}, {}).c.checkErc8004Agent(-1)).rejects.toThrow(/non-negative/);
    await expect(client({}, {}).c.checkErc8004Agent(1n, { identityRegistry: "0xnope" })).rejects.toThrow(/not a valid address/);
  });
});
