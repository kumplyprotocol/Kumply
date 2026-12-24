// Auto-generated from the KUMPLY grant pitch deck artifact (July 2026).
// Self-contained: rendered only on the standalone /pitch route.

export const DECK_CSS = `

  :root {
    --ink: #F2F0EE;
    --ink-2: #A8A5A1;
    --ink-3: #6E6B68;
    --ground: #0B0B0D;
    --panel: #141416;
    --panel-2: #1B1B1E;
    --line: #26262A;
    --crimson: #E5484D;
    --crimson-soft: rgba(229, 72, 77, 0.12);
    --live: #46A758;
    --live-soft: rgba(70, 167, 88, 0.12);
    --amber: #D9A036;
    --amber-soft: rgba(217, 160, 54, 0.12);
    --mono: ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace;
    --sans: "Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif;
  }
  @media (prefers-color-scheme: light) {
    :root {
      --ink: #1C1917; --ink-2: #57534E; --ink-3: #8A8580;
      --ground: #FAF9F7; --panel: #FFFFFF; --panel-2: #F3F1EE;
      --line: #E5E2DE;
      --crimson: #C0323B; --crimson-soft: rgba(192, 50, 59, 0.09);
      --live: #2F7A3D; --live-soft: rgba(47, 122, 61, 0.10);
      --amber: #9A6D14; --amber-soft: rgba(154, 109, 20, 0.10);
    }
  }
  :root[data-theme="dark"] {
    --ink: #F2F0EE; --ink-2: #A8A5A1; --ink-3: #6E6B68;
    --ground: #0B0B0D; --panel: #141416; --panel-2: #1B1B1E;
    --line: #26262A;
    --crimson: #E5484D; --crimson-soft: rgba(229, 72, 77, 0.12);
    --live: #46A758; --live-soft: rgba(70, 167, 88, 0.12);
    --amber: #D9A036; --amber-soft: rgba(217, 160, 54, 0.12);
  }
  :root[data-theme="light"] {
    --ink: #1C1917; --ink-2: #57534E; --ink-3: #8A8580;
    --ground: #FAF9F7; --panel: #FFFFFF; --panel-2: #F3F1EE;
    --line: #E5E2DE;
    --crimson: #C0323B; --crimson-soft: rgba(192, 50, 59, 0.09);
    --live: #2F7A3D; --live-soft: rgba(47, 122, 61, 0.10);
    --amber: #9A6D14; --amber-soft: rgba(154, 109, 20, 0.10);
  }

  * { box-sizing: border-box; }
  body {
    background: var(--ground);
    color: var(--ink);
    font-family: var(--sans);
    line-height: 1.55;
    margin: 0;
    padding: 3rem 1.25rem 4rem;
    -webkit-font-smoothing: antialiased;
  }
  .deck { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 2rem; }

  .slide {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 3rem 3.25rem;
    position: relative;
  }
  .slide:not(.title-slide)::after {
    content: '';
    position: absolute;
    bottom: 1.1rem;
    right: 1.1rem;
    width: 15px;
    height: 15px;
    background-image: url('/branding-kumply/svg/kumply-icon.svg');
    background-size: contain;
    background-repeat: no-repeat;
    opacity: 0.4;
    pointer-events: none;
  }
  [data-theme="dark"] .slide:not(.title-slide)::after {
    background-image: url('/branding-kumply/svg/kumply-icon-on-dark.svg');
  }
  .slide-head {
    display: flex; justify-content: space-between; align-items: baseline;
    margin-bottom: 1.75rem;
  }
  .eyebrow {
    font-family: var(--mono); font-size: 0.72rem; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--crimson); font-weight: 600;
  }
  .slide-num { font-family: var(--mono); font-size: 0.72rem; color: var(--ink-3); }

  h1, h2 { text-wrap: balance; margin: 0; }
  h1 { font-size: 3.1rem; font-weight: 800; letter-spacing: -0.03em; line-height: 1.06; }
  h2 { font-size: 1.85rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 1.1rem; }
  h3 { font-size: 0.95rem; font-weight: 700; margin: 0 0 0.35rem; }
  p { margin: 0; }
  .lede { font-size: 1.08rem; color: var(--ink-2); max-width: 62ch; }
  .lede strong, .cell p strong, .note strong { color: var(--ink); font-weight: 700; }

  .badge {
    display: inline-flex; align-items: center; gap: 0.45em;
    font-family: var(--mono); font-size: 0.7rem; font-weight: 600;
    letter-spacing: 0.08em; text-transform: uppercase;
    padding: 0.3em 0.75em; border-radius: 999px;
  }
  .badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
  .badge.live { color: var(--live); background: var(--live-soft); }
  .badge.warn { color: var(--amber); background: var(--amber-soft); }
  .badge.brand { color: var(--crimson); background: var(--crimson-soft); }

  .grid { display: grid; gap: 0.9rem; margin-top: 1.5rem; }
  .grid.cols-2 { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
  .grid.cols-3 { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
  .founder-cell { display: flex; gap: 1rem; align-items: flex-start; }
  .avatar {
    width: 56px; height: 56px; border-radius: 50%; flex-shrink: 0;
    object-fit: cover; border: 1px solid var(--line);
    background: var(--panel-2);
  }
  .founder-info { min-width: 0; }

  .cell {
    background: var(--panel-2); border: 1px solid var(--line);
    border-radius: 10px; padding: 1.15rem 1.3rem;
  }
  .cell p { font-size: 0.88rem; color: var(--ink-2); }
  .cell .kpi { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .cell .kpi-label { font-family: var(--mono); font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); margin-top: 0.2rem; }

  code, .addr {
    font-family: var(--mono); font-size: 0.8rem;
    background: var(--panel-2); border: 1px solid var(--line);
    padding: 0.12em 0.45em; border-radius: 6px; color: var(--ink);
    word-break: break-all;
  }
  a { color: var(--crimson); text-decoration: none; border-bottom: 1px solid transparent; }
  a:hover, a:focus-visible { border-bottom-color: var(--crimson); }
  a:focus-visible { outline: 2px solid var(--crimson); outline-offset: 2px; border-radius: 2px; }

  table { width: 100%; border-collapse: collapse; margin-top: 1.4rem; font-size: 0.9rem; }
  th {
    text-align: left; font-family: var(--mono); font-size: 0.68rem;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-3);
    font-weight: 600; padding: 0 0.9rem 0.6rem 0; border-bottom: 1px solid var(--line);
  }
  td { padding: 0.7rem 0.9rem 0.7rem 0; border-bottom: 1px solid var(--line); vertical-align: top; color: var(--ink-2); }
  td:first-child { color: var(--ink); font-weight: 600; white-space: nowrap; }
  tr:last-child td { border-bottom: none; }
  .table-wrap { overflow-x: auto; }
  .num { font-variant-numeric: tabular-nums; font-family: var(--mono); font-size: 0.85rem; }

  .flow { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: stretch; margin-top: 1.6rem; }
  .flow-step {
    flex: 1 1 150px; background: var(--panel-2); border: 1px solid var(--line);
    border-radius: 10px; padding: 0.9rem 1rem; position: relative;
  }
  .flow-step .step-label { font-family: var(--mono); font-size: 0.66rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--crimson); font-weight: 600; }
  .flow-step h3 { margin-top: 0.25rem; font-size: 0.9rem; }
  .flow-step p { font-size: 0.78rem; color: var(--ink-2); margin-top: 0.2rem; }

  .proof { display: flex; align-items: baseline; gap: 0.6rem; flex-wrap: wrap; margin-top: 0.4rem; }
  .proof .label { font-family: var(--mono); font-size: 0.68rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }

  .note {
    margin-top: 1.6rem; padding: 1rem 1.25rem; border-radius: 10px;
    background: var(--crimson-soft); border: 1px solid var(--crimson);
    font-size: 0.9rem; color: var(--ink-2);
  }
  .footer-links { display: flex; flex-wrap: wrap; gap: 1.4rem; margin-top: 1.6rem; font-family: var(--mono); font-size: 0.82rem; }
  .legal { margin-top: 2rem; font-size: 0.72rem; color: var(--ink-3); max-width: 72ch; line-height: 1.6; }

  .title-slide { padding: 4.5rem 3.25rem; }
  .brandmark { display: flex; align-items: center; gap: 0.65rem; margin-bottom: 2.2rem; }
  .brandmark .wordmark { margin-bottom: 0; }
  .brandmark__icon { width: 26px; height: 26px; }
  .brandmark__icon--dark { display: none; }
  [data-theme="dark"] .brandmark__icon--dark { display: block; }
  [data-theme="dark"] .brandmark__icon--light { display: none; }
  .wordmark { font-size: 1rem; font-weight: 800; letter-spacing: 0.22em; margin-bottom: 2.2rem; }
  .wordmark .dot { color: var(--crimson); }
  .title-badges { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-top: 1.8rem; }

  @media (max-width: 640px) {
    .slide, .title-slide { padding: 2rem 1.4rem; }
    h1 { font-size: 2.1rem; }
    h2 { font-size: 1.45rem; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .slide { transition: border-color 0.2s ease; }
    .slide:hover { border-color: var(--ink-3); }
  }

  .pitch-controls {
    position: fixed; top: 1rem; right: 1rem; z-index: 50;
    display: flex; gap: 0.5rem;
  }
  .pitch-controls button {
    font-family: var(--mono); font-size: 0.78rem; font-weight: 600;
    background: var(--panel); border: 1px solid var(--line); color: var(--ink);
    border-radius: 8px; padding: 0.45em 0.75em; cursor: pointer; line-height: 1;
  }
  .pitch-controls button:hover, .pitch-controls button:focus-visible {
    border-color: var(--crimson); outline: none;
  }
  @media (max-width: 640px) {
    .pitch-controls { top: 0.6rem; right: 0.6rem; }
  }

`;

