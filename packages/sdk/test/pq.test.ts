import { describe, it, expect } from 'vitest';
import {
  PQ_ATTESTATION_DOMAIN,
  encodePqAttestation,
  pqAttestationDigest,
  pqAttestationStatement,
  pqKeyId,
  pqKeygen,
  signPqAttestation,
  verifyPqSignature,
  evaluatePqAttestation,
  PQ_ISSUER_KEYS,
  PQ_KEY_REGISTRY_ABI,
  type PqAttestationFields,
  type PqIssuerKeyMap,
} from '../src/index';

// Real Fuji record, read with attestations(0x91a0...) on AttestationStore
// 0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD (block 62127257, 2026-12-04).
// It is a demo Tier 5 attestation with no identity check behind it.
const FUJI_VECTOR: PqAttestationFields = {
  chainId: 43113,
  attestationStore: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
  subject: '0x91a068d8c62ecdfcf86d0a76525a4f5b3763bf33',
  tier: 5,
  issuedAt: 1790781244,
  expiresAt: 1822317240,
  verifier: '0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076',
};
// Computed independently (hand-built ABI encoding + Python hashlib), not with this SDK.
const FUJI_VECTOR_DIGEST = '945a55bb122b42b55242c3a328a0b280e5cf7b14bccb7487705c6d03685965a5';

const SEED = new Uint8Array(32).map((_, i) => i + 1);

async function issuer() {
  const k = await pqKeygen(SEED);
  const keys: PqIssuerKeyMap = { [FUJI_VECTOR.verifier]: { keyId: k.keyId, publicKey: k.publicKey } };
  return { ...k, keys };
}

const NOW = 1800000000; // between issuedAt and expiresAt of the vector
const record = {
  verified: true,
  tier: FUJI_VECTOR.tier,
  timestamp: BigInt(FUJI_VECTOR.issuedAt),
  expiry: BigInt(FUJI_VECTOR.expiresAt),
  verifier: FUJI_VECTOR.verifier,
};
const base = {
  chainId: FUJI_VECTOR.chainId,
  attestationStore: FUJI_VECTOR.attestationStore,
  subject: FUJI_VECTOR.subject,
  now: NOW,
};

describe('post-quantum attestation statement', () => {
  it('matches the independently computed Fuji vector', () => {
    expect(encodePqAttestation(FUJI_VECTOR).length).toBe(2 + 320 * 2);
    expect(pqAttestationDigest(FUJI_VECTOR)).toBe(FUJI_VECTOR_DIGEST);
    expect(pqAttestationStatement(FUJI_VECTOR)).toBe(`kumply-attest-v1:${FUJI_VECTOR_DIGEST}`);
  });

  it('does not depend on address case', () => {
    const lower = { ...FUJI_VECTOR, verifier: FUJI_VECTOR.verifier.toLowerCase(), attestationStore: FUJI_VECTOR.attestationStore.toLowerCase() };
    expect(pqAttestationDigest(lower)).toBe(FUJI_VECTOR_DIGEST);
  });

  it('changes when any field changes', () => {
    const variants: Partial<PqAttestationFields>[] = [
      { chainId: 43114 },
      { tier: 4 },
      { issuedAt: 1790781245 },
      { expiresAt: 1822317241 },
      { verifier: '0x0000000000000000000000000000000000000001' },
      { subject: '0x0000000000000000000000000000000000000002' },
      { attestationStore: '0xa116261Ed3a848A9E1cd34923D5A0442D1455F71' },
    ];
    for (const v of variants) {
      expect(pqAttestationDigest({ ...FUJI_VECTOR, ...v })).not.toBe(FUJI_VECTOR_DIGEST);
    }
  });

  it('rejects out-of-range input', () => {
    expect(() => encodePqAttestation({ ...FUJI_VECTOR, tier: 0 })).toThrow(/tier/);
    expect(() => encodePqAttestation({ ...FUJI_VECTOR, tier: 6 })).toThrow(/tier/);
    expect(() => encodePqAttestation({ ...FUJI_VECTOR, subject: 'nope' })).toThrow(/subject/);
    expect(() => encodePqAttestation({ ...FUJI_VECTOR, issuedAt: 2n ** 64n })).toThrow();
  });

  it('uses the fixed domain tag', () => {
    expect(PQ_ATTESTATION_DOMAIN).toBe('kumply-attest-v1');
  });
});

