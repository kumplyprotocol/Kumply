import { describe, it, expect } from "vitest";
import { keccak256, toHex, hashTypedData, recoverTypedDataAddress } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import {
  buildLinkRequestTypedData,
  LINK_REQUEST_TYPES,
  LINK_REQUEST_DOMAIN_NAME,
  LINK_REQUEST_DOMAIN_VERSION,
  KumplyClient,
} from "../src/index";

const REGISTRY = "0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64" as const; // any valid address works here
const OLD = "0x1111111111111111111111111111111111111111" as const;
const NEW = "0x2222222222222222222222222222222222222222" as const;

describe("link request typed data", () => {
  it("matches the contract's domain and typehash", () => {
    expect(LINK_REQUEST_DOMAIN_NAME).toBe("KumplyIdentityLinkRegistry");
    expect(LINK_REQUEST_DOMAIN_VERSION).toBe("1");
    const typeString =
      "LinkRequest(" + LINK_REQUEST_TYPES.LinkRequest.map((f) => `${f.type} ${f.name}`).join(",") + ")";
    expect(typeString).toBe(
      "LinkRequest(address oldAddress,address newAddress,uint256 oldNonce,uint256 newNonce,uint256 deadline)"
    );
    // Same preimage as LINK_REQUEST_TYPEHASH in IdentityLinkRegistry.sol
    expect(keccak256(toHex(typeString))).toMatch(/^0x[0-9a-f]{64}$/);
  });

  it("builds typed data that an EOA can sign and that recovers to the signer", async () => {
    const signer = privateKeyToAccount(generatePrivateKey());
    const typed = buildLinkRequestTypedData({
      chainId: 43113,
      registryAddress: REGISTRY,
      message: { oldAddress: signer.address, newAddress: NEW, oldNonce: 0n, newNonce: 3n, deadline: 2_000_000_000n },
    });
    expect(typed.domain).toEqual({
      name: "KumplyIdentityLinkRegistry",
      version: "1",
      chainId: 43113,
      verifyingContract: REGISTRY,
    });
    const signature = await signer.signTypedData(typed);
    expect(await recoverTypedDataAddress({ ...typed, signature })).toBe(signer.address);
    expect(hashTypedData(typed)).toMatch(/^0x[0-9a-f]{64}$/);
  });

  it("prepareLinkRequest needs a registry address and two different valid addresses", async () => {
    const noRegistry = new KumplyClient({ network: "fuji", contractAddress: OLD });
    await expect(noRegistry.prepareLinkRequest(OLD, NEW)).rejects.toThrow(/identityLinkRegistryAddress/);

    const client = new KumplyClient({ network: "fuji", contractAddress: OLD, identityLinkRegistryAddress: REGISTRY });
    await expect(client.prepareLinkRequest(OLD, OLD)).rejects.toThrow(/must be different/);
    await expect(client.prepareLinkRequest("0xnope", NEW)).rejects.toThrow(/not a valid address/);
    await expect(client.prepareLinkRequest(OLD, NEW, 0)).rejects.toThrow(/validForSeconds/);
  });

  it("getLinkedAddresses reads membersOf in one call, root first, no log scan", async () => {
    const client = new KumplyClient({ network: "fuji", contractAddress: OLD, identityLinkRegistryAddress: REGISTRY });
    const c = client as unknown as Record<string, unknown>;
    c.isLinked = async () => true;
    c.canonicalOf = async () => OLD;
    const calls: { functionName: string; args: unknown[] }[] = [];
    (client.publicClient as unknown as Record<string, unknown>).readContract = async (p: { functionName: string; args: unknown[] }) => {
      calls.push(p);
      return [NEW];
    };
    (client.publicClient as unknown as Record<string, unknown>).getContractEvents = async () => {
      throw new Error("must not scan logs");
    };
    expect(await client.getLinkedAddresses(NEW)).toEqual([OLD, NEW]);
    expect(calls).toEqual([expect.objectContaining({ functionName: "membersOf", args: [OLD] })]);
  });

  it("prepareLinkRequest reads both nonces and sets the deadline", async () => {
    const client = new KumplyClient({ network: "fuji", contractAddress: OLD, identityLinkRegistryAddress: REGISTRY });
    const nonces: Record<string, bigint> = { [OLD.toLowerCase()]: 4n, [NEW.toLowerCase()]: 0n };
    (client as unknown as { getLinkNonce: (a: string) => Promise<bigint> }).getLinkNonce = async (a) =>
      nonces[a.toLowerCase()];
    const before = Math.floor(Date.now() / 1000);
    const typed = await client.prepareLinkRequest(OLD, NEW, 600);
    expect(typed.domain.chainId).toBe(43113);
    expect(typed.message).toMatchObject({ oldAddress: OLD, newAddress: NEW, oldNonce: 4n, newNonce: 0n });
    const deadline = Number(typed.message.deadline);
    expect(deadline).toBeGreaterThanOrEqual(before + 600);
    expect(deadline).toBeLessThanOrEqual(before + 602);
  });
});
