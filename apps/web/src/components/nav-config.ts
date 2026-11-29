// Single source for the site's navigation, used by both the Navbar and the Footer so they can't
// drift apart. Labels and one-line descriptions live in messages under Nav.items.<key>.
// /pitch and /branding-kumply are intentionally absent: /pitch is shared directly with the
// committee and the branding page is internal.

export type NavItem = { key: string; href: string };
export type NavGroup = { key: "product" | "developers" | "ecosystem"; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    key: "product",
    items: [
      { key: "kyc", href: "/solutions/kyc" },
      { key: "kyb", href: "/solutions/kyb" },
      { key: "kya", href: "/solutions/kya" },
      { key: "check", href: "/check" },
      { key: "tiers", href: "/tiers" },
      { key: "demo", href: "/demo" },
      { key: "dashboard", href: "/dashboard" },
      { key: "l1", href: "/l1" },
      { key: "crossL1", href: "/solutions/cross-l1" },
    ],
  },
  {
    key: "developers",
    items: [
      { key: "sdk", href: "/developers" },
      { key: "contracts", href: "/developers/contracts" },
      { key: "api", href: "/developers/api" },
      { key: "docs", href: "/docs" },
      { key: "tools", href: "/docs#tools" },
      { key: "network", href: "/network" },
      { key: "hackathon", href: "/hackathon" },
    ],
  },
  {
    key: "ecosystem",
    items: [
      { key: "integrations", href: "/ecosystem" },
      { key: "build", href: "/build" },
      { key: "hackathon", href: "/hackathon" },
    ],
  },
];

/** Footer: same groups, in the order the approved 5-column layout lists them. */
export const FOOTER_COLUMNS: { key: "product" | "developers" | "ecosystem" | "legal"; items: NavItem[] }[] = [
  {
    key: "product",
    items: [
      { key: "kyc", href: "/solutions/kyc" },
      { key: "kyb", href: "/solutions/kyb" },
      { key: "kya", href: "/solutions/kya" },
      { key: "check", href: "/check" },
      { key: "tiers", href: "/tiers" },
      { key: "demo", href: "/demo" },
      { key: "dashboard", href: "/dashboard" },
      { key: "l1", href: "/l1" },
      { key: "crossL1", href: "/solutions/cross-l1" },
    ],
  },
  {
    key: "developers",
    items: [
      { key: "sdk", href: "/developers" },
      { key: "contracts", href: "/developers/contracts" },
      { key: "api", href: "/developers/api" },
      { key: "docs", href: "/docs" },
      { key: "network", href: "/network" },
    ],
  },
  {
    key: "ecosystem",
    items: [
      { key: "integrations", href: "/ecosystem" },
      { key: "build", href: "/build" },
      { key: "blog", href: "/blog" },
      { key: "hackathon", href: "/hackathon" },
    ],
  },
  {
    key: "legal",
    items: [
      { key: "privacy", href: "/legal/privacy" },
      { key: "terms", href: "/legal/terms" },
      { key: "regulatory", href: "/legal/regulatory" },
      { key: "security", href: "/legal/audit" },
    ],
  },
];

export const CONTACT_EMAIL = "hello@kumply.xyz";

export const EXTERNAL_LINKS = [
  { key: "github", href: "https://github.com/kumplyprotocol/Kumply" },
  { key: "npm", href: "https://www.npmjs.com/package/@kumply/sdk" },
  { key: "mcp", href: "https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply" },
  { key: "x", href: "https://x.com/kumplyavax" },
] as const;

/** True when `href` (ignoring any #hash) is the current page. */
export function isCurrent(pathname: string, href: string) {
  const path = href.split("#")[0];
  return pathname === path;
}
