/**
 * Post-quantum (ML-DSA-65, NIST FIPS 204) signatures on KUMPLY attestations.
 *
 * What this protects: the issuer's statement "address X was verified at tier N by verifier V,
 * issued at T, valid until E". Today that statement is backed only by the verifier's secp256k1
 * key. A second signature with ML-DSA-65 lets anyone check it with a key a quantum computer is
 * not expected to break.
 *
 * What it does NOT protect: transactions, the user's wallet, or the on-chain record itself.
 * Avalanche C-Chain has no native ML-DSA verification, so the signature is checked off-chain
 * (here, in the SDK or a browser), never inside a contract.
 *
 * The signature lives off-chain. Nothing in it adds data to the chain: every field of the
 * signed statement is already public in AttestationStore.
 */
import { encodeAbiParameters, getAddress, isAddress, sha256, stringToBytes, type Hex } from "viem";

/** Domain tag at the start of every signed statement. Changing it is a breaking change. */
export const PQ_ATTESTATION_DOMAIN = "kumply-attest-v1" as const;

/** Signature algorithm: pure ML-DSA-65 (FIPS 204), empty context. */
export const PQ_ALG = "ml-dsa-65" as const;

/** ML-DSA-65 public key length in bytes. */
export const ML_DSA_65_PUBLIC_KEY_BYTES = 1952;

/** ML-DSA-65 signature length in bytes. */
export const ML_DSA_65_SIGNATURE_BYTES = 3309;

/**
 * Canonical ABI types of the signed statement. Fixed by this spec, not by whatever the
 * AttestationStore struct uses today:
 * `abi.encode(string domain, uint256 chainId, address attestationStore, address subject,
 *             uint32 tier, uint64 issuedAt, uint64 expiresAt, address verifier)`.
 */
export const PQ_ATTESTATION_ABI_TYPES = [
  { name: "domain", type: "string" },
  { name: "chainId", type: "uint256" },
  { name: "attestationStore", type: "address" },
  { name: "subject", type: "address" },
  { name: "tier", type: "uint32" },
  { name: "issuedAt", type: "uint64" },
  { name: "expiresAt", type: "uint64" },
  { name: "verifier", type: "address" },
] as const;

/** The on-chain attestation fields a post-quantum signature covers. */
export interface PqAttestationFields {
  /** Chain the attestation lives on (43113 Fuji). */
  chainId: number | bigint;
  /** AttestationStore address that holds the record. */
  attestationStore: string;
  /** Attested address. */
  subject: string;
  /** Tier 1-5, as stored on-chain. */
  tier: number;
  /** Issuance time (the record's `timestamp`, block time of issueAttestation), UNIX seconds. */
  issuedAt: number | bigint;
  /** The record's `expiry`, UNIX seconds. */
  expiresAt: number | bigint;
  /** The record's `verifier`: the address that called issueAttestation. */
  verifier: string;
}

/**
 * What the KUMPLY API serves for an attestation. Only these four fields.
 *
 * `signedAt` is informational (when the issuer produced the signature). It is NOT part of the
 * signed statement, so it must not be relied on as proof of anything.
 */
export interface PqAttestationBundle {
  alg: typeof PQ_ALG;
  /** `0x` + sha256(issuer ML-DSA-65 public key), lowercase hex. */
  keyId: Hex;
  /** ML-DSA-65 signature over the statement, base64. */
  signature: string;
  /** UNIX seconds. Not signed. */
  signedAt: number;
  /**
   * The digest the signature was published with (PqKeyRegistry event), `0x`-prefixed. Optional.
   * When present it is compared with the current record first, so a signature for an earlier
   * version of the record reads `stale`, not `invalid-signature`.
   */
  digest?: Hex;
}

/** An issuer's pinned post-quantum public key. */
export interface PqIssuerKey {
  /** `0x` + sha256(publicKey). */
  keyId: Hex;
  /** ML-DSA-65 public key, base64 (1952 bytes decoded). */
  publicKey: string;
}

/** Map of verifier address (any case) to that verifier's pinned key. */
export type PqIssuerKeyMap = Readonly<Record<string, PqIssuerKey>>;

interface MlDsa65 {
  keygen(seed?: Uint8Array): { publicKey: Uint8Array; secretKey: Uint8Array };
  sign(msg: Uint8Array, secretKey: Uint8Array): Uint8Array;
  verify(sig: Uint8Array, msg: Uint8Array, publicKey: Uint8Array): boolean;
}

let mlDsa65Promise: Promise<MlDsa65> | undefined;

/**
 * Loads ML-DSA-65 on first use. `@noble/post-quantum` ships ESM only; in the CommonJS build
 * this becomes a `require()` of an ES module, which needs Node >= 20.19. Nothing else in the
 * SDK loads it, so older Node keeps working for every other method.
 */
