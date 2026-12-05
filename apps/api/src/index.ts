import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { z } from 'zod';
import crypto from 'crypto';
import { BaseError, ContractFunctionRevertedError, createPublicClient, createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { avalancheFuji } from 'viem/chains';
import { KumplyClient, ATTESTATION_STORE_ABI, IDENTITY_LINK_REGISTRY_ABI, publishPqAttestation, getPublishedPqSignature } from '@kumply/sdk';
import { isUndeployedSmartAccountSignature } from './link-signatures';

dotenv.config({ path: '../../.env' });

// ──────────────────────────────────────────────────────────────────
// Structured logger — timestamped JSON for audit trail
// ──────────────────────────────────────────────────────────────────
type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'AUDIT';

function log(level: LogLevel, event: string, data?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...data,
  };
  if (level === 'ERROR') {
    console.error(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

// ──────────────────────────────────────────────────────────────────
// Tier mapping — Sumsub level names → on-chain tier numbers
// ──────────────────────────────────────────────────────────────────
const LEVEL_TO_TIER: Record<string, number> = {
  'basic-kyc': 1,
  'standard-kyc': 2,
  'enhanced-kyc': 3,
  'business-kyb': 4,
  'agent-kya': 5,
};

// ──────────────────────────────────────────────────────────────────
// App setup
// ──────────────────────────────────────────────────────────────────
const app = express();

// Trust proxy (needed for Railway/Render rate limiting by real IP)
app.set('trust proxy', 1);

// ──────────────────────────────────────────────────────────────────
// CORS — supports multiple origins via comma-separated env var
// e.g. CORS_ORIGIN=https://kumply.xyz,https://www.kumply.xyz
// ──────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, Postman, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'X-API-Key'],
}));

// Raw body needed for Sumsub HMAC verification
app.use('/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// Security headers — Avalanche ecosystem best practice
app.use(helmet({
  contentSecurityPolicy: false, // handled by Vercel for frontend
  crossOriginEmbedderPolicy: false,
}));

// ──────────────────────────────────────────────────────────────────
// Rate Limiting
// ──────────────────────────────────────────────────────────────────
const tokenLimiter = rateLimit({
  windowMs: 60 * 1000,    // 1 minute
  max: 20,                 // 20 token requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,               // Sumsub can send bursts; generous limit
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many webhook calls.' },
});

const healthLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

const linkLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many link requests, please try again later.' },
});

