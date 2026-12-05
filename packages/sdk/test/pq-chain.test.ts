import { describe, it, expect, vi } from 'vitest';
import { bytesToHex } from 'viem';
import {
  KumplyClient,
  publishPqAttestation,
  getPublishedPqSignature,
  parsePqSeed,
  pqKeygen,
  pqKeyId,
  verifyPqSignature,
  pqAttestationStatement,
} from '../src/index';

const STORE = '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD';
const REGISTRY = '0x0000000000000000000000000000000000000abc';
const SUBJECT = '0x91a068d8c62ecdfcf86d0a76525a4f5b3763bf33';
const VERIFIER = '0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076';
const SEED_HEX = '0x' + '11'.repeat(32);
const ROW = [true, 5, 1790781244n, 1822317240n, VERIFIER] as const;
const FIELDS = {
  chainId: 43113,
  attestationStore: STORE,
  subject: SUBJECT,
  tier: 5,
  issuedAt: 1790781244,
  expiresAt: 1822317240,
  verifier: VERIFIER,
};
const VECTOR_DIGEST = '0x945a55bb122b42b55242c3a328a0b280e5cf7b14bccb7487705c6d03685965a5';

function clients(overrides: { readContract?: any; receiptStatus?: 'success' | 'reverted'; writeContract?: any } = {}) {
  const writes: any[] = [];
  const publicClient = {
    readContract: overrides.readContract ?? vi.fn(async () => ROW),
    getChainId: vi.fn(async () => 43113),
    waitForTransactionReceipt: vi.fn(async () => ({ status: overrides.receiptStatus ?? 'success' })),
  } as any;
  const walletClient = {
    account: { address: VERIFIER },
    chain: { id: 43113 },
    writeContract:
      overrides.writeContract ??
      vi.fn(async (args: any) => {
        writes.push(args);
        return '0xfeed';
      }),
  } as any;
  return { publicClient, walletClient, writes };
}

const base = { pqKeyRegistry: REGISTRY, attestationStore: STORE, subject: SUBJECT, seed: SEED_HEX };

describe('publishPqAttestation', () => {
  it('signs the mined record and publishes a signature that verifies', async () => {
    const { publicClient, walletClient, writes } = clients();
    const r = await publishPqAttestation({ publicClient, walletClient, ...base });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.digest).toBe(VECTOR_DIGEST);

    const key = await pqKeygen(parsePqSeed(SEED_HEX));
    expect(r.keyId).toBe(key.keyId);

    expect(writes).toHaveLength(1);
    const w = writes[0];
    expect(w.functionName).toBe('publishSignature');
    expect(w.address.toLowerCase()).toBe(REGISTRY);
    expect(w.gas).toBe(400_000n);
    const [subject, digest, sigHex] = w.args;
    expect(subject.toLowerCase()).toBe(SUBJECT);
    expect(digest).toBe(VECTOR_DIGEST);
    expect((sigHex.length - 2) / 2).toBe(3309);
    const sigB64 = btoa(String.fromCharCode(...Uint8Array.from(Buffer.from(sigHex.slice(2), 'hex'))));
    expect(await verifyPqSignature(key.publicKey, pqAttestationStatement(FIELDS), sigB64)).toBe(true);
  });

  it('never throws: an RPC failure leaves issuance alone and reports a reason', async () => {
    const { publicClient, walletClient } = clients({ readContract: vi.fn(async () => { throw new Error('rpc down'); }) });
    const r = await publishPqAttestation({ publicClient, walletClient, ...base });
    expect(r).toEqual({ ok: false, reason: 'rpc down' });
  });

  it('never throws when the publish transaction fails or reverts', async () => {
    const failing = clients({ writeContract: vi.fn(async () => { throw new Error('insufficient funds'); }) });
    expect(await publishPqAttestation({ publicClient: failing.publicClient, walletClient: failing.walletClient, ...base })).toEqual({
      ok: false,
      reason: 'insufficient funds',
    });
    const reverted = clients({ receiptStatus: 'reverted' });
    const r = await publishPqAttestation({ publicClient: reverted.publicClient, walletClient: reverted.walletClient, ...base });
    expect(r.ok).toBe(false);
  });

  it('does not sign a record issued by another verifier, or a missing one', async () => {
    const other = clients({ readContract: vi.fn(async () => [true, 5, 1n, 2n, '0x00000000000000000000000000000000000000aa']) });
    const r = await publishPqAttestation({ publicClient: other.publicClient, walletClient: other.walletClient, ...base });
    expect(r.ok).toBe(false);
    expect(other.writes).toHaveLength(0);

    const none = clients({ readContract: vi.fn(async () => [false, 0, 0n, 0n, '0x0000000000000000000000000000000000000000']) });
    expect((await publishPqAttestation({ publicClient: none.publicClient, walletClient: none.walletClient, ...base })).ok).toBe(false);
  });

  it('rejects a bad seed without echoing it', async () => {
    const { publicClient, walletClient } = clients();
    const secret = '0xdeadbeef';
    const r = await publishPqAttestation({ publicClient, walletClient, ...base, seed: secret });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).not.toContain('deadbeef');
  });
});

