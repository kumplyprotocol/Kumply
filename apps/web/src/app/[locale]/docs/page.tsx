import { pageMetadata } from "@/lib/page-metadata";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { CodeBlock } from "@/components/CodeBlock";
import { DocsTocSelect } from "@/components/DocsTocSelect";

const ATTESTATION_STORE_MAINNET = "0xe796e3dF685Fd9C813948aC6f993597a198B9596";
const ATTESTATION_STORE_FUJI = "0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD";
const COMPLIANCE_GATE_MAINNET = "0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601";
const ATTESTATION_STORE = "0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD";
const COMPLIANCE_GATE = "0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF";
const VALIDATOR_SET_MANAGER = "0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64";
const IDENTITY_LINK_REGISTRY = "0x5853e1582Adb38301DF87b415f481A2d37c79DAc";
const PQ_KEY_REGISTRY = "0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87";
const L1_SUBNET_ID = "2buHAwNvaybnQ6vQYRS4TeXizZhAo33bhpnonAJu21CKYLZoST";
const L1_BLOCKCHAIN_ID = "2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b";
const REPO = "https://github.com/kumplyprotocol/Kumply";

const SECTION_PADDING: React.CSSProperties = { padding: "1.5rem", marginBottom: "1.25rem" };
const HEAD_FLEX: React.CSSProperties = { display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" };
const CHIP: React.CSSProperties = {
  display: "inline-block",
  background: "var(--bg-secondary)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  padding: "0.15rem 0.55rem",
  fontSize: "0.7rem",
  color: "var(--text-secondary)",
  fontFamily: "monospace",
};
const CODE_BLOCK: React.CSSProperties = {
  display: "block",
  background: "var(--bg-secondary)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  padding: "0.85rem 1rem",
  fontSize: "0.82rem",
  fontFamily: "monospace",
  color: "var(--text-primary)",
  overflowX: "auto",
  whiteSpace: "pre",
  lineHeight: 1.55,
};
const ADDR_PILL: React.CSSProperties = {
  display: "block",
  background: "var(--bg-secondary)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  padding: "0.5rem 0.75rem",
  fontSize: "0.78rem",
  fontFamily: "monospace",
  color: "var(--text-primary)",
  wordBreak: "break-all",
};

function SectionHead({ id, num, title, subtitle }: { id: string; num: string; title: string; subtitle?: string }) {
  return (
    <div id={id} style={{ scrollMarginTop: "5rem", marginBottom: "0.85rem" }}>
      <div style={HEAD_FLEX}>
        <span
          style={{
            ...CHIP,
            background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
            color: "white",
            border: "none",
            minWidth: "2.25rem",
            textAlign: "center",
            fontWeight: 700,
            padding: "0.25rem 0.55rem",
          }}
        >
          {num}
        </span>
        <h2 style={{ fontSize: "1.35rem", margin: 0, color: "var(--text-primary)", letterSpacing: "-0.01em" }}>{title}</h2>
      </div>
      {subtitle ? (
        <p style={{ color: "var(--text-secondary)", margin: "0 0 1rem 0", fontSize: "0.92rem", lineHeight: 1.65 }}>{subtitle}</p>
      ) : null}
    </div>
  );
}

function AddressRow({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div style={{ paddingTop: "0.75rem", paddingBottom: "0.75rem", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.35rem" }}>
        <span style={{ color: "var(--text-secondary)", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.75rem", color: "var(--accent-light)" }}>
            Explorer ↗
          </a>
        ) : null}
      </div>
      <code style={ADDR_PILL}>{value}</code>
    </div>
  );
}

export const generateMetadata = () => pageMetadata("/docs", "docs");

export default function DocsPage() {
  const t = useTranslations("Docs");
  const tnav = useTranslations("Navbar");

  const toc = [
    { id: "overview", num: "01", label: t("toc.overview") },
    { id: "quickstart", num: "02", label: t("toc.quickstart") },
    { id: "contracts", num: "03", label: t("toc.contracts") },
    { id: "sdk", num: "04", label: t("toc.sdk") },
    { id: "tools", num: "05", label: t("toc.tools") },
    { id: "api", num: "06", label: t("toc.api") },
    { id: "l1", num: "07", label: t("toc.l1") },
    { id: "kya", num: "08", label: t("toc.kya") },
    { id: "tiers", num: "09", label: t("toc.tiers") },
    { id: "architecture", num: "10", label: t("toc.architecture") },
    { id: "resources", num: "11", label: t("toc.resources") },
  ];

  return (
    <div className="container" style={{ paddingTop: "2rem", paddingBottom: "5rem" }}>
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <h1 className="section-title">{t("title")}</h1>
        <p className="section-subtitle" style={{ margin: "0 auto", maxWidth: "720px" }}>{t("subtitle")}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
          <span style={CHIP}>v1.1</span>
          <span style={CHIP}>{t("badges.network")}</span>
          <span style={CHIP}>ACP-30 · 77 · 99</span>
          <span style={CHIP}>{t("badges.tests")}</span>
        </div>
      </div>

      <div className="docs-grid">
        {/* ── SIDEBAR / TOC ───────────────────────────────────── */}
        <aside className="docs-toc">
          <div className="glass-card docs-toc-inner">
            <h3 style={{ color: "var(--text-secondary)", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 0.75rem 0" }}>
              {t("toc.heading")}
            </h3>
            <DocsTocSelect label={t("tocJump")} items={toc} />
            <nav className="docs-toc-nav" style={{ display: "flex", flexDirection: "column", gap: "0.1rem" }}>
              {toc.map((it) => (
                <a
                  key={it.id}
                  href={`#${it.id}`}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "0.55rem",
                    padding: "0.4rem 0.5rem",
                    borderRadius: "var(--radius-sm)",
                    color: "var(--text-primary)",
                    textDecoration: "none",
                    fontSize: "0.85rem",
                  }}
                  className="docs-toc-link"
                >
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.7rem", fontFamily: "monospace", minWidth: "1.5rem" }}>{it.num}</span>
                  <span>{it.label}</span>
                </a>
              ))}
            </nav>
            <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <a href={REPO} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ justifyContent: "center", textDecoration: "none", fontSize: "0.78rem" }}>
                {t("cta.github")} ↗
              </a>
              <a href={`${REPO}/blob/main/LITEPAPER.md`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ justifyContent: "center", textDecoration: "none", fontSize: "0.78rem" }}>
                {t("cta.litepaper")} ↗
              </a>
              <Link href="/verify" className="btn btn-primary" style={{ justifyContent: "center", textDecoration: "none", fontSize: "0.78rem" }}>
                {tnav("verify")}
              </Link>
            </div>
          </div>
        </aside>

        {/* ── MAIN CONTENT ─────────────────────────────────────── */}
        <main className="docs-main">
          {/* 01 OVERVIEW */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="overview" num="01" title={t("overview.title")} subtitle={t("overview.subtitle")} />
            <div className="grid-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "0.75rem" }}>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.25rem" }}>{t("overview.cardA.label")}</div>
                <div style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>{t("overview.cardA.value")}</div>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.25rem" }}>{t("overview.cardB.label")}</div>
                <div style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>{t("overview.cardB.value")}</div>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.25rem" }}>{t("overview.cardC.label")}</div>
                <div style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>{t("overview.cardC.value")}</div>
              </div>
            </div>
          </section>

          {/* 02 QUICKSTART */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="quickstart" num="02" title={t("quickstart.title")} subtitle={t("quickstart.subtitle")} />
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("quickstart.installTitle")}</h4>
              <CodeBlock style={CODE_BLOCK}>pnpm add @kumply/sdk viem</CodeBlock>
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("quickstart.verifyTitle")}</h4>
              <CodeBlock style={CODE_BLOCK}>{`import { KumplyClient } from "@kumply/sdk";

// Mainnet has no attestations yet: try it on Fuji first.
const client = new KumplyClient({
  network: "fuji",
  contractAddress: "${ATTESTATION_STORE_FUJI}",
});

const { verified, tier, expiry } = await client.verify(
  "0xUserAddress…"
);

// Tiers 1-3: people (a ladder). 4: business (KYB). 5: agent (KYA).
if (verified && tier === 4) {
  // the counterparty is a KYB-verified business: proceed
}`}</CodeBlock>
            </div>
            <div>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("quickstart.gateTitle")}</h4>
              <CodeBlock style={CODE_BLOCK}>{`// Solidity: gate your own functions with verify()
interface IAttestationStore {
  function verify(address) external view
    returns (bool, uint32, uint64, uint64);
}

contract MyDApp {
  IAttestationStore constant kumply =
    IAttestationStore(${ATTESTATION_STORE_MAINNET});

  function deposit() external {
    (bool ok, uint32 tier, , ) = kumply.verify(msg.sender);
    // people with Standard (2) or Enhanced (3) KYC only
    require(ok && tier >= 2 && tier <= 3, "person KYC required");
    // your logic
  }
}`}</CodeBlock>
            </div>
          </section>

          {/* 03 CONTRACTS */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="contracts" num="03" title={t("contracts.title")} subtitle={t("contracts.subtitle")} />
            <AddressRow label="AttestationStore · Mainnet C-Chain" value={ATTESTATION_STORE_MAINNET} href={`https://snowtrace.io/address/${ATTESTATION_STORE_MAINNET}`} />
            <AddressRow label="ComplianceGate · Mainnet C-Chain" value={COMPLIANCE_GATE_MAINNET} href={`https://snowtrace.io/address/${COMPLIANCE_GATE_MAINNET}`} />
            <AddressRow label="AttestationStore · Fuji Testnet" value={ATTESTATION_STORE} href={`https://testnet.snowtrace.io/address/${ATTESTATION_STORE}`} />
            <AddressRow label="ComplianceGate · Fuji Testnet" value={COMPLIANCE_GATE} href={`https://testnet.snowtrace.io/address/${COMPLIANCE_GATE}`} />
            <p style={{ color: "var(--text-tertiary)", fontSize: "0.8rem", lineHeight: 1.6, margin: "0.75rem 0" }}>{t("contracts.gateLadderNote")}</p>
            <AddressRow label="KumplyValidatorSetManager (ACP-99) · Fuji" value={VALIDATOR_SET_MANAGER} href={`https://testnet.snowtrace.io/address/${VALIDATOR_SET_MANAGER}`} />
            <AddressRow label="IdentityLinkRegistry · Fuji" value={IDENTITY_LINK_REGISTRY} href={`https://testnet.snowtrace.io/address/${IDENTITY_LINK_REGISTRY}`} />
            <AddressRow label="PqKeyRegistry · Fuji" value={PQ_KEY_REGISTRY} href={`https://testnet.snowtrace.io/address/${PQ_KEY_REGISTRY}`} />
            <div style={{ marginTop: "1rem", padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>{t("contracts.methodsLabel")}</div>
              <code style={{ ...CODE_BLOCK, padding: "0.6rem 0.75rem", fontSize: "0.76rem" }}>
{`// AttestationStore
verify(address) → (bool, uint32, uint64, uint64)
checkCompliance(address) payable → (bool, uint32)
issueAttestation(address, uint32 tier, uint64 expiry)
revoke(address)
setSubscription(address gate, bool)
proposeVerificationFee(uint256 wei)   // capped; applies after 7 days
applyVerificationFee()
cancelVerificationFeeChange()
// The Fuji deployment still has the older one-step setVerificationFee(uint256)

// ComplianceGate
protectedAction() payable
updateRequiredTier(uint32)
getVerificationFee() view
proposeAdmin(address)
acceptAdmin()

// KumplyValidatorSetManager (ACP-99)
initiateValidatorRegistration(nodeID, blsKey, balOwner, disOwner, weight)
completeValidatorRegistration(messageIndex)
initiateValidatorRemoval(validationID)
completeValidatorRemoval(messageIndex)
initiateValidatorWeightUpdate(validationID, newWeight)
disableExpiredValidator(validationID)`}
              </code>
            </div>
          </section>

          {/* 04 SDK */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="sdk" num="04" title={t("sdk.title")} subtitle={t("sdk.subtitle")} />
            <CodeBlock style={CODE_BLOCK}>{`import { KumplyClient, ATTESTATION_STORE_ABI, TIER } from "@kumply/sdk";

// Mainnet has no attestations yet: try it on Fuji first.
const client = new KumplyClient({
  network: "fuji",
  contractAddress: "${ATTESTATION_STORE_FUJI}",
});

// Read methods (free, no gas)
await client.verify(address);            // → { verified, tier, timestamp, expiry }
await client.isVerified(address);        // → boolean
await client.isPersonAtLeast(address, TIER.STANDARD); // → boolean (person, tier 2-3)
await client.isBusiness(address);        // → boolean (exactly tier 4)
await client.isAgent(address);           // → boolean (exactly tier 5)
await client.getTotalAttestations();     // → number
await client.getVerificationFee();       // → wei (read fee, 0: reading is free)

// Network info
client.network;                          // "fuji" | "mainnet"
client.chainId;                          // 43113 | 43114
client.publicClient;                     // viem PublicClient (advanced use)`}</CodeBlock>
            <p style={{ margin: "1rem 0 0 0", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              {t("sdk.note")}
            </p>
          </section>

          {/* 05 CLI + MCP */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="tools" num="05" title={t("tools.title")} subtitle={t("tools.subtitle")} />
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("tools.cliTitle")}</h4>
              <CodeBlock style={CODE_BLOCK}>{`npm install -g @kumply/cli

kumply verify <address> --network fuji
kumply check <address> --person 2     # person at level 2 or 3
kumply check <address> --business     # exactly tier 4
kumply check <address> --agent        # exactly tier 5
kumply stats | tiers | deployments

# exit code: 0 meets, 1 does not, 2 error. --json for machine output.`}</CodeBlock>
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("tools.mcpTitle")}</h4>
              <CodeBlock style={CODE_BLOCK}>{`# Claude Code
claude mcp add kumply -e KUMPLY_NETWORK=fuji -- npx -y @kumply/mcp

# Claude Desktop, Cursor and other mcpServers configs
{ "mcpServers": { "kumply": {
    "command": "npx", "args": ["-y", "@kumply/mcp"],
    "env": { "KUMPLY_NETWORK": "mainnet" } } } }

# tools: verify_address, check_requirement, network_stats,
#        list_tiers, get_deployments`}</CodeBlock>
            </div>
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t("tools.note")}</p>
            <p style={{ margin: "0.75rem 0 0 0", fontSize: "0.82rem" }}>
              <a href="https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-light)" }}>
                {t("tools.registryLink")} ↗
              </a>
            </p>
          </section>

          {/* 05 API */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="api" num="06" title={t("api.title")} subtitle={t("api.subtitle")} />
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))" }}>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>GET /health</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.health")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>POST /api/token</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.token")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>POST /webhook/sumsub</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.webhook")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>GET /attestation/:address</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.attestation")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>GET /fee</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.fee")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>GET /attestation/:address/pq</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.pq")}</p>
              </div>
              <div style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <code style={{ fontSize: "0.78rem", color: "var(--accent-light)", fontFamily: "monospace" }}>POST /link-address</code>
                <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t("api.linkAddress")}</p>
              </div>
            </div>
            <p style={{ margin: "1rem 0 0 0", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              {t("api.note")}{" "}
              <a href={`${REPO}/blob/main/apps/api/openapi.yaml`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-light)" }}>
                openapi.yaml ↗
              </a>
            </p>
          </section>

          {/* 06 L1 */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="l1" num="07" title={t("l1.title")} subtitle={t("l1.subtitle")} />
            <AddressRow label="Subnet ID" value={L1_SUBNET_ID} href={`https://subnets-test.avax.network/subnets/${L1_SUBNET_ID}`} />
            <AddressRow label="Blockchain ID" value={L1_BLOCKCHAIN_ID} href={`https://subnets-test.avax.network/blockchain/${L1_BLOCKCHAIN_ID}`} />
            <AddressRow label="Chain ID" value="43210" />
            <AddressRow label={t("l1.tokenLabel")} value="KMP: gas only, not listed, not for sale" />
            <div style={{ marginTop: "1rem" }}>
              <h4 style={{ fontSize: "0.92rem", margin: "0 0 0.5rem 0", color: "var(--text-primary)" }}>{t("l1.rolesTitle")}</h4>
              <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.7 }}>
                <li>{t("l1.role1")}</li>
                <li>{t("l1.role2")}</li>
                <li>{t("l1.role3")}</li>
                <li>{t("l1.role4")}</li>
              </ul>
            </div>
          </section>

          {/* 07 KYA — destacado */}
          <section className="glass-card" style={{ ...SECTION_PADDING, border: "1px solid var(--accent-light)" }}>
            <SectionHead id="kya" num="08" title={t("kya.title")} subtitle={t("kya.subtitle")} />
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
              {[
                { l: t("kya.f1.label"), v: t("kya.f1.value") },
                { l: t("kya.f2.label"), v: t("kya.f2.value") },
                { l: t("kya.f3.label"), v: t("kya.f3.value") },
                { l: t("kya.f4.label"), v: t("kya.f4.value") },
                { l: t("kya.f5.label"), v: t("kya.f5.value") },
              ].map((f, i) => (
                <div key={i} style={{ padding: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ fontSize: "0.72rem", color: "var(--accent-light)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.3rem", fontWeight: 600 }}>{f.l}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-primary)", lineHeight: 1.5 }}>{f.v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "rgba(99, 102, 241, 0.08)", border: "1px solid var(--accent-light)", borderRadius: "var(--radius-sm)", fontSize: "0.82rem", color: "var(--text-primary)" }}>
              <strong>{t("kya.roadmapLabel")}:</strong> {t("kya.roadmap")}
            </div>
            <p style={{ marginTop: "0.75rem", fontSize: "0.78rem", color: "var(--text-tertiary)", lineHeight: 1.5 }}>
              {t("kya.standardNote")}
            </p>
          </section>

          {/* 08 TIERS */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="tiers" num="09" title={t("tiers.title")} subtitle={t("tiers.subtitle")} />
            <div style={{ display: "grid", gap: "0.6rem" }}>
              {[
                { n: "1", k: "tierOne" },
                { n: "2", k: "tierTwo" },
                { n: "3", k: "tierThree" },
                { n: "4", k: "tierFour" },
                { n: "5", k: "tierFive" },
              ].map((tier) => (
                <div key={tier.n} style={{ display: "flex", gap: "0.85rem", padding: "0.75rem", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ minWidth: "2.5rem", height: "2.5rem", borderRadius: "var(--radius-sm)", background: tier.n === "5" ? "linear-gradient(135deg, #dc2626, #f87171)" : tier.n === "4" ? "linear-gradient(135deg, var(--accent), var(--accent-light))" : "var(--bg-tertiary, #1f2937)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "1.05rem" }}>
                    {tier.n}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.15rem" }}>{t(`tiers.${tier.k}.name`)}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.45 }}>{t(`tiers.${tier.k}.use`)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 09 ARCHITECTURE */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="architecture" num="10" title={t("architecture.title")} subtitle={t("architecture.subtitle")} />
            <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "var(--text-primary)", fontSize: "0.88rem", lineHeight: 1.85 }}>
              <li>
                <a href={`${REPO}/blob/main/docs/diagrams/architecture.md`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-light)" }}>
                  {t("architecture.linkA")} ↗
                </a>
              </li>
              <li>{t("architecture.linkB")}</li>
              <li>{t("architecture.linkC")}</li>
              <li>{t("architecture.linkD")}</li>
            </ul>
          </section>

          {/* 10 RESOURCES */}
          <section className="glass-card" style={SECTION_PADDING}>
            <SectionHead id="resources" num="11" title={t("resources.title")} subtitle={t("resources.subtitle")} />
            <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}>
              <a href={REPO} target="_blank" rel="noopener noreferrer" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>GitHub</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.github")}</span>
              </a>
              <a href={`${REPO}/blob/main/LITEPAPER.md`} target="_blank" rel="noopener noreferrer" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>Litepaper v1.1</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.litepaper")}</span>
              </a>
              <a href={`https://snowtrace.io/address/${ATTESTATION_STORE_MAINNET}`} target="_blank" rel="noopener noreferrer" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>Snowtrace</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.snowtrace")}</span>
              </a>
              <a href="https://build.avax.network/docs/acps/99-validatorsetmanager-contract" target="_blank" rel="noopener noreferrer" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>ACP-99</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.acp99")}</span>
              </a>
              <a href="https://build.avax.network/docs/acps/77-reinventing-subnets" target="_blank" rel="noopener noreferrer" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>ACP-77</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.acp77")}</span>
              </a>
              <a href="mailto:hello@kumply.xyz" className="docs-resource">
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>hello@kumply.xyz</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t("resources.contact")}</span>
              </a>
            </div>
          </section>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .docs-grid {
          display: grid;
          grid-template-columns: 260px minmax(0, 1fr);
          gap: 1.5rem;
          align-items: start;
        }
        .docs-toc {
          position: sticky;
          top: 5rem;
          min-width: 0;
        }
        .docs-main {
          min-width: 0;
        }
        .docs-toc-inner {
          padding: 1rem;
        }
        .docs-toc-link:hover {
          background: var(--bg-secondary);
          color: var(--accent-light) !important;
        }
        .docs-resource {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          padding: 0.85rem;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          text-decoration: none;
          transition: border-color 0.15s, transform 0.15s;
        }
        .docs-resource:hover {
          border-color: var(--accent-light);
          transform: translateY(-1px);
        }
        @media (max-width: 900px) {
          .docs-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .docs-toc {
            position: static;
          }
          .docs-toc-nav { display: none !important; }
          .docs-toc .docs-toc-select { display: flex; }
        }
        .docs-toc-select { display: none; flex-direction: column; gap: 0.35rem; }
        .docs-toc-select__label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-secondary); }
        .docs-toc-select select { font: inherit; font-size: 0.95rem; padding: 0.65rem 0.75rem; border-radius: var(--radius-sm);
          border: 1px solid var(--border-hover); background: var(--bg-secondary); color: var(--text-primary); width: 100%; }
      `}} />
    </div>
  );
}
