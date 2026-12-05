/**
 * Post-quantum signatures on-chain: publishing them through PqKeyRegistry (issuer side) and
 * reading them back (anyone). The registry only stores and emits; ML-DSA verification stays
 * off-chain, in {@link evaluatePqAttestation}.
 */
import { getAddress, hexToBytes, bytesToHex, isAddress, type Hex } from "viem";
import { ATTESTATION_STORE_ABI, PQ_KEY_REGISTRY_ABI } from "./contracts";
import {
  PQ_ALG,
  pqAttestationDigest,
  pqKeygen,
  signPqAttestation,
  type PqAttestationBundle,
} from "./pq";

/*
 * The client parameters are structural on purpose: an app often has its own copy of viem, and
 * viem's PublicClient / WalletClient types from two copies are not assignable to each other.
 * Any viem client (or anything with these methods) fits.
 */

/** The read methods the post-quantum helpers use. A viem PublicClient fits. */
export interface PqReadClient {
  readContract(args: any): Promise<unknown>;
  getLogs?(args: any): Promise<readonly any[]>;
  getBlock?(args: { blockNumber: bigint }): Promise<{ timestamp: bigint }>;
  getChainId?(): Promise<number>;
  waitForTransactionReceipt?(args: { hash: Hex }): Promise<{ status: string }>;
}

/** The write method the issuer side uses. A viem WalletClient with an account fits. */
export interface PqWriteClient {
  account?: { address: string } | null;
  chain?: unknown;
  writeContract(args: any): Promise<Hex>;
}

/** A signature read back from PqKeyRegistry. `signedAt` is the block time of the publication. */
export interface PublishedPqSignature extends PqAttestationBundle {
  /** sha256 of the statement encoding, as published (0x-prefixed). */
  digest: Hex;
  /** Block the signature was published in. */
  blockNumber: bigint;
}

function base64ToBytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

/** Parses a 32-byte hex seed (with or without 0x). Throws without echoing the value. */
export function parsePqSeed(seed: string | Uint8Array): Uint8Array {
  if (seed instanceof Uint8Array) {
    if (seed.length !== 32) throw new Error("@kumply/sdk: the post-quantum seed must be 32 bytes.");
    return seed;
  }
  const hex = seed.trim().replace(/^0x/, "");
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) throw new Error("@kumply/sdk: the post-quantum seed must be 32 bytes of hex.");
  return hexToBytes(`0x${hex}`);
}

/**
 * Reads the last signature `signer` published about `subject`: one view call for the block
 * number, then one getLogs call on that single block. Returns null if there is none.
 */
export async function getPublishedPqSignature(
  publicClient: PqReadClient,
  registry: string,
  signer: string,
  subject: string
): Promise<PublishedPqSignature | null> {
  if (!isAddress(registry) || !isAddress(signer) || !isAddress(subject)) {
    throw new Error("@kumply/sdk: getPublishedPqSignature needs valid addresses.");
  }
  const block = (await publicClient.readContract({
    address: getAddress(registry),
    abi: PQ_KEY_REGISTRY_ABI,
    functionName: "lastSignatureBlock",
    args: [getAddress(signer), getAddress(subject)],
  })) as bigint;
  if (block === 0n) return null;
  if (!publicClient.getLogs || !publicClient.getBlock) throw new Error("@kumply/sdk: the client needs getLogs and getBlock.");

  const logs = await publicClient.getLogs({
    address: getAddress(registry),
    event: PQ_KEY_REGISTRY_ABI.find((x) => x.type === "event" && x.name === "PqSignaturePublished") as Extract<
      (typeof PQ_KEY_REGISTRY_ABI)[number],
      { type: "event"; name: "PqSignaturePublished" }
    >,
    args: { signer: getAddress(signer), subject: getAddress(subject) },
    fromBlock: block,
    toBlock: block,
  });
  const last = logs[logs.length - 1] as
    | { args: { keyId?: Hex; digest?: Hex; signature?: Hex } }
    | undefined;
  if (!last || !last.args.signature || !last.args.keyId || !last.args.digest) return null;
  const { timestamp } = await publicClient.getBlock({ blockNumber: block });

  return {
    alg: PQ_ALG,
    keyId: last.args.keyId,
    signature: bytesToBase64(hexToBytes(last.args.signature)),
    signedAt: Number(timestamp),
    digest: last.args.digest,
    blockNumber: block,
  };
}

/** Result of {@link publishPqAttestation}. Never throws: issuance must not depend on it. */
export type PublishPqResult =
  | { ok: true; txHash: Hex; digest: Hex; keyId: Hex }
  | { ok: false; reason: string };

/**
 * Issuer side, called right after `issueAttestation` is mined: reads the record back, signs the
 * statement with the ML-DSA-65 key derived from `seed`, and publishes the signature through
 * PqKeyRegistry. Both issuing routes (the Sumsub webhook and identity linking) call this same
 * function.
 *
 * It never throws. If anything fails, the attestation stays exactly as issued, just without a
 * post-quantum signature, and the caller logs `reason`. `reason` never contains the seed.
 */
export async function publishPqAttestation(params: {
  publicClient: PqReadClient;
  walletClient: PqWriteClient;
  pqKeyRegistry: string;
  attestationStore: string;
  subject: string;
  seed: string | Uint8Array;
  /** Pinned, not estimated: Fuji's RPC has returned absurd gas estimates. */
  gas?: bigint;
}): Promise<PublishPqResult> {
  try {
    const { publicClient, walletClient } = params;
    if (!walletClient.account) return { ok: false, reason: "the wallet client has no account" };
    if (!publicClient.getChainId || !publicClient.waitForTransactionReceipt) {
      return { ok: false, reason: "the public client needs getChainId and waitForTransactionReceipt" };
    }
    const seed = parsePqSeed(params.seed);
    const subject = getAddress(params.subject);
    const store = getAddress(params.attestationStore);

    const [verified, tier, timestamp, expiry, verifier] = (await publicClient.readContract({
      address: store,
      abi: ATTESTATION_STORE_ABI,
      functionName: "attestations",
      args: [subject],
    })) as [boolean, number, bigint, bigint, `0x${string}`];
    if (!verified) return { ok: false, reason: "no attestation on-chain for this subject" };
    if (getAddress(verifier) !== getAddress(walletClient.account.address)) {
      return { ok: false, reason: "the record was issued by another verifier; only the issuer signs its own records" };
    }

    const fields = {
      chainId: await publicClient.getChainId(),
      attestationStore: store,
      subject,
      tier: Number(tier),
      issuedAt: timestamp,
      expiresAt: expiry,
      verifier,
    };
    const key = await pqKeygen(seed);
    const bundle = await signPqAttestation(fields, key.secretKey, key.publicKey);
    const digest = `0x${pqAttestationDigest(fields)}` as Hex;

    const txHash = await walletClient.writeContract({
      address: getAddress(params.pqKeyRegistry),
      abi: PQ_KEY_REGISTRY_ABI,
      functionName: "publishSignature",
      args: [subject, digest, bytesToHex(base64ToBytes(bundle.signature))],
      gas: params.gas ?? 400_000n,
      chain: walletClient.chain,
      account: walletClient.account,
    });
    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
    if (receipt.status !== "success") return { ok: false, reason: `publishSignature reverted (${txHash})` };
    return { ok: true, txHash, digest, keyId: key.keyId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    // viem errors can include the RPC URL, which may carry an API key: strip URLs before logging.
    return { ok: false, reason: msg.replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, "[url]").slice(0, 300) };
  }
}
