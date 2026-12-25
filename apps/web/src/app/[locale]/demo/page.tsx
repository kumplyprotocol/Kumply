"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { tierLabel } from "@/lib/tier-labels";
import { useAccount } from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import { Link } from "@/i18n/routing";
import { DEPLOYMENTS, KumplyClient, meetsTierRequirement } from "@kumply/sdk";
import { useKumplyNetwork } from "@/providers/KumplyNetworkProvider";

const TIER_COLORS: Record<number, string> = {
  0: "var(--text-tertiary)",
  1: "var(--text-secondary)",
  2: "var(--info)",
  3: "var(--accent-light)",
  4: "var(--kya)",
  5: "var(--success-text)",
};


interface CheckResult {
  address: string;
  verified: boolean;
  tier: number;
  expiry: number;
  requiredTier: number;
  accessGranted: boolean;
}

// Seeded example addresses (Fuji fixtures from seed-fuji.ts; subjects never sign).
//  - Tier 2 person: 0x1F98... ("Standard KYC - retail trader")
//  - Tier 4 business: 0xD650... ("Demo KYB Business")
// Mainnet has no attestations yet (read-only beta), so there is no example to show there:
// the use cases always read Fuji. "Check any address" and "my wallet" follow the selected network.
const DEMO_PERSON_WALLET_FUJI = "0x1F98431c8aD98523631AE4a59f267346ea31F984";
const DEMO_VERIFIED_WALLET_FUJI = "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076";
const DEAD_WALLET = "0x000000000000000000000000000000000000dead";

// Tiers 1-3 are a ladder for people; 4 (business) and 5 (agent) are separate
// categories. A business never satisfies a person requirement, and vice versa.
function meetsRequirement(tier: number, requiredTier: number): boolean {
  if (requiredTier >= 1 && requiredTier <= 3) {
    return meetsTierRequirement(tier, { kind: "person", minLevel: requiredTier as 1 | 2 | 3 });
  }
  if (requiredTier === 4) {
    return meetsTierRequirement(tier, { kind: "business" });
  }
  if (requiredTier === 5) {
    return meetsTierRequirement(tier, { kind: "agent" });
  }
  return false;
}

type Lang = "en" | "es";

function denialReason(tier: number, requiredTier: number, lang: Lang): string {
  const L = (n: number) => tierLabel(n, lang);
  if (lang === "es") {
    if (requiredTier <= 3) {
      return tier >= 4
        ? `Tiene Tier ${tier} (${L(tier)}), pero este protocolo pide una persona con Tier ${requiredTier} (${L(requiredTier)}) o superior. Empresas y agentes son otras categorías, no niveles más altos de persona.`
        : `Tiene Tier ${tier}, pero este protocolo pide una persona con Tier ${requiredTier} (${L(requiredTier)}) o superior.`;
    }
    return `Tiene Tier ${tier} (${L(tier)}), pero este protocolo pide exactamente Tier ${requiredTier} (${L(requiredTier)}).`;
  }
  if (requiredTier <= 3) {
    return tier >= 4
      ? `Has Tier ${tier} (${L(tier)}), but this protocol requires a person with Tier ${requiredTier} (${L(requiredTier)}) or higher. Businesses and agents are separate categories, not higher person levels.`
      : `Has Tier ${tier}, but this protocol requires a person with Tier ${requiredTier} (${L(requiredTier)}) or higher.`;
  }
  return `Has Tier ${tier} (${L(tier)}), but this protocol requires exactly Tier ${requiredTier} (${L(requiredTier)}).`;
}

const USE_CASES = [
  { id: "defi", icon: "📈", requiredTier: 2, walletA: DEMO_PERSON_WALLET_FUJI, walletB: DEMO_VERIFIED_WALLET_FUJI },
  { id: "rwa", icon: "🏢", requiredTier: 4, walletA: DEMO_VERIFIED_WALLET_FUJI, walletB: DEAD_WALLET },
  { id: "agent", icon: "🤖", requiredTier: 5, walletA: DEMO_VERIFIED_WALLET_FUJI, walletB: DEAD_WALLET },
] as const;
type UseCase = (typeof USE_CASES)[number];