// ──────────────────────────────────────────────────────────────────
// API Key middleware — protects public SDK token endpoint
// ──────────────────────────────────────────────────────────────────
function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const apiKey = process.env.API_KEY;
  if (!apiKey) { next(); return; }
  const provided = req.headers['x-api-key'];
  if (provided !== apiKey) {
    log('WARN', 'api_key_rejected', { ip: req.ip, path: req.path });
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

// ──────────────────────────────────────────────────────────────────
// On-chain clients
// ──────────────────────────────────────────────────────────────────
const privateKey = process.env.DEPLOYER_PRIVATE_KEY as `0x${string}`;
const contractAddress = process.env.CONTRACT_ATTESTATION_STORE as `0x${string}`;
const complianceGateAddress = process.env.CONTRACT_COMPLIANCE_GATE as `0x${string}`;

if (!privateKey) log('WARN', 'startup', { msg: 'DEPLOYER_PRIVATE_KEY not set — webhook issuance disabled' });
if (!contractAddress) log('WARN', 'startup', { msg: 'CONTRACT_ATTESTATION_STORE not set' });

const account = privateKey ? privateKeyToAccount(privateKey) : undefined;

const walletClient = account ? createWalletClient({
  account,
  chain: avalancheFuji,
  transport: http(process.env.FUJI_RPC_URL),
}) : null;

const publicClient = createPublicClient({
  chain: avalancheFuji,
  transport: http(process.env.FUJI_RPC_URL),
});

const kumplyClient = contractAddress ? new KumplyClient({
  network: 'fuji',
  contractAddress,
  rpcUrl: process.env.FUJI_RPC_URL,
}) : null;

// IdentityLinkRegistry — Fuji only. Lets a user link a new wallet to an already-verified
// identity via dual EIP-712 signatures, without repeating Sumsub document KYC. See
// contracts/contracts/IdentityLinkRegistry.sol for the on-chain half of this flow.
const identityLinkRegistryAddress = process.env.CONTRACT_IDENTITY_LINK_REGISTRY as `0x${string}` | undefined;
if (!identityLinkRegistryAddress) {
  log('WARN', 'startup', { msg: 'CONTRACT_IDENTITY_LINK_REGISTRY not set — /api/link-address disabled' });
}

// Post-quantum signatures (Fuji only). The seed is the issuer's ML-DSA-65 key material: it lives
// next to DEPLOYER_PRIVATE_KEY and is never logged. Without both values issuance works as before,
// just without a post-quantum signature.
const pqKeyRegistryAddress = process.env.CONTRACT_PQ_KEY_REGISTRY as `0x${string}` | undefined;
const pqSeed = process.env.PQ_ISSUER_SEED;
if (!pqKeyRegistryAddress || !pqSeed) {
  log('WARN', 'startup', { msg: 'CONTRACT_PQ_KEY_REGISTRY or PQ_ISSUER_SEED not set: post-quantum signatures disabled' });
}

/** Signs and publishes the post-quantum signature after an issuance. Never throws. */
async function publishPq(subject: `0x${string}`, context: Record<string, unknown>): Promise<void> {
  if (!pqKeyRegistryAddress || !pqSeed || !walletClient) return;
  const r = await publishPqAttestation({
    publicClient,
    walletClient,
    pqKeyRegistry: pqKeyRegistryAddress,
    attestationStore: contractAddress,
    subject,
    seed: pqSeed,
  });
  if (r.ok) log('AUDIT', 'pq_signature_published', { address: subject, txHash: r.txHash, digest: r.digest, ...context });
  else log('WARN', 'pq_signature_failed', { address: subject, reason: r.reason, ...context });
}

const LINK_REQUEST_DOMAIN = {
  name: 'KumplyIdentityLinkRegistry',
  version: '1',
  chainId: avalancheFuji.id,
  verifyingContract: identityLinkRegistryAddress,
} as const;

const LINK_REQUEST_TYPES = {
  LinkRequest: [
    { name: 'oldAddress', type: 'address' },
    { name: 'newAddress', type: 'address' },
    { name: 'oldNonce', type: 'uint256' },
    { name: 'newNonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
} as const;

// ──────────────────────────────────────────────────────────────────
// In-session idempotency cache
// Primary guard: on-chain verify() check (persistent across restarts)
// Secondary guard: this Map prevents concurrent duplicate processing
// TTL cleanup prevents memory leaks on long-running servers
// ──────────────────────────────────────────────────────────────────
const processingApplicants = new Map<string, number>();

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, ts] of processingApplicants) {
    if (now - ts > 5 * 60 * 1000) processingApplicants.delete(key);
  }
}, 5 * 60 * 1000);

// Same pattern, keyed by lowercased oldAddress — serializes concurrent /api/link-address
// requests for the same identity so they can't race the on-chain nonce.
const processingLinks = new Map<string, number>();
setInterval(() => {
  const now = Date.now();
  for (const [key, ts] of processingLinks) {
    if (now - ts > 5 * 60 * 1000) processingLinks.delete(key);
  }
}, 5 * 60 * 1000);

// ──────────────────────────────────────────────────────────────────
// Validation
// ──────────────────────────────────────────────────────────────────
const TokenRequestSchema = z.object({
  userId: z.string().min(1).max(200),
  levelName: z.string().min(1).max(100),
});

const ADDRESS_REGEX = /^0x[0-9a-fA-F]{40}$/;
const HEX_SIGNATURE_REGEX = /^0x[0-9a-fA-F]+$/;

const LinkAddressRequestSchema = z.object({
  oldAddress: z.string().regex(ADDRESS_REGEX, 'oldAddress must be a valid Ethereum address'),
  newAddress: z.string().regex(ADDRESS_REGEX, 'newAddress must be a valid Ethereum address'),
  oldNonce: z.union([z.string(), z.number()]).transform((v) => BigInt(v)),
  newNonce: z.union([z.string(), z.number()]).transform((v) => BigInt(v)),
  deadline: z.union([z.string(), z.number()]).transform((v) => BigInt(v)),
  oldSignature: z.string().regex(HEX_SIGNATURE_REGEX, 'oldSignature must be a hex string'),
  newSignature: z.string().regex(HEX_SIGNATURE_REGEX, 'newSignature must be a hex string'),
});

