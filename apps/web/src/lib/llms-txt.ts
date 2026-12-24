import { DEPLOYMENTS, ERC8004_DEPLOYMENTS, PQ_KEY_REGISTRY } from "@kumply/sdk";
import { BLOG_POSTS } from "@/content/blog";
import en from "../../messages/en.json";
import { MAINNET_ADMIN_SAFE } from "./mainnet-safe";
import { STATIC_ROUTES, SLUG_ROUTES, NOINDEX_ROUTES } from "./site-routes";

const SITE = "https://kumply.xyz";
const REPO = "https://github.com/kumplyprotocol/Kumply";
/** Markdown and YAML as plain text, so an agent reads them without a browser. */
const RAW = "https://raw.githubusercontent.com/kumplyprotocol/Kumply/main";
const API = "https://kumply-api.fly.dev";
/** Demo business (tier 4) seeded by KUMPLY on Fuji, the same one /demo uses. */
const DEMO_BUSINESS = "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076";

const META = en.Meta as Record<string, { title: string; description: string }>;

const link = (title: string, url: string, note: string) => `- [${title}](${url}): ${note}`;
const contract = (network: "mainnet" | "fuji", name: string, address: string, note = "") => {
  const [label, host] =
    network === "mainnet" ? ["Mainnet C-Chain", "snowtrace.io"] : ["Fuji Testnet", "testnet.snowtrace.io"];
  return link(`${name}, ${label}`, `https://${host}/address/${address}`, address + (note && `. ${note}`));
};

const staticPages = () =>
  STATIC_ROUTES.filter((r) => r !== "/" && r !== "/blog" && !NOINDEX_ROUTES.includes(r)).map((r) =>
    r === "/check"
      ? link(en.Check.metaTitle, SITE + r, en.Check.metaDescription)
      : link(META[r.slice(1)].title, SITE + r, META[r.slice(1)].description)
  );

const slugPages = (ns: unknown, base: keyof typeof SLUG_ROUTES) =>
  SLUG_ROUTES[base].map((slug) => {
    const e = (ns as Record<string, { title: string; subtitle: string }>)[slug];
    return link(e.title, `${SITE}/${base}/${slug}`, e.subtitle);
  });

const blogPosts = () =>
  [...BLOG_POSTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => link(p.title.en, `${SITE}/blog/${p.slug}`, p.date));