// Example scenarios with seeded Fuji wallets, not real deployments.
const COPY = {
  en: {
    cases: {
      defi: { title: "DeFi protocol access", description: "A lending protocol requires a person with Tier 2 (Standard KYC) or higher to deposit funds. The first wallet is a seeded Tier 2 person; the second is a seeded Tier 4 business, which is a different category and gets rejected.", a: "Person wallet (Tier 2)", b: "Business wallet (Tier 4)" },
      rwa: { title: "Tokenized asset (RWA)", description: "A tokenized real estate fund requires exactly Tier 4 (Business / KYB). Only companies may invest.", a: "Business wallet (Tier 4)", b: "Unverified wallet" },
      agent: { title: "AI agent marketplace", description: "An on-chain AI marketplace requires exactly Tier 5 (KYA) to list autonomous agents. The demo wallet is a business (Tier 4), not a registered agent, so it gets rejected.", a: "Business wallet (Tier 4)", b: "Unverified wallet" },
    },
    liveDemo: "Live demo", requiredTier: "Required tier:", checking: "Checking on-chain...",
    checkMine: (a: string) => `Check my wallet (${a})`, connectToTest: "Connect wallet to test yours",
    mineNote: "Runs the same on-chain read against your own address. If you completed verification, you'll see your credential here.",
    yourWallet: "Your connected wallet", customAddress: "Custom address", walletA: "Wallet A", walletB: "Wallet B",
    noContract: "Contract address not configured.", connectError: (n: string) => `Could not connect to Avalanche ${n}. Please check your connection.`,
    invalid: "Invalid address (0x followed by 40 hex characters).", notVerified: "Not verified", granted: "Access granted", denied: "Access denied",
    upgrade: "Upgrade verification", noCredential: "No active credential found for this address.", getVerified: "Get a credential",
    validUntil: "Valid until", placeholder: "0x... wallet address", requiredOption: (n: number, l: string) => `Required: Tier ${n} (${l})`,
    sdkDocs: "SDK docs", dateLocale: "en-US",
    fujiExamples: "This example runs on Fuji Testnet: Mainnet has no attestations yet. The two checks with your own address use the network you selected.",
  },
  es: {
    cases: {
      defi: { title: "Acceso a un protocolo DeFi", description: "Un protocolo de préstamos pide una persona con Tier 2 (KYC estándar) o superior para depositar. La primera wallet es una persona Tier 2 de prueba; la segunda es una empresa Tier 4 de prueba, que es otra categoría y se rechaza.", a: "Wallet de persona (Tier 2)", b: "Wallet de empresa (Tier 4)" },
      rwa: { title: "Activo tokenizado (RWA)", description: "Un fondo inmobiliario tokenizado pide exactamente Tier 4 (Empresa / KYB). Solo pueden invertir empresas.", a: "Wallet de empresa (Tier 4)", b: "Wallet sin verificar" },
      agent: { title: "Marketplace de agentes de IA", description: "Un marketplace de IA on-chain pide exactamente Tier 5 (KYA) para publicar agentes autónomos. La wallet de prueba es una empresa (Tier 4), no un agente registrado, así que se rechaza.", a: "Wallet de empresa (Tier 4)", b: "Wallet sin verificar" },
    },
    liveDemo: "Demo en vivo", requiredTier: "Nivel requerido:", checking: "Revisando en la cadena...",
    checkMine: (a: string) => `Revisar mi wallet (${a})`, connectToTest: "Conecta tu wallet para probar la tuya",
    mineNote: "Hace la misma lectura on-chain con tu propia dirección. Si completaste la verificación, aquí verás tu credencial.",
    yourWallet: "Tu wallet conectada", customAddress: "Dirección personalizada", walletA: "Wallet A", walletB: "Wallet B",
    noContract: "La dirección del contrato no está configurada.", connectError: (n: string) => `No se pudo conectar a Avalanche ${n}. Revisa tu conexión.`,
    invalid: "Dirección inválida (0x seguido de 40 caracteres hexadecimales).", notVerified: "Sin verificar", granted: "Acceso permitido", denied: "Acceso denegado",
    upgrade: "Subir de nivel", noCredential: "Esta dirección no tiene una credencial vigente.", getVerified: "Obtener credencial",
    validUntil: "Vigente hasta el", placeholder: "0x... dirección de wallet", requiredOption: (n: number, l: string) => `Requerido: Tier ${n} (${l})`,
    sdkDocs: "Docs del SDK", dateLocale: "es-MX",
    fujiExamples: "Este ejemplo corre en Fuji Testnet: en Mainnet todavía no hay atestaciones. Las dos revisiones con tu propia dirección usan la red que elegiste.",
  },
};

