# @kumply/mcp

[Model Context Protocol](https://modelcontextprotocol.io) server that lets an AI assistant or agent read KUMPLY
KYC, KYB and KYA attestations on the AVALANCHE® public blockchain.

It only reads. It never asks for a private key, never signs and never issues an attestation. Every tool is marked
`readOnlyHint: true`. It is a thin wrapper around [`@kumply/sdk`](https://www.npmjs.com/package/@kumply/sdk).

Listed in the [official MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply)
as `io.github.kumplyprotocol/kumply`.

## Setup

Node.js 18 or later. The server talks over stdio.

**Claude Code**

```bash
claude mcp add kumply -- npx -y @kumply/mcp
# testnet data instead of mainnet
claude mcp add kumply -e KUMPLY_NETWORK=fuji -- npx -y @kumply/mcp
```

**Claude Desktop, Cursor and other clients** that use an `mcpServers` config:

```json
{
  "mcpServers": {
    "kumply": {
      "command": "npx",
      "args": ["-y", "@kumply/mcp"],
      "env": { "KUMPLY_NETWORK": "mainnet" }
    }
  }
}
```

| Environment variable | Meaning |
| --- | --- |
| `KUMPLY_NETWORK` | `mainnet` (default) or `fuji`. Used when a tool call does not pass `network`. |
| `KUMPLY_RPC_URL` | Optional. Your own RPC endpoint for every read. |

## Tools

| Tool | What it returns |
| --- | --- |
| `verify_address` | Whether an address is verified, its tier and category, issue and expiry dates, and the verifier |
| `check_requirement` | `passes: true/false` for `person` (with `min_level` 1-3), `business` or `agent` |
| `network_stats` | Total attestations issued and the current read fee in wei |
| `list_tiers` | The five tiers, their category and the checks each one requires |
| `get_deployments` | The KUMPLY contract addresses on mainnet and Fuji |

`verify_address`, `check_requirement` and `network_stats` take an optional `network` (`mainnet` or `fuji`).

Example `check_requirement` result on Fuji, with the seeded demo business used on
[kumply.xyz/demo](https://kumply.xyz/demo) and `requirement: "business"`:

```json
{
  "network": "fuji",
  "chainId": 43113,
  "address": "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076",
  "verified": true,
  "tier": 4,
  "tierName": "Business",
  "category": "business",
  "issuedAt": "2026-07-17T01:21:21.000Z",
  "expiresAt": "2027-07-17T01:21:12.000Z",
  "verifier": "0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076",
  "requirement": { "kind": "business" },
  "passes": true
}
```

## Tier rules

Tiers 1-3 are a ladder for people: Basic, Standard, Enhanced. Tier 4 (business, KYB) and Tier 5 (AI agent, KYA)
are separate categories, not higher levels. A business or an agent never passes a `person` check.

`verified: false` means the attestation was never issued, has expired, or was revoked. The contract does not
tell these three cases apart.

## Networks

Mainnet C-Chain runs as a read-only beta with a read fee of 0. Fuji hosts the full flow and has test
attestations. The KUMPLY L1 is registered on Fuji but not activated, so this server does not offer it yet.

Attestations are public on-chain data: address, tier, timestamps and the verifier. They are not private and
they are not a token.

## Use from code

```ts
import { createServer } from "@kumply/mcp";
const server = createServer({ defaultNetwork: "fuji" });
// connect it to any MCP transport
```

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