/** /llms.txt (llmstxt.org): what KUMPLY is, how to read it and where everything lives. */
export function llmsTxt(): string {
  return `# KUMPLY

> ${META.home.description}

What to know before you use it:

- An attestation is a public record in the AttestationStore contract: address, tier, issue date, expiry and verifier. No name or document is on-chain. It is not a token.
- Tiers 1 (Basic), 2 (Standard) and 3 (Enhanced) are a ladder for people (KYC). Tier 4 is a business (KYB) and tier 5 is an AI agent (KYA). 4 and 5 are separate categories, not higher levels, so never gate with \`tier >= X\` alone.
- \`verified: false\` means never issued, expired or revoked. The contract does not tell the three apart.
- Fuji Testnet (chain ID 43113) runs the full flow, and its attestations are demo data. Avalanche Mainnet C-Chain (43114) is a read-only beta: no attestation has been issued there and no address can issue one yet.
- Reading is free: \`verify(address)\` is a view call. \`checkCompliance(address)\` can charge a read fee, which is 0 today. On mainnet that fee cannot go above 0.01 AVAX, and any change waits 7 days.
- The deployed ComplianceGate contracts use an older rule (\`tier >= 2\`), so a business or an agent passes them. To ask for one category, call \`verify()\` and compare the tier in your own contract.
- An attestation says who is behind an address. It does not limit what an agent can do or spend.
- The KUMPLY L1 and cross-L1 reads are planned, not active.
- The contracts have no third-party audit yet.
- KUMPLY is independent. It is not affiliated with or endorsed by Ava Labs. AVALANCHE® is a trademark of Ava Labs, Inc.

TypeScript (\`npm install @kumply/sdk\`):

\`\`\`ts
import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const kumply = new KumplyClient({ network: "fuji", contractAddress: DEPLOYMENTS.fuji.attestationStore });
await kumply.isPersonAtLeast(address, TIER.STANDARD); // person, tier 2 or 3
await kumply.isBusiness(address); // tier 4 only
await kumply.isAgent(address); // tier 5 only
await kumply.checkErc8004Agent(374n); // who is behind an ERC-8004 agent
\`\`\`

Solidity:

\`\`\`solidity
interface IAttestationStore {
    function verify(address subject)
        external view returns (bool verified, uint32 tier, uint64 timestamp, uint64 expiry);
}
// person at level 2 or 3: ok && tier >= 2 && tier <= 3
// business: ok && tier == 4
// agent: ok && tier == 5
\`\`\`

Terminal, MCP and REST, with nothing to sign:

\`\`\`bash
npx @kumply/cli check ${DEMO_BUSINESS} --business --network fuji
claude mcp add kumply -e KUMPLY_NETWORK=fuji -- npx -y @kumply/mcp
curl ${API}/api/attestation/${DEMO_BUSINESS}
\`\`\`

The CLI and the MCP server read mainnet unless you ask for Fuji. The REST API reads Fuji only.

## Developer docs

${[
  link("SDK reference", `${RAW}/packages/sdk/README.md`, "every method of @kumply/sdk, Solidity modifiers, paymaster notes"),
  link("CLI reference", `${RAW}/packages/cli/README.md`, "commands and exit codes of @kumply/cli"),
  link("MCP server", `${RAW}/packages/mcp/README.md`, "setup and the five read-only tools of @kumply/mcp"),
  link("REST API, OpenAPI 3.1", `${RAW}/apps/api/openapi.yaml`, "routes, parameters and responses"),
  link("Contract sources", `${REPO}/tree/main/contracts/contracts`, "Solidity, Apache-2.0"),
  link("SDK changelog", `${RAW}/packages/sdk/CHANGELOG.md`, "what changed in each version"),
].join("\n")}

## Contracts

${[
  contract("mainnet", "AttestationStore", DEPLOYMENTS.mainnet.attestationStore),
  contract("mainnet", "ComplianceGate", DEPLOYMENTS.mainnet.complianceGate),
  contract("mainnet", "Admin of both mainnet contracts", MAINNET_ADMIN_SAFE, "A Safe that needs 2 of 3 signatures"),
  contract("fuji", "AttestationStore", DEPLOYMENTS.fuji.attestationStore),
  contract("fuji", "ComplianceGate", DEPLOYMENTS.fuji.complianceGate),
  contract("fuji", "IdentityLinkRegistry", DEPLOYMENTS.fuji.identityLinkRegistry, "Links several wallets to one verified identity"),
  contract("fuji", "PqKeyRegistry", PQ_KEY_REGISTRY.fuji as string, "Issuer keys for post-quantum signatures (ML-DSA-65), which are checked off-chain"),
  contract("mainnet", "ERC-8004 Identity Registry", ERC8004_DEPLOYMENTS.mainnet.identityRegistry, "Not a KUMPLY contract; checkErc8004Agent reads it"),
  contract("fuji", "ERC-8004 Identity Registry", ERC8004_DEPLOYMENTS.fuji.identityRegistry, "Not a KUMPLY contract"),
].join("\n")}

## Packages and code

${[
  link("@kumply/sdk", "https://www.npmjs.com/package/@kumply/sdk", "TypeScript SDK on npm"),
  link("@kumply/cli", "https://www.npmjs.com/package/@kumply/cli", "command line reads, no wallet needed"),
  link("@kumply/mcp", "https://www.npmjs.com/package/@kumply/mcp", "MCP server, listed in the MCP Registry as io.github.kumplyprotocol/kumply"),
  link("Source code", REPO, "contracts, SDK, CLI, MCP server, API and this site"),
].join("\n")}

## Pages

${[...staticPages(), ...slugPages(en.DevelopersDocs, "developers"), ...slugPages(en.Solutions, "solutions")].join("\n")}

## Legal and security

${[
  ...slugPages(en.Legal, "legal"),
  link("Report a vulnerability", `${RAW}/SECURITY.md`, "how to report it in private"),
].join("\n")}

## Optional

${[
  link("README", `${RAW}/README.md`, "overview, status and evidence"),
  link("Litepaper", `${RAW}/LITEPAPER.md`, "design, business model and roadmap"),
  link("L1 design", `${RAW}/L1.md`, "the planned Avalanche L1"),
  ...blogPosts(),
].join("\n")}
`;
}
