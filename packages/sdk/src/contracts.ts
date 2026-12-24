/**
 * PqKeyRegistry: each address registers the sha256 of its own ML-DSA-65 public key (only the
 * first counts) and can publish ML-DSA-65 signatures about a subject. The contract stores the
 * block of the last one per (signer, subject), so readers need one getLogs call on one block.
 */
export const PQ_KEY_REGISTRY_ABI = [
  {
    type: "function",
    name: "register",
    stateMutability: "nonpayable",
    inputs: [{ name: "keyId", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "firstKeyOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [
      { name: "keyId", type: "bytes32" },
      { name: "registeredAt", type: "uint64" },
    ],
  },
  {
    type: "function",
    name: "publishSignature",
    stateMutability: "nonpayable",
    inputs: [
      { name: "subject", type: "address" },
      { name: "digest", type: "bytes32" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "lastSignatureBlock",
    stateMutability: "view",
    inputs: [
      { name: "signer", type: "address" },
      { name: "subject", type: "address" },
    ],
    outputs: [{ name: "", type: "uint64" }],
  },
  {
    type: "event",
    name: "PqSignaturePublished",
    inputs: [
      { name: "signer", type: "address", indexed: true },
      { name: "subject", type: "address", indexed: true },
      { name: "digest", type: "bytes32", indexed: true },
      { name: "keyId", type: "bytes32", indexed: false },
      { name: "signature", type: "bytes", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "PqKeyRegistered",
    inputs: [
      { name: "account", type: "address", indexed: true },
      { name: "keyId", type: "bytes32", indexed: false },
    ],
    anonymous: false,
  },
] as const;

/** ABI for AttestationStore contract */
export const ATTESTATION_STORE_ABI = [
  // ── Read: free public verification ───────────────────────────────────
  {
    inputs: [{ name: "_subject", type: "address" }],
    name: "verify",
    outputs: [
      { name: "verified", type: "bool" },
      { name: "tier", type: "uint32" },
      { name: "timestamp", type: "uint64" },
      { name: "expiry", type: "uint64" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "attestations",
    outputs: [
      { name: "verified", type: "bool" },
      { name: "tier", type: "uint32" },
      { name: "timestamp", type: "uint64" },
      { name: "expiry", type: "uint64" },
      { name: "verifier", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_tierId", type: "uint32" }],
    name: "getTier",
    outputs: [
      { name: "name", type: "string" },
      { name: "description", type: "string" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalAttestations",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_verifier", type: "address" }],
    name: "isVerifier",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "eercToken",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },

  // ── Read: fee & subscription state ───────────────────────────────────
  {
    inputs: [],
    name: "verificationFee",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalFeesCollected",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "subscribedCallers",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },

  // ── Read: capped fee with 7 days of notice (mainnet deployment; not on Fuji) ──
  {
    inputs: [],
    name: "MAX_VERIFICATION_FEE",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "FEE_CHANGE_DELAY",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "pendingVerificationFee",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "pendingFeeEffectiveAt",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalFeesWithdrawn",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "withdrawableFees",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // ── Write: verifier actions ───────────────────────────────────────────
  {
    inputs: [
      { name: "_subject", type: "address" },
      { name: "_tier", type: "uint32" },
      { name: "_expiry", type: "uint64" },
    ],
    name: "issueAttestation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "_subject", type: "address" }],
    name: "revoke",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // ── Write: payable DApp compliance check ("Verify Once" model) ────────
  {
    inputs: [{ name: "_subject", type: "address" }],
    name: "checkCompliance",
    outputs: [
      { name: "verified", type: "bool" },
      { name: "tier", type: "uint32" },
    ],
    stateMutability: "payable",
    type: "function",
  },

  // ── Write: admin fee management ───────────────────────────────────────
  // Mainnet: a change is proposed, waits FEE_CHANGE_DELAY and is then applied by anyone.
  {
    inputs: [{ name: "_fee", type: "uint256" }],
    name: "proposeVerificationFee",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "applyVerificationFee",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "cancelVerificationFeeChange",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Fuji only: the older one-step setter. The mainnet contract does not have it.
  {
    inputs: [{ name: "_fee", type: "uint256" }],
    name: "setVerificationFee",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_caller", type: "address" },
      { name: "_subscribed", type: "bool" },
    ],
    name: "setSubscription",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "withdrawFees",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // ── Write: admin config ───────────────────────────────────────────────
  {
    inputs: [{ name: "_eercToken", type: "address" }],
    name: "setEercToken",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // ── Events ────────────────────────────────────────────────────────────
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "subject", type: "address" },
      { indexed: false, name: "tier", type: "uint32" },
      { indexed: false, name: "expiry", type: "uint64" },
      { indexed: true, name: "verifier", type: "address" },
    ],
    name: "AttestationIssued",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "subject", type: "address" },
      { indexed: true, name: "verifier", type: "address" },
    ],
    name: "AttestationRevoked",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "caller", type: "address" },
      { indexed: true, name: "subject", type: "address" },
      { indexed: false, name: "feePaid", type: "uint256" },
    ],
    name: "ComplianceChecked",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: "oldFee", type: "uint256" },
      { indexed: false, name: "newFee", type: "uint256" },
    ],
    name: "VerificationFeeUpdated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: "currentFee", type: "uint256" },
      { indexed: false, name: "newFee", type: "uint256" },
      { indexed: false, name: "effectiveAt", type: "uint256" },
    ],
    name: "VerificationFeeChangeProposed",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: "cancelledFee", type: "uint256" },
    ],
    name: "VerificationFeeChangeCancelled",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "caller", type: "address" },
      { indexed: false, name: "subscribed", type: "bool" },
    ],
    name: "SubscriptionUpdated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "admin", type: "address" },
      { indexed: false, name: "amount", type: "uint256" },
    ],
    name: "FeesWithdrawn",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "oldToken", type: "address" },
      { indexed: true, name: "newToken", type: "address" },
    ],
    name: "EercTokenUpdated",
    type: "event",
  },

  // ── Errors: fees ──────────────────────────────────────────────────────
  { inputs: [{ name: "expected", type: "uint256" }, { name: "sent", type: "uint256" }], name: "IncorrectFee", type: "error" },
  { inputs: [{ name: "fee", type: "uint256" }, { name: "max", type: "uint256" }], name: "FeeAboveMax", type: "error" },
  { inputs: [{ name: "effectiveAt", type: "uint256" }], name: "FeeChangeNotReady", type: "error" },
  { inputs: [], name: "NoPendingFeeChange", type: "error" },
  { inputs: [], name: "NoFeesToWithdraw", type: "error" },
] as const;