describe('ML-DSA-65 keys and signatures', () => {
  it('key id is sha256 of the public key, same from bytes or base64', async () => {
    const k = await pqKeygen(SEED);
    expect(k.keyId).toMatch(/^0x[0-9a-f]{64}$/);
    expect(pqKeyId(k.publicKey)).toBe(k.keyId);
  });

  it('signs and verifies; a flipped byte fails; malformed input is false, not a throw', async () => {
    const k = await pqKeygen(SEED);
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    expect(bundle.alg).toBe('ml-dsa-65');
    expect(bundle.keyId).toBe(k.keyId);
    expect(bundle.signedAt).toBe(NOW);
    expect(Object.keys(bundle).sort()).toEqual(['alg', 'keyId', 'signature', 'signedAt']);

    const statement = pqAttestationStatement(FUJI_VECTOR);
    expect(await verifyPqSignature(k.publicKey, statement, bundle.signature)).toBe(true);

    const raw = Uint8Array.from(atob(bundle.signature), (c) => c.charCodeAt(0));
    raw[100] ^= 0x01;
    const flipped = btoa(String.fromCharCode(...raw));
    expect(await verifyPqSignature(k.publicKey, statement, flipped)).toBe(false);

    expect(await verifyPqSignature(k.publicKey, statement, 'not base64 !!')).toBe(false);
    expect(await verifyPqSignature(k.publicKey, statement, btoa('short'))).toBe(false);
  });
});

describe('evaluatePqAttestation', () => {
  it('valid when the pinned key signed this record and is the first registered key', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const r = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys, registryFirstKeyId: k.keyId });
    expect(r).toEqual({ attestation: 'active', pq: 'valid', statement: `kumply-attest-v1:${FUJI_VECTOR_DIGEST}` });
  });

  it('attestation state comes first: expired stays expired even with a valid signature', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const r = await evaluatePqAttestation({ ...base, now: FUJI_VECTOR.expiresAt as number, record, bundle, issuerKeys: k.keys });
    expect(r.attestation).toBe('expired');
    expect(r.pq).toBe('valid');
  });

  it('revoked or never issued: none, and the signature is not even looked at', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const deleted = { verified: false, tier: 0, timestamp: 0n, expiry: 0n, verifier: '0x0000000000000000000000000000000000000000' };
    const r = await evaluatePqAttestation({ ...base, record: deleted, bundle, issuerKeys: k.keys });
    expect(r).toEqual({ attestation: 'none', pq: 'not-applicable' });
  });

  it('no bundle: unsigned, record unchanged', async () => {
    const k = await issuer();
    const r = await evaluatePqAttestation({ ...base, record, bundle: null, issuerKeys: k.keys });
    expect(r.attestation).toBe('active');
    expect(r.pq).toBe('unsigned');
  });

  it('re-issued record with only the old signature published: stale, not invalid', async () => {
    const k = await issuer();
    // Signed and published for tier 4; then re-issued as tier 5 and the new signature failed.
    const old = { ...FUJI_VECTOR, tier: 4 };
    const bundle = await signPqAttestation(old, k.secretKey, k.publicKey, NOW);
    const r = await evaluatePqAttestation({
      ...base,
      record,
      bundle,
      issuerKeys: k.keys,
      publishedDigest: `0x${pqAttestationDigest(old)}`,
    });
    expect(r.pq).toBe('stale');
    // Same digest as the current record but a signature that does not verify: invalid.
    const tampered = { ...bundle, signature: (await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW)).signature.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')) };
    const r2 = await evaluatePqAttestation({ ...base, record, bundle: tampered, issuerKeys: k.keys, publishedDigest: `0x${FUJI_VECTOR_DIGEST}` });
    expect(r2.pq).toBe('invalid-signature');
  });

  it('a bundle that carries its published digest (as the API serves it) reads stale for an older version', async () => {
    const k = await issuer();
    const old = { ...FUJI_VECTOR, tier: 4 };
    const bundle = { ...(await signPqAttestation(old, k.secretKey, k.publicKey, NOW)), digest: `0x${pqAttestationDigest(old)}` as `0x${string}` };
    const r = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys });
    expect(r.pq).toBe('stale');

    const current = { ...(await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW)), digest: `0x${FUJI_VECTOR_DIGEST}` as `0x${string}` };
    const r2 = await evaluatePqAttestation({ ...base, record, bundle: current, issuerKeys: k.keys });
    expect(r2.pq).toBe('valid');
  });

  it('a signature over a different record is invalid', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation({ ...FUJI_VECTOR, tier: 4 }, k.secretKey, k.publicKey, NOW);
    const r = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys });
    expect(r.pq).toBe('invalid-signature');
  });

  it('a key that is not pinned for this verifier is not recognized, even if its signature is valid', async () => {
    const k = await issuer();
    const attacker = await pqKeygen(new Uint8Array(32).fill(7));
    const bundle = await signPqAttestation(FUJI_VECTOR, attacker.secretKey, attacker.publicKey, NOW);
    const r = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys });
    expect(r).toMatchObject({ pq: 'unrecognized-key', keyReason: 'key-mismatch' });

    // A new verifier with its own key and no pin: not recognized either.
    const other = { ...record, verifier: '0x00000000000000000000000000000000000000aa' };
    const r2 = await evaluatePqAttestation({ ...base, record: other, bundle, issuerKeys: k.keys });
    expect(r2).toMatchObject({ pq: 'unrecognized-key', keyReason: 'no-pinned-key' });
  });

  it('pinned key that is not the first one registered on-chain is flagged not-first', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const other = `0x${'ab'.repeat(32)}` as const;
    const r = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys, registryFirstKeyId: other });
    expect(r).toMatchObject({ pq: 'unrecognized-key', keyReason: 'not-first' });
    const r2 = await evaluatePqAttestation({ ...base, record, bundle, issuerKeys: k.keys, registryFirstKeyId: null });
    expect(r2).toMatchObject({ pq: 'unrecognized-key', keyReason: 'not-registered' });
  });

  it('a pinned entry whose public key does not hash to its keyId is a configuration error', async () => {
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const bad = await pqKeygen(new Uint8Array(32).fill(9));
    const keys = { [FUJI_VECTOR.verifier]: { keyId: k.keyId, publicKey: bad.publicKey } };
    await expect(evaluatePqAttestation({ ...base, record, bundle, issuerKeys: keys })).rejects.toThrow(/does not hash/);
  });
});