export const DECK_HTML = `
<div class="deck">

  <!-- 01 · Title -->
  <section class="slide title-slide">
    <div class="slide-head">
      <span class="eyebrow">Grant Application Deck · Submitted Sept 2026 · Updated Dec 2026</span>
      <span class="slide-num">01 / 12</span>
    </div>
    <div class="brandmark">
      <img class="brandmark__icon brandmark__icon--light" src="/branding-kumply/svg/kumply-icon.svg" alt="" aria-hidden="true" />
      <img class="brandmark__icon brandmark__icon--dark" src="/branding-kumply/svg/kumply-icon-on-dark.svg" alt="" aria-hidden="true" />
      <p class="wordmark">KUMPLY<span class="dot">.</span></p>
    </div>
    <h1>The compliance layer for the Avalanche ecosystem.</h1>
    <p class="lede" style="margin-top: 1.4rem;">
      On-chain KYC, KYB, and KYA attestations in one shared system that any dApp or sovereign L1 can verify in under a
      second - plus a dedicated Avalanche L1 (not activated yet) whose validators register with a KUMPLY KYB attestation.
    </p>
    <div class="title-badges">
      <span class="badge live">Live on Mainnet C-Chain · Beta</span>
      <span class="badge brand">ACP-99 · ACP-77 · ICM</span>
      <span class="badge warn">Production KYC is the next milestone</span>
      <span class="badge brand">Ask: $10,000 · 12 weeks</span>
    </div>
    <div class="footer-links">
      <a href="https://kumply.xyz">kumply.xyz</a>
      <a href="https://github.com/kumplyprotocol/Kumply">github.com/kumplyprotocol/Kumply</a>
      <a href="https://www.npmjs.com/package/@kumply/sdk">npm: @kumply/sdk</a>
      <a href="https://www.npmjs.com/package/@kumply/cli">@kumply/cli</a>
      <a href="https://www.npmjs.com/package/@kumply/mcp">@kumply/mcp</a>
      <a href="https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply">MCP Registry</a>
    </div>
  </section>

  <!-- 02 · Problem -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Problem</span>
      <span class="slide-num">02 / 12</span>
    </div>
    <h2>Institutions can't answer one question on-chain: who is the counterparty?</h2>
    <p class="lede">
      A regulated entity cannot transact with an EVM address it cannot resolve. And under Mexican data-protection
      law (LFPDPPP), every party that decides to collect and store the identity documents behind that resolution takes on its own
      data-protection obligations. So the workarounds below don't just add friction - each one duplicates a legal exposure that
      nobody wants. What's missing is a <strong>shared counterparty-resolution layer</strong>: a way to prove who
      is on the other side without every participant holding the underlying documents.
      That is the job of a KUMPLY attestation: one check, readable by any contract.
    </p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Off-chain whitelists</h3>
        <p>Break composability. Every integration is a bespoke bilateral agreement.</p>
      </div>
      <div class="cell">
        <h3>Per-dApp KYC</h3>
        <p>Users re-verify for every app. Costs repeat; liquidity fragments.</p>
      </div>
      <div class="cell">
        <h3>Permissioned forks</h3>
        <p>Walled gardens disconnected from public DeFi and its liquidity.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      And a new class of counterparty is arriving faster than any of these workarounds can handle:
      <strong>autonomous AI agents</strong> transacting with real capital.
    </p>
  </section>

  <!-- 03 · Solution -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Solution</span>
      <span class="slide-num">03 / 12</span>
    </div>
    <h2>Verify once. Composable everywhere.</h2>
    <p class="lede">
      A user, business, or AI agent verifies once through KUMPLY. The credential is written to the
      <strong>AttestationStore</strong> contract - no identity data on-chain, just wallet, tier, and expiry.
      From that moment, any contract on Avalanche resolves the counterparty with one free
      <code>verify(address)</code> call.
    </p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tier</th><th>Credential</th><th>Who it's for</th></tr></thead>
        <tbody>
          <tr><td>Tier 1–3</td><td>KYC - Basic / Standard / Enhanced</td><td>Individuals, from retail DeFi to regulated products</td></tr>
          <tr><td>Tier 4</td><td>KYB - Business verification</td><td>Companies; required to validate on the KUMPLY L1</td></tr>
          <tr><td>Tier 5</td><td>KYA - Know Your Agent</td><td>Autonomous AI agents operating on-chain capital</td></tr>
        </tbody>
      </table>
    </div>
    <p class="note"><strong>A primitive, not a walled SaaS.</strong> KUMPLY is Apache 2.0-licensed contracts plus a TypeScript SDK.
      Any Avalanche dApp or sovereign L1 integrates compliance in a few lines - nobody has to route through our app.</p>
  </section>

  <!-- 04 · Live proof -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Working today - check it yourself</span>
      <span class="slide-num">04 / 12</span>
    </div>
    <h2>Don't trust the deck. Click it.</h2>
    <div class="grid cols-3">
      <div class="cell"><div class="kpi">400+</div><div class="kpi-label">automated tests, CI on every push</div></div>
      <div class="cell"><div class="kpi">&lt; 1 s</div><div class="kpi-label">on-chain credential lookup</div></div>
      <div class="cell"><div class="kpi">~3 s</div><div class="kpi-label">KYC approval → credential on-chain</div></div>
    </div>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Contracts verified on both networks</h3>
        <p class="proof"><span class="label">AttestationStore · Mainnet</span>
          <a class="addr" href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596">0xe796…9596</a></p>
        <p class="proof"><span class="label">ComplianceGate · Mainnet</span>
          <a class="addr" href="https://snowtrace.io/address/0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601">0xDe9b…1601</a></p>
        <p class="proof"><span class="label">AttestationStore · Fuji</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD">0xa3Bc…22dD</a></p>
        <p class="proof"><span class="label">ComplianceGate · Fuji</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF">0xcFDd…64cF</a></p>
        <p class="proof"><span class="label">ValidatorSetManager (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64">0x9351…E6f64</a></p>
        <p class="proof"><span class="label">IdentityLinkRegistry (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc">0x5853…9DAc</a></p>
        <p class="proof"><span class="label">PqKeyRegistry (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87">0x2Ba6…1c87</a></p>
        <p style="margin-top: 0.6rem; font-size: 0.85em;">Read-only smoke tests against both live deployments, last run December 24, 2026: <strong>8/8 on mainnet, 10/10 on Fuji</strong> (incl. gate rejection/admission paths). Run them yourself: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/scripts/smoke-test.ts" target="_blank" rel="noopener noreferrer">smoke-test.ts</a>.</p>
      </div>
      <div class="cell">
        <h3>End-to-end flow, live</h3>
        <p>Connect wallet → Sumsub identity check → webhook issues the attestation on-chain → app shows the credential.
          Full loop runs in about three seconds after approval.</p>
        <p class="proof" style="margin-top: 0.6rem;">
          <a href="https://kumply.xyz/verify">Try it: kumply.xyz/verify</a>
        </p>
        <p class="proof" style="margin-top: 0.4rem;">
          <a href="https://kumply.xyz/check">Check any wallet or agent on Fuji: kumply.xyz/check</a>
        </p>
        <p class="proof" style="margin-top: 0.4rem;">
          <a href="https://kumply.xyz/dashboard">__TOTAL_ATTESTATIONS__ demo attestations issued on Fuji - browse them live</a>
        </p>
      </div>
      <div class="cell">
        <h3>Published SDK</h3>
        <p><code>@kumply/sdk</code> v1.7 on npm - viem-based client, ABIs, network configs for Fuji, mainnet, and the KUMPLY L1. On Fuji it also links several wallets, smart accounts included, to one verified identity. Also on npm: <code>@kumply/cli</code> and <code>@kumply/mcp</code>, an MCP server (listed in the official MCP Registry) so AI agents can check attestations themselves.</p>
      </div>
      <div class="cell">
        <h3>Interactive demo</h3>
        <p>Three scenarios (DeFi pool, RWA transfer, agent marketplace) reading demo attestations live from the Fuji contracts - no login, no wallet needed.</p>
        <p class="proof" style="margin-top: 0.6rem;"><a href="https://kumply.xyz/demo">kumply.xyz/demo</a></p>
      </div>
    </div>
    <p class="note"><strong>Honest status:</strong> the non-custodial core (AttestationStore + ComplianceGate) is live and verified on
      <strong>Mainnet C-Chain</strong> as a read-only beta with fees at zero and zero attestations issued so far, alongside the full suite on Fuji Testnet.
      First deployed in July 2026 and redeployed on December 22, 2026, both self-funded: the admin is now a
      <a href="https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50" target="_blank" rel="noopener noreferrer">Safe that needs 2 of 3 signatures</a> instead of a single key, the read fee has a hard cap in the contract, and any change to it waits 7 days.
      Identity checks currently run on Sumsub's sandbox tier.
      The KUMPLY L1 is registered on Fuji, not yet activated, with no validators - live status at <a href="https://kumply.xyz/l1">kumply.xyz/l1</a>.
      Production identity checks and mainnet fee activation are exactly what this grant funds - see slide 11.</p>
  </section>

  <!-- 05 · How it works -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Architecture</span>
      <span class="slide-num">05 / 12</span>
    </div>
    <h2>One write, unlimited reads.</h2>
    <div class="flow">
      <div class="flow-step">
        <span class="step-label">1 · Verify</span>
        <h3>User connects wallet</h3>
        <p>Picks a tier, completes identity verification (Sumsub WebSDK). Documents and identity data stay with Sumsub; KUMPLY keeps the wallet and the result.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">2 · Attest</span>
        <h3>Webhook signs the result</h3>
        <p>HMAC-verified webhook issues <code>issueAttestation</code> on-chain: wallet, tier, expiry. Idempotent by design.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">3 · Compose</span>
        <h3>Anyone verifies free</h3>
        <p><code>verify(address)</code> from any contract or the SDK (cross-L1 via ICM is planned, M4). Sub-second, no API keys.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">4 · Enforce</span>
        <h3>Gates and validators</h3>
        <p><code>ComplianceGate</code> guards dApp actions by minimum tier; the L1's validator manager will require a Tier 4 (KYB) attestation to register validators once the L1 is activated.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      Attestations expire and can be revoked. If a validator's KYB attestation lapses, the ACP-99 contract
      lets <strong>anyone remove it from the set</strong> - no admin needed, though someone has to make the call.
      Compliance isn't a policy document; it's designed into the validator set itself.
    </p>
  </section>

  <!-- 06 · Avalanche-native -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Why Avalanche</span>
      <span class="slide-num">06 / 12</span>
    </div>
    <h2>Built with the primitives this ecosystem invented.</h2>
    <div class="grid cols-2">
      <div class="cell">
        <h3>ACP-99 ValidatorSetManager, KYB-gated</h3>
        <p>Our <code>KumplyValidatorSetManager</code> implements the full two-phase validator lifecycle with
        Avalanche-codec Warp payloads. Validators must hold a live attestation of Tier 4 or higher to register
        (restricting it to exactly Tier 4 is already in the code and ships with the
        redeploy before activation), with a dedicated test suite. <a href="https://build.avax.network/docs/avalanche-l1s/when-to-build-avalanche-l1" target="_blank" rel="noopener noreferrer">Avalanche's own Builder Hub docs</a> name
        this exact pattern - "for regulatory reasons, some applications may need a consistent access control
        mechanism for all on-chain transactions" - as one of the core reasons to build an L1.</p>
      </div>
      <div class="cell">
        <h3>ACP-77 sovereign L1</h3>
        <p>KUMPLY Compliance L1, registered on Fuji, not yet activated, with no validators: Subnet-EVM,
        chainId 43210, 2-second blocks, KMP gas token, deployer allow-list gated by KYB.</p>
      </div>
      <div class="cell">
        <h3>ICM: a network-wide primitive (planned, M4)</h3>
        <p>Planned (M4): attestations propagated to other Avalanche L1s via Interchain Messaging, so that
        one verification could serve the whole ecosystem, not one chain. Not shipped yet.</p>
      </div>
      <div class="cell">
        <h3>C-Chain composability</h3>
        <p>Any EVM contract can call <code>verify(address)</code> in a few lines and decide what to require: a person at a given
        tier, a business or an agent - without migrating anything. Use cases we have in mind: institutional pools, accredited
        markets, qualified lending. The <code>ComplianceGate</code> deployed today is the simplest version: it checks a minimum tier only,
        so a business or agent attestation also passes it.</p>
      </div>
    </div>
    <p class="note"><strong>Update, December 7, 14 and 22, 2026: post-quantum issuer signatures.</strong> On Fuji, issuance
      also publishes an ML-DSA-65 (NIST FIPS 204) signature over the attestation record, under an issuer key registered
      first in <a href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87" target="_blank" rel="noopener noreferrer">PqKeyRegistry</a>; <code>@kumply/sdk</code> 1.7.0 checks it with
      <code>checkPqAttestation(wallet)</code>. Ava Labs engineers have since published a proof-of-concept ML-DSA precompile
      for the EVM (<a href="https://github.com/ava-labs/libevm/pull/329" target="_blank" rel="noopener noreferrer">ava-labs/libevm #329</a>, still a draft). Our live Fuji signature verifies there
      unchanged, in both proposed designs, and Wycheproof's official ML-DSA-65 vectors run against it with 0 failures.
      On December 14 the PR author merged our Fuji signature into the precompile's test suite as a cross-implementation
      vector (<a href="https://github.com/ava-labs/libevm/pull/335" target="_blank" rel="noopener noreferrer">ava-labs/libevm #335</a>); its comment reads "A KUMPLY attestation signature published on Avalanche Fuji", and he <a href="https://github.com/ava-labs/libevm/pull/335#issuecomment-7702891959" target="_blank" rel="noopener noreferrer">wrote</a>: "I'm really glad to see that it works with an independent code base." It sits on his
      work branch and reaches libevm's main branch only if the precompile does. The precompile
      is experimental and not enabled on C-Chain or Fuji; our signatures are a testnet demo and protect the attestation
      record, not the wallet. On December 22, on the test L1 of Quill, Ava Labs' post-quantum signing for Safe multisigs,
      a Safe that needs an ordinary and an ML-DSA-87 signature issued and revoked an attestation on our unchanged
      contract (<a href="https://github.com/kumplyprotocol/Kumply/tree/main/examples/quill-safe" target="_blank" rel="noopener noreferrer">our own test, with its limits</a>); our live contracts are not run this way today. On December 7, @avax reposted <a href="https://x.com/kumplyavax/status/2130023148200538384" target="_blank" rel="noopener noreferrer">our post about the precompile test</a>; that is reach, not an endorsement. Full writeup: <a href="https://kumply.xyz/blog/post-quantum-signatures-avalanche-ml-dsa-precompile" target="_blank" rel="noopener noreferrer">kumply.xyz/blog</a>.</p>
  </section>

  <!-- 07 · KYA -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Differentiator</span>
      <span class="slide-num">07 / 12</span>
    </div>
    <h2>KYA - Know Your Agent. Agents tied to a verified owner.</h2>
    <p class="lede">
      Agentic DeFi is arriving: autonomous market makers, AI portfolio managers, on-chain agents holding real budgets.
      Every protocol will need to distinguish a <strong>trusted, bounded agent</strong> from an anonymous script -
      and few composable on-chain rails exist for that today (Kite AI's Agent Passport on Avalanche proves an agent belongs to a verified human, but by design the service provider
      <a href="https://docs.avax.network/blog/kite-passport-technical-deep-dive" target="_blank" rel="noopener noreferrer">cannot learn which one</a>).
    </p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Tier 5 attestations</h3>
        <p>Agents get an on-chain Tier 5 credential, designed to tie back to a verified owner (Tier 4 KYB), so whoever deals with the agent can check who is behind it.</p>
      </div>
      <div class="cell">
        <h3>People, businesses and agents in one system</h3>
        <p>KYC, KYB and KYA live in the same attestation system, so an agent's Tier 5 credential is designed to point back to its owner's Tier 4 KYB instead of a pseudonymous identity. For agents registered under ERC-8004, whose registries are already deployed on Avalanche, <code>checkErc8004Agent()</code> in the SDK reads both and tells whether a verified person or business owns the agent.</p>
      </div>
      <div class="cell">
        <h3>Roadmapped depth</h3>
        <p>AgentRegistry.sol extension: model fingerprint, behavior bounds, liveness - planned, no date committed yet.</p>
      </div>
    </div>
    <p class="note"><strong>Terminology note:</strong> "KYA" here is KUMPLY's own tier name, unrelated to
    <a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">KYA-OS</a>,
    the DIF-governed identity protocol for MCP agents - same acronym, different standard, no shared code or governance.</p>
  </section>

  <!-- 08 · Business model -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Business model</span>
      <span class="slide-num">08 / 12</span>
    </div>
    <h2>Free reads. Verification is the product.</h2>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Per verified business or agent</h3>
        <p>Integrators call <code>verify()</code> for free, with no subscription, on Fuji and Mainnet C-Chain.
        Revenue sits on the issuance side: a fee per verified business (Tier 4 KYB) or agent (Tier 5 KYA),
        paid by the owner, covering the identity-provider check and review.</p>
      </div>
      <div class="cell">
        <h3>Service plans for integrators</h3>
        <p>Optional plans for teams that depend on KUMPLY in production: support and response times, priority
        issuance for their users, and revocation alerts. Billed off-chain; nothing in the contracts gates
        access to reads.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      <strong>Software-only by design:</strong> non-custodial, no fiat rails, no tradable token sale.
      KMP is the L1 gas token, not an investment product. This posture is designed to keep KUMPLY outside
      regulated financial classifications - a written Mexican legal opinion is planned within M3, before any fee is activated on mainnet.
    </p>
  </section>

  <!-- 09 · Market -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Market &amp; demand thesis</span>
      <span class="slide-num">09 / 12</span>
    </div>
    <h2>The LatAm institutional wedge - and what we can't prove yet.</h2>
    <p class="note"><strong>Stated plainly: KUMPLY is pre-revenue, with no users and no signed counterparties.</strong>
      The case below is structural - the regulatory and ecosystem conditions that make this layer necessary - not
      evidence of committed demand. Converting it into named design partners - Avalanche builders and startups,
      KUMPLY's actual near-term buyer, not necessarily a regulated institution - is milestone M0: scoped, dated,
      and costed at zero on slide 11. The 2 pilot integrators M0 is scoped to confirm (one technical pilot has run so far, see the September 30 update
      below) are the candidates for M4's pilot integrations - one proof-of-concept pipeline, not two separate asks.
      We would rather show you the gap than have you find it.</p>
    <p class="note"><strong>Update, September 24 and October 2, 2026:</strong> the gap above just narrowed by a real data point, not
      a projection. A live KYA technical workshop with Team1 LatAm ended with <strong>13 on-chain attestations issued on the night
      of the workshop</strong>, plus 5 more issued afterwards to the first respondents of an open follow-up form (Fuji testnet, demo flow without identity verification) - the first use by people outside the team since the product was built, not seeded ahead of the
      event. Each carries its own transaction hash, independently verifiable on
      <a href="https://kumply.xyz/dashboard">kumply.xyz/dashboard</a> or directly in the
      <a href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD#events">contract's
      event log on Snowtrace</a>. This is usage evidence, not committed demand - workshop attendees, not paying
      integrators - and Mainnet still sits at zero attestations, deliberately, until Sumsub production activates
      under M2.</p>
    <p class="note"><strong>Update, September 30, 2026:</strong> first external integration pilot. 0xgasless (gas
      infrastructure for AI agents) runs an ERC-4337 paymaster on Avalanche Fuji whose sponsorship service checks KUMPLY
      attestations before approving gas; the on-chain paymaster then verifies that approval. In a live demo, their
      control wallet was refused while it had no attestation and was sponsored once a Tier 5 attestation was issued to
      it. Verifiable on Snowtrace: <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70">sponsored UserOperation from the attested wallet</a>,
      <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa">Tier 5 attestation issued to the control wallet</a>, and
      <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1">sponsored UserOperation from the control wallet</a>. On October 2, 2026, 0xgasless publicly highlighted KUMPLY on X
      as a team it supports with its gas-sponsorship infrastructure (<a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">0xgasless post on X</a>).
      0xgasless now documents the lane in the Partners section of its own docs site: <a href="https://docs.0xgasless.com/partners/" target="_blank" rel="noopener noreferrer">overview</a>,
      <a href="https://docs.0xgasless.com/partners/kumply/quickstart/" target="_blank" rel="noopener noreferrer">quickstart</a>, <a href="https://docs.0xgasless.com/partners/kumply/how-it-works/" target="_blank" rel="noopener noreferrer">how the lane decides</a> and
      <a href="https://docs.0xgasless.com/partners/kumply/reference/" target="_blank" rel="noopener noreferrer">reference</a>, Fuji only (checked December 1, 2026).
      Technical pilot on testnet with demo attestations; no mainnet usage yet.</p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Regulatory pressure</h3>
        <p>Under LFPDPPP, every party that decides to collect and store identity documents takes on its own obligations for them. Attestations put the
        <em>proof</em> on-chain and leave the <em>documents</em> with one independent processor - the exposure stops duplicating.</p>
      </div>
      <div class="cell">
        <h3>The institutional standard, at scale</h3>
        <p>Tokeny, the company that created ERC-3643, reports <strong><a href="https://tokeny.com/erc3643/" target="_blank" rel="noopener noreferrer">$28B+ in assets tokenised</a></strong> with it.
        The SEC Chairman named it in <a href="https://www.sec.gov/newsroom/speeches-statements/atkins-digital-finance-revolution-073125" target="_blank" rel="noopener noreferrer">a July 2025 speech</a> as an example of a standard with compliance built in, DTCC lists it among
        <a href="https://www.ledgerinsights.com/dtcc-joins-rwa-tokenization-body-erc3643/" target="_blank" rel="noopener noreferrer">the main standards ComposerX supports</a>, and there is <a href="https://www.erc3643.org/news/iso-standardization-initiative-for-the-t-rex-erc-3643-permissioned-tokens" target="_blank" rel="noopener noreferrer">a proposal to take it to ISO</a>. Its architecture is close to ours: an on-chain identity registry,
        verified claims, trusted issuers, and a compliance check before every transfer.</p>
      </div>
      <div class="cell">
        <h3>Avalanche is already where institutions go</h3>
        <p>Avalanche's <a href="https://www.avax.network/about/blog/avalanche-launches-evergreen-for-institutional-blockchain-deployments" target="_blank" rel="noopener noreferrer">Evergreen L1s</a> were launched so institutions can control who uses and who validates a chain.
        Franklin Templeton brought <a href="https://www.avax.network/about/blog/franklin-templeton-launches-tokenized-money-market-fund-benji-avalanche" target="_blank" rel="noopener noreferrer">its tokenised money market fund</a> to Avalanche in 2024, and Securitize tokenised
        <a href="https://www.ledgerinsights.com/kkr-fund-tokenized-avalanche-public-blockchain/" target="_blank" rel="noopener noreferrer">an interest in a KKR fund</a> on it in 2022. Our L1 is designed to require a KYB attestation from every validator
        in contract code; it is registered on Fuji and not activated yet.</p>
      </div>
      <div class="cell">
        <h3>Ecosystem signal</h3>
        <p>Avalanche's <a href="https://build.avax.network/events/8a8ee2e9-d91d-4087-adba-c1221b72e407" target="_blank" rel="noopener noreferrer">LatAm Institutional Hackathon</a> (May 2026) was built around challenges from financial companies in the
        region, with sessions on Arkangeles' and Bankaool's. The ecosystem is actively sourcing institutional deployment paths for this region - that demand
        signal is Avalanche's, not ours to claim.</p>
      </div>
      <div class="cell">
        <h3>What the leading answer can't do</h3>
        <p>Some of the largest L2 ecosystems have shipped onchain identity that proves uniqueness from a social or
        exchange account. No regulated counterparty can accept that as KYC: no document, no legal
        entity behind it, no expiry, no revocation. The gap it leaves is exactly ours, and it is the harder half.</p>
      </div>
      <div class="cell">
        <h3>Cost of the status quo</h3>
        <p>Per-dApp KYC re-charges the same verification for the same user at every protocol they touch. The unit cost
        is knowable and it repeats. That repetition is the market.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      <strong>Beachhead:</strong> Mexican digital banks and fintechs, reached through the Avalanche LatAm community.
      <strong>Expansion:</strong> Colombia, Brazil, Chile, with multi-jurisdiction tier definitions planned for 2027.
      Each institution that trusts a KUMPLY attestation lowers the onboarding cost for the next one.
    </p>
  </section>

  <!-- 10 · Team -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Team</span>
      <span class="slide-num">10 / 12</span>
    </div>
    <h2>Two builders who ship every week.</h2>
    <div class="grid cols-2">
      <div class="cell founder-cell">
        <img class="avatar" src="/pitch-giovanny.jpg" alt="Giovanny Amador" width="56" height="56" />
        <div class="founder-info">
          <h3>Giovanny Amador - Engineering Lead</h3>
          <p>Contracts, L1, SDK, infrastructure. Avalanche Team1 LatAm Member (T1-040-127), Collaborator since July 2026. Also a hackathon winner outside Avalanche - ETH Uruguay 2025, 1st place at ETH Mexico Monterrey (Creator Economies track), 3rd place Arbitrum Innovation track.
            <a href="https://github.com/Eras256">github.com/Eras256</a> · <a href="https://x.com/vaiossx">@vaiossx</a></p>
        </div>
      </div>
      <div class="cell founder-cell">
        <img class="avatar" src="/pitch-monserrat.jpg" alt="Monserrat Mendoza" width="56" height="56" />
        <div class="founder-info">
          <h3>Monserrat Mendoza - Dev Lead</h3>
          <p>Frontend UX/UI and Backend developer. Avalanche Team1 LatAm Member (T1-040-314), Collaborator since July 2026. Also a hackathon winner outside Avalanche - ETH Uruguay 2025.
            <a href="https://github.com/M0nsxx">github.com/M0nsxx</a> · <a href="https://x.com/smithserrat">@smithserrat</a></p>
        </div>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      Active in the Team1 LatAm community - introduced KUMPLY at a Team1 weekly call, and shipped two additional
      Avalanche builds in a single weekend (an invisible-blockchain museum ticketing app and an agricultural
      traceability demo), shared with the community. Ran a Team1-approved live technical workshop on KYA on
      September 24, 2026 - 13 on-chain attestations issued on the night of the workshop, plus 5 more issued afterwards to the first respondents of an open follow-up form (Fuji testnet, demo flow without identity verification; detail on slide 9).
      The pilot with 0xgasless was then presented on the Team1 LatAm livestream Los Doritos (September 30, 2026).
      <strong>Building on Avalanche is what we do, grant or no grant.</strong>
    </p>
    <p class="note" style="margin-top: 1rem;"><strong>Recognized by Team1, globally:</strong> on November 4, 2026,
      Team1 named both founders by name on a global weekly call (not limited to the LatAm chapter), with a
      dedicated slide: "They are building in the Avalanche ecosystem and have shown great commitment to Team1
      LATAM. They are very collaborative and make an excellent team together, always supporting each other on
      every project. They join all our meetings, share ideas, and bring new perspectives to the community. They
      also post regularly about Avalanche, helping more people learn about the ecosystem and stay connected.
      Their energy and teamwork make our community stronger." Full writeup and screenshot: <a href="https://kumply.xyz/blog/team1-global-weekly-recognition" target="_blank" rel="noopener noreferrer">kumply.xyz/blog/team1-global-weekly-recognition</a>.</p>
    <p class="note" style="margin-top: 1rem;"><strong>Bus factor, stated plainly:</strong> most shipped code still runs
      through one founder today (Giovanny - every commit attributable to him, verifiable in the repo's public
      history). Monserrat reviews and merges: as of December 24, 2026, 63 of the 107 merged pull requests were merged from the M0nsxx account,
      and a merge to main needs an approval from someone other than the author. On code, Monserrat has shipped one fix so far (<a href="https://github.com/kumplyprotocol/Kumply/commit/49177e0ade1c673e0267a8686f54f10b585c05ff" target="_blank" rel="noopener noreferrer">commit <code>49177e0</code></a>, address validation
      before <code>readContract</code>) and has a <a href="https://github.com/kumplyprotocol/Kumply/pull/112" target="_blank" rel="noopener noreferrer">home page redesign</a> in review. So review and merge no longer depend on one person; writing the code still mostly does. An outside contributor (not on the team) has also had three pull requests merged, each closing a "good first issue": <a href="https://github.com/kumplyprotocol/Kumply/pull/24" target="_blank" rel="noopener noreferrer">an ESLint fix</a>, <a href="https://github.com/kumplyprotocol/Kumply/pull/25" target="_blank" rel="noopener noreferrer">removal of an unused config file and image</a> and a pure <code>meetsTierRequirement()</code> helper in the SDK, with tests, that follows the tier rule (<a href="https://github.com/kumplyprotocol/Kumply/pull/26" target="_blank" rel="noopener noreferrer">PR #26</a>). That is one outside contributor with three PRs, not a contributor community.</p>
  </section>

  <!-- 11 · Roadmap & funds -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Roadmap &amp; use of funds</span>
      <span class="slide-num">11 / 12</span>
    </div>
    <h2>Every dollar maps to a verifiable milestone.</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Milestone</th><th>Deliverable</th><th>Weeks</th><th>Budget</th></tr></thead>
        <tbody>
          <tr><td>M0</td><td>Demand validation - 5 structured interviews with Avalanche L1 operators, payment platforms, and KYC providers serving LatAm. Deliverable: a published findings document with attributable quotes, plus either 2 confirmed pilot integrators (Avalanche builders/startups, not necessarily regulated institutions) or a documented decision to re-target the ICP. Runs whether or not this grant is funded, and is not a disbursement gate - M1 starts in parallel in week 1</td><td class="num">1–2</td><td class="num">$0</td></tr>
          <tr><td>M1</td><td>Security &amp; quality hardening of AttestationStore + ComplianceGate: static analysis (Slither/Aderyn), fuzz + invariant test suite, expanded edge-case coverage, failure detection and alerting on the attestation-issuance path, and a published threat-model report - findings fixed, all in-repo</td><td class="num">1–3</td><td class="num">$2,000</td></tr>
          <tr><td>M2</td><td>Mexican legal entity incorporated (a hard prerequisite: Sumsub's production tier requires one), then Sumsub production activated and the first real KYC attestations issued on-chain end-to-end. Includes a ring-fenced reserve for Tier-4 KYB provisioning, which M4's validator gating depends on</td><td class="num">2–6</td><td class="num">$3,000</td></tr>
          <tr><td>M3</td><td>Issuance fee activation on Mainnet C-Chain (reads stay free) - the free read layer is already live and verified on mainnet (self-funded); this milestone adds a written Mexican fintech legal opinion, trademark registration with IMPI, migrates admin/treasury to cold-key ops, enables fees post-hardening, and ships the SDK mainnet release on npm</td><td class="num">6–9</td><td class="num">$2,000</td></tr>
          <tr><td>M4</td><td>KUMPLY L1 validator activation on Fuji; ICM integration for cross-L1 attestation reads; 2 pilot integrations generating mainnet activity</td><td class="num">9–12</td><td class="num">$3,000</td></tr>
        </tbody>
      </table>
    </div>
    <p class="note"><strong>M0 is already producing signal, not just plans.</strong> One external integrator,
      0xgasless, has now run a technical pilot (see the September 30 update on slide 9). A separate early conversation - with the founder of a
      multi-chain agentic-payments platform live on Avalanche among other networks - closed with a clear "not yet":
      no real funds at stake today, revisit once third parties can publish paid agents on the platform. Itself a real M0 finding, not a setback. What is still missing, as of December 24, 2026: the findings document is not
      published yet, and one of the two pilot integrators is still to be confirmed. Weeks in the table are counted from approval.</p>
    <p class="note"><strong>Update, December 24, 2026: part of M3 is already done, self-funded.</strong> On December 22 the admin of both
      mainnet contracts moved from a single key to a <a href="https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50" target="_blank" rel="noopener noreferrer">Safe that needs 2 of 3 signatures</a>, and
      <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> on npm already points to the
      <a href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596" target="_blank" rel="noopener noreferrer">current mainnet contracts</a>. What M3 still has to deliver: the written legal opinion, the IMPI trademark
      registration, the treasury setup and turning on the issuance fee. We flag it so you can weigh M3 with the facts as they are today.</p>
    <p class="note"><strong>M1 is not theoretical - here is one we found while preparing this application.</strong>
      A verified identity check failed to produce its on-chain credential. The cause: Fuji's public RPC
      intermittently returned a gas estimate of ~9.3&times;10<sup>15</sup>, far above the block limit, so issuance reverted
      <em>after</em> the user had already passed verification. Fixed by pinning gas on the issuance path. The real defect
      wasn't the bad estimate - it was that the failure was <strong>silent</strong>. That is precisely the class of work
      M1 funds: not just static analysis, but detection and alerting so a dropped attestation surfaces immediately
      instead of looking like a hung spinner.</p>
    <p class="note"><strong>Where the dollars actually go.</strong> M0 costs nothing but sequencing - it is the first thing
      we do, because the weakest part of this application is unproven demand and we would rather resolve that in week two
      than discover it in month six. Everything after it is hard costs, itemised against
      <strong>Sumsub's published rates (checked December 24, 2026)</strong>: Basic is $149/month minimum at $1.35 per
      verification, Compliance $299/month at $1.85. <strong>M2's $3,000 breaks down as ~$900 for six months of Sumsub
      Basic, ~$1,000 to incorporate the Mexican entity, and ~$1,100 ring-fenced against the pending Enterprise
      quote for Tier-4 KYB.</strong> That reserve is deliberate rather than padding: KYB is the gate on validator
      registration, so M4 cannot be delivered as written if Tier-4 provisioning is unfunded - and Enterprise pricing
      is the one line we genuinely cannot forecast. If the quote lands lower, the balance moves to M1's
      security work, with your approval; if it lands higher, we re-scope rather than overrun. At our volume the Basic
      monthly floor already covers ~110 verifications, so no separate per-check line is needed.
      We start on Basic rather than Compliance deliberately: the delta is AML screening. Whether any AML obligation
      applies to KUMPLY itself is part of the written legal opinion in M3; until then we upgrade the month a customer requires it, not
      before. Six months of runway, not twelve, because this is a twelve-week programme and we would rather put the
      money into security than pre-buy a subscription for a product still proving demand. Tier-4 <strong>KYB is Enterprise-only
      and quoted per customer; that quote is pending</strong>, and we will re-scope against it rather than pad now.
      Unlike the recurring identity-verification and hardening costs this grant is designed to cover, M2's $1,000
      incorporation fee is a one-time cost we can self-fund if needed - it would come out of runway we'd rather put
      elsewhere, delaying other non-critical spend, not blocking the milestone.
      M3 covers the written Mexican fintech legal opinion, IMPI trademark registration, and cold-key
      treasury setup before any fee is switched on. If the legal opinion or IMPI trademark costs turn out not to be
      grant-eligible, that portion of M3 gets reassigned to extending M1's security scope instead - the milestone
      still delivers, just with more hardening and less paperwork. <strong>M4</strong> covers a year of dedicated validator node hosting
      alongside the ICM work and two pilot integrations.
      <strong>M1 is $2,000</strong>, up from our first draft, because its scope grew: on top of the open-source tooling
      (Slither, Aderyn, fuzzing) and the published threat model, it now funds failure detection and alerting on the
      issuance path - the gap the incident above exposed.</p>
    <p class="note"><strong>Sized for discretion.</strong> Milestones are independently scoped, so the plan degrades gracefully
      if funded below the full ask: <strong>$5,000</strong> delivers M1–M2 (hardened contracts, incorporated entity, real
      production verifications), <strong>$7,000</strong> adds mainnet fee activation and the legal opinion, and the full
      <strong>$10,000</strong> completes L1 activation and pilot integrations. Note where the money is <em>not</em>
      concentrated: identity-verification vendor costs are roughly <strong>20% of the total ask</strong>, and over half
      of that is the KYB reserve, which moves to security work if it is not needed. The rest is
      security work, a legal entity and opinion, and infrastructure that keeps a compliance L1 running. What this
      budget deliberately does
      <strong>not</strong> include: a formal third-party audit of the L1
      validator manager, scoped for Retro9000 / Accelerator funding once mainnet usage proves demand. Nothing this grant
      puts on mainnet custodies user funds. <strong>Already shipped self-funded before this application</strong> - and not
      billed to it: the mainnet C-Chain launch of the non-custodial core (verified on Snowtrace), the full test suite with CI,
      the published SDK on npm, and the live dashboard/demo at kumply.xyz.</p>
    <p class="note"><strong>Also self-funded before this application: our own review against the real Avalanche source, not just docs.</strong> Not a third-party audit.
      Checking KumplyValidatorSetManager against ava-labs/icm-contracts directly found a critical bug in our own contract that would have
      permanently blocked L1 activation - fixed, redeployed, and re-verified on Fuji. The same pass filed 3 real
      documentation bugs upstream in the community AVAXSKILLS package
      (<a href="https://github.com/Ayomisco/avaxskills/issues/2" target="_blank" rel="noopener noreferrer">#2</a>,
      <a href="https://github.com/Ayomisco/avaxskills/issues/3" target="_blank" rel="noopener noreferrer">#3</a>,
      <a href="https://github.com/Ayomisco/avaxskills/issues/4" target="_blank" rel="noopener noreferrer">#4</a>,
      plus 2 more comments on the same class of bug), then went further: 3 pull requests are now open against
      AVAXSKILLS, correcting the wrong CLI commands and a wrong genesis key those issues flagged, with a real
      diff, not just the report
      (<a href="https://github.com/Ayomisco/avaxskills/pull/5" target="_blank" rel="noopener noreferrer">#5</a>,
      <a href="https://github.com/Ayomisco/avaxskills/pull/6" target="_blank" rel="noopener noreferrer">#6</a>,
      <a href="https://github.com/Ayomisco/avaxskills/pull/7" target="_blank" rel="noopener noreferrer">#7</a>,
      none merged as of December 24, 2026). Full writeup:
      <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a>.</p>
  </section>

  <!-- 12 · Ask -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">The ask</span>
      <span class="slide-num">12 / 12</span>
    </div>
    <h2>Fund the bridge from beta to production.</h2>
    <p class="lede"><strong>We ask for $10,000 over 12 weeks, paid by milestone:</strong> M1 $2,000, M2 $3,000, M3 $2,000 and M4 $3,000. M0 costs nothing.</p>
    <p class="lede" style="margin-top: 1rem;">
      KUMPLY is already built, tested, and live on Mainnet C-Chain as a free read-only beta - we shipped
      that ourselves. Two things stand between this beta and real production verifications, and a bootstrapped two-person team cannot pay for both on its own: <strong>production identity-verification costs</strong>
      and a <strong>disciplined security-hardening pass</strong> before fees go live on the mainnet core. That is the first $5,000 (M1 and M2). The rest pays for the legal opinion,
      the trademark and fee activation (M3), then L1 activation, ICM and two pilot integrations (M4).
    </p>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Giovanny Amador - Engineering Lead</h3>
        <p>Discord <code>Vaiosx</code> · Telegram <a href="https://t.me/Vaiosx">@Vaiosx</a> · X <a href="https://x.com/vaiossx">@vaiossx</a></p>
      </div>
      <div class="cell">
        <h3>Monserrat Mendoza - Dev Lead</h3>
        <p>Discord <code>gazzystrycker</code> · Telegram <a href="https://t.me/M0nsxx">@M0nsxx</a> · X <a href="https://x.com/smithserrat">@smithserrat</a></p>
      </div>
    </div>
    <div class="footer-links">
      <a href="https://kumply.xyz">kumply.xyz</a>
      <a href="https://discord.gg/fuSpmPa9dc">Discord</a>
      <a href="https://t.me/+1X7jBa3Avb84NWU5">Telegram</a>
      <a href="https://x.com/kumplyavax">X</a>
      <a href="mailto:hello@kumply.xyz">hello@kumply.xyz</a>
      <a href="https://kumply.xyz/demo">Live demo</a>
      <a href="https://kumply.xyz/verify">Verification flow</a>
      <a href="https://kumply.xyz/check">Check a wallet</a>
      <a href="https://github.com/kumplyprotocol/Kumply">GitHub</a>
      <a href="https://www.npmjs.com/package/@kumply/sdk">@kumply/sdk</a>
      <a href="https://www.npmjs.com/package/@kumply/cli">@kumply/cli</a>
      <a href="https://www.npmjs.com/package/@kumply/mcp">@kumply/mcp</a>
      <a href="https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply">MCP Registry</a>
      <a href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596">Snowtrace</a>
    </div>
    <p class="legal">
      The AVALANCHE® and AVAX® trademarks are owned by Ava Labs, Inc. KUMPLY is an independent project -
      not endorsed by, sponsored by, or affiliated with Ava Labs, Inc. or the Avalanche Foundation.
      Core contracts live on Avalanche Mainnet C-Chain (read-only beta, fees at zero) and Fuji Testnet.
      Automated identity checks remain on Sumsub's sandbox tier; not for production verifications yet.
    </p>
  </section>

</div>
`;

