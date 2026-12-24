import { pageMetadata } from "@/lib/page-metadata";
import { Link } from "@/i18n/routing";
import { getLocale } from "next-intl/server";

const OFFICIAL_FUJI_STORE = "0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD";
const DEMO_PERSON = "0x1F98431c8aD98523631AE4a59f267346ea31F984";
const DEMO_BUSINESS = "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076";
const REPO = "https://github.com/kumplyprotocol/Kumply";

const INSTALL = `# TypeScript SDK
pnpm add @kumply/sdk viem

# Command line, no install needed
npx @kumply/cli verify ${DEMO_PERSON} --network fuji

# MCP server for Claude, Cursor and other MCP clients
claude mcp add kumply -e KUMPLY_NETWORK=fuji -- npx -y @kumply/mcp`;

const OWN_STORE = `git clone ${REPO} && cd Kumply && pnpm install
cd contracts

# a throwaway Fuji key with test AVAX, never a key that holds real funds
export DEPLOYER_PRIVATE_KEY=0x...

# deploys your own AttestationStore + ComplianceGate; you become admin and verifier
npx hardhat run scripts/deploy.ts --network fuji

# give any wallet any tier on YOUR store: 1-3 person, 4 business, 5 agent
ISSUE_STORE=0xYourStore ISSUE_SUBJECT=0xTeamWallet ISSUE_TIER=5 \\
  npx hardhat run scripts/issue-attestation.ts --network fuji`;

const SDK_READ = `import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const kumply = new KumplyClient({
  network: "fuji",
  // KUMPLY's official Fuji store, or the address of your own instance
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

await kumply.isPersonAtLeast(address, TIER.STANDARD); // person, tier 2 or 3
await kumply.isBusiness(address);                     // exactly tier 4
await kumply.isAgent(address);                        // exactly tier 5`;

const SOLIDITY = `interface IAttestationStore {
  function verify(address) external view
    returns (bool verified, uint32 tier, uint64 issuedAt, uint64 expiry);
}

contract AgentsOnlyMarket {
  IAttestationStore public immutable kumply;
  mapping(address => uint256) public priceOf;
  constructor(IAttestationStore store) { kumply = store; }

  function list(uint256 price) external {
    (bool ok, uint32 tier, , ) = kumply.verify(msg.sender);
    require(ok && tier == 5, "verified agent only");      // KYA
    // person check:   ok && tier >= 2 && tier <= 3
    // business check: ok && tier == 4
    // never a bare tier >= X: 4 and 5 are categories, not higher levels
    priceOf[msg.sender] = price;
  }
}`;