/** ABI for IdentityLinkRegistry contract (Fuji only) */
export const IDENTITY_LINK_REGISTRY_ABI = [
  // ── Read: link-graph state ────────────────────────────────────────────
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "canonicalOf",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "isLinked",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "groupSizeOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "membersOf",
    outputs: [{ name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "address" }],
    name: "nonces",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "oldAddress", type: "address" },
      { name: "newAddress", type: "address" },
      { name: "oldNonce", type: "uint256" },
      { name: "newNonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
    ],
    name: "hashLinkRequest",
    outputs: [{ name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },

  // ── Write: verifier actions ───────────────────────────────────────────
  {
    inputs: [
      { name: "oldAddress", type: "address" },
      { name: "newAddress", type: "address" },
      { name: "oldNonce", type: "uint256" },
      { name: "newNonce", type: "uint256" },
      { name: "deadline", type: "uint256" },
      { name: "oldSig", type: "bytes" },
      { name: "newSig", type: "bytes" },
    ],
    name: "linkAddress",
    outputs: [{ name: "canonicalRoot", type: "address" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "revokeLink",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // ── Write: self-service ────────────────────────────────────────────────
  {
    inputs: [],
    name: "bumpNonce",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // ── Events ────────────────────────────────────────────────────────────
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "oldAddress", type: "address" },
      { indexed: true, name: "newAddress", type: "address" },
      { indexed: true, name: "canonicalRoot", type: "address" },
    ],
    name: "LinkCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "addr", type: "address" },
      { indexed: true, name: "canonicalRoot", type: "address" },
    ],
    name: "LinkRevoked",
    type: "event",
  },
] as const;

/** ABI for ComplianceGate contract */
export const COMPLIANCE_GATE_ABI = [
  {
    inputs: [],
    name: "protectedAction",
    outputs: [{ name: "success", type: "bool" }],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [],
    name: "getVerificationFee",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "requiredTier",
    outputs: [{ name: "", type: "uint32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "store",
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "_newTier", type: "uint32" }],
    name: "updateRequiredTier",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;