// Spanish translation of DECK_HTML. Same structure, classes, links, and numbers -
// only the prose is translated. Kept in sync manually; if DECK_HTML changes, mirror
// the change here.
export const DECK_HTML_ES = `
<div class="deck">

  <!-- 01 · Portada -->
  <section class="slide title-slide">
    <div class="slide-head">
      <span class="eyebrow">Presentación para Grant · Enviada sept 2026 · Actualizada dic 2026</span>
      <span class="slide-num">01 / 12</span>
    </div>
    <div class="brandmark">
      <img class="brandmark__icon brandmark__icon--light" src="/branding-kumply/svg/kumply-icon.svg" alt="" aria-hidden="true" />
      <img class="brandmark__icon brandmark__icon--dark" src="/branding-kumply/svg/kumply-icon-on-dark.svg" alt="" aria-hidden="true" />
      <p class="wordmark">KUMPLY<span class="dot">.</span></p>
    </div>
    <h1>La capa de cumplimiento para el ecosistema Avalanche.</h1>
    <p class="lede" style="margin-top: 1.4rem;">
      Attestations on-chain de KYC, KYB y KYA en un mismo sistema, que cualquier dApp o L1 soberana puede verificar en menos
      de un segundo - además de una L1 de Avalanche dedicada (todavía sin activar) cuyos validadores se registran con una attestation KYB de KUMPLY.
    </p>
    <div class="title-badges">
      <span class="badge live">En vivo en Mainnet C-Chain · Beta</span>
      <span class="badge brand">ACP-99 · ACP-77 · ICM</span>
      <span class="badge warn">KYC de producción es el próximo milestone</span>
      <span class="badge brand">Pedimos: $10,000 · 12 semanas</span>
    </div>
    <div class="footer-links">
      <a href="https://kumply.xyz">kumply.xyz</a>
      <a href="https://github.com/kumplyprotocol/Kumply">github.com/kumplyprotocol/Kumply</a>
      <a href="https://www.npmjs.com/package/@kumply/sdk">npm: @kumply/sdk</a>
      <a href="https://www.npmjs.com/package/@kumply/cli">@kumply/cli</a>
      <a href="https://www.npmjs.com/package/@kumply/mcp">@kumply/mcp</a>
      <a href="https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply">MCP Registry</a>
    </div>
  </section>

  <!-- 02 · Problema -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Problema</span>
      <span class="slide-num">02 / 12</span>
    </div>
    <h2>Las instituciones no pueden responder una pregunta on-chain: ¿quién es la contraparte?</h2>
    <p class="lede">
      Una entidad regulada no puede transaccionar con una dirección EVM que no puede resolver. Y bajo la ley mexicana
      de protección de datos (LFPDPPP), cada parte que decide recabar y guardar los documentos de identidad detrás de esa resolución
      asume sus propias obligaciones de protección de datos. Así que los parches de abajo no solo agregan fricción - cada uno
      duplica una exposición legal que nadie quiere. Lo que falta es una <strong>capa compartida de resolución de contraparte</strong>: una forma de probar quién está del otro lado sin que cada participante conserve
      los documentos subyacentes. Ese es el trabajo de una attestation de KUMPLY: una verificación que cualquier contrato puede leer.
    </p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Whitelists off-chain</h3>
        <p>Rompen la composabilidad. Cada integración es un acuerdo bilateral a medida.</p>
      </div>
      <div class="cell">
        <h3>KYC por dApp</h3>
        <p>Los usuarios se re-verifican en cada app. Los costos se repiten; la liquidez se fragmenta.</p>
      </div>
      <div class="cell">
        <h3>Forks permisionados</h3>
        <p>Jardines amurallados desconectados de las DeFi públicas y su liquidez.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      Y una nueva clase de contraparte está llegando más rápido de lo que cualquiera de estos parches puede manejar:
      <strong>agentes de IA autónomos</strong> transaccionando con capital real.
    </p>
  </section>

  <!-- 03 · Solución -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Solución</span>
      <span class="slide-num">03 / 12</span>
    </div>
    <h2>Verifícate una vez. Componible en todas partes.</h2>
    <p class="lede">
      Una persona, empresa o agente de IA se verifica una vez a través de KUMPLY. La credencial se escribe en el
      contrato <strong>AttestationStore</strong> - sin datos de identidad on-chain, solo wallet, tier y expiración.
      Desde ese momento, cualquier contrato en Avalanche resuelve la contraparte con una llamada gratuita a
      <code>verify(address)</code>.
    </p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tier</th><th>Credencial</th><th>Para quién es</th></tr></thead>
        <tbody>
          <tr><td>Tier 1–3</td><td>KYC - Básico / Estándar / Mejorado</td><td>Personas, desde DeFi retail hasta productos regulados</td></tr>
          <tr><td>Tier 4</td><td>KYB - Verificación empresarial</td><td>Empresas; requerido para validar en la L1 de KUMPLY</td></tr>
          <tr><td>Tier 5</td><td>KYA - Know Your Agent</td><td>Agentes de IA autónomos operando capital on-chain</td></tr>
        </tbody>
      </table>
    </div>
    <p class="note"><strong>Una primitiva, no un SaaS amurallado.</strong> KUMPLY son contratos con licencia Apache 2.0 más un SDK de TypeScript.
      Cualquier dApp de Avalanche o L1 soberana integra compliance en pocas líneas - nadie tiene que pasar por nuestra app.</p>
  </section>

  <!-- 04 · Prueba en vivo -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Funcionando hoy - compruébalo</span>
      <span class="slide-num">04 / 12</span>
    </div>
    <h2>No confíes en el deck. Compruébalo tú mismo.</h2>
    <div class="grid cols-3">
      <div class="cell"><div class="kpi">400+</div><div class="kpi-label">tests automatizados, CI en cada push</div></div>
      <div class="cell"><div class="kpi">&lt; 1 s</div><div class="kpi-label">consulta de credencial on-chain</div></div>
      <div class="cell"><div class="kpi">~3 s</div><div class="kpi-label">aprobación KYC → credencial on-chain</div></div>
    </div>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Contratos verificados en ambas redes</h3>
        <p class="proof"><span class="label">AttestationStore · Mainnet</span>
          <a class="addr" href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596">0xe796…9596</a></p>
        <p class="proof"><span class="label">ComplianceGate · Mainnet</span>
          <a class="addr" href="https://snowtrace.io/address/0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601">0xDe9b…1601</a></p>
        <p class="proof"><span class="label">AttestationStore · Fuji</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD">0xa3Bc…22dD</a></p>
        <p class="proof"><span class="label">ComplianceGate · Fuji</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF">0xcFDd…64cF</a></p>
        <p class="proof"><span class="label">ValidatorSetManager (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64">0x9351…E6f64</a></p>
        <p class="proof"><span class="label">IdentityLinkRegistry (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc">0x5853…9DAc</a></p>
        <p class="proof"><span class="label">PqKeyRegistry (Fuji)</span>
          <a class="addr" href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87">0x2Ba6…1c87</a></p>
        <p style="margin-top: 0.6rem; font-size: 0.85em;">Smoke tests de solo lectura contra los dos despliegues en vivo, última corrida el 24 de diciembre de 2026: <strong>8/8 en mainnet, 10/10 en Fuji</strong> (incl. rutas de rechazo/admisión del gate). Córrelos tú: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/scripts/smoke-test.ts" target="_blank" rel="noopener noreferrer">smoke-test.ts</a>.</p>
      </div>
      <div class="cell">
        <h3>Flujo end-to-end, en vivo</h3>
        <p>Conecta wallet → verificación de identidad con Sumsub → el webhook emite la attestation on-chain → la app muestra la credencial.
          El ciclo completo toma unos tres segundos tras la aprobación.</p>
        <p class="proof" style="margin-top: 0.6rem;">
          <a href="https://kumply.xyz/verify">Pruébalo: kumply.xyz/verify</a>
        </p>
        <p class="proof" style="margin-top: 0.4rem;">
          <a href="https://kumply.xyz/check">Revisa cualquier wallet o agente en Fuji: kumply.xyz/check</a>
        </p>
        <p class="proof" style="margin-top: 0.4rem;">
          <a href="https://kumply.xyz/dashboard">__TOTAL_ATTESTATIONS__ attestations de demo emitidas en Fuji - explóralas en vivo</a>
        </p>
      </div>
      <div class="cell">
        <h3>SDK publicado</h3>
        <p><code>@kumply/sdk</code> v1.7 en npm - cliente basado en viem, ABIs, configuración de red para Fuji, mainnet y la L1 de KUMPLY. En Fuji también liga varias wallets, smart accounts incluidas, a una sola identidad verificada. También en npm: <code>@kumply/cli</code> y <code>@kumply/mcp</code>, un servidor MCP (listado en el MCP Registry oficial) para que los agentes de IA consulten attestations por su cuenta.</p>
      </div>
      <div class="cell">
        <h3>Demo interactivo</h3>
        <p>Tres escenarios (pool DeFi, transferencia RWA, marketplace de agentes) que leen attestations de demo en vivo desde los contratos de Fuji - sin login, sin wallet.</p>
        <p class="proof" style="margin-top: 0.6rem;"><a href="https://kumply.xyz/demo">kumply.xyz/demo</a></p>
      </div>
    </div>
    <p class="note"><strong>Estado honesto:</strong> el núcleo no-custodial (AttestationStore + ComplianceGate) está en vivo y verificado en
      <strong>Mainnet C-Chain</strong> como beta de solo lectura con comisiones en cero y cero attestations emitidas hasta ahora, junto con la suite completa en Fuji Testnet.
      Se desplegó por primera vez en julio de 2026 y de nuevo el 22 de diciembre de 2026, las dos veces con fondos propios: el admin ahora es una
      <a href="https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50" target="_blank" rel="noopener noreferrer">Safe que necesita 2 de 3 firmas</a> en vez de una sola llave, la comisión de lectura tiene un tope fijo en el contrato y cualquier cambio espera 7 días.
      Las verificaciones de identidad corren hoy en el tier sandbox de Sumsub.
      La L1 de KUMPLY está registrada en Fuji, todavía sin activar y sin validadores - estado en vivo en <a href="https://kumply.xyz/l1">kumply.xyz/l1</a>.
      Verificaciones de identidad en producción y activación de comisiones en mainnet es exactamente lo que financia este grant - ver diapositiva 11.</p>
  </section>

  <!-- 05 · Cómo funciona -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Arquitectura</span>
      <span class="slide-num">05 / 12</span>
    </div>
    <h2>Una escritura, lecturas ilimitadas.</h2>
    <div class="flow">
      <div class="flow-step">
        <span class="step-label">1 · Verificar</span>
        <h3>El usuario conecta su wallet</h3>
        <p>Elige un tier, completa la verificación de identidad (Sumsub WebSDK). Los documentos y datos de identidad se quedan con Sumsub; KUMPLY guarda la wallet y el resultado.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">2 · Atestar</span>
        <h3>El webhook firma el resultado</h3>
        <p>Un webhook verificado con HMAC emite <code>issueAttestation</code> on-chain: wallet, tier, expiración. Idempotente por diseño.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">3 · Componer</span>
        <h3>Cualquiera verifica gratis</h3>
        <p><code>verify(address)</code> desde cualquier contrato o el SDK (cross-L1 vía ICM está planeado, M4). Menos de un segundo, sin API keys.</p>
      </div>
      <div class="flow-step">
        <span class="step-label">4 · Exigir</span>
        <h3>Gates y validadores</h3>
        <p><code>ComplianceGate</code> protege acciones de dApps por tier mínimo; el gestor de validadores de la L1 exigirá una attestation Tier 4 (KYB) para registrar validadores cuando la L1 esté activada.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      Las attestations expiran y pueden revocarse. Si la attestation KYB de un validador vence, el contrato ACP-99
      permite que <strong>cualquiera lo saque del set</strong> - sin admin, aunque alguien tiene que hacer la llamada.
      El cumplimiento no es un documento de política; está diseñado dentro del propio validator set.
    </p>
  </section>

  <!-- 06 · Nativo de Avalanche -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Por qué Avalanche</span>
      <span class="slide-num">06 / 12</span>
    </div>
    <h2>Construido con las primitivas que este ecosistema inventó.</h2>
    <div class="grid cols-2">
      <div class="cell">
        <h3>ACP-99 ValidatorSetManager, con gating KYB</h3>
        <p>Nuestro <code>KumplyValidatorSetManager</code> implementa el ciclo de vida completo de dos fases para validadores con
        payloads Warp en el codec de Avalanche. Los validadores deben mantener una attestation vigente de Tier 4 o superior
        para registrarse (restringirlo a exactamente Tier 4 ya está en el código y sale con el
        redespliegue antes de la activación), con una suite de tests dedicada. <a href="https://build.avax.network/docs/avalanche-l1s/when-to-build-avalanche-l1" target="_blank" rel="noopener noreferrer">La propia documentación del Builder Hub de Avalanche</a> nombra
        este mismo patrón - "por razones regulatorias, algunas aplicaciones pueden necesitar un mecanismo de control
        de acceso consistente para todas las transacciones on-chain" - como una de las razones centrales para
        construir una L1.</p>
      </div>
      <div class="cell">
        <h3>L1 soberana ACP-77</h3>
        <p>KUMPLY Compliance L1, registrada en Fuji, todavía sin activar y sin validadores: Subnet-EVM,
        chainId 43210, bloques de 2 segundos, token de gas KMP, allow-list de deployers con gating KYB.</p>
      </div>
      <div class="cell">
        <h3>ICM: una primitiva de toda la red (planeado, M4)</h3>
        <p>Planeado (M4): attestations propagadas a otras L1 de Avalanche vía Interchain Messaging, para que
        una sola verificación pudiera servir a todo el ecosistema, no a una sola cadena. Todavía no implementado.</p>
      </div>
      <div class="cell">
        <h3>Composabilidad en C-Chain</h3>
        <p>Cualquier contrato EVM puede llamar a <code>verify(address)</code> en pocas líneas y decidir qué exige: una persona de cierto
        tier, una empresa o un agente - sin migrar nada. Casos de uso que tenemos en mente: pools institucionales, mercados
        acreditados, lending calificado. El <code>ComplianceGate</code> desplegado hoy es la versión más simple: solo revisa un tier mínimo,
        así que una attestation de empresa o de agente también lo pasa.</p>
      </div>
    </div>
    <p class="note"><strong>Actualización, 7, 14 y 22 de diciembre de 2026: firmas post-cuánticas del emisor.</strong> En Fuji,
      cada emisión también publica una firma ML-DSA-65 (NIST FIPS 204) sobre el registro de la attestation, con una llave
      del emisor registrada antes en <a href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87" target="_blank" rel="noopener noreferrer">PqKeyRegistry</a>; <code>@kumply/sdk</code> 1.7.0 la verifica con
      <code>checkPqAttestation(wallet)</code>. Después, ingenieros de Ava Labs publicaron una prueba de concepto de un
      precompile ML-DSA para el EVM (<a href="https://github.com/ava-labs/libevm/pull/329" target="_blank" rel="noopener noreferrer">ava-labs/libevm #329</a>, todavía en borrador). Nuestra firma real
      de Fuji verifica ahí sin cambios, en los dos diseños propuestos, y los vectores oficiales ML-DSA-65 de Wycheproof
      corren contra él con 0 fallas. El 14 de diciembre el autor del PR mergeó nuestra firma de Fuji a la suite de pruebas del
      precompile como vector de otra implementación (<a href="https://github.com/ava-labs/libevm/pull/335" target="_blank" rel="noopener noreferrer">ava-labs/libevm #335</a>); su comentario dice "A KUMPLY attestation signature
      published on Avalanche Fuji", y él <a href="https://github.com/ava-labs/libevm/pull/335#issuecomment-7702891959" target="_blank" rel="noopener noreferrer">escribió</a>: "I'm really glad to see that it works with an independent code base" (le da mucho gusto ver que funciona con una base de código independiente). Está en su rama de trabajo y llega a la rama principal de libevm solo si el
      precompile llega. El precompile es experimental y no está activo en C-Chain ni en Fuji; nuestras firmas son una
      demo en testnet y protegen el registro de la attestation, no la wallet. El 22 de diciembre, en la L1 de pruebas de
      Quill, la firma post-cuántica de Ava Labs para multifirmas de Safe, una Safe que necesita una firma común y una
      ML-DSA-87 emitió y revocó una attestation en nuestro contrato sin cambios (<a href="https://github.com/kumplyprotocol/Kumply/tree/main/examples/quill-safe" target="_blank" rel="noopener noreferrer">prueba nuestra, con sus límites</a>);
      nuestros contratos en vivo no se manejan así hoy. El 7 de diciembre, @avax reposteó <a href="https://x.com/kumplyavax/status/2130023148200538384" target="_blank" rel="noopener noreferrer">nuestro post sobre la prueba del precompile</a>; eso es alcance, no un respaldo. Detalle completo:
      <a href="https://kumply.xyz/blog/post-quantum-signatures-avalanche-ml-dsa-precompile" target="_blank" rel="noopener noreferrer">kumply.xyz/blog</a>.</p>
  </section>

  <!-- 07 · KYA -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Diferenciador</span>
      <span class="slide-num">07 / 12</span>
    </div>
    <h2>KYA - Know Your Agent. Agentes ligados a un dueño verificado.</h2>
    <p class="lede">
      Las DeFi agénticas están llegando: market makers autónomos, gestores de portafolio con IA, agentes on-chain
      manejando presupuestos reales. Todo protocolo va a necesitar distinguir un <strong>agente confiable y acotado</strong>
      de un script anónimo - y hoy existen pocos rieles componibles on-chain para eso (el Agent Passport de Kite AI en Avalanche prueba que un agente pertenece a un humano verificado, pero por diseño el proveedor del servicio
      <a href="https://docs.avax.network/blog/kite-passport-technical-deep-dive" target="_blank" rel="noopener noreferrer">no puede saber a cuál</a>).
    </p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Attestations Tier 5</h3>
        <p>Los agentes obtienen una credencial on-chain Tier 5, diseñada para ligarse a un dueño verificado (Tier 4 KYB), para que quien trate con el agente pueda revisar quién está detrás.</p>
      </div>
      <div class="cell">
        <h3>Personas, empresas y agentes en un solo sistema</h3>
        <p>KYC, KYB y KYA viven en el mismo sistema de attestations, así que la credencial Tier 5 de un agente está diseñada para apuntar al KYB Tier 4 de su dueño, no a una identidad pseudónima. Para agentes registrados con ERC-8004, cuyos registros ya están desplegados en Avalanche, <code>checkErc8004Agent()</code> en el SDK lee ambos y dice si una persona o empresa verificada es dueña del agente.</p>
      </div>
      <div class="cell">
        <h3>Profundidad planeada</h3>
        <p>Extensión AgentRegistry.sol: huella del modelo, límites de comportamiento, liveness - planeada, sin fecha comprometida todavía.</p>
      </div>
    </div>
    <p class="note"><strong>Nota de terminología:</strong> el "KYA" acá es el nombre de tier propio de KUMPLY, sin relación con
    <a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">KYA-OS</a>,
    el protocolo de identidad gobernado por la DIF para agentes MCP - mismo acrónimo, estándar distinto, sin código ni gobernanza compartida.</p>
  </section>

  <!-- 08 · Modelo de negocio -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Modelo de negocio</span>
      <span class="slide-num">08 / 12</span>
    </div>
    <h2>Lecturas gratis. La verificación es el producto.</h2>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Por empresa o agente verificado</h3>
        <p>Los integradores llaman a <code>verify()</code> gratis y sin suscripción, en Fuji y en Mainnet C-Chain.
        El ingreso está del lado de la emisión: una comisión por empresa verificada (Tier 4 KYB) o agente (Tier 5 KYA),
        que paga el dueño y cubre la verificación del proveedor de identidad y la revisión.</p>
      </div>
      <div class="cell">
        <h3>Planes de servicio para integradores</h3>
        <p>Planes opcionales para equipos que dependen de KUMPLY en producción: soporte y tiempos de respuesta, emisión
        prioritaria para sus usuarios y alertas de revocación. Se facturan fuera de la cadena; nada en los contratos
        condiciona el acceso a las lecturas.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      <strong>Software-only por diseño:</strong> no custodial, sin rieles fiat, sin venta de token negociable.
      KMP es el token de gas de la L1, no un producto de inversión. Esta postura está diseñada para mantener a KUMPLY fuera de clasificaciones
      financieras reguladas - una opinión legal mexicana por escrito está planeada dentro de M3, antes de activar cualquier comisión en mainnet.
    </p>
  </section>

  <!-- 09 · Mercado -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Tesis de mercado y demanda</span>
      <span class="slide-num">09 / 12</span>
    </div>
    <h2>La cuña institucional de LatAm - y lo que todavía no podemos probar.</h2>
    <p class="note"><strong>Dicho sin rodeos: KUMPLY es pre-revenue, sin usuarios ni contrapartes firmadas.</strong>
      El caso de abajo es estructural - las condiciones regulatorias y del ecosistema que hacen necesaria esta capa - no
      evidencia de demanda comprometida. Convertirlo en design partners nombrados - builders y startups de Avalanche,
      el comprador real de corto plazo de KUMPLY, no necesariamente una institución regulada - es el milestone M0: acotado, con fecha,
      y con costo cero en la diapositiva 11. Los 2 integradores piloto que M0 está diseñado para confirmar (hasta hoy se ha corrido un piloto técnico, ver la
      actualización del 30 de septiembre más abajo) son los candidatos para las integraciones piloto de M4 - un solo pipeline de proof-of-concept, no dos pedidos separados.
      Preferimos mostrarte el hueco antes de que lo encuentres tú.</p>
    <p class="note"><strong>Actualización, 24 de septiembre y 2 de octubre de 2026:</strong> el hueco de arriba se acaba de reducir con
      un dato real, no una proyección. Un workshop técnico en vivo sobre KYA con Team1 LatAm cerró con
      <strong>13 attestations on-chain emitidas la noche del workshop</strong>, más 5 emitidas después a las primeras personas que respondieron un formulario de seguimiento abierto (testnet Fuji, flujo de demo sin
      verificación de identidad) - el primer uso por personas fuera del equipo desde que se
      construyó el producto, no sembrado antes del evento. Cada una tiene su propio hash de transacción,
      verificable de forma independiente en <a href="https://kumply.xyz/dashboard">kumply.xyz/dashboard</a> o
      directamente en el <a href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD#events">registro
      de eventos del contrato en Snowtrace</a>. Esto es evidencia de uso, no demanda comprometida - asistentes de un
      workshop, no integradores pagando - y Mainnet sigue en cero attestations, deliberadamente, hasta que Sumsub
      producción se active bajo M2.</p>
    <p class="note"><strong>Actualización, 30 de septiembre de 2026:</strong> primer piloto de integración externo.
      0xgasless (infraestructura de gas para agentes de IA) opera un paymaster ERC-4337 en Avalanche Fuji cuyo servicio
      de patrocinio consulta las attestations de KUMPLY antes de aprobar el gas; después, el paymaster on-chain verifica
      esa aprobación. En una demo en vivo, su wallet de control fue rechazada mientras no tenía attestation y fue
      patrocinada en cuanto se le emitió una attestation Tier 5. Verificable en Snowtrace:
      <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70">UserOperation patrocinada de la wallet atestada</a>,
      <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa">attestation Tier 5 emitida a la wallet de control</a> y
      <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1">UserOperation patrocinada de la wallet de control</a>. El 2 de octubre de 2026, 0xgasless destacó públicamente a KUMPLY en X
      como un equipo al que apoya con su infraestructura de patrocinio de gas (<a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">publicación de 0xgasless en X</a>).
      0xgasless ya documenta el carril en la sección Partners de su propio sitio de documentación: <a href="https://docs.0xgasless.com/partners/" target="_blank" rel="noopener noreferrer">resumen</a>,
      <a href="https://docs.0xgasless.com/partners/kumply/quickstart/" target="_blank" rel="noopener noreferrer">guía rápida</a>, <a href="https://docs.0xgasless.com/partners/kumply/how-it-works/" target="_blank" rel="noopener noreferrer">cómo decide el carril</a> y
      <a href="https://docs.0xgasless.com/partners/kumply/reference/" target="_blank" rel="noopener noreferrer">referencia</a>, solo en Fuji (revisado el 1 de diciembre de 2026).
      Piloto técnico en testnet con attestations de demo; todavía sin uso en mainnet.</p>
    <div class="grid cols-3">
      <div class="cell">
        <h3>Presión regulatoria</h3>
        <p>Bajo LFPDPPP, cada parte que decide recabar y guardar documentos de identidad asume sus propias obligaciones sobre ellos. Las attestations ponen la
        <em>prueba</em> on-chain y dejan los <em>documentos</em> con un solo procesador independiente - la exposición deja de duplicarse.</p>
      </div>
      <div class="cell">
        <h3>El estándar institucional, a escala</h3>
        <p>Tokeny, la empresa que creó ERC-3643, reporta <strong><a href="https://tokeny.com/erc3643/" target="_blank" rel="noopener noreferrer">más de $28B en activos tokenizados</a></strong> con él.
        El presidente de la SEC lo nombró en <a href="https://www.sec.gov/newsroom/speeches-statements/atkins-digital-finance-revolution-073125" target="_blank" rel="noopener noreferrer">un discurso de julio de 2025</a> como ejemplo de estándar con cumplimiento integrado, DTCC lo cuenta entre
        <a href="https://www.ledgerinsights.com/dtcc-joins-rwa-tokenization-body-erc3643/" target="_blank" rel="noopener noreferrer">los principales estándares que soporta ComposerX</a>, y hay <a href="https://www.erc3643.org/news/iso-standardization-initiative-for-the-t-rex-erc-3643-permissioned-tokens" target="_blank" rel="noopener noreferrer">una propuesta para llevarlo a ISO</a>. Su arquitectura se parece a la nuestra: un registro de identidad on-chain,
        claims verificados, emisores confiables, y un check de compliance antes de cada transferencia.</p>
      </div>
      <div class="cell">
        <h3>Avalanche ya es donde van las instituciones</h3>
        <p>Las <a href="https://www.avax.network/about/blog/avalanche-launches-evergreen-for-institutional-blockchain-deployments" target="_blank" rel="noopener noreferrer">L1 Evergreen</a> de Avalanche se lanzaron para que las instituciones controlen quién usa y quién valida una cadena.
        Franklin Templeton llevó <a href="https://www.avax.network/about/blog/franklin-templeton-launches-tokenized-money-market-fund-benji-avalanche" target="_blank" rel="noopener noreferrer">su fondo de mercado de dinero tokenizado</a> a Avalanche en 2024, y Securitize tokenizó ahí
        <a href="https://www.ledgerinsights.com/kkr-fund-tokenized-avalanche-public-blockchain/" target="_blank" rel="noopener noreferrer">una participación en un fondo de KKR</a> en 2022. Nuestra L1 está diseñada para exigir una attestation KYB a cada validador
        en código de contrato; está registrada en Fuji y todavía sin activar.</p>
      </div>
      <div class="cell">
        <h3>Señal del ecosistema</h3>
        <p>El <a href="https://build.avax.network/events/8a8ee2e9-d91d-4087-adba-c1221b72e407" target="_blank" rel="noopener noreferrer">Hackathon LatAm Institucional</a> de Avalanche (mayo 2026) se construyó alrededor de retos de empresas financieras de la
        región, con sesiones sobre los de Arkangeles y Bankaool. El ecosistema está activamente buscando rutas de despliegue institucional para esta región - esa señal de
        demanda es de Avalanche, no algo que nosotros podamos reclamar.</p>
      </div>
      <div class="cell">
        <h3>Lo que la respuesta líder no puede hacer</h3>
        <p>Algunos de los ecosistemas L2 más grandes ya lanzaron identidad on-chain que prueba unicidad
        a partir de una cuenta social o de exchange. Ninguna contraparte regulada puede aceptar eso como KYC: sin documento, sin
        entidad legal detrás, sin expiración, sin revocación. El hueco que deja es exactamente el nuestro, y es la mitad más difícil.</p>
      </div>
      <div class="cell">
        <h3>El costo del status quo</h3>
        <p>El KYC por dApp recobra la misma verificación para el mismo usuario en cada protocolo que toca. El costo unitario
        es conocible y se repite. Esa repetición es el mercado.</p>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      <strong>Cabeza de playa:</strong> bancos digitales y fintechs mexicanas, alcanzados a través de la comunidad LatAm de Avalanche.
      <strong>Expansión:</strong> Colombia, Brasil, Chile, con definiciones de tier multi-jurisdicción planeadas para 2027.
      Cada institución que confía en una attestation de KUMPLY reduce el costo de onboarding para la siguiente.
    </p>
  </section>

  <!-- 10 · Equipo -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Equipo</span>
      <span class="slide-num">10 / 12</span>
    </div>
    <h2>Dos builders que envían código cada semana.</h2>
    <div class="grid cols-2">
      <div class="cell founder-cell">
        <img class="avatar" src="/pitch-giovanny.jpg" alt="Giovanny Amador" width="56" height="56" />
        <div class="founder-info">
          <h3>Giovanny Amador - Engineering Lead</h3>
          <p>Contratos, L1, SDK, infraestructura. Member de Avalanche Team1 LatAm (T1-040-127), Collaborator desde julio de 2026. También ganador de hackathons fuera de Avalanche - ETH Uruguay 2025, 1er lugar en ETH Mexico Monterrey (track Creator Economies), 3er lugar en el track Innovation de Arbitrum.
            <a href="https://github.com/Eras256">github.com/Eras256</a> · <a href="https://x.com/vaiossx">@vaiossx</a></p>
        </div>
      </div>
      <div class="cell founder-cell">
        <img class="avatar" src="/pitch-monserrat.jpg" alt="Monserrat Mendoza" width="56" height="56" />
        <div class="founder-info">
          <h3>Monserrat Mendoza - Dev Lead</h3>
          <p>Desarrolladora Frontend UX/UI y Backend. Member de Avalanche Team1 LatAm (T1-040-314), Collaborator desde julio de 2026. También ganadora de hackathons fuera de Avalanche - ETH Uruguay 2025.
            <a href="https://github.com/M0nsxx">github.com/M0nsxx</a> · <a href="https://x.com/smithserrat">@smithserrat</a></p>
        </div>
      </div>
    </div>
    <p class="lede" style="margin-top: 1.5rem;">
      Activos en la comunidad LatAm de Team1 - presentaron KUMPLY en una llamada semanal de Team1, y enviaron dos builds
      adicionales de Avalanche en un solo fin de semana (una app de boletos de museo con blockchain invisible y una demo de
      trazabilidad agrícola), compartidos con la comunidad. Corrieron un workshop técnico en vivo sobre KYA aprobado
      por Team1 el 24 de septiembre de 2026 - 13 attestations on-chain emitidas la noche del workshop, más 5 emitidas después a las primeras personas que respondieron un formulario de seguimiento abierto (testnet Fuji, flujo de demo sin verificación de identidad;
      detalle en la diapositiva 9).
      El piloto con 0xgasless se presentó después en el livestream de Team1 LatAm Los Doritos (30 de septiembre de 2026).
      <strong>Construir en Avalanche es lo que hacemos, con o sin grant.</strong>
    </p>
    <p class="note" style="margin-top: 1rem;"><strong>Reconocidos por Team1, a nivel global:</strong> el 4 de
      noviembre de 2026, Team1 nombró a ambos founders por nombre en una llamada semanal global (no limitada al
      chapter LatAm), con una diapositiva dedicada: "They are building in the Avalanche ecosystem and have shown
      great commitment to Team1 LATAM. They are very collaborative and make an excellent team together, always
      supporting each other on every project. They join all our meetings, share ideas, and bring new
      perspectives to the community. They also post regularly about Avalanche, helping more people learn about
      the ecosystem and stay connected. Their energy and teamwork make our community stronger." (cita original
      en inglés, el idioma de la llamada). Nota completa y captura: <a href="https://kumply.xyz/blog/team1-global-weekly-recognition" target="_blank" rel="noopener noreferrer">kumply.xyz/blog/team1-global-weekly-recognition</a>.</p>
    <p class="note" style="margin-top: 1rem;"><strong>Bus factor, dicho sin rodeos:</strong> la mayoría del código enviado
      sigue pasando hoy por un solo founder (Giovanny - cada commit atribuible a él, verificable en el historial
      público del repo). Monserrat revisa y mergea: al 24 de diciembre de 2026, 63 de los 107 pull requests mergeados se mergearon desde su cuenta,
      y un merge a main necesita la aprobación de alguien que no sea el autor. En código lleva un fix (<a href="https://github.com/kumplyprotocol/Kumply/commit/49177e0ade1c673e0267a8686f54f10b585c05ff" target="_blank" rel="noopener noreferrer">commit <code>49177e0</code></a>, validación de
      dirección antes de <code>readContract</code>) y tiene un <a href="https://github.com/kumplyprotocol/Kumply/pull/112" target="_blank" rel="noopener noreferrer">rediseño de la página principal</a> en revisión. O sea: revisar y mergear ya no depende de una sola persona; escribir el código, en su mayoría, sí. Una persona externa al equipo también tiene tres pull requests fusionados, cada uno cerrando un "good first issue": <a href="https://github.com/kumplyprotocol/Kumply/pull/24" target="_blank" rel="noopener noreferrer">un fix de ESLint</a>, <a href="https://github.com/kumplyprotocol/Kumply/pull/25" target="_blank" rel="noopener noreferrer">la eliminación de un archivo de configuración y una imagen sin uso</a> y un helper puro <code>meetsTierRequirement()</code> en el SDK, con pruebas, que respeta la regla de tiers (<a href="https://github.com/kumplyprotocol/Kumply/pull/26" target="_blank" rel="noopener noreferrer">PR #26</a>). Es una persona contribuidora externa con tres PRs, no una comunidad de contribuidores.</p>
  </section>

  <!-- 11 · Roadmap y fondos -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">Roadmap y uso de fondos</span>
      <span class="slide-num">11 / 12</span>
    </div>
    <h2>Cada dólar mapea a un milestone verificable.</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Milestone</th><th>Entregable</th><th>Semanas</th><th>Presupuesto</th></tr></thead>
        <tbody>
          <tr><td>M0</td><td>Validación de demanda - 5 entrevistas estructuradas con operadores de L1 de Avalanche, plataformas de pago y proveedores de KYC sirviendo a LatAm. Entregable: un documento de hallazgos publicado con citas atribuibles, más 2 integradores piloto confirmados (builders/startups de Avalanche, no necesariamente instituciones reguladas) o una decisión documentada de re-enfocar el ICP. Corre haya o no grant, y no es un gate de desembolso - M1 arranca en paralelo en la semana 1</td><td class="num">1–2</td><td class="num">$0</td></tr>
          <tr><td>M1</td><td>Hardening de seguridad y calidad de AttestationStore + ComplianceGate: análisis estático (Slither/Aderyn), suite de fuzz + invariant tests, cobertura ampliada de edge cases, detección de fallos y alertas en el path de emisión, y un threat-model report publicado - hallazgos corregidos, todo en el repo</td><td class="num">1–3</td><td class="num">$2,000</td></tr>
          <tr><td>M2</td><td>Entidad legal mexicana incorporada (prerrequisito duro: el tier de producción de Sumsub lo requiere), luego activación de producción de Sumsub y las primeras attestations KYC reales emitidas on-chain de punta a punta. Incluye una reserva acotada para el aprovisionamiento de KYB Tier-4, del que depende el gating de validadores de M4</td><td class="num">2–6</td><td class="num">$3,000</td></tr>
          <tr><td>M3</td><td>Activación de comisiones de emisión en Mainnet C-Chain (las lecturas siguen gratis) - la capa de lectura gratis ya está en vivo y verificada en mainnet (autofinanciada); este milestone agrega una opinión legal fintech mexicana por escrito, registro de marca ante el IMPI, migra admin/treasury a operación con cold-key, activa comisiones tras el hardening, y libera el release del SDK para mainnet en npm</td><td class="num">6–9</td><td class="num">$2,000</td></tr>
          <tr><td>M4</td><td>Activación de validador de la L1 de KUMPLY en Fuji; integración de ICM para lecturas de attestation cross-L1; 2 integraciones piloto generando actividad en mainnet</td><td class="num">9–12</td><td class="num">$3,000</td></tr>
        </tbody>
      </table>
    </div>
    <p class="note"><strong>M0 ya está produciendo señal, no solo planes.</strong> Un integrador externo,
      0xgasless, ya corrió un piloto técnico (ver la actualización del 30 de septiembre en la diapositiva 9). Una conversación temprana distinta -
      con quien fundó una plataforma de pagos agénticos multi-chain, en vivo en Avalanche entre otras redes - cerró con un claro
      "todavía no": sin fondos reales en juego hoy, revisar cuando terceros puedan publicar agentes pagados en la
      plataforma. Eso en sí es un hallazgo real de M0, no un tropiezo. Lo que falta al 24 de diciembre de 2026: el documento de hallazgos no se
      ha publicado y uno de los dos integradores piloto está por confirmarse. Las semanas de la tabla se cuentan desde la aprobación.</p>
    <p class="note"><strong>Actualización, 24 de diciembre de 2026: parte de M3 ya está hecha, con fondos propios.</strong> El 22 de diciembre el admin de los
      dos contratos de mainnet pasó de una sola llave a una <a href="https://snowtrace.io/address/0xc57b3A291e84FA0274d5A037836E7641AEe6dB50" target="_blank" rel="noopener noreferrer">Safe que necesita 2 de 3 firmas</a>, y
      <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> en npm ya apunta a los
      <a href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596" target="_blank" rel="noopener noreferrer">contratos actuales de mainnet</a>. Lo que M3 todavía tiene que entregar: la opinión legal por escrito, el registro de marca ante el
      IMPI, la configuración de treasury y encender la comisión de emisión. Lo decimos para que puedas pesar M3 con los hechos de hoy.</p>
    <p class="note"><strong>M1 no es teórico - aquí hay uno que encontramos mientras preparábamos esta aplicación.</strong>
      Una verificación de identidad aprobada no logró producir su credencial on-chain. La causa: el RPC público de Fuji
      devolvió intermitentemente una estimación de gas de ~9.3&times;10<sup>15</sup>, muy por encima del límite de bloque, así que la emisión revirtió
      <em>después</em> de que el usuario ya había pasado la verificación. Se corrigió fijando el gas en el path de emisión. El defecto real
      no fue la mala estimación - fue que el fallo era <strong>silencioso</strong>. Ese es exactamente el tipo de trabajo que
      financia M1: no solo análisis estático, sino detección y alertas para que una attestation perdida aparezca de inmediato
      en vez de parecer un spinner colgado.</p>
    <p class="note"><strong>A dónde va realmente el dinero.</strong> M0 no cuesta nada salvo secuenciación - es lo primero que
      hacemos, porque la parte más débil de esta aplicación es la demanda no comprobada y preferimos resolverla en la semana dos
      que descubrirla en el mes seis. Todo lo que sigue son costos duros, desglosados contra las
      <strong>tarifas publicadas de Sumsub (revisadas el 24 de diciembre de 2026)</strong>: Basic es $149/mes mínimo a $1.35 por
      verificación, Compliance $299/mes a $1.85. <strong>Los $3,000 de M2 se desglosan en ~$900 para seis meses de Sumsub
      Basic, ~$1,000 para incorporar la entidad mexicana, y ~$1,100 acotados contra la cotización pendiente de Enterprise
      para KYB Tier-4.</strong> Esa reserva es deliberada, no relleno: KYB es el gate para el registro de validadores, así que
      M4 no se puede entregar tal como está diseñado si el aprovisionamiento de Tier-4 no está financiado - y el precio de Enterprise
      es la única línea que genuinamente no podemos pronosticar. Si la cotización sale más baja, el saldo pasa al trabajo de
      seguridad de M1, con tu aprobación; si sale más alta, re-acotamos el alcance en vez de sobrepasarnos. A nuestro volumen, el piso mensual
      de Basic ya cubre ~110 verificaciones, así que no hace falta una línea aparte por consulta.
      Empezamos en Basic y no en Compliance a propósito: la diferencia es la revisión antilavado. Si a KUMPLY le aplica
      alguna obligación antilavado es parte de la opinión legal por escrito de M3; mientras tanto, subimos de plan el mes en que un cliente lo pida, no antes. Seis meses de
      runway, no doce, porque este es un programa de doce semanas y preferimos poner ese dinero en seguridad que prepagar una
      suscripción para un producto que todavía está probando demanda. El KYB Tier-4 es <strong>solo Enterprise y se cotiza
      por cliente; esa cotización está pendiente</strong>, y re-acotaremos contra ella en vez de rellenar ahora.
      A diferencia de los costos recurrentes de verificación de identidad y hardening que este grant está diseñado
      para cubrir, los $1,000 de incorporación en M2 son un gasto único que podemos autofinanciar si hace falta -
      saldría de runway que preferiríamos usar en otra cosa, retrasando gasto no crítico, no bloqueando el milestone.
      M3 cubre la opinión legal fintech mexicana por escrito, el registro de marca ante el IMPI, y la configuración
      de treasury con cold-key antes de activar cualquier comisión. Si la opinión legal o el registro de marca ante
      el IMPI resultan no ser elegibles para el grant, esa porción de M3 se reasigna a extender el alcance de
      seguridad de M1 - el milestone se sigue entregando, solo con más hardening y menos papeleo. <strong>M4</strong> cubre un año de hosting dedicado del nodo
      validador junto con el trabajo de ICM y dos integraciones piloto.
      <strong>M1 es $2,000</strong>, más que nuestro primer borrador, porque su alcance creció: además del tooling open-source
      (Slither, Aderyn, fuzzing) y el threat model publicado, ahora financia detección y alertas de fallos en el
      path de emisión - el hueco que expuso el incidente de arriba.</p>
    <p class="note"><strong>Diseñado para discreción.</strong> Los milestones están acotados de forma independiente, así que el plan se degrada con gracia
      si se financia por debajo del pedido completo: <strong>$5,000</strong> entrega M1–M2 (contratos endurecidos, entidad incorporada, verificaciones
      reales de producción), <strong>$7,000</strong> agrega activación de comisiones en mainnet y la opinión legal, y el
      <strong>$10,000</strong> completo completa la activación de la L1 e integraciones piloto. Nota dónde el dinero <em>no</em> se
      concentra: los costos del proveedor de verificación de identidad son aproximadamente el <strong>20% del pedido total</strong>, y más de la mitad
      de eso es la reserva de KYB, que pasa a trabajo de seguridad si no hace falta. El resto es
      trabajo de seguridad, una entidad legal y su opinión, e infraestructura que mantiene corriendo una L1 de compliance. Lo que este
      presupuesto deliberadamente
      <strong>no</strong> incluye: una auditoría formal de terceros del gestor de validadores de la L1,
      acotada para financiamiento de Retro9000 / Accelerator una vez que el uso en mainnet demuestre demanda. Nada de lo que financia este grant
      pone fondos de usuarios bajo custodia en mainnet. <strong>Ya enviado y autofinanciado antes de esta aplicación</strong> - y no
      facturado a ella: el lanzamiento en Mainnet C-Chain del núcleo no-custodial (verificado en Snowtrace), la suite completa de tests con CI,
      el SDK publicado en npm, y el dashboard/demo en vivo en kumply.xyz.</p>
    <p class="note"><strong>También autofinanciado antes de esta aplicación: una revisión nuestra contra el código fuente real de Avalanche, no solo la documentación.</strong> No es una auditoría de terceros.
      Revisar KumplyValidatorSetManager directamente contra ava-labs/icm-contracts encontró un bug crítico en nuestro propio contrato que hubiera
      bloqueado permanentemente la activación de la L1 - corregido, redesplegado, y re-verificado en Fuji. El mismo proceso reportó 3 bugs
      reales de documentación en el paquete comunitario AVAXSKILLS
      (<a href="https://github.com/Ayomisco/avaxskills/issues/2" target="_blank" rel="noopener noreferrer">#2</a>,
      <a href="https://github.com/Ayomisco/avaxskills/issues/3" target="_blank" rel="noopener noreferrer">#3</a>,
      <a href="https://github.com/Ayomisco/avaxskills/issues/4" target="_blank" rel="noopener noreferrer">#4</a>,
      más 2 comentarios adicionales sobre el mismo tipo de bug), y fue más allá: ahora hay 3 pull requests abiertos
      contra AVAXSKILLS, corrigiendo los comandos de CLI y la clave de genesis incorrectos que esas issues marcaron,
      con un diff real, no solo el reporte
      (<a href="https://github.com/Ayomisco/avaxskills/pull/5" target="_blank" rel="noopener noreferrer">#5</a>,
      <a href="https://github.com/Ayomisco/avaxskills/pull/6" target="_blank" rel="noopener noreferrer">#6</a>,
      <a href="https://github.com/Ayomisco/avaxskills/pull/7" target="_blank" rel="noopener noreferrer">#7</a>,
      ninguno mergeado al 24 de diciembre de 2026). Reporte completo:
      <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a>.</p>
  </section>

  <!-- 12 · La solicitud -->
  <section class="slide">
    <div class="slide-head">
      <span class="eyebrow">La solicitud</span>
      <span class="slide-num">12 / 12</span>
    </div>
    <h2>Financia el puente de beta a producción.</h2>
    <p class="lede"><strong>Pedimos $10,000 para 12 semanas, pagados por milestone:</strong> M1 $2,000, M2 $3,000, M3 $2,000 y M4 $3,000. M0 no cuesta nada.</p>
    <p class="lede" style="margin-top: 1rem;">
      KUMPLY ya está construido, probado, y en vivo en Mainnet C-Chain como beta gratuita de solo lectura - eso lo
      enviamos nosotros mismos. Dos cosas separan esta beta de las verificaciones reales de producción, y un equipo de dos personas autofinanciado no puede pagar ambas por su cuenta: <strong>los costos de verificación de identidad en producción</strong>
      y un <strong>proceso disciplinado de hardening de seguridad</strong> antes de que las comisiones se activen en el núcleo de mainnet. Esos son los primeros $5,000 (M1 y M2). El resto paga la opinión legal,
      la marca y la activación de comisiones (M3), y después la activación de la L1, ICM y dos integraciones piloto (M4).
    </p>
    <div class="grid cols-2">
      <div class="cell">
        <h3>Giovanny Amador - Engineering Lead</h3>
        <p>Discord <code>Vaiosx</code> · Telegram <a href="https://t.me/Vaiosx">@Vaiosx</a> · X <a href="https://x.com/vaiossx">@vaiossx</a></p>
      </div>
      <div class="cell">
        <h3>Monserrat Mendoza - Dev Lead</h3>
        <p>Discord <code>gazzystrycker</code> · Telegram <a href="https://t.me/M0nsxx">@M0nsxx</a> · X <a href="https://x.com/smithserrat">@smithserrat</a></p>
      </div>
    </div>
    <div class="footer-links">
      <a href="https://kumply.xyz">kumply.xyz</a>
      <a href="https://discord.gg/fuSpmPa9dc">Discord</a>
      <a href="https://t.me/+1X7jBa3Avb84NWU5">Telegram</a>
      <a href="https://x.com/kumplyavax">X</a>
      <a href="mailto:hello@kumply.xyz">hello@kumply.xyz</a>
      <a href="https://kumply.xyz/demo">Demo en vivo</a>
      <a href="https://kumply.xyz/verify">Flujo de verificación</a>
      <a href="https://kumply.xyz/check">Revisar una wallet</a>
      <a href="https://github.com/kumplyprotocol/Kumply">GitHub</a>
      <a href="https://www.npmjs.com/package/@kumply/sdk">@kumply/sdk</a>
      <a href="https://www.npmjs.com/package/@kumply/cli">@kumply/cli</a>
      <a href="https://www.npmjs.com/package/@kumply/mcp">@kumply/mcp</a>
      <a href="https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply">MCP Registry</a>
      <a href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596">Snowtrace</a>
    </div>
    <p class="legal">
      Las marcas AVALANCHE® y AVAX® son propiedad de Ava Labs, Inc. KUMPLY es un proyecto independiente -
      no avalado, patrocinado, ni afiliado con Ava Labs, Inc. ni con la Avalanche Foundation.
      Los contratos principales viven en Avalanche Mainnet C-Chain (beta de solo lectura, comisiones en cero) y Fuji Testnet.
      Las verificaciones automatizadas de identidad siguen en el tier sandbox de Sumsub; todavía no para verificaciones de producción.
    </p>
  </section>

</div>
`;
