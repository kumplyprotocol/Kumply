# Private credential (experiment)

Someone proves to a site: **"I am 18 or older and my person level is 2 or
higher"**. The site learns that the answer is yes and who issued the
credential. It does not receive the birth date, the exact level, a name or a
wallet address.

> **This is an experiment, not a KUMPLY feature.** It uses made-up people and
> keys created on each run. It is not connected to the KUMPLY site, the API or
> any contract, and there is no date for it. The proof library,
> [`openac-sdk`](https://github.com/ethereum/zkID) 6.0.0 from the zkID team, is
> a reference implementation that has not had an external audit.

It does not replace on-chain attestations. Those stay public: address, tier,
timestamp, expiry and verifier. A contract can read them; it cannot read this
proof, which a server or an app checks off-chain.

## How it works

1. **Issuer** (`src/issuer.mjs`) signs two claims, `birth_date` and
   `person_level`, bound to a key on the person's device.
2. **Person** (`src/holder.mjs`) keeps the credential and answers each request
   with a new zero-knowledge proof.
3. **Site** (`src/verifier.mjs`) writes the question, sends a one-time code,
   then checks the proof, the issuer and the answer.

## Run it

The issuer and policy tests need no install:

```bash
npm test
```

The full demo takes about 8 minutes. It needs Linux or WSL (we have not tried
macOS) and 650 MB of keys in `keys/`:

```bash
npm ci --ignore-scripts
npm run demo
```

The keys are the four `1k_*.key` files of openac-sdk 6.0.0. On 16 December 2026
the SDK's download address answered 403, so we built them from the
[`v6.0.0` source](https://github.com/ethereum/zkID/tree/v6.0.0/wallet-unit-poc)
with circom 2.2.3. There is no secret ceremony, so anyone gets the same bytes:

```bash
# in zkID/wallet-unit-poc, tag v6.0.0
cd circom && yarn install && yarn compile:show && yarn compile:jwt:1k
cd ../ecdsa-spartan2 && mkdir -p keys
cargo run --release --no-default-features -- show setup --size 1k --input ../circom/inputs/show/1k/default.json
cargo run --release --no-default-features -- prepare setup --size 1k --input ../circom/inputs/jwt/1k/default.json
```

`src/load-keys.mjs` refuses any file that does not match the SHA-256 digests
pinned inside the SDK.

## What we saw

One run on 16 December 2026, Node 24 on WSL2, a desktop PC:

| Step | Result |
| --- | --- |
| Prepare, once per credential | 26 s |
| Show, once per request | 13 s |
| Verify | 7 s |
| Proof size | 228 KiB |

| Case | Result |
| --- | --- |
| Adult at level 2, adult at level 3, turns 18 today | accepted |
| Turns 18 tomorrow | rejected |
| Adult at level 1 | rejected |
| Business (tier 4) | the issuer refuses to sign |
| Credential signed by someone else | rejected |
| Stolen credential on another device | no proof produced |
| Same proof sent twice, or made for another request | rejected |
| Request answered 10 minutes later | rejected |
| Minor answering an easier question | rejected |
| One byte changed, in three places | rejected |

The demo also compares two proofs from the same person with proofs from two
different people. It found no repeated data that only the same person shares.
That is a sanity check, not a proof of unlinkability.

## Known limits

- **Expiry is not checked.** The SDK does not prove `exp`, and its two claim
  slots are taken. A credential that expired or was withdrawn keeps working
  until the site stops trusting the issuer key. This has to be solved before
  any real use.
- **The issuer is visible, and there is no revocation.** openac-sdk 6.0.0 has
  neither. zkID is working on both in a development branch.
- **Two conditions per proof.** The usual check for people is
  `tier >= 2 && tier <= 3`. Here the upper bound is enforced when signing:
  `person_level` is its own claim and only holds 1 to 3. Never point this
  policy at a raw `tier`.
- **It is slow and heavy.** The person's side took 26 s once and 13 s per
  request on a desktop PC, with a 320 MB key. We have not tried it on a phone.
- **The network still sees you.** The proof does not hide an IP address or an
  account.
- **Birth dates are personal data.** KUMPLY does not store identity documents
  today. Issuing this for real would need its own privacy and legal review.
- **On Windows** openac-sdk 6.0.0 cannot create proofs, because it imports a
  `C:\` path without turning it into a URL. Use WSL.