const content = {
  en: {
    title: "Hackathon kit",
    subtitle: "Everything a team needs to build on KUMPLY in a weekend, on Avalanche Fuji testnet.",
    rules:
      "Fuji attestations are demo data, not a real KYC, KYB or KYA check. Say so in your demo and README. Mainnet has zero attestations today, so build and present on Fuji.",
    step1Title: "1. Pick what your app checks",
    categories: [
      { badge: "KYC", title: "A verified person", helper: "isPersonAtLeast(address, level)", desc: "Tiers 1-3 are a ladder: Basic, Standard, Enhanced. Ask for the lowest level your use case needs." },
      { badge: "KYB", title: "A verified business", helper: "isBusiness(address)", desc: "Exactly tier 4. A business never passes a person check, and a person never passes this one." },
      { badge: "KYA", title: "A verified AI agent", helper: "isAgent(address)", desc: "Exactly tier 5. Use it to gate what agents can do: list, bid, pay, call an API." },
    ],
    ideasLink: "Need an idea? See the use cases on Build",
    step2Title: "2. Install",
    step3Title: "3. Get test attestations",
    optionATitle: "Fastest: read the demo wallets on KUMPLY's Fuji store",
    optionABody: "Good for a read-only demo. You can check these addresses but not sign as them.",
    demoPerson: "Person, tier 2",
    demoBusiness: "Business, tier 4",
    optionBTitle: "Full control: deploy your own copy of the store",
    optionBBody:
      "Deploy KUMPLY's unmodified open-source AttestationStore to Fuji and issue any tier to your team's wallets, including agents. Point the SDK at your store's address. Attestations there are yours, not KUMPLY's, so label them as demo.",
    step4Title: "4. Read it from your app",
    step5Title: "5. Gate it on-chain",
    step5Body: "Read verify() from your contract. Use the category rules in the comments, never a bare tier >= X.",
    smartTitle: "Smart accounts and gas sponsorship",
    smartBody:
      "An attestation belongs to one address. If your users act through a smart account (0xGasless, a Privy smart wallet, a Safe), check and attest the smart account's address, not the owner EOA. The paymaster pattern, where gas is only sponsored for verified addresses, is on the developers page.",
    smartLink: "Smart accounts and paymasters",
    checklistTitle: "Before you submit",
    checklist: [
      "Your README says the attestations are Fuji demo data.",
      "Every gate uses a category check: person level, business or agent.",
      "If you deployed your own store, link its address on the Fuji explorer.",
      "Link your repo and tag @kumplyavax on X so we can see what you built.",
    ],
    linksIntro: "Builder's guide",
    linksDevelopers: "Developers",
    linksDocs: "Docs",
    linksRepo: "GitHub",
  },
  es: {
    title: "Kit para hackathons",
    subtitle: "Todo lo que un equipo necesita para construir sobre KUMPLY en un fin de semana, en la testnet Fuji de Avalanche.",
    rules:
      "Las atestaciones en Fuji son datos de demo, no una revisión real de KYC, KYB o KYA. Dilo en tu demo y en tu README. Mainnet hoy tiene cero atestaciones, así que construye y presenta en Fuji.",
    step1Title: "1. Elige qué revisa tu app",
    categories: [
      { badge: "KYC", title: "Una persona verificada", helper: "isPersonAtLeast(address, level)", desc: "Los tiers 1-3 son una escalera: Basic, Standard, Enhanced. Pide el nivel más bajo que tu caso de uso necesite." },
      { badge: "KYB", title: "Una empresa verificada", helper: "isBusiness(address)", desc: "Exactamente tier 4. Una empresa nunca pasa un check de persona, y una persona nunca pasa este." },
      { badge: "KYA", title: "Un agente de IA verificado", helper: "isAgent(address)", desc: "Exactamente tier 5. Úsalo para controlar qué pueden hacer los agentes: publicar, ofertar, pagar, llamar una API." },
    ],
    ideasLink: "¿Necesitas una idea? Mira los casos de uso en Build",
    step2Title: "2. Instala",
    step3Title: "3. Consigue atestaciones de prueba",
    optionATitle: "Lo más rápido: lee las wallets de demo del store de KUMPLY en Fuji",
    optionABody: "Sirve para una demo de solo lectura. Puedes revisar estas direcciones, pero no firmar como ellas.",
    demoPerson: "Persona, tier 2",
    demoBusiness: "Empresa, tier 4",
    optionBTitle: "Control total: despliega tu propia copia del store",
    optionBBody:
      "Despliega en Fuji el AttestationStore open source de KUMPLY, sin cambios, y emite cualquier tier a las wallets de tu equipo, incluidos agentes. Apunta el SDK a la dirección de tu store. Esas atestaciones son tuyas, no de KUMPLY, así que márcalas como demo.",
    step4Title: "4. Léelo desde tu app",
    step5Title: "5. Contrólalo on-chain",
    step5Body: "Lee verify() desde tu contrato. Usa las reglas de categoría de los comentarios, nunca un tier >= X a secas.",
    smartTitle: "Smart accounts y patrocinio de gas",
    smartBody:
      "Una atestación pertenece a una sola dirección. Si tus usuarios operan con una smart account (0xGasless, una smart wallet de Privy, un Safe), revisa y atesta la dirección de la smart account, no la del EOA dueño. El patrón de paymaster, donde el gas solo se patrocina a direcciones verificadas, está en la página de developers.",
    smartLink: "Smart accounts y paymasters",
    checklistTitle: "Antes de entregar",
    checklist: [
      "Tu README dice que las atestaciones son datos de demo en Fuji.",
      "Cada control usa un check de categoría: nivel de persona, empresa o agente.",
      "Si desplegaste tu propio store, pon el link a su dirección en el explorador de Fuji.",
      "Comparte tu repo y etiqueta a @kumplyavax en X para que veamos lo que construiste.",
    ],
    linksIntro: "Guía para builders",
    linksDevelopers: "Developers",
    linksDocs: "Docs",
    linksRepo: "GitHub",
  },
};

export const generateMetadata = () => pageMetadata("/hackathon", "hackathon");

