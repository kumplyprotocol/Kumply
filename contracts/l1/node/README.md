# KUMPLY L1 Validator Node — Deploy Config

Validator node for the KUMPLY Compliance L1, tested on
Fly.io (AvalancheGo v1.14.1 + Subnet-EVM v0.8.0, ACP-77 partial-sync mode).

> **Update it before using it.** This image pins AvalancheGo v1.14.1. The latest
> release on 24 December 2026 is v1.15.5, and a node older than the last network
> upgrade cannot follow the chain. Check the
> [AvalancheGo releases](https://github.com/ava-labs/avalanchego/releases) first.

We tested it once: the node was stood up, synced the Fuji
P-Chain to 100%, and produced a valid NodeID
(`NodeID-EzGaipqomyK9UKx9DBHV6Ky3y68hoknrF`). It is intentionally **not left
running**: a validator is a 24/7 commitment, and KUMPLY activates the live
consensus set as a funded milestone (external validators + redundancy), not a
single fragile node.

## What's here

- `Dockerfile` — AvalancheGo base image + Subnet-EVM plugin, named by the
  KUMPLY chain VMID.
- `fly.toml` — partial-sync validator config: tracks the Fuji P-Chain and the
  KUMPLY subnet only. Node API stays on `127.0.0.1` (reach it via `fly proxy`,
  never the public internet); only the P2P port (9651) is exposed.

## Bring it up

```bash
cd contracts/l1/node
fly launch --copy-config --no-deploy          # or `fly apps create kumply-l1-node`
fly ips allocate-v4 -a kumply-l1-node          # dedicated IPv4 for P2P
fly volumes create avago_data --size 30 -a kumply-l1-node -r dfw
fly deploy --ha=false
```

## Activate the L1 (ACP-77, once the node is synced)

The subnet control key (`kumply-deployer` in Avalanche CLI) signs the
conversion that points the P-Chain at `KumplyValidatorSetManager`. These commands
are from May 2026 and we have not run the conversion. Avalanche's documentation now
uses [Platform CLI](https://build.avax.network/docs/tooling/platform-cli) for it, so
check them there first:

```bash
avalanche blockchain deploy kumply --fuji         # ConvertSubnetToL1Tx
# then register this node's NodeID + BLS proof-of-possession as the first
# validator, gated by its Tier-4 (KYB) attestation.
```

Subnet: `2buHAwNvaybnQ6vQYRS4TeXizZhAo33bhpnonAJu21CKYLZoST`
Blockchain: `2pyvAQK1WQ318yHtnv4ZQeL9hWeJmmgMp9MEHqpJnDYttQEL6b` (chainId 43210)