describe('KumplyClient.checkPqAttestation', () => {
  it('reads the raw record and the registry, and maps an empty registry slot to not-registered', async () => {
    const { KumplyClient } = await import('../src/index');
    const { vi } = await import('vitest');
    const k = await issuer();
    const bundle = await signPqAttestation(FUJI_VECTOR, k.secretKey, k.publicKey, NOW);
    const client = new KumplyClient({ network: 'fuji', contractAddress: FUJI_VECTOR.attestationStore });
    const row = [true, 5, BigInt(FUJI_VECTOR.issuedAt), BigInt(FUJI_VECTOR.expiresAt), FUJI_VECTOR.verifier];
    const spy = vi.spyOn(client.publicClient, 'readContract').mockImplementation((async (args: { functionName: string }) =>
      args.functionName === 'attestations' ? row : [`0x${'0'.repeat(64)}`, 0n]) as never);

    const r = await client.checkPqAttestation(FUJI_VECTOR.subject, bundle, {
      issuerKeys: k.keys,
      pqKeyRegistryAddress: '0x0000000000000000000000000000000000000abc',
    });
    expect(spy.mock.calls.map((c) => (c[0] as { functionName: string }).functionName)).toEqual(['attestations', 'firstKeyOf']);
    expect(r).toMatchObject({ pq: 'unrecognized-key', keyReason: 'not-registered' });

    spy.mockImplementation((async (args: { functionName: string }) =>
      args.functionName === 'attestations' ? row : [k.keyId, 1n]) as never);
    const r2 = await client.checkPqAttestation(FUJI_VECTOR.subject, bundle, {
      issuerKeys: k.keys,
      pqKeyRegistryAddress: '0x0000000000000000000000000000000000000abc',
    });
    expect(r2.pq).toBe('valid');
  });

  it('refuses networks other than Fuji unless keys are passed', async () => {
    const { KumplyClient } = await import('../src/index');
    const client = new KumplyClient({ network: 'mainnet', contractAddress: FUJI_VECTOR.attestationStore });
    await expect(client.checkPqAttestation(FUJI_VECTOR.subject, null)).rejects.toThrow(/only set up on Fuji/);
  });
});

describe('exports', () => {
  it('pins the Fuji verifier key, and the pinned public key hashes to its keyId', () => {
    const entries = Object.entries(PQ_ISSUER_KEYS.fuji);
    expect(entries.map(([a]) => a)).toEqual(['0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076']);
    for (const [, k] of entries) {
      expect(pqKeyId(k.publicKey)).toBe(k.keyId);
      expect(Uint8Array.from(atob(k.publicKey), (c) => c.charCodeAt(0)).length).toBe(1952);
    }
  });

  it('exposes the registry ABI', () => {
    const names = PQ_KEY_REGISTRY_ABI.map((x) => x.name);
    expect(names).toEqual(['register', 'firstKeyOf', 'publishSignature', 'lastSignatureBlock', 'PqSignaturePublished', 'PqKeyRegistered']);
  });
});
