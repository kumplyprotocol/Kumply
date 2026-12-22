# Attestations issued by a Safe with a post-quantum owner (experiment)

[Quill](https://quill.avalanche.com) is Ava Labs' post-quantum signing for Safe
multisig wallets. A contract that holds one ML-DSA key is added as an owner of
the Safe. It runs on its own test L1 (chain ID 204204), not on C-Chain.

On December 22, 2026 (UTC) we deployed `AttestationStore`, with no changes, on
that network. A Safe that needs two signatures, one ordinary (ECDSA) and one
ML-DSA-87, is its admin and its verifier. The Safe gave itself the verifier
role, issued an attestation and revoked it.

> **This is our own test, not a KUMPLY feature.** The subject is a random
> address made for the test, not a person. KUMPLY's contracts on C-Chain and
> Fuji are not administered this way today. Ava Labs did not take part in it,
> and it is not an audit or an endorsement of KUMPLY.

## What happened on-chain

| Step | Transaction | Block |
|---|---|---|
| Deploy `AttestationStore`, with the Safe as admin | [`0x689d8d5b…`](https://explorer.quill.avalanche.com/tx/0x689d8d5b5a45f58e1058de397e9cef76c0f21821878924ca75bf5d12d835168b) | 1544 |
| Safe calls `addVerifier` for itself | [`0xd5c04f4a…`](https://explorer.quill.avalanche.com/tx/0xd5c04f4a0b6362db4270cfaf4cc932a8bbf0ad3c20b5b6c3be50988283aaeb2e) | 1545 |
| Safe calls `issueAttestation` (tier 5) | [`0x9cd4e3a3…`](https://explorer.quill.avalanche.com/tx/0x9cd4e3a310104c3503dd7384a9020b960229cb500e373d230429da93d355451a) | 1546 |
| Safe calls `revoke` | [`0xebee3685…`](https://explorer.quill.avalanche.com/tx/0xebee36857b39855000bef48b25ba5f5ff1bb443ac874255060f21a2b93942dd9) | 1547 |

| Contract | Address |
|---|---|
| `AttestationStore` | [`0xf61f078a58e81aae7fd4c20368a218503e07b95d`](https://explorer.quill.avalanche.com/address/0xf61f078a58e81aae7fd4c20368a218503e07b95d) |
| Safe, 2 of 2 | [`0x9fF34e8e799ff602169E347a2168A94414dA5c0f`](https://explorer.quill.avalanche.com/address/0x9fF34e8e799ff602169E347a2168A94414dA5c0f) |
| Quill Verifier (the ML-DSA-87 owner) | [`0x4DCeFdfdEFc2741cBbe37A22232D70FfdF6Ea417`](https://explorer.quill.avalanche.com/address/0x4DCeFdfdEFc2741cBbe37A22232D70FfdF6Ea417) |

## Check it yourself

`check.mjs` only reads the chain. It needs no keys and sends nothing.

```bash
npm ci --ignore-scripts
npm run check
```

It checks who holds the roles, that each transaction carried an ML-DSA-87
signature, and what `verify()` answered after issuing and after revoking. Then
it replays each call against the block before it, three ways:

- both signatures: accepted;
- one byte of the ML-DSA signature changed: refused (`GS024`);
- the ordinary signature alone: refused (`GS020`).

The replays are read-only simulations, not transactions, so the refusals do not
appear in the explorer.

To also compare the deployed bytecode with this repo's contract, compile first
from the root: `pnpm install && pnpm --filter @kumply/contracts compile`.

The output of our run is in [`run-2026-12-22.txt`](run-2026-12-22.txt). Quill's
network is a test network: if it is reset, the check stops working and that file
is what remains.

## What this does not show

- That KUMPLY is protected against quantum computers. The network, the account
  that paid the gas and every other contract still use ordinary signatures.
- That this works on C-Chain or Fuji. C-Chain does not have the native
  ML-DSA verification Quill uses.
- That the 3-of-5 admin multisig in our [litepaper](../../LITEPAPER.md) exists.
  That commitment is still pending. This test only shows that a Safe with a
  post-quantum owner can run `AttestationStore` without touching the contract.
