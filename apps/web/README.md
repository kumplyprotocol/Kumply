# KUMPLY web

The site at [kumply.xyz](https://kumply.xyz): Next.js 16 (App Router), React 19, `next-intl` (English and Spanish) and wagmi.

```bash
pnpm install                      # from the repo root
pnpm --filter @kumply/sdk build   # the site imports the SDK
pnpm --filter web dev             # http://localhost:3000
pnpm --filter web test            # Vitest
pnpm --filter web build           # production build
```

Copy the variables you need from the root [`.env.example`](../../.env.example) into `apps/web/.env.local`. The read-only pages work without any of them.

## Where things are

| Path | What it is |
|---|---|
| `src/app/[locale]/` | Pages. The URL never carries the language; a cookie does |
| `src/app/pitch/` | The grant deck, with its own layout |
| `src/app/api/` | Sumsub token and webhook routes |
| `src/content/blog.ts` | Blog posts, in both languages |
| `messages/en.json`, `messages/es.json` | Site copy. Every string needs both |
| `src/providers/KumplyNetworkProvider.tsx` | Fuji / Mainnet selector and the addresses each one uses |

Merging to `main` deploys to Vercel. Copy and branding rules are in the root [AGENTS.md](../../AGENTS.md).
