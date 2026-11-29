"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAccount, useDisconnect, useSignTypedData } from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import { useTranslations, useLocale } from "next-intl";
import { tierLabel } from "@/lib/tier-labels";
import { createPublicClient, http, parseAbiItem, isAddress } from "viem";
import { avalancheFuji, avalanche } from "viem/chains";
import { KumplyClient, ATTESTATION_STORE_ABI } from "@kumply/sdk";
import { useKumplyNetwork } from "@/providers/KumplyNetworkProvider";
import { Link } from "@/i18n/routing";

// KUMPLY's public API (same URL /developers links to). Override for local development only.
const KUMPLY_API_URL = (process.env.NEXT_PUBLIC_KUMPLY_API_URL || "https://kumply-api.fly.dev").replace(/\/$/, "");

// EIP-712 domain/types — must stay byte-identical to IdentityLinkRegistry.sol's
// LINK_REQUEST_TYPEHASH and apps/api's LINK_REQUEST_DOMAIN/TYPES. Fuji only.
const LINK_REQUEST_TYPES = {
  LinkRequest: [
    { name: "oldAddress", type: "address" },
    { name: "newAddress", type: "address" },
    { name: "oldNonce", type: "uint256" },
    { name: "newNonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
} as const;

type LinkWalletStep =
  | "idle"
  | "enterAddress"
  | "signingOld"
  | "switchWallet"
  | "signingNew"
  | "submitting"
  | "polling"
  | "done"
  | "error";

const TIER_COLORS: Record<number, string> = {
  1: "var(--text-secondary)",
  2: "var(--info)",
  3: "var(--accent-light)",
  4: "var(--kya)",
  5: "var(--success-text)",
};


interface AttestationEvent {
  subject: `0x${string}`;
  tier: number;
  expiry: bigint;
  verifier: `0x${string}`;
  txHash: `0x${string}`;
  blockNumber: bigint;
}

interface AttestationStatus {
  verified: boolean;
  tier: number;
  timestamp: number;
  expiry: number;
}

export default function DashboardPage() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const TL = (n: number) => tierLabel(n, locale);
  const tLink = useTranslations("LinkWallet");
  const { address, isConnected } = useAccount();
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const { signTypedDataAsync } = useSignTypedData();
  const { network, contractAddress, identityLinkRegistryAddress, rpcUrl, capabilities } = useKumplyNetwork();

  const [events, setEvents] = useState<AttestationEvent[]>([]);
  const [totalAttestations, setTotalAttestations] = useState<number | null>(null);
  const [verificationFee, setVerificationFee] = useState<bigint | null>(null);
  const [totalFeesCollected, setTotalFeesCollected] = useState<bigint | null>(null);
  const [loading, setLoading] = useState(false);
  const [lookupAddress, setLookupAddress] = useState("");
  const [lookupResult, setLookupResult] = useState<AttestationStatus | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [tierStats, setTierStats] = useState<Record<number, number>>({});

  // ── Link another wallet (IdentityLinkRegistry, Fuji only) ──
  const [linkStep, setLinkStep] = useState<LinkWalletStep>("idle");
  const [linkOldAddress, setLinkOldAddress] = useState<string | null>(null);
  const [linkNewAddressInput, setLinkNewAddressInput] = useState("");
  const [linkOldSig, setLinkOldSig] = useState<`0x${string}` | null>(null);
  const [linkRequestParams, setLinkRequestParams] = useState<{
    oldAddress: `0x${string}`;
    newAddress: `0x${string}`;
    oldNonce: bigint;
    newNonce: bigint;
    deadline: bigint;
  } | null>(null);
  const [linkedAddresses, setLinkedAddresses] = useState<string[]>([]);
  const [linkError, setLinkError] = useState<string | null>(null);

  const canLinkWallets =
    capabilities.linking && !!identityLinkRegistryAddress && isConnected && !!address;

  function resetLinkFlow() {
    setLinkStep("idle");
    setLinkOldAddress(null);
    setLinkNewAddressInput("");
    setLinkOldSig(null);
    setLinkRequestParams(null);
    setLinkedAddresses([]);
    setLinkError(null);
  }

  function startLinkFlow() {
    if (!address) return;
    setLinkOldAddress(address);
    setLinkStep("enterAddress");
    setLinkError(null);
  }

  // Step 1: sign as the currently connected (already-verified) wallet.
  async function signAsOldAddress() {
    if (!identityLinkRegistryAddress || !linkOldAddress || !address) return;
    const newAddress = linkNewAddressInput.trim();
    if (!isAddress(newAddress)) {
      setLinkError(tLink("invalidAddress"));
      return;
    }
    if (newAddress.toLowerCase() === linkOldAddress.toLowerCase()) {
      setLinkError(tLink("sameAddress"));
      return;
    }

    setLinkStep("signingOld");
    setLinkError(null);
    try {
      const client = new KumplyClient({ network, contractAddress, identityLinkRegistryAddress });
      const [oldNonce, newNonce] = await Promise.all([
        client.getLinkNonce(linkOldAddress),
        client.getLinkNonce(newAddress),
      ]);
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
      const params = {
        oldAddress: linkOldAddress as `0x${string}`,
        newAddress: newAddress as `0x${string}`,
        oldNonce,
        newNonce,
        deadline,
      };

      const signature = await signTypedDataAsync({
        domain: {
          name: "KumplyIdentityLinkRegistry",
          version: "1",
          chainId: avalancheFuji.id,
          verifyingContract: identityLinkRegistryAddress,
        },
        types: LINK_REQUEST_TYPES,
        primaryType: "LinkRequest",
        message: params,
      });

      setLinkRequestParams(params);
      setLinkOldSig(signature);
      setLinkStep("switchWallet");
    } catch (e: any) {
      setLinkError(e?.shortMessage || e?.message || tLink("signError"));
      setLinkStep("enterAddress");
    }
  }

  // Step 2: after the user switches wallets, sign the same request as newAddress.
  async function signAsNewAddress() {
    if (!linkRequestParams || !address) return;
    if (address.toLowerCase() !== linkRequestParams.newAddress.toLowerCase()) {
      setLinkError(tLink("wrongWalletConnected"));
      return;
    }

    setLinkStep("signingNew");
    setLinkError(null);
    try {
      const signature = await signTypedDataAsync({
        domain: {
          name: "KumplyIdentityLinkRegistry",
          version: "1",
          chainId: avalancheFuji.id,
          verifyingContract: identityLinkRegistryAddress as `0x${string}`,
        },
        types: LINK_REQUEST_TYPES,
        primaryType: "LinkRequest",
        message: linkRequestParams,
      });

      await submitLinkRequest(signature);
    } catch (e: any) {
      setLinkError(e?.shortMessage || e?.message || tLink("signError"));
      setLinkStep("switchWallet");
    }
  }

  async function submitLinkRequest(newSignature: `0x${string}`) {
    if (!linkRequestParams || !linkOldSig) return;
    setLinkStep("submitting");
    try {
      // The link endpoint lives on KUMPLY's API (Fly), not on this Next.js app: there is no
      // /api/link-address route here, and the API's CORS allows kumply.xyz.
      const res = await fetch(`${KUMPLY_API_URL}/api/link-address`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldAddress: linkRequestParams.oldAddress,
          newAddress: linkRequestParams.newAddress,
          oldNonce: linkRequestParams.oldNonce.toString(),
          newNonce: linkRequestParams.newNonce.toString(),
          deadline: linkRequestParams.deadline.toString(),
          oldSignature: linkOldSig,
          newSignature,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        // reason: the registry's error name when the API's simulation reverts.
        // hint: e.g. "deploy the smart account first" for SMART_ACCOUNT_NOT_DEPLOYED.
        const detail = [err.error, err.reason, err.hint].filter(Boolean).join(". ");
        throw new Error(detail || tLink("submitError"));
      }
      setLinkStep("polling");
      await pollLinkConfirmation(linkRequestParams.oldAddress, linkRequestParams.newAddress);
    } catch (e: any) {
      setLinkError(e?.message || tLink("submitError"));
      setLinkStep("error");
    }
  }

  async function pollLinkConfirmation(oldAddress: `0x${string}`, newAddress: `0x${string}`, retries = 10, intervalMs = 4000) {
    if (!identityLinkRegistryAddress) return;
    const client = new KumplyClient({ network, contractAddress, identityLinkRegistryAddress });
    for (let i = 0; i < retries; i++) {
      await new Promise((r) => setTimeout(r, intervalMs));
      try {
        const canonical = await client.canonicalOf(newAddress);
        if (canonical.toLowerCase() === oldAddress.toLowerCase()) {
          const all = await client.getLinkedAddresses(oldAddress);
          setLinkedAddresses(all);
          setLinkStep("done");
          return;
        }
      } catch {
        /* continue */
      }
    }
    setLinkError(tLink("pollError"));
    setLinkStep("error");
  }

  const chain = network === "mainnet" ? avalanche : avalancheFuji;
  const explorerUrl = network === "mainnet" ? "https://snowtrace.io" : "https://testnet.snowtrace.io";

  const publicClient = useMemo(
    () =>
      createPublicClient({
        chain,
        transport: http(rpcUrl),
      }),
    [chain, rpcUrl]
  );

  const fetchDashboardData = useCallback(async () => {
    if (!contractAddress) return;
    setLoading(true);
    try {
      const kumplyClient = new KumplyClient({ network, contractAddress });
      const [total, fee, collected] = await Promise.all([
        kumplyClient.getTotalAttestations(),
        kumplyClient.getVerificationFee(),
        kumplyClient.getTotalFeesCollected(),
      ]);
      setTotalAttestations(total);
      setVerificationFee(fee);
      setTotalFeesCollected(collected);

      // Read from block 0 to capture all historical attestations. Public RPCs
      // reject unbounded ranges on C-Chain mainnet, so fall back to the most
      // recent ~2048 blocks if the full-range query is refused.
      const attestationEvent = parseAbiItem(
        "event AttestationIssued(address indexed subject, uint32 tier, uint64 expiry, address indexed verifier)"
      );
      const startBlock = network === "mainnet" ? 90498000n : 57047000n;
      let logs;
      try {
        logs = await publicClient.getLogs({
          address: contractAddress,
          event: attestationEvent,
          fromBlock: startBlock,
        });
      } catch (err) {
        console.warn("Log fetch failed from startBlock, trying fallback:", err);
        const latest = await publicClient.getBlockNumber();
        logs = await publicClient.getLogs({
          address: contractAddress,
          event: attestationEvent,
          fromBlock: latest > 100000n ? latest - 100000n : 0n,
        });
      }

      const parsed: AttestationEvent[] = logs
        .slice(-50) // last 50 events
        .reverse()
        .map((log) => ({
          subject: log.args.subject as `0x${string}`,
          tier: Number(log.args.tier),
          expiry: log.args.expiry as bigint,
          verifier: log.args.verifier as `0x${string}`,
          txHash: log.transactionHash as `0x${string}`,
          blockNumber: log.blockNumber as bigint,
        }));

      setEvents(parsed);

      // Compute tier distribution
      const stats: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (const e of parsed) {
        stats[e.tier] = (stats[e.tier] || 0) + 1;
      }
      setTierStats(stats);
    } catch (e) {
      console.error("Dashboard fetch error:", e);
    } finally {
      setLoading(false);
    }
  }, [contractAddress, network, publicClient]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  async function lookupWallet() {
    const addr = lookupAddress.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
      setLookupError("Invalid Ethereum address");
      return;
    }
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const client = new KumplyClient({ network, contractAddress });
      const result = await client.verify(addr);
      setLookupResult(result);
    } catch {
      setLookupError("Could not query the contract. Check your connection.");
    } finally {
      setLookupLoading(false);
    }
  }

  function formatAvax(wei: bigint | null): string {
    if (wei === null) return "-";
    if (wei === 0n) return "0 AVAX";
    const avax = Number(wei) / 1e18;
    if (avax < 0.0001) return `< 0.0001 AVAX`;
    return `${avax.toFixed(4)} AVAX`;
  }

  function shortAddr(addr: string) {
    return addr.slice(0, 8) + "…" + addr.slice(-6);
  }

  function formatDate(ts: number) {
    if (!ts) return "-";
    return new Date(ts * 1000).toLocaleDateString(undefined, {
      year: "numeric", month: "short", day: "numeric",
    });
  }

  const isExpired = (expiry: number) => expiry > 0 && expiry < Date.now() / 1000;

  return (
    <div className="container dashboard-container">
      {/* ── Header ── */}
      <div style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "var(--bg-card)", padding: "0.4rem 1rem", borderRadius: "var(--radius-full)", border: "1px solid var(--border)", marginBottom: "1rem" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--success)", boxShadow: "0 0 10px var(--success)", flexShrink: 0 }}></span>
          <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-secondary)" }}>{network === "mainnet" ? "Mainnet C-Chain · Live" : "Fuji Testnet · Live"}</span>
        </div>
        <h1 className="page-title dashboard-title">
          {t("title")}
        </h1>
        <p className="page-description" style={{ marginLeft: 0, textAlign: "left" }}>
          {t("subtitle")}
        </p>
      </div>

      {/* ── Stats Row ── */}
      <div className="dashboard-stats-grid">
        <div className="glass-card" style={{ textAlign: "center", padding: "1.5rem", position: "relative" }}>
          {network === "fuji" && <span className="badge badge-warning dash-demo-tag">{t("demoTag")}</span>}
          <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--accent-light)", marginBottom: "0.25rem", fontVariantNumeric: "tabular-nums" }}>
            {loading ? "-" : (totalAttestations ?? "-")}
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t(network === "fuji" ? "statTotalFuji" : "statTotal")}</div>
        </div>
        {[2, 3, 4].map((tier) => (
          <div key={tier} className="glass-card" style={{ textAlign: "center", padding: "1.5rem", position: "relative" }}>
            {network === "fuji" && <span className="badge badge-warning dash-demo-tag">{t("demoTag")}</span>}
            <div style={{ fontSize: "2.5rem", fontWeight: 800, color: TIER_COLORS[tier], marginBottom: "0.25rem" }}>
              {loading ? "-" : (tierStats[tier] ?? 0)}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {TL(tier)}
            </div>
          </div>
        ))}
      </div>

      {/* ── Fee Metrics Row ── */}
      <div className="fee-grid">
        <div className="glass-card" style={{ padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-md)", background: "rgba(99,102,241,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.2 }}>
              {loading ? "-" : formatAvax(verificationFee)}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "0.2rem" }}>
              {t("statReadFee")}
            </div>
          </div>
        </div>
        <div className="glass-card" style={{ padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-md)", background: "rgba(16,185,129,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.2 }}>
              {loading ? "-" : formatAvax(totalFeesCollected)}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "0.2rem" }}>
              {t("statFeesCollected")}
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* ── Address Lookup ── */}
        <div className="glass-card" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
            {t("lookupTitle")}
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.25rem", lineHeight: 1.5 }}>
            {t("lookupDesc")}{" "}
            <Link href="/check" style={{ color: "var(--accent-light)" }}>{t("lookupFullCheck")} →</Link>
          </p>

          <div className="lookup-form">
            <input
              type="text"
              placeholder="0x..."
              value={lookupAddress}
              onChange={(e) => setLookupAddress(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lookupWallet()}
              style={{
                flex: 1,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "0.65rem 1rem",
                color: "var(--text-primary)",
                fontSize: "0.875rem",
                fontFamily: "monospace",
                outline: "none",
              }}
            />
            <button
              className="btn btn-primary"
              onClick={lookupWallet}
              disabled={lookupLoading}
              style={{ padding: "0.65rem 1.25rem", fontSize: "0.875rem" }}
            >
              {lookupLoading ? "…" : t("lookupBtn")}
            </button>
          </div>

          {lookupError && (
            <div style={{ padding: "0.75rem 1rem", background: "var(--error-bg)", borderRadius: "var(--radius-md)", color: "var(--error)", fontSize: "0.85rem", border: "1px solid rgba(239,68,68,0.3)" }}>
              {lookupError}
            </div>
          )}

          {lookupResult && (
            <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", overflow: "hidden" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>{t("status")}</span>
                {lookupResult.verified && !isExpired(lookupResult.expiry) ? (
                  <span className="badge badge-success">✓ Verified</span>
                ) : isExpired(lookupResult.expiry) ? (
                  <span className="badge" style={{ background: "var(--warning-bg)", color: "var(--warning-text)", border: "1px solid rgba(245,158,11,0.3)" }}>Expired</span>
                ) : (
                  <span className="badge" style={{ background: "var(--bg-card)", color: "var(--text-tertiary)", border: "1px solid var(--border)" }}>Not Verified</span>
                )}
              </div>
              {lookupResult.verified && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>{t("tier")}</span>
                    <span style={{ fontSize: "0.875rem", fontWeight: 700, color: TIER_COLORS[lookupResult.tier] }}>
                      {TL(lookupResult.tier)}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>{t("issuedAt")}</span>
                    <span style={{ fontSize: "0.875rem", color: "var(--text-primary)" }}>{formatDate(lookupResult.timestamp)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 1rem" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>{t("validUntil")}</span>
                    <span style={{ fontSize: "0.875rem", color: isExpired(lookupResult.expiry) ? "var(--error)" : "var(--text-primary)" }}>
                      {formatDate(lookupResult.expiry)}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Quick lookup: connected wallet */}
          {isConnected && address && (
            <button
              className="btn btn-secondary"
              onClick={() => { setLookupAddress(address); }}
              style={{ marginTop: "1rem", fontSize: "0.8rem", padding: "0.5rem 1rem" }}
            >
              {t("useMyWallet")}
            </button>
          )}
          {!isConnected && (
            <button
              className="btn btn-secondary"
              onClick={() => open()}
              style={{ marginTop: "1rem", fontSize: "0.8rem", padding: "0.5rem 1rem" }}
            >
              {t("connectToLookup")}
            </button>
          )}
        </div>

        {/* ── Tier Distribution ── */}
        <div className="glass-card" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
            {t("tierDistTitle")}
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            {t("tierDistDesc")}
          </p>

          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
              <div style={{ width: "32px", height: "32px", border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {[1, 2, 3, 4, 5].map((tier) => {
                const count = tierStats[tier] || 0;
                const total = Object.values(tierStats).reduce((a, b) => a + b, 0);
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={tier}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                        <span style={{ color: TIER_COLORS[tier], fontWeight: 600 }}>Tier {tier}</span>: {TL(tier)}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)" }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: "6px", background: "var(--bg-secondary)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: TIER_COLORS[tier], borderRadius: "var(--radius-full)", transition: "width 0.5s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="dashboard-actions">
            <a
              href={`${explorerUrl}/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              {t("viewContract")} ↗
            </a>
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="btn btn-secondary"
            >
              {t("refresh")}
            </button>
          </div>
        </div>
      </div>

      {/* ── Link Another Wallet (IdentityLinkRegistry, Fuji only) ── */}
      {capabilities.linking && (
        <div className="glass-card" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
            {tLink("title")}
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.25rem", lineHeight: 1.5 }}>
            {tLink("description")}
          </p>

          {!identityLinkRegistryAddress ? (
            <div style={{ padding: "0.85rem 1rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-tertiary)", fontSize: "0.85rem" }}>
              {tLink("notDeployedYet")}
            </div>
          ) : !canLinkWallets && linkStep === "idle" ? (
            <button className="btn btn-secondary" onClick={() => open()} style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}>
              {tLink("connectFirst")}
            </button>
          ) : (
            <>
              {linkStep === "idle" && (
                <button className="btn btn-primary" onClick={startLinkFlow} style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}>
                  {tLink("startBtn")}
                </button>
              )}

              {linkStep === "enterAddress" && (
                <div>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", marginBottom: "0.75rem" }}>
                    {tLink("oldAddressLabel")}: <code style={{ color: "var(--accent-light)" }}>{linkOldAddress}</code>
                  </p>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                    {tLink("newAddressLabel")}
                  </label>
                  <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
                    <input
                      type="text"
                      placeholder="0x..."
                      value={linkNewAddressInput}
                      onChange={(e) => setLinkNewAddressInput(e.target.value)}
                      style={{ flex: 1, background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 1rem", color: "var(--text-primary)", fontSize: "0.875rem", fontFamily: "monospace", outline: "none" }}
                    />
                    <button className="btn btn-primary" onClick={signAsOldAddress} style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}>
                      {tLink("signAsOldBtn")}
                    </button>
                  </div>
                  <button className="btn btn-secondary" onClick={resetLinkFlow} style={{ fontSize: "0.78rem", padding: "0.4rem 0.9rem" }}>
                    {tLink("cancelBtn")}
                  </button>
                </div>
              )}

              {linkStep === "signingOld" && (
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{tLink("waitingSignature")}</p>
              )}

              {linkStep === "switchWallet" && linkRequestParams && (
                <div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem", lineHeight: 1.6 }}>
                    {tLink("switchWalletInstructions", { address: linkRequestParams.newAddress })}
                  </p>
                  <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => disconnect()}
                      style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}
                    >
                      {tLink("disconnectBtn")}
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => open()}
                      style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}
                    >
                      {tLink("connectNewBtn")}
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={signAsNewAddress}
                      disabled={!isConnected || address?.toLowerCase() !== linkRequestParams.newAddress.toLowerCase()}
                      style={{ fontSize: "0.85rem", padding: "0.6rem 1.25rem" }}
                    >
                      {tLink("signAsNewBtn")}
                    </button>
                  </div>
                </div>
              )}

              {(linkStep === "signingNew" || linkStep === "submitting") && (
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{tLink("submitting")}</p>
              )}

              {linkStep === "polling" && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ width: "24px", height: "24px", border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{tLink("confirming")}</p>
                </div>
              )}

              {linkStep === "done" && (
                <div>
                  <p style={{ fontSize: "0.85rem", color: "var(--success-text)", fontWeight: 700, marginBottom: "0.75rem" }}>
                    ✓ {tLink("doneMessage")}
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "1rem" }}>
                    {linkedAddresses.map((a) => (
                      <code key={a} style={{ fontSize: "0.8rem", color: "var(--text-primary)" }}>{a}</code>
                    ))}
                  </div>
                  <button className="btn btn-secondary" onClick={resetLinkFlow} style={{ fontSize: "0.78rem", padding: "0.4rem 0.9rem" }}>
                    {tLink("linkAnotherBtn")}
                  </button>
                </div>
              )}

              {linkError && (
                <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "var(--error-bg)", borderRadius: "var(--radius-md)", color: "var(--error)", fontSize: "0.85rem", border: "1px solid rgba(239,68,68,0.3)" }}>
                  {linkError}
                </div>
              )}

              {linkStep === "error" && (
                <button className="btn btn-secondary" onClick={resetLinkFlow} style={{ marginTop: "0.75rem", fontSize: "0.78rem", padding: "0.4rem 0.9rem" }}>
                  {tLink("tryAgainBtn")}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Recent Attestations Table ── */}
      <div className="glass-card" style={{ padding: "1.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.2rem" }}>
              {t("recentTitle")}
            </h2>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t("recentDesc")}</p>
          </div>
          <span style={{ fontSize: "0.78rem", color: "var(--text-tertiary)", background: "var(--bg-secondary)", padding: "0.3rem 0.75rem", borderRadius: "var(--radius-full)", border: "1px solid var(--border)" }}>
            Auto-refresh 30s
          </span>
        </div>

        {loading && events.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-tertiary)" }}>
            <div style={{ width: "32px", height: "32px", border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
            {t("loading")}
          </div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-tertiary)" }}>
            <p style={{ fontSize: "0.9rem" }}>{t("noEvents")}</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Subject", "Tier", "Expires", "Tx Hash"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "0.6rem 0.75rem", fontSize: "0.75rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => (
                  <tr
                    key={ev.txHash + i}
                    style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-secondary)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "0.75rem", fontFamily: "monospace", color: "var(--text-primary)" }}>
                      <a href={`${explorerUrl}/address/${ev.subject}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-light)", textDecoration: "none" }}>
                        {shortAddr(ev.subject)}
                      </a>
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <span style={{ fontWeight: 700, color: TIER_COLORS[ev.tier] }}>
                        Tier {ev.tier}: {TL(ev.tier)}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", color: "var(--text-secondary)" }}>
                      {formatDate(Number(ev.expiry))}
                    </td>
                    <td style={{ padding: "0.75rem", fontFamily: "monospace" }}>
                      <a href={`${explorerUrl}/tx/${ev.txHash}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-tertiary)", textDecoration: "none", fontSize: "0.8rem" }}>
                        {shortAddr(ev.txHash)} ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .dashboard-container { padding-top: 3rem; padding-bottom: 4rem; }
        .dashboard-title { font-size: 2.5rem; margin-bottom: 0.5rem; }
        .dashboard-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 1rem; }
        .fee-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 2rem; }
        .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem; }
        .lookup-form { display: flex; gap: 0.75rem; margin-bottom: 1rem; }
        .dashboard-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border); }
        .dashboard-actions .btn { font-size: 0.8rem; padding: 0.5rem 1rem; display: inline-flex; align-items: center; gap: 0.4rem; }
        
        @media (max-width: 768px) {
          .dashboard-grid { grid-template-columns: 1fr; }
          .fee-grid { grid-template-columns: 1fr; }
          .dashboard-title { font-size: 2rem; }
        }
        @media (max-width: 480px) {
          .lookup-form { flex-direction: column; }
          .dashboard-container { padding-top: 1.5rem; padding-bottom: 2.5rem; }
          .dashboard-title { font-size: 1.75rem; }
        }
              .dash-demo-tag { position: absolute; top: 0.6rem; right: 0.6rem; font-size: 0.65rem; padding: 0.1rem 0.5rem; }
      ` }} />
    </div>
  );
}
