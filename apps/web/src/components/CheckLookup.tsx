"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { KumplyClient, categoryOfTier, PQ_KEY_REGISTRY } from "@kumply/sdk";
import type { AttestedParty, Erc8004AgentCheck, PqSignatureStatus } from "@kumply/sdk";
import { Link } from "@/i18n/routing";
import { useKumplyNetwork } from "@/providers/KumplyNetworkProvider";

import { parseCheckInput, type CheckQuery } from "@/lib/check-query";

type Party = { address: string; verified: boolean; tier: number; issued?: number; expiry: number };

type Result =
  | { kind: "address"; party: Party; mainnetEmpty: boolean; pq: PqSignatureStatus | "error" | null }
  | { kind: "agent"; id: string; check: Erc8004AgentCheck; mainnetEmpty: boolean }
  | { kind: "agentNotFound"; id: string }
  | { kind: "error" };

function short(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

/**
 * Public, read-only lookup. Everything is read from the browser through the public RPC with the SDK:
 * nothing is sent to KUMPLY's servers and nothing is logged. Linked wallets (IdentityLinkRegistry
 * membersOf) are deliberately never shown here: an address must not reveal the other wallets of
 * the same person.
 */
export function CheckLookup({ initial }: { initial?: CheckQuery | null }) {
  const t = useTranslations("Check");
  const locale = useLocale();
  const { network, contractAddress } = useKumplyNetwork();
  const [input, setInput] = useState(
    initial ? (initial.kind === "agent" ? `#${initial.value}` : initial.value) : ""
  );
  const [query, setQuery] = useState<CheckQuery | null>(initial ?? null);
  const [invalid, setInvalid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const requestId = useRef(0);

  const networkName = network === "mainnet" ? t("networkMainnet") : t("networkFuji");
  const explorer = network === "mainnet" ? "https://snowtrace.io/address" : "https://testnet.snowtrace.io/address";

  const run = useCallback(
    async (q: CheckQuery) => {
      const id = ++requestId.current;
      setLoading(true);
      setResult(null);
      const client = new KumplyClient({ network, contractAddress });
      // On mainnet, say so plainly when nothing has been issued at all, instead of a bare "no".
      const mainnetEmptyP =
        network === "mainnet"
          ? client.getTotalAttestations().then((n) => n === 0).catch(() => false)
          : Promise.resolve(false);
      let next: Result;
      try {
        if (q.kind === "address") {
          const [r, mainnetEmpty] = await Promise.all([client.verify(q.value), mainnetEmptyP]);
          // Post-quantum signature: Fuji only, checked here in the browser, and only for an active
          // credential. A valid signature never turns an expired or revoked credential into a valid one.
          let pq: PqSignatureStatus | "error" | null = null;
          if (network === "fuji" && PQ_KEY_REGISTRY.fuji && r.verified) {
            pq = await client
              .checkPqAttestation(q.value, undefined, { pqKeyRegistryAddress: PQ_KEY_REGISTRY.fuji })
              .then((c) => c.pq)
              .catch(() => "error" as const);
          }
          next = {
            kind: "address",
            party: { address: q.value, verified: r.verified, tier: r.tier, issued: r.timestamp, expiry: r.expiry },
            mainnetEmpty,
            pq,
          };
        } else {
          try {
            const [check, mainnetEmpty] = await Promise.all([client.checkErc8004Agent(BigInt(q.value)), mainnetEmptyP]);
            next = { kind: "agent", id: q.value, check, mainnetEmpty };
          } catch (e) {
            next = e instanceof Error && /not found/.test(e.message)
              ? { kind: "agentNotFound", id: q.value }
              : { kind: "error" };
          }
        }
      } catch {
        next = { kind: "error" };
      }
      if (id !== requestId.current) return;
      setResult(next);
      setLoading(false);
    },
    [network, contractAddress]
  );

  // Runs for a shared link on load, and again when the Fuji / Mainnet selector changes.
  useEffect(() => {
    if (query) run(query);
  }, [query, run]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = parseCheckInput(input);
    if (!q) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    // Update the address bar for sharing without a server round trip, so the lookup stays in the browser.
    const path = q.kind === "agent" ? `/check/agent/${q.value}` : `/check/${q.value}`;
    window.history.pushState(null, "", path);
    if (query && query.kind === q.kind && query.value === q.value) run(q);
    else setQuery(q);
  }

  function fmtDate(ts?: number) {
    if (!ts) return "";
    return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(ts * 1000));
  }

  function credentialLabel(p: { verified: boolean; tier: number }) {
    if (!p.verified) return t("notVerified");
    const c = categoryOfTier(p.tier);
    if (c === "person") return t("verifiedPerson", { level: p.tier });
    if (c === "business") return t("verifiedBusiness");
    if (c === "agent") return t("verifiedAgent");
    return t("notVerified");
  }

  function PartyRow({ label, p }: { label: string; p: Party | AttestedParty }) {
    const issued = "issued" in p ? p.issued : undefined;
    return (
      <div className="check-party">
        <div className="check-party__head">
          <span className="check-party__label">{label}</span>
          <a href={`${explorer}/${p.address}`} target="_blank" rel="noopener noreferrer" className="check-party__link" title={p.address}>
            <code>{short(p.address)}</code> {t("viewSnowtrace")} ↗
          </a>
        </div>
        <div className={`check-status ${p.verified ? "check-status--ok" : "check-status--no"}`}>
          <span className="check-status__icon" aria-hidden="true">{p.verified ? "✓" : "✕"}</span>
          <span>{credentialLabel(p)}</span>
        </div>
        {p.verified && (
          <p className="check-dates">
            {issued ? t("issued", { date: fmtDate(issued) }) : null}
            {issued && p.expiry ? " · " : null}
            {p.expiry ? t("expires", { date: fmtDate(p.expiry) }) : null}
          </p>
        )}
        {!p.verified && <p className="check-dates">{t("notVerifiedNote")}</p>}
      </div>
    );
  }

  const showDemo = network === "fuji" && result && (result.kind === "address" || result.kind === "agent");

  return (
    <div className="container check-container">
      <h1 className="check-title">{t("title")}</h1>
      <p className="check-subtitle">{t("subtitle")}</p>

      <form className="check-form" onSubmit={submit} noValidate>
        <label htmlFor="check-input" className="check-label">{t("inputLabel")}</label>
        <div className="check-row">
          <input
            id="check-input"
            className="check-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={t("placeholder")}
            value={input}
            onChange={(e) => { setInput(e.target.value); setInvalid(false); }}
            aria-invalid={invalid}
            aria-describedby={invalid ? "check-invalid" : "check-network"}
          />
          <button type="submit" className="btn btn-primary check-btn" disabled={loading}>
            {loading ? t("checking") : t("submit")}
          </button>
        </div>
        {invalid && <p id="check-invalid" className="check-invalid" role="alert">{t("invalid")}</p>}
        <p id="check-network" className="check-network">
          <span className={`check-dot ${network === "mainnet" ? "check-dot--main" : "check-dot--test"}`} aria-hidden="true" />
          {t("network", { network: networkName })}. {t("networkHint")}
        </p>
      </form>

      <div className="check-result" aria-live="polite" aria-busy={loading}>
        {result && (
          <div className="glass-card check-card">
            {showDemo && (
              <p className="check-demo">
                <span className="check-demo__tag">{t("demoTag")}</span> {t("demoNote")}
              </p>
            )}
            {result.kind === "address" && (
              <>
                <PartyRow label={t("addressLabel")} p={result.party} />
                {result.party.verified && result.pq && result.pq !== "not-applicable" && (
                  <p className={`check-dates check-pq check-pq--${result.pq}`}>
                    {result.pq === "valid" && t("pqValid")}
                    {result.pq === "unsigned" && t("pqUnsigned")}
                    {result.pq === "stale" && t("pqStale")}
                    {result.pq === "unrecognized-key" && t("pqUnrecognized")}
                    {result.pq === "invalid-signature" && t("pqInvalid")}
                    {result.pq === "error" && t("pqError")}
                  </p>
                )}
                {result.mainnetEmpty && !result.party.verified && <p className="check-note">{t("mainnetEmpty")}</p>}
              </>
            )}
            {result.kind === "agent" && (
              <>
                <h2 className="check-agent-title">{t("agentTitle", { id: result.id })}</h2>
                <p className={`check-status ${result.check.principalVerified ? "check-status--ok" : "check-status--no"}`}>
                  <span className="check-status__icon" aria-hidden="true">{result.check.principalVerified ? "✓" : "✕"}</span>
                  <span>{result.check.principalVerified ? t("ownerOk") : t("ownerNo")}</span>
                </p>
                <PartyRow label={t("ownerLabel")} p={result.check.owner} />
                {result.check.agentWallet ? (
                  <PartyRow label={t("walletLabel")} p={result.check.agentWallet} />
                ) : (
                  <p className="check-dates">{t("noWallet")}</p>
                )}
                <p className="check-registry">
                  {t("registryLabel")}:{" "}
                  <a href={`${explorer}/${result.check.identityRegistry}`} target="_blank" rel="noopener noreferrer" title={result.check.identityRegistry}>
                    <code>{short(result.check.identityRegistry)}</code>
                  </a>
                </p>
                {result.mainnetEmpty && !result.check.principalVerified && <p className="check-note">{t("mainnetEmpty")}</p>}
              </>
            )}
            {result.kind === "agentNotFound" && (
              <p className="check-status check-status--no">
                <span className="check-status__icon" aria-hidden="true">✕</span>
                <span>{t("agentNotFound", { id: result.id, network: networkName })}</span>
              </p>
            )}
            {result.kind === "error" && (
              <p className="check-status check-status--no" role="alert">
                <span className="check-status__icon" aria-hidden="true">!</span>
                <span>{t("readError")}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {!query && (
        <p className="check-example">
          <Link href="/check/agent/374">{t("example")}</Link>
        </p>
      )}

      <p className="check-privacy">{t("privacy")}</p>

      <style dangerouslySetInnerHTML={{ __html: `
        .check-container { max-width: 720px; padding-top: 1.5rem; padding-bottom: 4rem; }
        .check-title { font-size: clamp(1.6rem, 1.1rem + 2.2vw, 2.4rem); font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; color: var(--text-primary); margin: 0 0 0.5rem; }
        .check-subtitle { color: var(--text-secondary); line-height: 1.55; margin: 0 0 1.25rem; max-width: 62ch; }
        .check-label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.4rem; }
        .check-row { display: flex; gap: 0.5rem; }
        .check-input { flex: 1; min-width: 0; font-family: 'Fira Code', Consolas, monospace; font-size: 0.95rem; padding: 0.75rem 0.9rem; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-secondary); color: var(--text-primary); }
        .check-input:focus-visible { outline: 2px solid var(--text-primary); outline-offset: 2px; }
        .check-input[aria-invalid="true"] { border-color: var(--error, #dc2626); }
        .check-btn { flex-shrink: 0; padding: 0.75rem 1.25rem; }
        .check-invalid { color: var(--error, #dc2626); font-size: 0.85rem; margin: 0.5rem 0 0; }
        .check-network { font-size: 0.8rem; color: var(--text-tertiary); margin: 0.6rem 0 0; line-height: 1.5; }
        .check-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 0.4rem; vertical-align: 0.05em; }
        .check-dot--test { background: var(--warning); }
        .check-dot--main { background: var(--success); }
        .check-result { margin-top: 1.25rem; }
        .check-card { padding: 1.25rem 1.4rem; display: flex; flex-direction: column; gap: 0.9rem; }
        .check-demo { margin: 0; font-size: 0.82rem; color: var(--text-secondary); background: var(--warning-bg); border: 1px solid var(--warning); border-radius: var(--radius-sm); padding: 0.5rem 0.7rem; line-height: 1.45; }
        .check-demo__tag { display: inline-block; font-weight: 700; color: var(--warning); text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.72rem; margin-right: 0.3rem; }
        .check-party { display: flex; flex-direction: column; gap: 0.35rem; padding-top: 0.75rem; border-top: 1px solid var(--border); }
        .check-party:first-child, .check-demo + .check-party { border-top: none; padding-top: 0; }
        .check-party__head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
        .check-party__label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-secondary); }
        .check-party__link { font-size: 0.78rem; color: var(--text-secondary); }
        .check-party__link code, .check-registry code { font-family: 'Fira Code', Consolas, monospace; color: var(--text-primary); }
        .check-status { display: flex; align-items: center; gap: 0.5rem; font-weight: 700; font-size: 1.02rem; margin: 0; color: var(--text-primary); }
        .check-status__icon { display: inline-flex; align-items: center; justify-content: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; font-size: 0.85rem; flex-shrink: 0; }
        .check-status--ok .check-status__icon { background: var(--success); color: #fff; }
        .check-status--no .check-status__icon { background: var(--bg-tertiary, var(--border)); color: var(--text-primary); }
        .check-dates, .check-note, .check-registry { margin: 0; font-size: 0.84rem; color: var(--text-secondary); line-height: 1.5; }
        .check-agent-title { font-size: 1.1rem; font-weight: 800; margin: 0; color: var(--text-primary); }
        .check-example { margin: 1rem 0 0; font-size: 0.88rem; }
        .check-privacy { margin: 2rem 0 0; font-size: 0.8rem; color: var(--text-tertiary); line-height: 1.55; max-width: 62ch; }
        @media (max-width: 480px) {
          .check-container { padding-top: 1rem; }
          .check-subtitle { font-size: 0.95rem; margin-bottom: 1rem; }
          .check-btn { padding: 0.75rem 1rem; }
        }
      ` }} />
    </div>
  );
}
