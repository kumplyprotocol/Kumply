import { DEPLOYMENTS } from "@kumply/sdk";
import en from "../../messages/en.json";
import { STATIC_ROUTES, SLUG_ROUTES, NOINDEX_ROUTES } from "./site-routes";

type Entry = { title: string; description: string };
const META = en.Meta as Record<string, Entry>;

/** /llms.txt (llmstxt.org): what KUMPLY is, the live addresses and where to read more. */
export function llmsTxt(): string {
  const url = (path: string) => `https://kumply.xyz${path}`;
  const pages = STATIC_ROUTES.filter((r) => r !== "/" && !NOINDEX_ROUTES.includes(r)).map((r) => {
    const e =
      r === "/check"
        ? { title: en.Check.metaTitle, description: en.Check.metaDescription }
        : r === "/blog"
          ? { title: en.Blog.indexTitle, description: en.Blog.indexDescription }
          : META[r.slice(1)];
    return `- [${e.title}](${url(r)}): ${e.description}`;
  });
  const slugPages = (ns: Record<string, unknown>, base: keyof typeof SLUG_ROUTES) =>
    SLUG_ROUTES[base].map((s) => {
      const e = ns[s] as { title: string; subtitle: string };
      return `- [${e.title}](${url(`/${base}/${s}`)}): ${e.subtitle}`;
    });

  return `# KUMPLY

> ${META.home.description}

- Tiers 1 to 3 are a ladder for people (KYC). Tier 4 is a business (KYB) and tier 5 is an AI agent (KYA): separate categories, not higher levels. Compare by category.
- Fuji Testnet attestations are demo data. Mainnet C-Chain is a read-only beta with no attestations issued yet.
- Reading is free: call \`verify(address)\` on the AttestationStore, or use the SDK.

## Contracts

- AttestationStore, Avalanche Mainnet C-Chain (43114): ${DEPLOYMENTS.mainnet.attestationStore}
- ComplianceGate, Avalanche Mainnet C-Chain (43114): ${DEPLOYMENTS.mainnet.complianceGate}
- AttestationStore, Fuji Testnet (43113): ${DEPLOYMENTS.fuji.attestationStore}
- ComplianceGate, Fuji Testnet (43113): ${DEPLOYMENTS.fuji.complianceGate}

## Packages and code

- [@kumply/sdk](https://www.npmjs.com/package/@kumply/sdk): TypeScript SDK
- [@kumply/cli](https://www.npmjs.com/package/@kumply/cli): command line reads, no wallet needed
- [@kumply/mcp](https://www.npmjs.com/package/@kumply/mcp): MCP server for AI agents
- [Source code](https://github.com/kumplyprotocol/Kumply): Apache-2.0

## Pages

${[...pages, ...slugPages(en.DevelopersDocs, "developers"), ...slugPages(en.Solutions, "solutions"), ...slugPages(en.Legal, "legal")].join("\n")}
`;
}