function loadMlDsa65(): Promise<MlDsa65> {
  if (!mlDsa65Promise) {
    mlDsa65Promise = import("@noble/post-quantum/ml-dsa.js").then(
      (m) => m.ml_dsa65 as unknown as MlDsa65,
      (err: unknown) => {
        mlDsa65Promise = undefined;
        throw new Error(
          `@kumply/sdk: could not load @noble/post-quantum (post-quantum methods need Node >= 20.19 or a bundler): ${
            err instanceof Error ? err.message : String(err)
          }`
        );
      }
    );
  }
  return mlDsa65Promise;
}

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

function fromBase64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function assertAddr(value: string, field: string): `0x${string}` {
  if (!isAddress(value)) throw new Error(`@kumply/sdk: ${field} "${value}" is not a valid address.`);
  return getAddress(value);
}

/** ABI-encodes the statement fields exactly as specified by {@link PQ_ATTESTATION_ABI_TYPES}. */
export function encodePqAttestation(fields: PqAttestationFields): Hex {
  const tier = fields.tier;
  if (!Number.isInteger(tier) || tier < 1 || tier > 5) {
    throw new Error(`@kumply/sdk: tier ${tier} is outside 1-5.`);
  }
  return encodeAbiParameters(PQ_ATTESTATION_ABI_TYPES, [
    PQ_ATTESTATION_DOMAIN,
    BigInt(fields.chainId),
    assertAddr(fields.attestationStore, "attestationStore"),
    assertAddr(fields.subject, "subject"),
    tier,
    BigInt(fields.issuedAt),
    BigInt(fields.expiresAt),
    assertAddr(fields.verifier, "verifier"),
  ]);
}

/** `sha256(encodePqAttestation(fields))`, lowercase hex without `0x`. */
export function pqAttestationDigest(fields: PqAttestationFields): string {
  return sha256(encodePqAttestation(fields)).slice(2);
}

/** The exact string that is signed: `kumply-attest-v1:<sha256 hex>`. */
export function pqAttestationStatement(fields: PqAttestationFields): string {
  return `${PQ_ATTESTATION_DOMAIN}:${pqAttestationDigest(fields)}`;
}

/** Key id of an ML-DSA-65 public key: `0x` + sha256(publicKey). Also what the on-chain registry stores. */
export function pqKeyId(publicKey: Uint8Array | string): Hex {
  const bytes = typeof publicKey === "string" ? fromBase64(publicKey) : publicKey;
  return sha256(bytes);
}

/**
 * Generates an ML-DSA-65 key pair. Issuer-side only. The secret key must live where the
 * verifier's classic key lives (server environment), never in a repo or a log.
 */
export async function pqKeygen(seed?: Uint8Array): Promise<{ publicKey: string; secretKey: Uint8Array; keyId: Hex }> {
  const ml = await loadMlDsa65();
  const { publicKey, secretKey } = ml.keygen(seed);
  return { publicKey: toBase64(publicKey), secretKey, keyId: pqKeyId(publicKey) };
}

/**
 * Issuer-side: signs the statement for an attestation that is already mined (issuedAt is the
 * block time, so it is only known after the transaction lands).
 */
export async function signPqAttestation(
  fields: PqAttestationFields,
  secretKey: Uint8Array,
  publicKey: string,
  now: number = Math.floor(Date.now() / 1000)
): Promise<PqAttestationBundle> {
  const ml = await loadMlDsa65();
  const signature = ml.sign(stringToBytes(pqAttestationStatement(fields)), secretKey);
  return { alg: PQ_ALG, keyId: pqKeyId(publicKey), signature: toBase64(signature), signedAt: now };
}

/** Checks an ML-DSA-65 signature over a statement. Malformed input returns false, never throws. */
export async function verifyPqSignature(publicKey: string, statement: string, signature: string): Promise<boolean> {
  let pk: Uint8Array;
  let sig: Uint8Array;
  try {
    pk = fromBase64(publicKey);
    sig = fromBase64(signature);
  } catch {
    return false;
  }
  if (pk.length !== ML_DSA_65_PUBLIC_KEY_BYTES || sig.length !== ML_DSA_65_SIGNATURE_BYTES) return false;
  const ml = await loadMlDsa65();
  try {
    return ml.verify(sig, stringToBytes(statement), pk);
  } catch {
    return false;
  }
}

/** Looks up the pinned key of a verifier, case-insensitively. */
export function findPinnedIssuerKey(keys: PqIssuerKeyMap, verifier: string): PqIssuerKey | undefined {
  const want = verifier.toLowerCase();
  for (const [addr, key] of Object.entries(keys)) {
    if (addr.toLowerCase() === want) return key;
  }
  return undefined;
}