export default async function HackathonKitPage() {
  const locale = await getLocale();
  const lang = locale === "es" ? "es" : "en";
  const t = content[lang];

  return (
    <div className="container kit-container">
      <div className="kit-header">
        <h1 className="section-title">{t.title}</h1>
        <p className="section-subtitle kit-subtitle">{t.subtitle}</p>
      </div>

      <div className="glass-card kit-rules">
        <p>{t.rules}</p>
      </div>

      <section className="kit-section">
        <h2 className="kit-h2">{t.step1Title}</h2>
        <div className="kit-grid">
          {t.categories.map((c) => (
            <div className="glass-card kit-card" key={c.badge}>
              <span className="badge badge-accent">{c.badge}</span>
              <h3 className="kit-card__title">{c.title}</h3>
              <p className="kit-card__desc">{c.desc}</p>
              <code className="kit-card__helper">{c.helper}</code>
            </div>
          ))}
        </div>
        <p className="kit-link"><Link href="/build">{t.ideasLink}</Link></p>
      </section>

      <section className="kit-section">
        <h2 className="kit-h2">{t.step2Title}</h2>
        <pre className="glass-card kit-code">{INSTALL}</pre>
      </section>

      <section className="kit-section">
        <h2 className="kit-h2">{t.step3Title}</h2>
        <div className="glass-card kit-block">
          <h3 className="kit-card__title">{t.optionATitle}</h3>
          <p className="kit-card__desc">{t.optionABody}</p>
          <ul className="kit-list">
            <li>{t.demoPerson}: <code>{DEMO_PERSON}</code></li>
            <li>{t.demoBusiness}: <code>{DEMO_BUSINESS}</code></li>
            <li>AttestationStore (Fuji): <code>{OFFICIAL_FUJI_STORE}</code></li>
          </ul>
        </div>
        <div className="glass-card kit-block">
          <h3 className="kit-card__title">{t.optionBTitle}</h3>
          <p className="kit-card__desc">{t.optionBBody}</p>
          <pre className="kit-code kit-code--inner">{OWN_STORE}</pre>
        </div>
      </section>

      <section className="kit-section">
        <h2 className="kit-h2">{t.step4Title}</h2>
        <pre className="glass-card kit-code">{SDK_READ}</pre>
      </section>

      <section className="kit-section">
        <h2 className="kit-h2">{t.step5Title}</h2>
        <p className="kit-card__desc kit-lead">{t.step5Body}</p>
        <pre className="glass-card kit-code">{SOLIDITY}</pre>
      </section>

      <div className="glass-card kit-block">
        <h3 className="kit-card__title">{t.smartTitle}</h3>
        <p className="kit-card__desc">{t.smartBody}</p>
        <p className="kit-link kit-link--left"><Link href="/developers">{t.smartLink}</Link></p>
      </div>

      <div className="glass-card kit-block">
        <h3 className="kit-card__title">{t.checklistTitle}</h3>
        <ul className="kit-list">
          {t.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <p className="kit-links">
        <Link href="/blog/building-with-kumply-kyc-kyb-kya">{t.linksIntro}</Link>
        {" | "}
        <Link href="/developers">{t.linksDevelopers}</Link>
        {" | "}
        <Link href="/docs">{t.linksDocs}</Link>
        {" | "}
        <a href={REPO} target="_blank" rel="noopener noreferrer">{t.linksRepo}</a>
      </p>

      <style dangerouslySetInnerHTML={{ __html: `
        .kit-container { padding-top: 2rem; padding-bottom: 5rem; max-width: 1000px; }
        .kit-header { text-align: center; margin: 1.5rem 0; }
        .kit-subtitle { margin: 0 auto; max-width: 640px; }
        .kit-rules { max-width: 760px; margin: 0 auto 3rem; padding: 1.25rem 1.5rem; text-align: center; border-color: var(--border-accent); }
        .kit-rules p { color: var(--text-secondary); line-height: 1.7; margin: 0; }
        .kit-section { margin-bottom: 2.5rem; }
        .kit-h2 { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); margin: 0 0 1rem; }
        .kit-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; }
        .kit-card { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.7rem; }
        .kit-card__title { font-size: 1.02rem; font-weight: 700; color: var(--text-primary); margin: 0.2rem 0 0; line-height: 1.35; }
        .kit-card__desc { color: var(--text-secondary); line-height: 1.6; font-size: 0.92rem; margin: 0; }
        .kit-card__helper { font-family: 'Fira Code', Consolas, monospace; font-size: 0.8rem; background: var(--bg-secondary); border: 1px solid var(--border); padding: 0.3em 0.6em; border-radius: 6px; color: var(--text-primary); align-self: flex-start; }
        .kit-block { padding: 1.5rem; margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .kit-code { font-family: 'Fira Code', Consolas, monospace; font-size: 0.8rem; line-height: 1.6; color: var(--text-primary); padding: 1.25rem; overflow-x: auto; white-space: pre; margin: 0; }
        .kit-code--inner { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-sm); }
        .kit-lead { margin-bottom: 0.9rem; }
        .kit-list { margin: 0; padding-left: 1.2rem; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.8; }
        .kit-list code { font-size: 0.78rem; word-break: break-all; }
        .kit-link { margin: 1rem 0 0; text-align: center; font-size: 0.92rem; }
        .kit-link--left { text-align: left; margin: 0; }
        .kit-links { text-align: center; font-size: 0.92rem; margin-top: 2rem; }
        @media (max-width: 768px) {
          .kit-container { padding-top: 1rem; padding-bottom: 3rem; }
          .kit-card, .kit-block { padding: 1.15rem; }
          .kit-code { font-size: 0.74rem; padding: 1rem; }
        }
      ` }} />
    </div>
  );
}