describe('publishPqAttestation logs', () => {
  it('strips URLs from the failure reason', async () => {
    const { publicClient, walletClient } = clients({
      readContract: vi.fn(async () => { throw new Error('HTTP request failed. URL: https://rpc.example/v1/SECRETKEY123 Status: 500'); }),
    });
    const r = await publishPqAttestation({ publicClient, walletClient, ...base });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).not.toContain('SECRETKEY123');
      expect(r.reason).toContain('[url]');
    }
  });
});

describe('getPublishedPqSignature', () => {
  it('returns null when nothing was published', async () => {
    const publicClient = { readContract: vi.fn(async () => 0n) } as any;
    expect(await getPublishedPqSignature(publicClient, REGISTRY, VERIFIER, SUBJECT)).toBeNull();
  });

  it('reads one block, takes the last log, and returns the four bundle fields plus digest and block', async () => {
    const sig = new Uint8Array(3309).fill(7);
    const getLogs = vi.fn(async () => [
      { args: { keyId: '0x' + '01'.repeat(32), digest: '0x' + '02'.repeat(32), signature: bytesToHex(new Uint8Array(3309)) } },
      { args: { keyId: '0x' + 'aa'.repeat(32), digest: VECTOR_DIGEST, signature: bytesToHex(sig) } },
    ]);
    const publicClient = {
      readContract: vi.fn(async () => 42n),
      getLogs,
      getBlock: vi.fn(async () => ({ timestamp: 1800000000n })),
    } as any;
    const r = await getPublishedPqSignature(publicClient, REGISTRY, VERIFIER, SUBJECT);
    expect(getLogs.mock.calls[0][0]).toMatchObject({ fromBlock: 42n, toBlock: 42n });
    expect(r).toMatchObject({ alg: 'ml-dsa-65', keyId: '0x' + 'aa'.repeat(32), signedAt: 1800000000, digest: VECTOR_DIGEST, blockNumber: 42n });
    expect(Uint8Array.from(atob(r!.signature), (c) => c.charCodeAt(0))).toEqual(sig);
  });
});

describe('KumplyClient.checkPqAttestation reading from the registry', () => {
  it('fetches the published signature when no bundle is passed', async () => {
    const key = await pqKeygen(parsePqSeed(SEED_HEX));
    const { publicClient, walletClient, writes } = clients();
    const pub = await publishPqAttestation({ publicClient, walletClient, ...base });
    expect(pub.ok).toBe(true);
    const sigHex = writes[0].args[2];

    const client = new KumplyClient({ network: 'fuji', contractAddress: STORE });
    vi.spyOn(client.publicClient, 'readContract').mockImplementation((async (args: any) => {
      if (args.functionName === 'attestations') return ROW;
      if (args.functionName === 'lastSignatureBlock') return 9n;
      if (args.functionName === 'firstKeyOf') return [key.keyId, 1n];
      throw new Error('unexpected ' + args.functionName);
    }) as never);
    vi.spyOn(client.publicClient, 'getLogs').mockResolvedValue([
      { args: { keyId: key.keyId, digest: VECTOR_DIGEST, signature: sigHex } },
    ] as never);
    vi.spyOn(client.publicClient, 'getBlock').mockResolvedValue({ timestamp: 1800000000n } as never);

    const r = await client.checkPqAttestation(SUBJECT, undefined, {
      issuerKeys: { [VERIFIER]: { keyId: key.keyId, publicKey: key.publicKey } },
      pqKeyRegistryAddress: REGISTRY,
    });
    expect(r.pq).toBe('valid');
    expect(pqKeyId(key.publicKey)).toBe(key.keyId);
  });
});
