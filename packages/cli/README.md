# @kumply/cli

Command line tool to read KUMPLY KYC, KYB and KYA attestations on the AVALANCHE® public blockchain.

It only reads. It never asks for a private key, never signs and never issues an attestation. It is a thin
wrapper around [`@kumply/sdk`](https://www.npmjs.com/package/@kumply/sdk), so the answers match what the SDK
returns in your own app.

## Install

```bash
npm install -g @kumply/cli
# or run it once without installing
npx @kumply/cli verify 0x...
```

Node.js 18.3 or later.

## Commands

```bash
kumply verify <address>                 # show the attestation for an address
kumply check <address> --person 2       # exit 0 if a person at level 2 or 3, else exit 1
kumply check <address> --business       # exit 0 only for Tier 4 (KYB)
kumply check <address> --agent          # exit 0 only for Tier 5 (KYA)
kumply stats                            # total attestations issued and the current read fee
kumply tiers                            # the five tiers and what each one requires
kumply deployments                      # contract addresses this tool reads from
```

Options for every command:

| Option | Meaning |
| --- | --- |
| `-n, --network <mainnet\|fuji>` | Network to read from. Default `mainnet`. |
| `--rpc <url>` | Use your own RPC endpoint. |
| `--json` | Print JSON instead of text. |

Example on Fuji, with the seeded demo person used on [kumply.xyz/demo](https://kumply.xyz/demo):

```text
$ kumply verify 0x1F98431c8aD98523631AE4a59f267346ea31F984 -n fuji
Network:   Avalanche Fuji Testnet (43113)
Address:   0x1F98431c8aD98523631AE4a59f267346ea31F984
Verified:  yes
Tier:      2 (Standard, person)
Issued:    2026-07-17T02:11:42.000Z
Expires:   2027-07-17T02:11:39.000Z
Verifier:  0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076

$ kumply check 0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076 --person 1 -n fuji
FAIL  0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076 on fuji: needs a person at level 1 or higher (Tier 1-3), holds Tier 4 (Business, business)
```

## Using it in scripts

`check` sets the exit code, so it works as a gate in a shell script or a CI job:

| Exit code | Meaning |
| --- | --- |
| `0` | The address meets the requirement (or, for other commands, the read succeeded) |
| `1` | The address does not meet the requirement |
| `2` | Bad usage or the read failed (invalid address, RPC down) |

```bash
if kumply check "$WALLET" --agent --network fuji; then
  echo "verified agent"
fi
```

## Tier rules

Tiers 1-3 are a ladder for people: Basic, Standard, Enhanced. Tier 4 (business, KYB) and Tier 5 (AI agent, KYA)
are separate categories, not higher levels. A business or an agent never passes `--person`, and a person never
passes `--business` or `--agent`.

`verified: no` means the attestation was never issued, has expired, or was revoked. The contract does not tell
these three cases apart.

## Networks

Mainnet C-Chain runs as a read-only beta with a read fee of 0. Fuji hosts the full flow and has test
attestations, so use `--network fuji` to try it out. The KUMPLY L1 is registered on Fuji but not activated, so
this tool does not offer it yet.

Attestations are public on-chain data: address, tier, timestamps and the verifier. They are not private and
they are not a token.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