export default function DemoPage() {
  const t = useTranslations("Demo");
  const lang: Lang = useLocale() === "es" ? "es" : "en";
  const c = COPY[lang];
  const TL = (n: number) => tierLabel(n, lang);
  const { address: connectedAddress, isConnected } = useAccount();
  const { open } = useAppKit();
  const { network, contractAddress, complianceGateAddress } = useKumplyNetwork();
  const explorerUrl = network === "mainnet" ? "https://snowtrace.io" : "https://testnet.snowtrace.io";

  const [selectedUseCase, setSelectedUseCase] = useState<UseCase>(USE_CASES[0]);
  const ucCopy = c.cases[selectedUseCase.id];
  const [customAddress, setCustomAddress] = useState("");
  const [customRequiredTier, setCustomRequiredTier] = useState(2);
  const [results, setResults] = useState<CheckResult[]>([]);
  const [resultLabels, setResultLabels] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runCheck(addresses: string[], requiredTier: number, labels: string[], onFuji = network === "fuji") {
    if (!contractAddress) {
      setError(c.noContract);
      return;
    }
    setLoading(true);
    setError(null);
    setResults([]);
    setResultLabels(labels);

    try {
      const client = onFuji
        ? new KumplyClient({ network: "fuji", contractAddress: DEPLOYMENTS.fuji.attestationStore })
        : new KumplyClient({ network, contractAddress });
      // A failed read must show the connection error below, never "not verified".
      const checks = await Promise.all(
        addresses.map(async (addr): Promise<CheckResult> => {
          const result = await client.verify(addr.toLowerCase());
          return {
            address: addr,
            verified: result.verified,
            tier: result.tier,
            expiry: result.expiry,
            requiredTier,
            accessGranted: result.verified && meetsRequirement(result.tier, requiredTier),
          };
        })
      );
      setResults(checks);
    } catch {
      setError(c.connectError(onFuji ? "Fuji testnet" : "Mainnet"));
    } finally {
      setLoading(false);
    }
  }

  function handleUseCaseDemo() {
    // The seeded example wallets only exist on Fuji.
    runCheck(
      [selectedUseCase.walletA, selectedUseCase.walletB],
      selectedUseCase.requiredTier,
      [ucCopy.a, ucCopy.b],
      true
    );
  }

  function handleMyWalletCheck() {
    if (!isConnected || !connectedAddress) {
      open();
      return;
    }
    runCheck([connectedAddress], selectedUseCase.requiredTier, [c.yourWallet]);
  }

  function handleCustomCheck() {
    const addr = customAddress.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
      setError(c.invalid);
      return;
    }
    runCheck([addr], customRequiredTier, [c.customAddress]);
  }

  return (
    <div className="container" style={{ paddingTop: "3rem", paddingBottom: "5rem", maxWidth: "860px" }}>
      {/* ── Header ── */}
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "var(--bg-card)", padding: "0.4rem 1rem", borderRadius: "var(--radius-full)", border: "1px solid var(--border)", marginBottom: "1rem" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--success)", boxShadow: "0 0 10px var(--success)", flexShrink: 0 }}></span>
          <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-secondary)" }}>{c.liveDemo} · {network === "mainnet" ? "Mainnet C-Chain" : "Fuji Testnet"}</span>
        </div>
        <h1 className="page-title" style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>
          {t("title")}
        </h1>
        <p className="page-description" style={{ margin: "0 auto" }}>
          {t("subtitle")}
        </p>
      </div>

      {/* ── How ComplianceGate Works ── */}
      <div className="glass-card animate-glow" style={{ padding: "1.75rem", marginBottom: "2rem", borderColor: "var(--accent)" }}>
        <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-md)", background: "var(--accent-glow)", border: "1px solid var(--border-accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "1.2rem" }}>🔐</div>
          <div>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
              {t("gateTitle")}
            </h2>
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "0.75rem" }}>
              {t("gateDesc")}
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <a href={`${explorerUrl}/address/${contractAddress}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem", color: "var(--accent-light)", textDecoration: "none", fontFamily: "monospace", background: "var(--bg-secondary)", padding: "0.3rem 0.75rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                AttestationStore ↗
              </a>
              {complianceGateAddress && complianceGateAddress !== "0x0000000000000000000000000000000000000000" && (
                <a href={`${explorerUrl}/address/${complianceGateAddress}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem", color: "var(--accent-light)", textDecoration: "none", fontFamily: "monospace", background: "var(--bg-secondary)", padding: "0.3rem 0.75rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
                  ComplianceGate ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Use Case Selector ── */}
      <div className="glass-card" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1.25rem" }}>
          {t("useCaseTitle")}
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem", marginBottom: "1.5rem" }} className="use-case-grid">
          {USE_CASES.map((uc) => (
            <button
              key={uc.id}
              onClick={() => { setSelectedUseCase(uc); setResults([]); setError(null); }}
              style={{
                background: selectedUseCase.id === uc.id ? "var(--accent-glow)" : "var(--bg-secondary)",
                border: `1px solid ${selectedUseCase.id === uc.id ? "var(--accent)" : "var(--border)"}`,
                borderRadius: "var(--radius-md)",
                padding: "1rem",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s, border-color 0.15s",
                color: "var(--text-primary)",
              }}
            >
              <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{uc.icon}</div>
              <div style={{ fontSize: "0.85rem", fontWeight: 700, color: selectedUseCase.id === uc.id ? "var(--accent-light)" : "var(--text-primary)", marginBottom: "0.25rem" }}>{c.cases[uc.id].title}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", lineHeight: 1.4 }}>{c.cases[uc.id].description.split(".")[0]}.</div>
            </button>
          ))}
        </div>

        <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "1.25rem", marginBottom: "1.25rem", border: "1px solid var(--border)" }}>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "0.75rem" }}>
            {ucCopy.description}
          </p>
          {network === "mainnet" && (
            <p style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", lineHeight: 1.6, marginBottom: "0.75rem" }}>{c.fujiExamples}</p>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.78rem", color: "var(--text-tertiary)" }}>{c.requiredTier}</span>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: TIER_COLORS[selectedUseCase.requiredTier] }}>
              Tier {selectedUseCase.requiredTier}: {TL(selectedUseCase.requiredTier)}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <button
            className="btn btn-primary"
            onClick={handleUseCaseDemo}
            disabled={loading}
            style={{ fontSize: "0.95rem", padding: "0.75rem 1.75rem" }}
          >
            {loading ? c.checking : t("runDemoBtn")}
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleMyWalletCheck}
            disabled={loading}
            style={{ fontSize: "0.95rem", padding: "0.75rem 1.5rem" }}
          >
            {isConnected && connectedAddress
              ? c.checkMine(`${connectedAddress.slice(0, 6)}...${connectedAddress.slice(-4)}`)
              : c.connectToTest}
          </button>
        </div>
        {isConnected && (
          <p style={{ marginTop: "0.75rem", fontSize: "0.78rem", color: "var(--text-tertiary)" }}>
            {c.mineNote}
          </p>
        )}
      </div>

      {/* ── Results ── */}
      {error && (
        <div style={{ padding: "1rem 1.25rem", background: "var(--error-bg)", borderRadius: "var(--radius-md)", color: "var(--error)", border: "1px solid rgba(239,68,68,0.3)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
          {results.map((r, i) => {
            const isWalletA = i === 0;
            return (
              <div
                key={r.address + i}
                className="glass-card"
                style={{
                  padding: "1.5rem",
                  borderColor: r.accessGranted ? "var(--success)" : "rgba(239,68,68,0.4)",
                  background: r.accessGranted ? "rgba(34,197,94,0.04)" : "rgba(239,68,68,0.04)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {resultLabels[i] || (isWalletA ? c.walletA : c.walletB)}
                    </div>
                    <code style={{ fontSize: "0.875rem", color: "var(--text-primary)", fontFamily: "monospace" }}>
                      {r.address.slice(0, 10)}…{r.address.slice(-8)}
                    </code>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                    {r.verified ? (
                      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: TIER_COLORS[r.tier], background: "var(--bg-card)", padding: "0.3rem 0.75rem", borderRadius: "var(--radius-full)", border: `1px solid color-mix(in srgb, ${TIER_COLORS[r.tier]} 20%, transparent)` }}>
                        Tier {r.tier} · {TL(r.tier)}
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", background: "var(--bg-card)", padding: "0.3rem 0.75rem", borderRadius: "var(--radius-full)", border: "1px solid var(--border)" }}>
                        {c.notVerified}
                      </span>
                    )}

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.5rem 1rem",
                      borderRadius: "var(--radius-md)",
                      background: r.accessGranted ? "var(--success-bg)" : "var(--error-bg)",
                      border: `1px solid ${r.accessGranted ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
                    }}>
                      <span style={{ fontSize: "1rem" }}>{r.accessGranted ? "✓" : "✕"}</span>
                      <span style={{ fontSize: "0.875rem", fontWeight: 700, color: r.accessGranted ? "var(--success)" : "var(--error)" }}>
                        {r.accessGranted ? c.granted : c.denied}
                      </span>
                    </div>
                  </div>
                </div>

                {!r.accessGranted && r.verified && (
                  <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--text-tertiary)" }}>
                    {denialReason(r.tier, r.requiredTier, lang)}{" "}
                    <Link href="/verify" style={{ color: "var(--accent-light)" }}>{c.upgrade} →</Link>
                  </p>
                )}
                {!r.accessGranted && !r.verified && (
                  <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--text-tertiary)" }}>
                    {c.noCredential}{" "}
                    <Link href="/verify" style={{ color: "var(--accent-light)" }}>{c.getVerified} →</Link>
                  </p>
                )}
                {r.accessGranted && r.expiry > 0 && (
                  <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--text-tertiary)" }}>
                    {c.validUntil} {new Date(r.expiry * 1000).toLocaleDateString(c.dateLocale, { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Custom Address Check ── */}
      <div className="glass-card" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
          {t("customTitle")}
        </h2>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
          {t("customDesc")}
        </p>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder={c.placeholder}
            value={customAddress}
            onChange={(e) => setCustomAddress(e.target.value)}
            style={{
              flex: 1,
              minWidth: "260px",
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
          <select
            value={customRequiredTier}
            onChange={(e) => setCustomRequiredTier(Number(e.target.value))}
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: "0.65rem 1rem",
              color: "var(--text-primary)",
              fontSize: "0.875rem",
              outline: "none",
              cursor: "pointer",
            }}
          >
            {[1, 2, 3, 4, 5].map((t) => (
              <option key={t} value={t}>{c.requiredOption(t, TL(t))}</option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            onClick={handleCustomCheck}
            disabled={loading}
            style={{ padding: "0.65rem 1.25rem", fontSize: "0.875rem" }}
          >
            {loading ? "..." : t("checkBtn")}
          </button>
        </div>
      </div>

      {/* ── Solidity snippet ── */}
      <div className="glass-card" style={{ padding: "1.75rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
          {t("solidityTitle")}
        </h2>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
          {t("solidityDesc")}
        </p>
        <pre style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "1.25rem",
          fontSize: "0.82rem",
          color: "var(--text-primary)",
          overflowX: "auto",
          lineHeight: 1.6,
          margin: 0,
        }}>
{`// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

interface IAttestationStore {
    function verify(address subject) external view returns (
        bool verified,
        uint32 tier,
        uint64 timestamp,
        uint64 expiry
    );
}

contract MyProtocol {
    IAttestationStore public immutable kumply;

    constructor(address _kumply) {
        kumply = IAttestationStore(_kumply);
    }

    // verify() already returns verified == false once expired or revoked.
    // Tiers 1-3: a ladder for people. 4: business (KYB). 5: agent (KYA).
    modifier onlyPersonAtLeast(uint32 level) {
        (bool verified, uint32 tier, , ) = kumply.verify(msg.sender);
        require(verified && tier >= level && tier <= 3, "KUMPLY: person KYC required");
        _;
    }

    modifier onlyBusiness() {
        (bool verified, uint32 tier, , ) = kumply.verify(msg.sender);
        require(verified && tier == 4, "KUMPLY: business KYB required");
        _;
    }

    function deposit(uint256 amount) external onlyPersonAtLeast(2) {
        // only people with Standard or Enhanced KYC reach here
    }

    function investRwa(uint256 amount) external onlyBusiness {
        // only KYB-verified businesses reach here
    }
}`}
        </pre>
        <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/check" className="btn btn-secondary" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
            {t("checkLink")} →
          </Link>
          <Link href="/developers" className="btn btn-secondary" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
            {c.sdkDocs} →
          </Link>
          <Link href="/verify" className="btn btn-primary" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
            {c.getVerified} →
          </Link>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 640px) {
          .use-case-grid { grid-template-columns: 1fr !important; }
        }
      ` }} />
    </div>
  );
}