/**
 * State of the attestation itself. Always read this first: a valid post-quantum signature
 * says who issued a record, not that the record is still active.
 *
 * - `active`: verified and not expired.
 * - `expired`: the record exists but its expiry has passed.
 * - `none`: never issued, or revoked (revoke deletes the record, so the two look the same).
 */
export type AttestationState = "active" | "expired" | "none";

/**
 * Post-quantum signature status.
 *
 * - `valid`: the verifier's pinned key signed this exact record, and that key is the first one
 *   the verifier registered on-chain (when a registry was checked).
 * - `unsigned`: no signature was provided (every attestation issued before this feature).
 * - `unrecognized-key`: the verifier has no pinned key, the bundle names another key, or the
 *   pinned key is not the verifier's first registered key (see `keyReason`).
 * - `stale`: the last published signature is for an earlier version of this record (it was
 *   re-issued and not signed again). Not tampering: this version simply has no signature.
 * - `invalid-signature`: the signature names this exact record and the right key, but does not
 *   verify. That is the only status that suggests tampering.
 * - `not-applicable`: there is no record to check.
 */
export type PqSignatureStatus =
  | "valid"
  | "unsigned"
  | "stale"
  | "unrecognized-key"
  | "invalid-signature"
  | "not-applicable";

/** Why a key was not recognized. */
export type PqKeyReason = "no-pinned-key" | "key-mismatch" | "not-registered" | "not-first";

/** Result of {@link evaluatePqAttestation}. */
export interface PqAttestationCheck {
  attestation: AttestationState;
  pq: PqSignatureStatus;
  keyReason?: PqKeyReason;
  /** Recomputed statement, when there is a record. */
  statement?: string;
}

/** Raw on-chain record, as returned by the `attestations(address)` getter. */
export interface RawAttestationRecord {
  verified: boolean;
  tier: number;
  timestamp: number | bigint;
  expiry: number | bigint;
  verifier: string;
}

/**
 * Pure check, no network: combines the raw on-chain record, the served bundle, the pinned
 * issuer keys and (optionally) the verifier's first key from the on-chain registry.
 *
 * @param registryFirstKeyId - `undefined` skips the registry cross-check; `null` means the
 *   registry was read and the verifier has no registered key.
 */
export async function evaluatePqAttestation(params: {
  chainId: number | bigint;
  attestationStore: string;
  subject: string;
  record: RawAttestationRecord;
  bundle: PqAttestationBundle | null | undefined;
  issuerKeys: PqIssuerKeyMap;
  registryFirstKeyId?: Hex | null;
  /** Digest the signature was published with (from PqKeyRegistry). Compared before verifying. */
  publishedDigest?: Hex;
  now?: number;
}): Promise<PqAttestationCheck> {
  const { record } = params;
  const now = params.now ?? Math.floor(Date.now() / 1000);

  if (!record.verified) return { attestation: "none", pq: "not-applicable" };
  const attestation: AttestationState = Number(record.expiry) > now ? "active" : "expired";

  const statement = pqAttestationStatement({
    chainId: params.chainId,
    attestationStore: params.attestationStore,
    subject: params.subject,
    tier: Number(record.tier),
    issuedAt: record.timestamp,
    expiresAt: record.expiry,
    verifier: record.verifier,
  });

  const bundle = params.bundle;
  if (!bundle) return { attestation, pq: "unsigned", statement };
  const publishedDigest = params.publishedDigest ?? bundle.digest;
  if (publishedDigest !== undefined) {
    const expected = `0x${statement.slice(PQ_ATTESTATION_DOMAIN.length + 1)}`;
    if (publishedDigest.toLowerCase() !== expected) return { attestation, pq: "stale", statement };
  }

  const pinned = findPinnedIssuerKey(params.issuerKeys, record.verifier);
  if (!pinned) return { attestation, pq: "unrecognized-key", keyReason: "no-pinned-key", statement };
  if (bundle.alg !== PQ_ALG || bundle.keyId.toLowerCase() !== pinned.keyId.toLowerCase()) {
    return { attestation, pq: "unrecognized-key", keyReason: "key-mismatch", statement };
  }
  if (pqKeyId(pinned.publicKey).toLowerCase() !== pinned.keyId.toLowerCase()) {
    throw new Error(`@kumply/sdk: pinned key for ${record.verifier} does not hash to its keyId.`);
  }
  if (params.registryFirstKeyId === null) {
    return { attestation, pq: "unrecognized-key", keyReason: "not-registered", statement };
  }
  if (params.registryFirstKeyId !== undefined && params.registryFirstKeyId.toLowerCase() !== pinned.keyId.toLowerCase()) {
    return { attestation, pq: "unrecognized-key", keyReason: "not-first", statement };
  }

  const ok = await verifyPqSignature(pinned.publicKey, statement, bundle.signature);
  return { attestation, pq: ok ? "valid" : "invalid-signature", statement };
}