// ──────────────────────────────────────────────────────────────────
// Sumsub HMAC signature helper
// ──────────────────────────────────────────────────────────────────
function createSumsubSignature(config: {
  method: string;
  url: string;
  ts: number;
  body?: unknown;
}): string {
  const hmac = crypto.createHmac('sha256', process.env.SUMSUB_SECRET_KEY || '');
  hmac.update(config.ts + config.method + config.url);
  if (config.body) hmac.update(JSON.stringify(config.body));
  return hmac.digest('hex');
}

// ──────────────────────────────────────────────────────────────────
// GET / — API root redirect
// ──────────────────────────────────────────────────────────────────
app.get('/', (_req: Request, res: Response) => {
  res.redirect('/health');
});

// ──────────────────────────────────────────────────────────────────
// POST /api/token — generate Sumsub SDK token for frontend
// ──────────────────────────────────────────────────────────────────
app.post('/api/token', tokenLimiter, requireApiKey, async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, levelName } = TokenRequestSchema.parse(req.body);

    if (!process.env.SUMSUB_APP_TOKEN || !process.env.SUMSUB_SECRET_KEY) {
      log('ERROR', 'token_missing_credentials');
      res.status(500).json({ error: 'Sumsub credentials not configured' });
      return;
    }

    const ts = Math.floor(Date.now() / 1000);
    const url = `/resources/accessTokens?userId=${encodeURIComponent(userId)}&levelName=${encodeURIComponent(levelName)}`;
    const signature = createSumsubSignature({ method: 'POST', url, ts });

    const response = await fetch(`${process.env.SUMSUB_BASE_URL || 'https://api.sumsub.com'}${url}`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'X-App-Token': process.env.SUMSUB_APP_TOKEN,
        'X-App-Access-Sig': signature,
        'X-App-Access-Ts': ts.toString(),
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      log('ERROR', 'sumsub_token_error', { status: response.status, body: errText });
      throw new Error(`Sumsub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    log('INFO', 'token_issued', { userId: userId.slice(0, 10) + '...', levelName });
    res.json(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors });
    } else {
      log('ERROR', 'token_exception', { message: String(error) });
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /webhook/sumsub — receive KYC approval and issue attestation
// ──────────────────────────────────────────────────────────────────
app.post('/webhook/sumsub', webhookLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Always verify HMAC — no dev bypass
    const signature = req.headers['x-payload-digest'] as string | undefined;
    const secret = process.env.SUMSUB_WEBHOOK_SECRET || process.env.SUMSUB_SECRET_KEY || '';

    if (!secret) {
      log('ERROR', 'webhook_no_secret');
      res.status(500).json({ error: 'Webhook secret not configured' });
      return;
    }

    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(req.body);
    const calculated = hmac.digest('hex');

    // Constant-time comparison — a plain !== leaks timing information proportional to
    // the position of the first differing byte, a known side channel on HMAC checks.
    const providedBuf = Buffer.from(signature ?? '', 'utf8');
    const calculatedBuf = Buffer.from(calculated, 'utf8');
    const validSignature =
      providedBuf.length === calculatedBuf.length &&
      crypto.timingSafeEqual(providedBuf, calculatedBuf);

    if (!signature || !validSignature) {
      log('WARN', 'webhook_invalid_signature', { provided: signature?.slice(0, 10) });
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }

    const payload = JSON.parse(req.body.toString());
    const { reviewResult, applicantId, externalUserId, levelName } = payload;

    log('INFO', 'webhook_received', {
      applicantId,
      reviewAnswer: reviewResult?.reviewAnswer,
      levelName,
    });

    // 2. Only process GREEN (approved) results
    if (reviewResult?.reviewAnswer !== 'GREEN') {
      res.status(200).send('OK');
      return;
    }

    if (!walletClient || !account || !kumplyClient) {
      log('ERROR', 'webhook_no_signer', { applicantId });
      res.status(503).json({ error: 'Attestation issuance not configured' });
      return;
    }

    // 3. Mark as processing BEFORE async work — prevents concurrent duplicates
    if (processingApplicants.has(applicantId)) {
      log('INFO', 'webhook_duplicate_skipped', { applicantId });
      res.status(200).send('OK');
      return;
    }
    processingApplicants.set(applicantId, Date.now());

    // 4. On-chain idempotency check — handles server restarts
    const alreadyVerified = await kumplyClient.isVerified(externalUserId);
    if (alreadyVerified) {
      log('INFO', 'webhook_already_attested', { address: externalUserId, applicantId });
      res.status(200).send('OK');
      return;
    }

    // 5. Determine tier from Sumsub level name
    if (!(levelName in LEVEL_TO_TIER)) {
      log('WARN', 'webhook_unknown_level', { levelName, applicantId, defaultTier: 1 });
    }
    const tier = LEVEL_TO_TIER[levelName] ?? 1;

    // 6. 1-year expiry from now
    const expiry = BigInt(Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60);

    // 7. Submit and wait for on-chain confirmation
    log('AUDIT', 'attestation_issuing', {
      address: externalUserId,
      tier,
      levelName,
      applicantId,
      expiry: expiry.toString(),
    });

    // Gas is pinned rather than estimated: Fuji's RPC has intermittently returned
    // absurd eth_estimateGas values (observed 9.3e15, far above the block limit),
    // which surfaces as "exceeds block gas limit" and silently drops the attestation.
    // issueAttestation is a bounded storage write — 300k is a generous ceiling.
    const txHash = await walletClient.writeContract({
      address: contractAddress,
      abi: ATTESTATION_STORE_ABI,
      functionName: 'issueAttestation',
      args: [externalUserId as `0x${string}`, tier, expiry],
      gas: 300_000n,
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

    log('AUDIT', 'attestation_confirmed', {
      address: externalUserId,
      tier,
      applicantId,
      txHash,
      blockNumber: receipt.blockNumber.toString(),
      gasUsed: receipt.gasUsed.toString(),
    });

    res.status(200).send('OK');

    // Second, post-quantum signature over the mined record, after answering Sumsub so its
    // webhook timeout never depends on a second transaction. Never undoes issuance.
    void publishPq(externalUserId as `0x${string}`, { applicantId });
  } catch (error) {
    log('ERROR', 'webhook_exception', { message: String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /api/link-address — link a new wallet to an already-verified identity
//
// Both oldAddress (already attested) and newAddress must sign the same EIP-712
// LinkRequest off-chain — mutual consent, not a unilateral claim. This endpoint
// pre-verifies both signatures, then submits two separate on-chain transactions:
// IdentityLinkRegistry.linkAddress (bookkeeping only) followed by the existing,
// unmodified AttestationStore.issueAttestation (mirrors oldAddress's current tier
// onto newAddress). Kept as two txs rather than one atomic call so this feature
// never needs IdentityLinkRegistry to hold VERIFIER_ROLE on the live, verified
// AttestationStore — see docs/audits or the identity-linking design notes.
// ──────────────────────────────────────────────────────────────────
app.post('/api/link-address', linkLimiter, async (req: Request, res: Response): Promise<void> => {
  let lockKey: string | undefined;
  try {
    const parsed = LinkAddressRequestSchema.parse(req.body);
    const oldAddress = parsed.oldAddress as `0x${string}`;
    const newAddress = parsed.newAddress as `0x${string}`;
    const { oldNonce, newNonce, deadline, oldSignature, newSignature } = parsed;

    if (!walletClient || !account || !kumplyClient) {
      res.status(503).json({ error: 'Attestation issuance not configured' });
      return;
    }
    if (!identityLinkRegistryAddress) {
      res.status(503).json({ error: 'IdentityLinkRegistry not configured' });
      return;
    }

    // The contract enforces the deadline on linkAddress, but the retry path below never calls
    // linkAddress, so check it here for every request, before any RPC work.
    if (deadline < BigInt(Math.floor(Date.now() / 1000))) {
      res.status(400).json({ error: 'Link request expired', reason: 'RequestExpired' });
      return;
    }

    lockKey = oldAddress.toLowerCase();
    if (processingLinks.has(lockKey)) {
      log('INFO', 'link_duplicate_skipped', { oldAddress });
      res.status(409).json({ error: 'A link request for this address is already in progress' });
      return;
    }
    processingLinks.set(lockKey, Date.now());

    const message = { oldAddress, newAddress, oldNonce, newNonce, deadline };

    const [oldSigValid, newSigValid] = await Promise.all([
      publicClient.verifyTypedData({
        address: oldAddress,
        domain: LINK_REQUEST_DOMAIN,
        types: LINK_REQUEST_TYPES,
        primaryType: 'LinkRequest',
        message,
        signature: oldSignature as `0x${string}`,
      }),
      publicClient.verifyTypedData({
        address: newAddress,
        domain: LINK_REQUEST_DOMAIN,
        types: LINK_REQUEST_TYPES,
        primaryType: 'LinkRequest',
        message,
        signature: newSignature as `0x${string}`,
      }),
    ]);

    if (!oldSigValid || !newSigValid) {
      log('WARN', 'link_invalid_signature', { oldAddress, newAddress, oldSigValid, newSigValid });
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }

    // viem accepted the signatures, but it also accepts ERC-6492 signatures from smart accounts
    // that are not deployed yet. The registry checks on-chain with EOA/ERC-1271 only, so reject
    // that case here instead of sending a linkAddress tx that would revert.
    const [oldCode, newCode] = await Promise.all([
      publicClient.getCode({ address: oldAddress }),
      publicClient.getCode({ address: newAddress }),
    ]);
    for (const [addr, code, sig] of [
      [oldAddress, oldCode, oldSignature],
      [newAddress, newCode, newSignature],
    ] as const) {
      if (isUndeployedSmartAccountSignature(code, sig)) {
        log('WARN', 'link_smart_account_not_deployed', { address: addr });
        res.status(400).json({
          error: 'Smart account not deployed',
          code: 'SMART_ACCOUNT_NOT_DEPLOYED',
          address: addr,
          hint: 'Deploy the smart account first (any first UserOperation does it), then sign the link request again.',
        });
        return;
      }
    }

    const oldStatus = await kumplyClient.verify(oldAddress);
    if (!oldStatus.verified) {
      res.status(400).json({ error: 'oldAddress does not hold a valid attestation' });
      return;
    }

    // Idempotent retry: if a previous attempt already linked on-chain (e.g. this process
    // crashed between the two txs), skip straight to issuance instead of re-submitting
    // linkAddress, which would now correctly revert with AlreadyLinked.
    const currentCanonical = (await publicClient.readContract({
      address: identityLinkRegistryAddress,
      abi: IDENTITY_LINK_REGISTRY_ABI,
      functionName: 'canonicalOf',
      args: [newAddress],
    })) as `0x${string}`;
    const alreadyLinked = currentCanonical.toLowerCase() !== newAddress.toLowerCase();

    if (alreadyLinked) {
      // Retry only within the same group. Signed requests are public once linkAddress lands
      // (they are in its calldata), so without this check anyone could replay an old request
      // to mirror oldAddress's tier onto an address that sits in a different group.
      const oldRoot = (await publicClient.readContract({
        address: identityLinkRegistryAddress,
        abi: IDENTITY_LINK_REGISTRY_ABI,
        functionName: 'canonicalOf',
        args: [oldAddress],
      })) as `0x${string}`;
      if (oldRoot.toLowerCase() !== currentCanonical.toLowerCase()) {
        log('WARN', 'link_retry_other_group', { oldAddress, newAddress, newRoot: currentCanonical, oldRoot });
        res.status(409).json({ error: 'newAddress is linked to a different identity' });
        return;
      }
    }

    if (!alreadyLinked) {
      log('AUDIT', 'link_creating', { oldAddress, newAddress, tier: oldStatus.tier });

      // Simulate first so a request the registry would reject (bad nonce, expired deadline,
      // already attested, ERC-1271 wallet that rejects the signature) gets a 400 with the
      // contract's own error name, and no gas is spent on a reverting tx.
      try {
        await publicClient.simulateContract({
          account,
          address: identityLinkRegistryAddress,
          abi: IDENTITY_LINK_REGISTRY_ABI,
          functionName: 'linkAddress',
          args: [oldAddress, newAddress, oldNonce, newNonce, deadline, oldSignature as `0x${string}`, newSignature as `0x${string}`],
        });
      } catch (simError) {
        const reverted =
          simError instanceof BaseError
            ? simError.walk((e) => e instanceof ContractFunctionRevertedError)
            : null;
        if (reverted instanceof ContractFunctionRevertedError) {
          const reason = reverted.data?.errorName ?? 'reverted';
          log('WARN', 'link_simulation_reverted', { oldAddress, newAddress, reason });
          res.status(400).json({ error: 'Link request rejected by the registry', reason });
          return;
        }
        throw simError;
      }

      // Gas pinned for the same reason issueAttestation is below — Fuji's RPC has a
      // documented history of returning absurd eth_estimateGas values.
      const linkTxHash = await walletClient.writeContract({
        address: identityLinkRegistryAddress,
        abi: IDENTITY_LINK_REGISTRY_ABI,
        functionName: 'linkAddress',
        args: [oldAddress, newAddress, oldNonce, newNonce, deadline, oldSignature as `0x${string}`, newSignature as `0x${string}`],
        gas: 300_000n,
      });
      const linkReceipt = await publicClient.waitForTransactionReceipt({ hash: linkTxHash });
      log('AUDIT', 'link_created', {
        oldAddress,
        newAddress,
        txHash: linkTxHash,
        blockNumber: linkReceipt.blockNumber.toString(),
      });
    } else {
      log('INFO', 'link_already_created_retrying_issuance', { oldAddress, newAddress });
    }

    const newAlreadyAttested = await kumplyClient.isVerified(newAddress);
    if (!newAlreadyAttested) {
      log('AUDIT', 'link_issuing_mirrored_attestation', {
        oldAddress,
        newAddress,
        tier: oldStatus.tier,
        expiry: oldStatus.expiry,
      });

      const issueTxHash = await walletClient.writeContract({
        address: contractAddress,
        abi: ATTESTATION_STORE_ABI,
        functionName: 'issueAttestation',
        args: [newAddress, oldStatus.tier, BigInt(oldStatus.expiry)],
        gas: 300_000n,
      });
      const issueReceipt = await publicClient.waitForTransactionReceipt({ hash: issueTxHash });
      log('AUDIT', 'link_issuance_confirmed', {
        oldAddress,
        newAddress,
        tier: oldStatus.tier,
        txHash: issueTxHash,
        blockNumber: issueReceipt.blockNumber.toString(),
      });
      void publishPq(newAddress as `0x${string}`, { linkedFrom: oldAddress });
    }

    res.status(200).json({ oldAddress, newAddress, tier: oldStatus.tier, linked: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors });
    } else {
      log('ERROR', 'link_exception', { message: String(error) });
      res.status(500).json({ error: 'Internal server error' });
    }
  } finally {
    if (lockKey) processingLinks.delete(lockKey);
  }
});

// ──────────────────────────────────────────────────────────────────
// GET /health — real connectivity check against Fuji + contracts
// ──────────────────────────────────────────────────────────────────
app.get('/health', healthLimiter, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [blockNumber, totalAttestations, verificationFeeWei] = await Promise.all([
      publicClient.getBlockNumber(),
      kumplyClient ? kumplyClient.getTotalAttestations().catch(() => null) : Promise.resolve(null),
      // Falls back to 0n if contract predates the fee model (verificationFee not deployed yet)
      kumplyClient ? kumplyClient.getVerificationFee().catch(() => 0n) : Promise.resolve(null),
    ]);

    const feeAvax = verificationFeeWei !== null
      ? (Number(verificationFeeWei) / 1e18).toFixed(4)
      : null;

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      network: {
        name: 'Avalanche Fuji Testnet',
        chainId: 43113,
        blockNumber: blockNumber.toString(),
        rpc: process.env.FUJI_RPC_URL ? 'configured' : 'default',
      },
      contracts: {
        attestationStore: contractAddress || 'not configured',
        complianceGate: complianceGateAddress || 'not configured',
        totalAttestations,
      },
      fees: {
        verificationFeeWei: verificationFeeWei !== null ? verificationFeeWei.toString() : null,
        verificationFeeAvax: feeAvax,
      },
      verifier: account?.address || 'not configured',
      sumsub: {
        configured: !!(process.env.SUMSUB_APP_TOKEN && process.env.SUMSUB_SECRET_KEY),
        webhookSecret: !!process.env.SUMSUB_WEBHOOK_SECRET || !!process.env.SUMSUB_SECRET_KEY,
      },
    });
  } catch (error) {
    log('ERROR', 'health_check_failed', { message: String(error) });
    res.status(503).json({
      status: 'degraded',
      timestamp: new Date().toISOString(),
      error: 'Could not reach Avalanche Fuji RPC',
    });
  }
});

// ──────────────────────────────────────────────────────────────────
// GET /api/fee — live verification fee from AttestationStore
// ──────────────────────────────────────────────────────────────────
app.get('/api/fee', healthLimiter, async (_req: Request, res: Response): Promise<void> => {
  try {
    if (!kumplyClient) {
      res.status(503).json({ error: 'Contract not configured' });
      return;
    }

    const [verificationFeeWei, totalFeesCollectedWei] = await Promise.all([
      kumplyClient.getVerificationFee().catch(() => 0n),
      kumplyClient.getTotalFeesCollected().catch(() => 0n),
    ]);

    res.json({
      verificationFeeWei: verificationFeeWei.toString(),
      verificationFeeAvax: (Number(verificationFeeWei) / 1e18).toFixed(4),
      totalFeesCollectedWei: totalFeesCollectedWei.toString(),
      totalFeesCollectedAvax: (Number(totalFeesCollectedWei) / 1e18).toFixed(4),
      freeForUnverified: true,
    });
  } catch (error) {
    log('ERROR', 'fee_lookup_failed', { message: String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ──────────────────────────────────────────────────────────────────
// GET /api/attestation/:address — public lookup for any address
// ──────────────────────────────────────────────────────────────────
app.get('/api/attestation/:address', healthLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const { address } = req.params;
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
      res.status(400).json({ error: 'Invalid Ethereum address format' });
      return;
    }

    if (!kumplyClient) {
      res.status(503).json({ error: 'Contract not configured' });
      return;
    }

    const result = await kumplyClient.verify(address);
    res.json({
      address,
      ...result,
      expiryDate: result.expiry ? new Date(result.expiry * 1000).toISOString() : null,
      issuedDate: result.timestamp ? new Date(result.timestamp * 1000).toISOString() : null,
    });
  } catch (error) {
    log('ERROR', 'attestation_lookup_failed', { address: req.params.address, message: String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ──────────────────────────────────────────────────────────────────
// GET /api/attestation/:address/pq: the post-quantum signature published for this address
// Returns only { alg, keyId, signature, signedAt, digest }, read from the chain, rate-limited.
// `digest` is the one published with the signature: pass the whole object to the SDK and a
// signature for an earlier version of the record reads "stale", not "invalid-signature".
// It does not say the signature is valid: check it with @kumply/sdk or on kumply.xyz/check.
// ──────────────────────────────────────────────────────────────────
app.get('/api/attestation/:address/pq', healthLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const { address } = req.params;
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
      res.status(400).json({ error: 'Invalid Ethereum address format' });
      return;
    }
    if (!kumplyClient || !pqKeyRegistryAddress) {
      res.status(503).json({ error: 'Post-quantum signatures not configured' });
      return;
    }
    const record = await kumplyClient.getAttestation(address);
    if (!record) {
      res.status(404).json({ error: 'No active attestation' });
      return;
    }
    const sig = await getPublishedPqSignature(publicClient, pqKeyRegistryAddress, record.verifier, address);
    if (!sig) {
      res.status(404).json({ error: 'No post-quantum signature' });
      return;
    }
    res.json({ alg: sig.alg, keyId: sig.keyId, signature: sig.signature, signedAt: sig.signedAt, digest: sig.digest });
  } catch (error) {
    log('ERROR', 'pq_lookup_failed', { address: req.params.address, message: String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ──────────────────────────────────────────────────────────────────
// Export for testing (supertest)
// ──────────────────────────────────────────────────────────────────
export { app };

// ──────────────────────────────────────────────────────────────────
// Startup — only when run directly (not imported by tests)
// ──────────────────────────────────────────────────────────────────
const port = process.env.API_PORT || 3001;

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(port, () => {
    log('INFO', 'startup', {
      port,
      verifier: account?.address || 'not configured',
      attestationStore: contractAddress || 'not configured',
      complianceGate: complianceGateAddress || 'not configured',
      corsOrigins: allowedOrigins,
    });
  });

  // ── Graceful shutdown — required for Railway/Docker deployments ──
  function shutdown(signal: string) {
    log('INFO', 'shutdown', { signal });
    server.close(() => {
      log('INFO', 'shutdown_complete');
      process.exit(0);
    });
    // Force exit after 10s if server doesn't close gracefully
    setTimeout(() => process.exit(1), 10000);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
