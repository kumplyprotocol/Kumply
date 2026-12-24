// KUMPLY Blog — post registry. Each post carries EN and ES content side by
// side (not machine-translated at request time) so both locales get the
// same editorial quality. Add new posts to BLOG_POSTS; the index and
// [slug] routes read from here.

export interface BlogPost {
  slug: string;
  date: string; // ISO 8601
  author: { name: string; role: { en: string; es: string } };
  readMinutes: number;
  category?: string; // fixed label, same in both locales (e.g. "AVALANCHE NEWS")
  title: { en: string; es: string };
  excerpt: { en: string; es: string };
  bodyHtml: { en: string; es: string };
  // True when bodyHtml embeds a Luma checkout button (a[data-luma-action="checkout"]).
  // The widget's own <script> tag can't just be pasted into bodyHtml — a <script>
  // inside dangerouslySetInnerHTML never executes (standard innerHTML behavior,
  // not a React bug) - the [slug]/page.tsx loads it via next/script instead, only
  // when this flag is set, so other posts never pay for the third-party script.
  hasLumaCheckout?: boolean;
  // Path (under /public) of a real photo to use as the link-preview (OG/Twitter
  // card) background instead of the generated title card. opengraph-image.tsx
  // overlays the usual KUMPLY branding + title on top of it. Omit for the
  // default generated card.
  ogImage?: string;
  // Path (under /public) of a finished 1200x630 PNG link-preview card, in
  // English, served as-is for both locales: no overlay, no generated title.
  // Takes precedence over ogImage. Every new post should ship one; the HTML
  // source for each card lives in docs/og-cards/.
  ogCard?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "post-quantum-signatures-avalanche-ml-dsa-precompile",
    date: "2026-12-07",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 4,
    category: "DEEP DIVE",
    ogCard: "/images/blog/post-quantum-signatures-avalanche-ml-dsa-precompile-og.png",
    title: {
      en: "We Ran KUMPLY's Post-Quantum Signatures Through Ava Labs' Proposed ML-DSA Precompile",
      es: "Pasamos las firmas post-cuánticas de KUMPLY por el precompile ML-DSA que propone Ava Labs",
    },
    excerpt: {
      en: "On December 7 Ava Labs published a proof of concept for native ML-DSA verification in the EVM. KUMPLY already co-signs its Fuji attestations with ML-DSA-65, so we ran a real signature through both proposed designs. It verified with no changes, and on December 14 the author merged our signature into the precompile's test suite. Fuji only, demo attestation, nothing on-chain yet.",
      es: "El 7 de diciembre Ava Labs publicó una prueba de concepto de verificación nativa de ML-DSA en el EVM. KUMPLY ya firma sus atestaciones en Fuji con ML-DSA-65, así que pasamos una firma real por los dos diseños propuestos. Verificó sin cambios, y el 14 de diciembre el autor mergeó nuestra firma a la suite de pruebas del precompile. Solo Fuji, atestación de demo, todavía nada on-chain.",
    },
    bodyHtml: {
      en: `
<p>On December 7, 2026, Ava Labs <a href="https://www.avalanche.com/about/blog/avalanche-publishes-working-proof-of-concept-post-quantum-signature-verification" target="_blank" rel="noopener noreferrer">published</a> a "working proof of concept for native post-quantum signature verification within the EVM": a precompile for ML-DSA, the signature scheme NIST standardized as <a href="https://csrc.nist.gov/pubs/fips/204/final" target="_blank" rel="noopener noreferrer">FIPS 204</a>. The code is a draft pull request, <a href="https://github.com/ava-labs/libevm/pull/329" target="_blank" rel="noopener noreferrer">ava-labs/libevm#329</a>, and the post ends by asking for the community's feedback there.</p>

<p>Two days earlier, KUMPLY's Fuji issuer had started co-signing attestations with ML-DSA-65. So we did the obvious test: we took one of those real signatures and ran it through the proposed precompile. It verified with no changes. This post covers what KUMPLY signs, how we tested it, what the author of the pull request answered, and what this does not mean yet.</p>

<h2>What KUMPLY already signs</h2>

<p>A KUMPLY attestation says that an address passed a verification level. On-chain, the record holds only the address, the tier, its dates and the verifier. No name, ID number or documents. Since December 5, KUMPLY's issuer on Avalanche Fuji can also sign that record with ML-DSA-65, and the attestation we tested carries that signature:</p>

<ul>
<li>The signed statement is <code>kumply-attest-v1:</code> followed by the SHA-256 of the record's fields (chain, AttestationStore, address, tier, issue date, expiry, verifier). For our test it is 81 bytes.</li>
<li>The scheme is pure ML-DSA-65 with an empty context, produced by <a href="https://github.com/paulmillr/noble-post-quantum" target="_blank" rel="noopener noreferrer">@noble/post-quantum</a> 0.7.1 inside <a href="https://www.npmjs.com/package/@kumply/sdk/v/1.7.0" target="_blank" rel="noopener noreferrer">@kumply/sdk 1.7.0</a>, in TypeScript.</li>
<li>The signature is published on Fuji through <a href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87" target="_blank" rel="noopener noreferrer">PqKeyRegistry</a>, where each issuer registers a key before signing and only its first key counts.</li>
<li>Today the check runs off-chain: in the SDK, with <code>checkPqAttestation(address, bundle)</code>, or in your browser at <a href="/check">kumply.xyz/check</a>. Avalanche C-Chain has no native ML-DSA verification, so no contract can check it yet.</li>
</ul>

<p>This protects the attestation record: who issued it and what it says. It does not protect wallets or transactions, which still sign with secp256k1.</p>

<h2>The test</h2>

<p>We used a demo attestation on Fuji, with no identity verification behind it. Its signature was published in <a href="https://testnet.snowtrace.io/tx/0x371ba0eda352e72c527eebf201d81d19da725ca16cb0dd02825a72a36759b68f" target="_blank" rel="noopener noreferrer">this transaction</a>. We read the record and the signature back from the chain, rebuilt the statement, and checked it with noble first. Then we ran it through both designs in the pull request:</p>

<ul>
<li><strong>The pull request's design</strong> (commit 8fd2065), which verifies with the Go library filippo.io/mldsa, inside a real EVM with the same test harness the pull request uses. With the public key passed in the call: valid. With the key stored first and referenced by address: valid.</li>
<li><strong>The alternative design</strong>, <code>x/mldsaevm</code> on the branch <code>arr4n/mldsa-precompile-pk-coupled-erc1271</code> (commit 0746554). It is a stateless precompile that uses Go's standard <code>crypto/mldsa</code>. With the input built as its README describes: valid.</li>
</ul>

<p>In both, flipping one bit of the signature or changing the context made the check fail, as it should. We ran everything with Go 1.27.4. A signature produced in TypeScript verified in two Go implementations without any adapter.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 430" width="100%" role="img" aria-label="Diagram: KUMPLY's attestation record on Fuji is turned into the statement kumply-attest-v1 plus a SHA-256. The issuer signs it with ML-DSA-65 using noble in TypeScript and publishes the signature in PqKeyRegistry. Today the signature is checked off-chain, in the SDK or at kumply.xyz/check. In our test, the same signature verified with no changes in both designs of Ava Labs' proposed precompile, written in Go.">
<rect x="180" y="15" width="340" height="66" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="42" font-size="14" font-weight="800" fill="var(--text-primary)">Attestation record (Fuji)</text>
<text x="198" y="63" font-size="11" fill="var(--text-tertiary)">address, tier, dates, verifier. No documents</text>
<rect x="180" y="113" width="340" height="62" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="138" font-size="13" font-weight="800" fill="var(--text-primary)">Statement</text>
<text x="198" y="159" font-family="'Fira Code', Consolas, monospace" font-size="12" fill="var(--text-tertiary)">kumply-attest-v1:&lt;sha256&gt;</text>
<rect x="180" y="207" width="340" height="66" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="198" y="234" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">ML-DSA-65 signature</text>
<text x="198" y="255" font-size="11" fill="var(--text-tertiary)">noble, TypeScript. Published in PqKeyRegistry</text>
<rect x="20" y="320" width="300" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="347" font-size="13" font-weight="800" fill="var(--text-primary)">Today: checked off-chain</text>
<text x="38" y="368" font-size="11" fill="var(--text-tertiary)">SDK checkPqAttestation</text>
<text x="38" y="386" font-size="11" fill="var(--text-tertiary)">or kumply.xyz/check in the browser</text>
<rect x="380" y="320" width="300" height="80" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="398" y="347" font-size="13" font-weight="800" fill="var(--accent)">Our test: precompile PoC</text>
<text x="398" y="368" font-size="11" fill="var(--text-tertiary)">both proposed designs, in Go</text>
<text x="398" y="386" font-size="11" fill="var(--text-tertiary)">valid, no changes</text>
<path d="M350 81 L350 111" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow1-en)"/>
<path d="M350 175 L350 205" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow2-en)"/>
<path d="M290 273 L190 318" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow3-en)"/>
<path d="M410 273 L510 318" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow4-en)"/>
<defs>
<marker id="pqprec-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow3-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow4-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>We posted the results <a href="https://github.com/ava-labs/libevm/pull/329#issuecomment-7493664852" target="_blank" rel="noopener noreferrer">on the pull request</a>, with the test vector and both tests in a <a href="https://gist.github.com/Eras256/f7e8f8e3c9dffc8b4f82282eb2502e20/e761c946d13476cdc042d147b4599aa3fbd5670b" target="_blank" rel="noopener noreferrer">public gist</a>, so anyone can rerun them.</p>

<h2>What the author answered</h2>

<p><a href="https://github.com/ARR4N" target="_blank" rel="noopener noreferrer">Arran Schlosberg</a>, Head of Engineering at Ava Labs and the author of the pull request, replied the same day that the cross-implementation data point "absolutely is" useful. He also wrote that the alternative design "will definitely replace this PR's and will probably be the production candidate", that he will add a test harness for arbitrary test vectors, and that he "will gladly accept a PR adding your data". We will open that pull request once the harness exists.</p>

<p><strong>Update, December 14, 2026.</strong> The harness landed and we sent the pull request: <a href="https://github.com/ava-labs/libevm/pull/335" target="_blank" rel="noopener noreferrer">ava-labs/libevm #335</a> adds two signatures made with <code>@noble/post-quantum</code>, our TypeScript library, to the test vectors of the alternative design. One of them is the real Fuji signature from this post. Arran <a href="https://github.com/ava-labs/libevm/pull/335#issuecomment-7702891959" target="_blank" rel="noopener noreferrer">wrote</a>: "I'm really glad to see that it works with an independent code base." He asked us to inline them in the test file; we did, and he approved and merged it the same day. The merged file labels it "A KUMPLY attestation signature published on Avalanche Fuji". It is on his work branch, <code>arr4n/mldsa-precompile-pk-coupled-erc1271</code>, not on libevm's main branch: it gets there only if the precompile does.</p>

<p><strong>Update, December 22, 2026.</strong> This post is about the signature on the record. We also tested who is allowed to issue it. <a href="https://quill.avalanche.com" target="_blank" rel="noopener noreferrer">Quill</a> is Ava Labs' post-quantum signing for Safe multisig wallets, and it runs on its own test L1. There we deployed our <code>AttestationStore</code> contract, unchanged, and put a Safe in charge of it. That Safe needs two signatures: an ordinary one and an ML-DSA-87 one. It <a href="https://explorer.quill.avalanche.com/tx/0x9cd4e3a310104c3503dd7384a9020b960229cb500e373d230429da93d355451a" target="_blank" rel="noopener noreferrer">issued an attestation</a> and then revoked it. When we simulated the same call without the ML-DSA signature, or with one byte of it changed, the Safe refused it.</p>

<p>It is our own test, with a random address as the subject, and Ava Labs did not take part. Our contracts on C-Chain and Fuji are not run this way today, and C-Chain has no native ML-DSA verification yet. The transactions and a read-only check that anyone can run are <a href="https://github.com/kumplyprotocol/Kumply/tree/main/examples/quill-safe" target="_blank" rel="noopener noreferrer">in our repo</a>.</p>

<p>On X, <a href="https://x.com/kumplyavax/status/2130023148200538384" target="_blank" rel="noopener noreferrer">@avax reposted our post</a> about the test on December 7, 2026.</p>

<figure class="blog-diagram">
<img src="/images/blog/post-quantum-signatures-avalanche-ml-dsa-precompile-avax-repost.png" alt="Screenshot of X: the Avalanche account (@avax) reposted a post by KUMPLY (@kumplyavax) that quotes Avalanche's announcement of the post-quantum proof of concept and says KUMPLY's live ML-DSA-65 signatures from Fuji verify with no changes in both proposed precompile designs." width="652" height="864" loading="lazy" style="width:100%;max-width:420px;height:auto;border-radius:12px;display:block;margin:0 auto" />
<figcaption style="text-align:center;font-size:13px;color:var(--text-tertiary);margin-top:8px">Screenshot, December 7, 2026 (X interface in Spanish).</figcaption>
</figure>

<h2>Why it matters for builders</h2>

<p>Ava Labs' CEO, Emin Gün Sirer, set out the direction on December 3 in <a href="https://x.com/el33th4xor/status/2128527396370280708" target="_blank" rel="noopener noreferrer">On Cryptography, Frontier Threats, and Avalanche</a>: on the C-Chain and other EVM-based Avalanche networks, Ava Labs will introduce precompiles "that let smart-contract wallets authenticate transactions with post-quantum cryptography". On signatures, his view is that "there is no emergency today", but that starting early is still the right call.</p>

<p>An issuer signature is only useful if it can still be checked years from now. Ava Labs' post puts it this way: the precompile would work "once enabled on the C-Chain or an EVM-based Avalanche L1". Our test says that if that happens with either design, the signatures KUMPLY already publishes would not need to be reissued or converted to be checked inside a contract.</p>

<p><em>Illustrative example, not a live integration:</em> a lending app on an Avalanche L1 that enables the precompile could, before accepting a tier 4 (business) attestation, rebuild the statement from the on-chain record and verify the issuer's ML-DSA-65 signature in the same transaction, instead of trusting an off-chain check.</p>

<h2>What this does not mean yet</h2>

<ul>
<li><strong>Nothing verifies on-chain today.</strong> The precompile is a draft proof of concept, not enabled on the C-Chain, on Fuji or on any L1. Gas costs are not set yet. The author wrote that he would "very likely force push" over the branch.</li>
<li><strong>Fuji only, demo data.</strong> Post-quantum signatures exist only on Fuji, and the attestation we used is a demo with no identity verification behind it. Nothing changes on mainnet.</li>
<li><strong>The ERC-1271 path needs a different message.</strong> In the alternative design, smart wallets would verify through a contract whose <code>isValidSignature(hash, signature)</code> checks a signature over the 32-byte hash itself. KUMPLY signs the longer <code>kumply-attest-v1:</code> statement, which verifies when calling the precompile directly, not through that path. Supporting it would mean adding a second signature over the raw hash.</li>
<li><strong>It protects the record, not your wallet.</strong> Wallets and transactions on Avalanche still use secp256k1.</li>
</ul>

<p>You can check a demo attestation and its post-quantum signature yourself at <a href="/check">kumply.xyz/check</a>.</p>

<h2>Follow along</h2>

<p>Updates on X at <a href="https://x.com/kumplyavax" target="_blank" rel="noopener noreferrer">@kumplyavax</a>, and questions in the <a href="https://t.me/+1X7jBa3Avb84NWU5" target="_blank" rel="noopener noreferrer">KUMPLY Telegram group</a>.</p>
`,
      es: `
<p>El 7 de diciembre de 2026, Ava Labs <a href="https://www.avalanche.com/about/blog/avalanche-publishes-working-proof-of-concept-post-quantum-signature-verification" target="_blank" rel="noopener noreferrer">publicó</a> una prueba de concepto funcional de verificación nativa de firmas post-cuánticas dentro del EVM: un precompile para ML-DSA, el esquema de firma que el NIST estandarizó como <a href="https://csrc.nist.gov/pubs/fips/204/final" target="_blank" rel="noopener noreferrer">FIPS 204</a>. El código es un pull request en borrador, <a href="https://github.com/ava-labs/libevm/pull/329" target="_blank" rel="noopener noreferrer">ava-labs/libevm#329</a>, y su post termina pidiendo el feedback de la comunidad ahí.</p>

<p>Dos días antes, el emisor de KUMPLY en Fuji había empezado a firmar también atestaciones con ML-DSA-65. Así que hicimos la prueba obvia: tomamos una de esas firmas reales y la pasamos por el precompile propuesto. Verificó sin cambios. Este post cuenta qué firma KUMPLY, cómo lo probamos, qué contestó el autor del pull request y qué no significa todavía.</p>

<h2>Lo que KUMPLY ya firma</h2>

<p>Una atestación de KUMPLY dice que una dirección pasó un nivel de verificación. En la cadena, el registro guarda solo la dirección, el nivel, sus fechas y el verificador. Ni nombre, ni número de identificación, ni documentos. Desde el 5 de diciembre, el emisor de KUMPLY en Avalanche Fuji también puede firmar ese registro con ML-DSA-65, y la atestación que probamos lleva esa firma:</p>

<ul>
<li>El texto firmado es <code>kumply-attest-v1:</code> seguido del SHA-256 de los campos del registro (cadena, AttestationStore, dirección, nivel, fecha de emisión, vencimiento, verificador). En nuestra prueba mide 81 bytes.</li>
<li>El esquema es ML-DSA-65 puro con contexto vacío, generado por <a href="https://github.com/paulmillr/noble-post-quantum" target="_blank" rel="noopener noreferrer">@noble/post-quantum</a> 0.7.1 dentro de <a href="https://www.npmjs.com/package/@kumply/sdk/v/1.7.0" target="_blank" rel="noopener noreferrer">@kumply/sdk 1.7.0</a>, en TypeScript.</li>
<li>La firma se publica en Fuji a través de <a href="https://testnet.snowtrace.io/address/0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87" target="_blank" rel="noopener noreferrer">PqKeyRegistry</a>, donde cada emisor registra una llave antes de firmar y solo cuenta la primera.</li>
<li>Hoy la revisión se hace fuera de la cadena: en el SDK, con <code>checkPqAttestation(address, bundle)</code>, o en tu navegador en <a href="/check">kumply.xyz/check</a>. Avalanche C-Chain no tiene verificación nativa de ML-DSA, así que ningún contrato puede revisarla todavía.</li>
</ul>

<p>Esto protege el registro de la atestación: quién la emitió y qué dice. No protege wallets ni transacciones, que siguen firmando con secp256k1.</p>

<h2>La prueba</h2>

<p>Usamos una atestación de demo en Fuji, sin verificación de identidad detrás. Su firma se publicó en <a href="https://testnet.snowtrace.io/tx/0x371ba0eda352e72c527eebf201d81d19da725ca16cb0dd02825a72a36759b68f" target="_blank" rel="noopener noreferrer">esta transacción</a>. Leímos el registro y la firma desde la cadena, reconstruimos el texto firmado y lo revisamos primero con noble. Después lo pasamos por los dos diseños del pull request:</p>

<ul>
<li><strong>El diseño del pull request</strong> (commit 8fd2065), que verifica con la librería de Go filippo.io/mldsa, dentro de un EVM real y con el mismo arnés de pruebas que usa el pull request. Con la llave pública en la llamada: válida. Con la llave guardada antes y referenciada por dirección: válida.</li>
<li><strong>El diseño alternativo</strong>, <code>x/mldsaevm</code> en la rama <code>arr4n/mldsa-precompile-pk-coupled-erc1271</code> (commit 0746554). Es un precompile sin estado que usa el <code>crypto/mldsa</code> estándar de Go. Con la entrada armada como dice su README: válida.</li>
</ul>

<p>En los dos, cambiar un bit de la firma o cambiar el contexto hizo que la revisión fallara, como debe ser. Corrimos todo con Go 1.27.4. Una firma generada en TypeScript verificó en dos implementaciones en Go sin ningún adaptador.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 430" width="100%" role="img" aria-label="Diagrama: el registro de una atestación de KUMPLY en Fuji se convierte en el texto kumply-attest-v1 más un SHA-256. El emisor lo firma con ML-DSA-65 usando noble en TypeScript y publica la firma en PqKeyRegistry. Hoy la firma se revisa fuera de la cadena, en el SDK o en kumply.xyz/check. En nuestra prueba, la misma firma verificó sin cambios en los dos diseños del precompile que propone Ava Labs, escritos en Go.">
<rect x="180" y="15" width="340" height="66" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="42" font-size="14" font-weight="800" fill="var(--text-primary)">Registro de la atestación (Fuji)</text>
<text x="198" y="63" font-size="11" fill="var(--text-tertiary)">dirección, nivel, fechas, verificador. Sin documentos</text>
<rect x="180" y="113" width="340" height="62" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="138" font-size="13" font-weight="800" fill="var(--text-primary)">Texto firmado</text>
<text x="198" y="159" font-family="'Fira Code', Consolas, monospace" font-size="12" fill="var(--text-tertiary)">kumply-attest-v1:&lt;sha256&gt;</text>
<rect x="180" y="207" width="340" height="66" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="198" y="234" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">Firma ML-DSA-65</text>
<text x="198" y="255" font-size="11" fill="var(--text-tertiary)">noble, TypeScript. Publicada en PqKeyRegistry</text>
<rect x="20" y="320" width="300" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="347" font-size="13" font-weight="800" fill="var(--text-primary)">Hoy: revisión fuera de la cadena</text>
<text x="38" y="368" font-size="11" fill="var(--text-tertiary)">SDK checkPqAttestation</text>
<text x="38" y="386" font-size="11" fill="var(--text-tertiary)">o kumply.xyz/check en el navegador</text>
<rect x="380" y="320" width="300" height="80" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="398" y="347" font-size="13" font-weight="800" fill="var(--accent)">Nuestra prueba: precompile PoC</text>
<text x="398" y="368" font-size="11" fill="var(--text-tertiary)">los dos diseños propuestos, en Go</text>
<text x="398" y="386" font-size="11" fill="var(--text-tertiary)">válida, sin cambios</text>
<path d="M350 81 L350 111" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow1-es)"/>
<path d="M350 175 L350 205" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow2-es)"/>
<path d="M290 273 L190 318" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow3-es)"/>
<path d="M410 273 L510 318" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pqprec-arrow4-es)"/>
<defs>
<marker id="pqprec-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pqprec-arrow4-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>Publicamos los resultados <a href="https://github.com/ava-labs/libevm/pull/329#issuecomment-7493664852" target="_blank" rel="noopener noreferrer">en el pull request</a>, con el vector de prueba y las dos pruebas en un <a href="https://gist.github.com/Eras256/f7e8f8e3c9dffc8b4f82282eb2502e20/e761c946d13476cdc042d147b4599aa3fbd5670b" target="_blank" rel="noopener noreferrer">gist público</a>, para que cualquiera las pueda repetir.</p>

<h2>Lo que contestó el autor</h2>

<p><a href="https://github.com/ARR4N" target="_blank" rel="noopener noreferrer">Arran Schlosberg</a>, Head of Engineering de Ava Labs y autor del pull request, contestó el mismo día que el dato de otra implementación "absolutely is" útil (sí lo es, por completo). También escribió que el diseño alternativo va a reemplazar al de ese pull request y probablemente será el candidato para producción, que va a agregar un arnés para vectores de prueba arbitrarios y que "will gladly accept a PR adding your data" (aceptará con gusto un PR que agregue nuestros datos). Vamos a abrir ese pull request en cuanto exista el arnés.</p>

<p><strong>Actualización, 14 de diciembre de 2026.</strong> El arnés llegó y mandamos el pull request: <a href="https://github.com/ava-labs/libevm/pull/335" target="_blank" rel="noopener noreferrer">ava-labs/libevm #335</a> agrega dos firmas hechas con <code>@noble/post-quantum</code>, nuestra librería en TypeScript, a los vectores de prueba del diseño alternativo. Una es la firma real de Fuji de este post. Arran <a href="https://github.com/ava-labs/libevm/pull/335#issuecomment-7702891959" target="_blank" rel="noopener noreferrer">escribió</a>: "I'm really glad to see that it works with an independent code base" (le da mucho gusto ver que funciona con una base de código independiente). Nos pidió ponerlas directo en el archivo de pruebas; lo hicimos, y la aprobó y mergeó ese mismo día. El archivo mergeado la describe como "A KUMPLY attestation signature published on Avalanche Fuji". Está en su rama de trabajo, <code>arr4n/mldsa-precompile-pk-coupled-erc1271</code>, no en la rama principal de libevm: llega ahí solo si el precompile llega.</p>

<p><strong>Actualización, 22 de diciembre de 2026.</strong> Este post trata de la firma sobre el registro. También probamos quién puede emitirlo. <a href="https://quill.avalanche.com" target="_blank" rel="noopener noreferrer">Quill</a> es la firma post-cuántica de Ava Labs para carteras multifirma de Safe, y corre en su propia L1 de pruebas. Ahí desplegamos nuestro contrato <code>AttestationStore</code>, sin cambios, y pusimos a cargo una Safe que necesita dos firmas: una común y una ML-DSA-87. Esa Safe <a href="https://explorer.quill.avalanche.com/tx/0x9cd4e3a310104c3503dd7384a9020b960229cb500e373d230429da93d355451a" target="_blank" rel="noopener noreferrer">emitió una attestation</a> y después la revocó. Cuando simulamos la misma llamada sin la firma ML-DSA, o con un byte cambiado, la Safe la rechazó.</p>

<p>Es una prueba nuestra, con una dirección al azar como sujeto, y Ava Labs no participó. Nuestros contratos en C-Chain y Fuji no se manejan así hoy, y C-Chain todavía no tiene verificación nativa de ML-DSA. Las transacciones y una revisión de solo lectura que cualquiera puede correr están <a href="https://github.com/kumplyprotocol/Kumply/tree/main/examples/quill-safe" target="_blank" rel="noopener noreferrer">en nuestro repo</a>.</p>

<p>En X, <a href="https://x.com/kumplyavax/status/2130023148200538384" target="_blank" rel="noopener noreferrer">@avax reposteó nuestro post</a> sobre la prueba el 7 de diciembre de 2026.</p>

<figure class="blog-diagram">
<img src="/images/blog/post-quantum-signatures-avalanche-ml-dsa-precompile-avax-repost.png" alt="Captura de X: la cuenta de Avalanche (@avax) reposteó un post de KUMPLY (@kumplyavax) que cita el anuncio de Avalanche sobre la prueba de concepto post-cuántica y dice que las firmas ML-DSA-65 en vivo de KUMPLY en Fuji verifican sin cambios en los dos diseños de precompile propuestos." width="652" height="864" loading="lazy" style="width:100%;max-width:420px;height:auto;border-radius:12px;display:block;margin:0 auto" />
<figcaption style="text-align:center;font-size:13px;color:var(--text-tertiary);margin-top:8px">Captura, 7 de diciembre de 2026.</figcaption>
</figure>

<h2>Por qué importa para quien construye</h2>

<p>El CEO de Ava Labs, Emin Gün Sirer, planteó la dirección el 3 de diciembre en <a href="https://x.com/el33th4xor/status/2128527396370280708" target="_blank" rel="noopener noreferrer">On Cryptography, Frontier Threats, and Avalanche</a>: en la C-Chain y otras redes de Avalanche basadas en EVM, Ava Labs va a introducir precompiles "that let smart-contract wallets authenticate transactions with post-quantum cryptography" (que permitan a las smart wallets autenticar transacciones con criptografía post-cuántica). Sobre las firmas, su lectura es que "there is no emergency today" (hoy no hay una emergencia), pero que empezar temprano sigue siendo lo correcto.</p>

<p>Una firma del emisor solo sirve si se puede seguir revisando dentro de años. El post de Ava Labs lo plantea así: el precompile funcionaría una vez que se active en la C-Chain o en una L1 de Avalanche basada en EVM. Nuestra prueba dice que, si eso pasa con cualquiera de los dos diseños, las firmas que KUMPLY ya publica no tendrían que volver a emitirse ni convertirse para revisarse dentro de un contrato.</p>

<p><em>Ejemplo ilustrativo, no es una integración en vivo:</em> una app de préstamos en una L1 de Avalanche que active el precompile podría, antes de aceptar una atestación de nivel 4 (empresa), reconstruir el texto firmado desde el registro on-chain y verificar la firma ML-DSA-65 del emisor en la misma transacción, en lugar de confiar en una revisión fuera de la cadena.</p>

<h2>Lo que todavía no significa</h2>

<ul>
<li><strong>Hoy nada se verifica on-chain.</strong> El precompile es una prueba de concepto en borrador, no está activo en la C-Chain, ni en Fuji, ni en ninguna L1. El costo de gas todavía no está definido. El autor escribió que muy probablemente va a reescribir la rama con force push.</li>
<li><strong>Solo Fuji, datos de demo.</strong> Las firmas post-cuánticas existen solo en Fuji, y la atestación que usamos es de demo, sin verificación de identidad detrás. En mainnet no cambia nada.</li>
<li><strong>La ruta ERC-1271 necesita otro mensaje.</strong> En el diseño alternativo, las smart wallets verificarían a través de un contrato cuyo <code>isValidSignature(hash, signature)</code> revisa una firma sobre el hash de 32 bytes directamente. KUMPLY firma el texto más largo <code>kumply-attest-v1:</code>, que verifica al llamar al precompile directo, no por esa ruta. Soportarla implicaría agregar una segunda firma sobre el hash.</li>
<li><strong>Protege el registro, no tu wallet.</strong> Las wallets y las transacciones en Avalanche siguen usando secp256k1.</li>
</ul>

<p>Puedes revisar tú mismo una atestación de demo y su firma post-cuántica en <a href="/check">kumply.xyz/check</a>.</p>

<h2>Síguenos</h2>

<p>Novedades en X en <a href="https://x.com/kumplyavax" target="_blank" rel="noopener noreferrer">@kumplyavax</a>, y dudas en el <a href="https://t.me/+1X7jBa3Avb84NWU5" target="_blank" rel="noopener noreferrer">grupo de Telegram de KUMPLY</a>.</p>
`,
    },
  },
  {
    slug: "identity-linking-live-on-fuji",
    date: "2026-11-28",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 5,
    category: "DEEP DIVE",
    ogCard: "/images/blog/identity-linking-live-on-fuji-og.png",
    title: {
      en: "Multi-Address Identity Linking Is Live on Fuji: What We Fixed Before It Shipped",
      es: "La vinculación de identidad multi-dirección ya está en Fuji: lo que arreglamos antes de lanzarla",
    },
    excerpt: {
      en: "On November 1 we wrote that multi-address identity linking was built, not shipped. It is now live on Fuji: a source-verified registry, an API endpoint, a dashboard card and SDK 1.5.0. We tested it with a real smart account and fixed four bugs before launch, one of them a replay. Fuji only, demo attestations.",
      es: "El 1 de noviembre escribimos que la vinculación de identidad multi-dirección estaba construida, pero no lanzada. Ya está en vivo en Fuji: un registro con código verificado, un endpoint en la API, una tarjeta en el dashboard y el SDK 1.5.0. La probamos con una smart account real y arreglamos cuatro bugs antes del lanzamiento, uno de ellos un replay. Solo Fuji, atestaciones de demo.",
    },
    bodyHtml: {
      en: `
<p>On November 1 we wrote that multi-address identity linking was <a href="/blog/multi-address-identity-linking">built, not shipped</a>. As of November 28, 2026 it is live on Avalanche Fuji testnet: the registry contract is deployed and source-verified, KUMPLY's API accepts link requests, the dashboard has a "Link another wallet" card, and <code>@kumply/sdk</code> 1.5.0 prepares the request for you. Mainnet C-Chain does not change. This post covers what is live, what changed from the November design, how we tested it with a real smart account, and four bugs we fixed before launch.</p>

<h2>What is live</h2>

<ul>
<li><code>IdentityLinkRegistry</code> at <a href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc" target="_blank" rel="noopener noreferrer">0x5853e1582Adb38301DF87b415f481A2d37c79DAc</a> on Fuji, source-verified. It reads the same Fuji <code>AttestationStore</code> as everything else and never writes to it.</li>
<li><code>POST /api/link-address</code> on KUMPLY's API (kumply-api.fly.dev).</li>
<li>A "Link another wallet" card on the Fuji dashboard. It calls that same endpoint.</li>
<li><a href="https://www.npmjs.com/package/@kumply/sdk/v/1.5.0" target="_blank" rel="noopener noreferrer">@kumply/sdk 1.5.0</a>, with <code>prepareLinkRequest()</code>, which builds the exact message both wallets sign, and <code>getLinkedAddresses()</code>, which lists a group.</li>
</ul>

<p>Every attestation on Fuji is demo data with no identity verification behind it, and that includes the ones in this post.</p>

<h2>How it works</h2>

<p>Both wallets sign the same EIP-712 request: the wallet that already holds an attestation, and the new one. The request names both addresses, a nonce for each, and a deadline. KUMPLY's API runs its checks, sends <code>linkAddress</code> to the registry, and then mirrors the existing tier onto the new address with the same <code>issueAttestation()</code> call every attestation already uses. The registry checks both signatures again on-chain with OpenZeppelin's <code>SignatureChecker</code>, so a plain wallet (an EOA) and a deployed smart account (<a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a>) both work.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 420" width="100%" role="img" aria-label="Diagram: wallet A, which already holds an attestation, and wallet B, the new one, both sign the same EIP-712 request. KUMPLY's API checks the deadline, both signatures, that a smart account is already deployed, and simulates the call. Then IdentityLinkRegistry records the link, and AttestationStore's existing issueAttestation mirrors A's tier onto B.">
<rect x="20" y="15" width="240" height="72" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Wallet A (verified)</text>
<text x="38" y="67" font-size="11" fill="var(--text-tertiary)">signs the link request</text>
<rect x="440" y="15" width="240" height="72" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="458" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Wallet B (new)</text>
<text x="458" y="67" font-size="11" fill="var(--text-tertiary)">EOA, or a deployed smart account</text>
<rect x="200" y="130" width="300" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="218" y="157" font-size="14" font-weight="800" fill="var(--text-primary)">KUMPLY API checks</text>
<text x="218" y="178" font-size="11" fill="var(--text-tertiary)">deadline, both signatures,</text>
<text x="218" y="196" font-size="11" fill="var(--text-tertiary)">account deployed, simulation</text>
<rect x="200" y="245" width="300" height="66" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="218" y="272" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">IdentityLinkRegistry</text>
<text x="218" y="293" font-size="11" fill="var(--text-tertiary)">checks both signatures again, records the link</text>
<rect x="180" y="345" width="340" height="62" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="370" font-size="12" font-weight="800" fill="var(--text-primary)">issueAttestation() mirrors A's tier onto B</text>
<text x="198" y="390" font-size="11" fill="var(--text-tertiary)">same call every attestation already uses</text>
<path d="M140 87 L270 128" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow1-en)"/>
<path d="M560 87 L430 128" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow2-en)"/>
<path d="M350 212 L350 243" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow3-en)"/>
<path d="M350 311 L350 343" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow4-en)"/>
<defs>
<marker id="idlive-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow3-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow4-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>What changed from the November design</h2>

<p>One thing changed. The registry now keeps each group's member list on-chain, readable with <code>membersOf()</code>. In November we wrote that it kept only a counter, to keep revocation cheap. Revocation is still a fixed cost: removing a member swaps it with the last entry and shortens the list. Why we changed it is bug 2 below.</p>

<p>One thing did not. The November post ended on a real limit: some wallets can't sign anything by themselves, because a provider's backend holds the keys. We did not build a variant for that case. What shipped serves wallets that can sign: plain wallets, and smart accounts that are already deployed. When a provider signs on behalf of its users, the signature proves the provider's authorization, not the user's, and the link depends on that provider.</p>

<h2>Testing it with a real smart account</h2>

<p>A mock wallet in a unit test mostly proves the code agrees with itself. So on Fuji we created a smart account through the same <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a> account factory and ownership module that created the smart account in our <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">0xGasless paymaster pilot transaction</a>. Its owner is a test wallet holding a demo Tier 2 attestation. We ran the smart-account case against the new API code before deploying it, and the plain-wallet case against the deployed API:</p>

<ul>
<li>Before the account existed on-chain, a request carrying an <a href="https://eips.ethereum.org/EIPS/eip-6492" target="_blank" rel="noopener noreferrer">ERC-6492</a> signature, the format meant for accounts that are not deployed yet, was refused with a clear error, and nothing was sent.</li>
<li>After <a href="https://testnet.snowtrace.io/tx/0xadf327292e88acd2fa9624411ccb90cc7241f81cd6dab92c619fca57578e65fa" target="_blank" rel="noopener noreferrer">deploying the account</a>, its ERC-1271 check accepted the signature and the <a href="https://testnet.snowtrace.io/tx/0x1de941522e221cfdf45dd20669314042c554345c949dd025f1c0a45b3e32c5ad" target="_blank" rel="noopener noreferrer">link went through</a>. The smart account now holds the same demo Tier 2 as the wallet that owns it, and <code>getLinkedAddresses()</code> returns both.</li>
<li>A plain-wallet-to-plain-wallet <a href="https://testnet.snowtrace.io/tx/0x2850076d528e2dbdc0065ce42d9d9a91f81974afd8a071258e130d9dd74163f2" target="_blank" rel="noopener noreferrer">link through the deployed API</a> went through as well.</li>
</ul>

<h2>Four bugs we fixed before launch</h2>

<p><strong>1. Smart accounts that don't exist yet.</strong> The API checked signatures with viem, which also accepts ERC-6492. The registry only accepts ERC-1271 from an account that is already on-chain. So a brand-new smart account passed the API and then failed on-chain, after a transaction had been sent. Now the API refuses it first, with the error code <code>SMART_ACCOUNT_NOT_DEPLOYED</code> and a hint to deploy the account. It also simulates every link before sending it.</p>

<p><strong>2. Listing a group broke on a public RPC.</strong> The SDK rebuilt a group by reading every link and unlink event since block 0. Fuji's public RPC endpoint refused that query: when we tested, it allowed 100 blocks per log request. Hence the on-chain member list: one read, no log scan.</p>

<p><strong>3. The dashboard called a route that didn't exist.</strong> The card sent its request to the website instead of to KUMPLY's API, so it would have failed for every user. It now calls the API, and shows the API's reason when a request is refused.</p>

<p><strong>4. An old signed request could be replayed.</strong> If the new address was already linked, the API skipped the on-chain link call and went straight to issuing the attestation, which also skipped the contract's deadline and nonce checks. Signed requests become public once a link lands, because they are part of the transaction. So an old request could have issued an attestation again after KUMPLY revoked it, as long as the address was still linked. Now the API refuses any request past its deadline, and only retries when the new address is in the requesting identity's own group. We tested both refusals on Fuji.</p>

<p>None of the four reached users: the feature had never been deployed before these fixes.</p>

<h2>Using it</h2>

<p>An illustrative case: someone verified with a plain wallet such as MetaMask or Core. An app moves them to a smart account so it can sponsor their gas. Before, that smart account needed its own check from zero. Now both wallets sign one request and the smart account gets the same tier.</p>

<pre><code>import { KumplyClient, DEPLOYMENTS } from "@kumply/sdk";

const kumply = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
  identityLinkRegistryAddress: DEPLOYMENTS.fuji.identityLinkRegistry,
});

// both wallets sign this exact object
const request = await kumply.prepareLinkRequest(verifiedWallet, newWallet);
const oldSignature = await verifiedWalletClient.signTypedData(request);
const newSignature = await smartAccount.signTypedData(request); // deployed, ERC-1271
</code></pre>

<p>The request format, the error codes and the endpoint are in the <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">SDK README</a>.</p>

<h2>What this does not do yet</h2>

<ul>
<li>Mainnet. Linking is Fuji only, and Mainnet C-Chain still holds zero attestations.</li>
<li>Wallets that can't sign on their own, and smart accounts that are not deployed yet.</li>
<li>Unlinking by the user. Today only KUMPLY's verifier can remove a link (<code>revokeLink</code>).</li>
<li>Mirroring without KUMPLY. The second step, copying the tier, still runs with KUMPLY's verifier key, as described in November. It only runs after both wallets have signed.</li>
<li>A real identity check on Fuji. Every attestation there, including the ones in this post, is demo data.</li>
</ul>

<p>Sources: <a href="https://eips.ethereum.org/EIPS/eip-712" target="_blank" rel="noopener noreferrer">EIP-712</a>, <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a>, <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a>, <a href="https://eips.ethereum.org/EIPS/eip-6492" target="_blank" rel="noopener noreferrer">ERC-6492</a>, <a href="https://docs.openzeppelin.com/contracts/5.x/api/utils#SignatureChecker" target="_blank" rel="noopener noreferrer">OpenZeppelin SignatureChecker</a>, <a href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc" target="_blank" rel="noopener noreferrer">IdentityLinkRegistry on Fuji</a>.</p>
`,
      es: `
<p>El 1 de noviembre escribimos que la vinculación de identidad multi-dirección estaba <a href="/blog/multi-address-identity-linking">construida, pero no lanzada</a>. Desde el 28 de noviembre de 2026 está en vivo en la testnet Fuji de Avalanche: el contrato del registro está desplegado y con su código verificado, la API de KUMPLY acepta solicitudes de vinculación, el dashboard tiene una tarjeta "Link another wallet" y <code>@kumply/sdk</code> 1.5.0 te arma la solicitud. Mainnet C-Chain no cambia. Este post cuenta qué está en vivo, qué cambió respecto al diseño de noviembre, cómo lo probamos con una smart account real y cuatro bugs que arreglamos antes del lanzamiento.</p>

<h2>Qué está en vivo</h2>

<ul>
<li><code>IdentityLinkRegistry</code> en <a href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc" target="_blank" rel="noopener noreferrer">0x5853e1582Adb38301DF87b415f481A2d37c79DAc</a> en Fuji, con su código verificado. Lee el mismo <code>AttestationStore</code> de Fuji que todo lo demás y nunca escribe en él.</li>
<li><code>POST /api/link-address</code> en la API de KUMPLY (kumply-api.fly.dev).</li>
<li>Una tarjeta "Link another wallet" en el dashboard de Fuji. Llama a ese mismo endpoint.</li>
<li><a href="https://www.npmjs.com/package/@kumply/sdk/v/1.5.0" target="_blank" rel="noopener noreferrer">@kumply/sdk 1.5.0</a>, con <code>prepareLinkRequest()</code>, que arma el mensaje exacto que firman las dos wallets, y <code>getLinkedAddresses()</code>, que lista un grupo.</li>
</ul>

<p>Todas las atestaciones en Fuji son datos de demo, sin verificación de identidad detrás, incluidas las de este post.</p>

<h2>Cómo funciona</h2>

<p>Las dos wallets firman la misma solicitud EIP-712: la que ya tiene una atestación y la nueva. La solicitud nombra las dos direcciones, un nonce para cada una y una fecha límite. La API de KUMPLY hace sus revisiones, manda <code>linkAddress</code> al registro y después copia el tier existente a la dirección nueva con la misma llamada <code>issueAttestation()</code> que ya usan todas las atestaciones. El registro vuelve a revisar las dos firmas on-chain con <code>SignatureChecker</code> de OpenZeppelin, así que funcionan tanto una wallet normal (una EOA) como una smart account ya desplegada (<a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a>).</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 420" width="100%" role="img" aria-label="Diagrama: la wallet A, que ya tiene una atestación, y la wallet B, la nueva, firman la misma solicitud EIP-712. La API de KUMPLY revisa la fecha límite, las dos firmas, que una smart account ya esté desplegada, y simula la llamada. Después IdentityLinkRegistry registra el vínculo, y el issueAttestation existente de AttestationStore copia el tier de A a B.">
<rect x="20" y="15" width="240" height="72" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Wallet A (verificada)</text>
<text x="38" y="67" font-size="11" fill="var(--text-tertiary)">firma la solicitud</text>
<rect x="440" y="15" width="240" height="72" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="458" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Wallet B (nueva)</text>
<text x="458" y="67" font-size="11" fill="var(--text-tertiary)">EOA, o smart account desplegada</text>
<rect x="200" y="130" width="300" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="218" y="157" font-size="14" font-weight="800" fill="var(--text-primary)">La API de KUMPLY revisa</text>
<text x="218" y="178" font-size="11" fill="var(--text-tertiary)">fecha límite, las dos firmas,</text>
<text x="218" y="196" font-size="11" fill="var(--text-tertiary)">cuenta desplegada, simulación</text>
<rect x="200" y="245" width="300" height="66" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="218" y="272" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">IdentityLinkRegistry</text>
<text x="218" y="293" font-size="11" fill="var(--text-tertiary)">revisa las firmas otra vez, registra el vínculo</text>
<rect x="180" y="345" width="340" height="62" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="198" y="370" font-size="12" font-weight="800" fill="var(--text-primary)">issueAttestation() copia el tier de A a B</text>
<text x="198" y="390" font-size="11" fill="var(--text-tertiary)">la misma llamada de todas las atestaciones</text>
<path d="M140 87 L270 128" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow1-es)"/>
<path d="M560 87 L430 128" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow2-es)"/>
<path d="M350 212 L350 243" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow3-es)"/>
<path d="M350 311 L350 343" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlive-arrow4-es)"/>
<defs>
<marker id="idlive-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlive-arrow4-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Qué cambió respecto al diseño de noviembre</h2>

<p>Cambió una cosa. El registro ahora guarda on-chain la lista de miembros de cada grupo, que se lee con <code>membersOf()</code>. En noviembre escribimos que solo guardaba un contador, para que revocar fuera barato. Revocar sigue teniendo un costo fijo: quitar un miembro lo intercambia con el último de la lista y la acorta. Por qué lo cambiamos es el bug 2, más abajo.</p>

<p>Otra no cambió. El post de noviembre terminaba con un límite real: algunas wallets no pueden firmar nada por sí solas, porque el backend de un proveedor guarda las llaves. No construimos una variante para ese caso. Lo que salió sirve a las wallets que sí pueden firmar: wallets normales y smart accounts que ya están desplegadas. Cuando un proveedor firma en nombre de sus usuarios, la firma prueba la autorización del proveedor, no la del usuario, y el vínculo depende de ese proveedor.</p>

<h2>Probarlo con una smart account real</h2>

<p>Una wallet simulada en una prueba unitaria sobre todo prueba que el código está de acuerdo consigo mismo. Así que en Fuji creamos una smart account con la misma fábrica de cuentas <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a> y el mismo módulo de propiedad que crearon la smart account de nuestra <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">transacción del piloto de paymaster con 0xGasless</a>. Su dueña es una wallet de prueba con una atestación demo de Tier 2. Probamos el caso de la smart account contra el código nuevo de la API antes de desplegarlo, y el caso de wallets normales contra la API ya desplegada:</p>

<ul>
<li>Antes de que la cuenta existiera on-chain, una solicitud con firma <a href="https://eips.ethereum.org/EIPS/eip-6492" target="_blank" rel="noopener noreferrer">ERC-6492</a>, el formato pensado para cuentas que todavía no están desplegadas, se rechazó con un error claro, y no se envió nada.</li>
<li>Después de <a href="https://testnet.snowtrace.io/tx/0xadf327292e88acd2fa9624411ccb90cc7241f81cd6dab92c619fca57578e65fa" target="_blank" rel="noopener noreferrer">desplegar la cuenta</a>, su revisión ERC-1271 aceptó la firma y el <a href="https://testnet.snowtrace.io/tx/0x1de941522e221cfdf45dd20669314042c554345c949dd025f1c0a45b3e32c5ad" target="_blank" rel="noopener noreferrer">vínculo pasó</a>. La smart account ahora tiene el mismo Tier 2 demo que la wallet dueña, y <code>getLinkedAddresses()</code> regresa las dos.</li>
<li>Un <a href="https://testnet.snowtrace.io/tx/0x2850076d528e2dbdc0065ce42d9d9a91f81974afd8a071258e130d9dd74163f2" target="_blank" rel="noopener noreferrer">vínculo entre dos wallets normales por la API desplegada</a> también pasó.</li>
</ul>

<h2>Cuatro bugs que arreglamos antes del lanzamiento</h2>

<p><strong>1. Smart accounts que todavía no existen.</strong> La API revisaba las firmas con viem, que también acepta ERC-6492. El registro solo acepta ERC-1271 de una cuenta que ya está on-chain. Así que una smart account recién creada pasaba la API y luego fallaba on-chain, después de enviar una transacción. Ahora la API la rechaza primero, con el código de error <code>SMART_ACCOUNT_NOT_DEPLOYED</code> y una indicación para desplegar la cuenta. También simula cada vínculo antes de enviarlo.</p>

<p><strong>2. Listar un grupo fallaba con un RPC público.</strong> El SDK reconstruía un grupo leyendo cada evento de vinculación y desvinculación desde el bloque 0. El endpoint RPC público de Fuji rechazaba esa consulta: cuando lo probamos, permitía 100 bloques por consulta de logs. De ahí la lista de miembros on-chain: una lectura, sin recorrer logs.</p>

<p><strong>3. El dashboard llamaba a una ruta que no existía.</strong> La tarjeta mandaba su solicitud al sitio web en lugar de a la API de KUMPLY, así que habría fallado para cualquier usuario. Ahora llama a la API y muestra el motivo de la API cuando rechaza una solicitud.</p>

<p><strong>4. Se podía reenviar una solicitud firmada vieja.</strong> Si la dirección nueva ya estaba vinculada, la API se saltaba la llamada de vinculación on-chain y pasaba directo a emitir la atestación, con lo que también se saltaba las revisiones de fecha límite y nonce del contrato. Las solicitudes firmadas quedan públicas en cuanto un vínculo se registra, porque son parte de la transacción. Así que una solicitud vieja pudo haber vuelto a emitir una atestación después de que KUMPLY la revocara, mientras la dirección siguiera vinculada. Ahora la API rechaza cualquier solicitud vencida y solo reintenta cuando la dirección nueva está en el mismo grupo de la identidad que la pide. Probamos los dos rechazos en Fuji.</p>

<p>Ninguno de los cuatro llegó a usuarios: la función nunca se había desplegado antes de estos arreglos.</p>

<h2>Cómo usarlo</h2>

<p>Un caso ilustrativo: alguien se verificó con una wallet normal como MetaMask o Core. Una app lo pasa a una smart account para poder patrocinarle el gas. Antes, esa smart account necesitaba su propia verificación desde cero. Ahora las dos wallets firman una sola solicitud y la smart account recibe el mismo tier.</p>

<pre><code>import { KumplyClient, DEPLOYMENTS } from "@kumply/sdk";

const kumply = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
  identityLinkRegistryAddress: DEPLOYMENTS.fuji.identityLinkRegistry,
});

// both wallets sign this exact object
const request = await kumply.prepareLinkRequest(verifiedWallet, newWallet);
const oldSignature = await verifiedWalletClient.signTypedData(request);
const newSignature = await smartAccount.signTypedData(request); // deployed, ERC-1271
</code></pre>

<p>El formato de la solicitud, los códigos de error y el endpoint están en el <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">README del SDK</a>.</p>

<h2>Lo que todavía no hace</h2>

<ul>
<li>Mainnet. La vinculación es solo en Fuji, y Mainnet C-Chain sigue con cero atestaciones.</li>
<li>Wallets que no pueden firmar por sí solas, ni smart accounts que todavía no están desplegadas.</li>
<li>Que el usuario desvincule. Hoy solo el verifier de KUMPLY puede quitar un vínculo (<code>revokeLink</code>).</li>
<li>Copiar el tier sin KUMPLY. El segundo paso, copiar el tier, sigue corriendo con la llave verifier de KUMPLY, como explicamos en noviembre. Solo corre después de que las dos wallets firmaron.</li>
<li>Una verificación de identidad real en Fuji. Todas las atestaciones ahí, incluidas las de este post, son datos de demo.</li>
</ul>

<p>Fuentes: <a href="https://eips.ethereum.org/EIPS/eip-712" target="_blank" rel="noopener noreferrer">EIP-712</a>, <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a>, <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a>, <a href="https://eips.ethereum.org/EIPS/eip-6492" target="_blank" rel="noopener noreferrer">ERC-6492</a>, <a href="https://docs.openzeppelin.com/contracts/5.x/api/utils#SignatureChecker" target="_blank" rel="noopener noreferrer">SignatureChecker de OpenZeppelin</a>, <a href="https://testnet.snowtrace.io/address/0x5853e1582Adb38301DF87b415f481A2d37c79DAc" target="_blank" rel="noopener noreferrer">IdentityLinkRegistry en Fuji</a>.</p>
`,
    },
  },
  {
    slug: "everyone-is-talking-about-kya",
    date: "2026-11-24",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 6,
    category: "DEEP DIVE",
    ogCard: "/images/blog/everyone-is-talking-about-kya-og.png",
    title: {
      en: "Everyone Is Talking About Know Your Agent. Here Is Where the Answer Lives.",
      es: "Todos hablan de Know Your Agent. La pregunta es dónde vive la respuesta.",
    },
    excerpt: {
      en: "a16z, Sumsub, Elliptic and Chainlink have all written about AI agent identity this year. They start from related questions. For a builder, what matters is where the answer is kept, and who else can read it. An honest comparison, including what KUMPLY does not do yet.",
      es: "a16z, Sumsub, Elliptic y Chainlink escribieron sobre identidad de agentes de IA este año. Parten de preguntas parecidas. Para quien construye, lo que importa es dónde se guarda la respuesta y quién más la puede leer. Una comparación honesta, incluido lo que KUMPLY todavía no hace.",
    },
    bodyHtml: {
      en: `
<p><em>Updated November 24, 2026, with corrections. Fuji attestations from our pilots and workshop are demo attestations with no identity verification behind them, and this post now says so. We removed an inference about vendors (that each business has to repeat the check), clarified that Chainlink's article doesn't use the term KYA, and removed an unverified breakdown of the Fuji count.</em></p>

<p>This year, "Know Your Agent" showed up in an a16z essay, on identity vendors' product pages and in blockchain analytics guides. That's good news for anyone building agent identity, us included. It also makes it easy to lose track of what each of them actually does. So we went to the primary sources and lined them up.</p>

<h2>What each one says, in their own words</h2>

<p><strong>a16z crypto</strong> (<a href="https://a16zfrontier.com/posts/article/5-ways-blockchains-help-ai-agents" target="_blank" rel="noopener noreferrer">April 16, 2026</a>) frames KYA as the agent version of a credit history: agents "will need cryptographically signed credentials linking an agent to its principal, permissions, constraints, and reputation." They are also blunt about the state of things: "There is still no broadly adopted, interoperable way for one agent to prove to another who it represents, what it's allowed to do, and how it gets paid."</p>

<p><strong>Sumsub</strong> (<a href="https://sumsub.com/blog/know-your-agent/" target="_blank" rel="noopener noreferrer">January 28, 2026</a>) defines KYA as establishing trust in AI agents "by defining their identity, binding them to responsible entities." Their approach is to verify the human behind the agent, with liveness checks, and they describe the chain as going from the agent, to a verified user, to that user's face. Detection, decisioning and attribution "all happen within a single platform."</p>

<p><strong>Elliptic</strong> (<a href="https://www.elliptic.co/blockchain-basics/what-is-know-your-agent-kya/" target="_blank" rel="noopener noreferrer">guide, undated; its section on legal requirements says "As of October 2026"</a>) gives the most complete definition of the four: KYA is "the set of checks that establishes who operates an AI agent, who the agent acts for and what it is authorized to do", before and while it transacts. That covers KYC or KYB on the operator, a mandate (assets, counterparties, limits, expiry) and a revocation check on every transaction. They point to draft ERC-8004, which records an agent's identity as an ERC-721 token, and they are clear that "No single KYA standard exists." As of October 2026, they add, no regulator requires KYA by name.</p>

<p><strong>Chainlink</strong> (<a href="https://chain.link/article/onchain-ai-agent-identity" target="_blank" rel="noopener noreferrer">updated June 23, 2026</a>) comes at it from the infrastructure side, without using the term KYA: onchain agent identity as decentralized identifiers plus smart contract wallets, so a contract can tell a legitimate agent request from a malicious one.</p>

<p>Read side by side, they start from related questions: who or what is this agent, and what is it authorized to do? For builders, there is a second question that is easy to miss: <strong>where the answer is stored, and who else can read it.</strong></p>

<h2>Two places the answer can live</h2>

<figure class="blog-diagram">
<svg viewBox="0 0 640 300" width="100%" role="img" aria-label="Diagram: on the left, a platform check where each business sends the agent to a vendor and gets a private answer, which stays off-chain, so a contract needs an oracle to use it. On the right, an on-chain attestation written once by a verifier and read by any contract with verify(address).">
<defs>
<marker id="kya-land-arrow-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
<path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/>
</marker>
</defs>
<text x="160" y="22" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--text-secondary)">PLATFORM CHECK</text>
<text x="480" y="22" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">ON-CHAIN ATTESTATION</text>
<line x1="320" y1="10" x2="320" y2="290" stroke="var(--border)" stroke-dasharray="4 4"/>
<rect x="20" y="45" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="80" y="75" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Business A</text>
<rect x="20" y="215" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="80" y="245" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Business B</text>
<rect x="190" y="120" width="115" height="70" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="247" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Vendor</text>
<text x="247" y="170" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">private result</text>
<path d="M140 75 L200 125" stroke="var(--text-tertiary)" stroke-width="1.5" fill="none"/>
<path d="M140 240 L200 185" stroke="var(--text-tertiary)" stroke-width="1.5" fill="none"/>
<text x="80" y="160" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">off-chain:</text>
<text x="80" y="175" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">needs an oracle</text>
<rect x="345" y="45" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="405" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Verifier</text>
<text x="405" y="86" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">writes once</text>
<rect x="345" y="125" width="270" height="60" rx="10" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="480" y="150" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" fill="var(--accent)">AttestationStore</text>
<text x="480" y="170" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">tier / issued / expiry / verifier</text>
<path d="M405 95 L405 120" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kya-land-arrow-en)"/>
<rect x="345" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="385" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">Lending</text>
<rect x="440" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="480" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">DEX</text>
<rect x="535" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="575" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">Marketplace</text>
<path d="M385 228 L410 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-en)"/>
<path d="M480 228 L480 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-en)"/>
<path d="M575 228 L550 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-en)"/>
<text x="480" y="292" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--text-secondary)">verify(address)</text>
</svg>
</figure>

<p><strong>Inside a platform.</strong> The business sends the agent (or its owner) to a vendor, the vendor runs its checks, and the business gets an answer through the vendor's dashboard or API. The checks can be very deep: liveness, device signals, behavior over time. The result lives off-chain, under that vendor's terms for who can reuse it. And a smart contract can't call a vendor's API by itself: it would need an oracle to bring the answer on-chain.</p>

<p><strong>On a public ledger.</strong> A verifier writes the result once, and anyone can read it, including a contract, at the moment it matters. That's the model KUMPLY uses. Our <code>AttestationStore</code> on Avalanche C-Chain stores, for each address, a tier, when it was issued, when it expires and which verifier issued it. Tier 5 is the agent category. Any contract reads it with one call to <code>verify(address)</code>, and the SDK wraps it as <code>isAgent(address)</code>.</p>

<p>Neither model is "better" in general. A platform can check much more than a public record should ever hold, and nobody should put a face scan on a blockchain. What an on-chain attestation adds is a result the next contract can read directly, without an API key or an integration with the vendor. It's only as good as the check behind it.</p>

<h2>A use case: an agent asks for a loan</h2>

<p>An illustrative scenario, not a real transaction. A lending pool on C-Chain wants to accept AI agents as borrowers, but only agents someone has verified. A trading agent calls <code>borrow()</code>. Before anything moves, the pool's contract reads the agent's attestation: is it valid, is it Tier 5? If yes, the loan goes through. If not, the call reverts and no funds move. In Solidity, the whole check is two lines (illustrative code, not a deployed contract):</p>

<pre><code>interface IAttestationStore {
    function verify(address subject) external view
        returns (bool verified, uint32 tier, uint64 issuedAt, uint64 expiry);
}

function borrow(uint256 amount) external {
    (bool verified, uint32 tier, , ) = store.verify(msg.sender);
    require(verified &amp;&amp; tier == 5, "not a verified agent");
    // ... lending logic
}</code></pre>

<p>Note the <code>tier == 5</code>: tiers 1 to 3 are a ladder for people, and 4 (business) and 5 (agent) are separate categories, so an agent check is an exact match, never <code>tier &gt;= 5</code>. Off-chain, the SDK does the same with <code>isAgent(address)</code>.</p>

<p>The same agent then opens a position on a DEX that applies the same rule, and the DEX doesn't verify it again. It reads the same record.</p>

<p>That's what "composable" means here: one verification, read by many contracts, with no new integration and no data shared between the protocols.</p>

<h2>Where KUMPLY falls short of the full definition</h2>

<p>Measured against a16z's list (principal, permissions, constraints, reputation) and Elliptic's (operator, principal, mandate, revocation), here's an honest scorecard of what lives on-chain in KUMPLY today:</p>

<ul>
<li><strong>Whether an address is marked Tier 5, who marked it, until when:</strong> yes, readable by anyone. But the Tier 5 attestations from our pilots and workshop on Fuji are <strong>demo attestations, with no identity verification behind them</strong>. They show that the mechanism works. They don't prove who operates an agent.</li>
<li><strong>Revocation:</strong> yes. A revoked or expired attestation makes <code>verify()</code> return false, so every contract that checks sees it at once.</li>
<li><strong>Link to the owner (the principal):</strong> not on-chain yet. The attestation contract has no field that points from an agent to its owner's address. Accountability to a verified business is the design goal of Tier 5, but today it isn't something another contract can read.</li>
<li><strong>Mandate, limits, reputation:</strong> no. KUMPLY doesn't store what an agent is allowed to do or how it has behaved. A protocol that needs spending limits has to enforce them itself, for example in the agent's smart wallet.</li>
<li><strong>Identity verification for Tier 5:</strong> not live. Our litepaper (September 30, 2026) says the verification level our webhook maps to Tier 5 isn't configured with our KYC provider yet.</li>
</ul>

<p>Mandates, behavior bounds and the owner link are what the planned <code>AgentRegistry.sol</code> extension is for. It's on our roadmap with no date committed, and we'd rather say that than round it up.</p>

<p>On adoption, the live numbers as of today: our AttestationStore on Fuji testnet shows 50 attestations issued (the counter includes re-issues), across all tiers. Our <a href="/blog/kya-workshop-behind-the-scenes-live-bugs">workshop recap</a> accounts for 18, all demo attestations. We haven't published a breakdown of the rest. On mainnet the counter still reads 0. The rails are there, real usage on mainnet is not yet.</p>

<p>We're writing this down because the KYA conversation is moving faster than any single standard, and Elliptic is right that none exists yet. The useful question for a builder isn't "who does KYA," it's "can my contract read the answer, and what exactly does that answer cover." For KUMPLY, it's the list above, the yes lines and the no lines.</p>

<h2>Try it</h2>

<p>The <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">interactive demo</a> runs an agent marketplace scenario against real attestations, no wallet needed. To read an attestation from your own code, install <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> and call <code>isAgent(address)</code>. And a note on the name, since the acronym is shared: KUMPLY's KYA is our Tier 5, not <a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">KYA-OS</a>, the separate protocol for MCP agents at the Decentralized Identity Foundation.</p>
`,
      es: `
<p><em>Actualizado el 24 de noviembre de 2026, con correcciones. Las atestaciones de Fuji de nuestros pilotos y del workshop son de demo, sin verificación de identidad detrás, y ahora el post lo dice. Quitamos una inferencia sobre los proveedores (que cada empresa tiene que repetir la revisión), aclaramos que el artículo de Chainlink no usa el término KYA y quitamos un desglose sin verificar del conteo de Fuji.</em></p>

<p>Este año, "Know Your Agent" apareció en un ensayo de a16z, en páginas de producto de empresas de identidad y en guías de analítica blockchain. Es buena noticia para quien construye identidad de agentes, nosotros incluidos. También hace fácil perder de vista qué hace cada uno en realidad. Así que fuimos a las fuentes primarias y las pusimos lado a lado.</p>

<h2>Qué dice cada uno, con sus palabras</h2>

<p><strong>a16z crypto</strong> (<a href="https://a16zfrontier.com/posts/article/5-ways-blockchains-help-ai-agents" target="_blank" rel="noopener noreferrer">16 de abril de 2026</a>) plantea KYA como la versión para agentes de un historial crediticio: los agentes "will need cryptographically signed credentials linking an agent to its principal, permissions, constraints, and reputation" (necesitarán credenciales firmadas que liguen al agente con su principal, permisos, restricciones y reputación). También son directos sobre el estado actual: todavía no existe una forma interoperable y adoptada para que un agente le pruebe a otro a quién representa, qué puede hacer y cómo se le paga.</p>

<p><strong>Sumsub</strong> (<a href="https://sumsub.com/blog/know-your-agent/" target="_blank" rel="noopener noreferrer">28 de enero de 2026</a>) define KYA como establecer confianza en agentes de IA "by defining their identity, binding them to responsible entities" (definiendo su identidad y ligándolos a entidades responsables). Su enfoque es verificar al humano detrás del agente, con pruebas de vida, y describen la cadena como ir del agente, a un usuario verificado, a la cara de ese usuario. La detección, la decisión y la atribución ocurren "within a single platform", dentro de una sola plataforma.</p>

<p><strong>Elliptic</strong> (<a href="https://www.elliptic.co/blockchain-basics/what-is-know-your-agent-kya/" target="_blank" rel="noopener noreferrer">guía sin fecha; su sección de requisitos legales dice "As of October 2026"</a>) da la definición más completa de las cuatro: KYA es el conjunto de revisiones que establece quién opera un agente, para quién actúa y qué está autorizado a hacer. Eso incluye KYC o KYB del operador, un mandato (activos, contrapartes, límites, vencimiento) y revisar en cada transacción que la credencial no esté revocada. Mencionan el borrador ERC-8004, que registra la identidad de un agente como un token ERC-721, y son claros en que "No single KYA standard exists" (no existe un estándar único de KYA). Agregan que, a octubre de 2026, ningún regulador exige KYA por nombre.</p>

<p><strong>Chainlink</strong> (<a href="https://chain.link/article/onchain-ai-agent-identity" target="_blank" rel="noopener noreferrer">actualizado el 23 de junio de 2026</a>) lo ve desde la infraestructura, sin usar el término KYA: identidad on-chain del agente como identificadores descentralizados más wallets de smart contract, para que un contrato distinga una petición legítima de una maliciosa.</p>

<p>Leídos juntos, parten de preguntas parecidas: ¿quién o qué es este agente y qué está autorizado a hacer? Para quien construye hay una segunda pregunta, fácil de pasar por alto: <strong>dónde se guarda la respuesta y quién más la puede leer.</strong></p>

<h2>Dos lugares donde puede vivir la respuesta</h2>

<figure class="blog-diagram">
<svg viewBox="0 0 640 300" width="100%" role="img" aria-label="Diagrama: a la izquierda, una revisión en plataforma donde cada empresa manda al agente con un proveedor y recibe una respuesta privada, que se queda fuera de la cadena, así que un contrato necesita un oráculo para usarla. A la derecha, una atestación on-chain que un verificador escribe una vez y que cualquier contrato lee con verify(address).">
<defs>
<marker id="kya-land-arrow-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
<path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/>
</marker>
</defs>
<text x="160" y="22" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--text-secondary)">EN PLATAFORMA</text>
<text x="480" y="22" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">ATESTACIÓN ON-CHAIN</text>
<line x1="320" y1="10" x2="320" y2="290" stroke="var(--border)" stroke-dasharray="4 4"/>
<rect x="20" y="45" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="80" y="75" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Empresa A</text>
<rect x="20" y="215" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="80" y="245" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Empresa B</text>
<rect x="190" y="120" width="115" height="70" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="247" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Proveedor</text>
<text x="247" y="170" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">resultado privado</text>
<path d="M140 75 L200 125" stroke="var(--text-tertiary)" stroke-width="1.5" fill="none"/>
<path d="M140 240 L200 185" stroke="var(--text-tertiary)" stroke-width="1.5" fill="none"/>
<text x="80" y="160" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">off-chain:</text>
<text x="80" y="175" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">requiere oráculo</text>
<rect x="345" y="45" width="120" height="50" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="405" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Verificador</text>
<text x="405" y="86" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">escribe una vez</text>
<rect x="345" y="125" width="270" height="60" rx="10" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="480" y="150" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" fill="var(--accent)">AttestationStore</text>
<text x="480" y="170" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">tier / emisión / vencimiento / verificador</text>
<path d="M405 95 L405 120" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kya-land-arrow-es)"/>
<rect x="345" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="385" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">Préstamos</text>
<rect x="440" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="480" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">DEX</text>
<rect x="535" y="230" width="80" height="40" rx="8" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="575" y="255" text-anchor="middle" font-size="12" fill="var(--text-primary)">Marketplace</text>
<path d="M385 228 L410 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-es)"/>
<path d="M480 228 L480 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-es)"/>
<path d="M575 228 L550 190" stroke="var(--accent)" stroke-width="1.5" fill="none" marker-end="url(#kya-land-arrow-es)"/>
<text x="480" y="292" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--text-secondary)">verify(address)</text>
</svg>
</figure>

<p><strong>Dentro de una plataforma.</strong> La empresa manda al agente (o a su dueño) con un proveedor, el proveedor hace sus revisiones y la empresa recibe la respuesta en el panel o la API del proveedor. Las revisiones pueden ser muy profundas: prueba de vida, señales del dispositivo, comportamiento en el tiempo. El resultado vive fuera de la cadena, bajo los términos de ese proveedor sobre quién lo puede reutilizar. Y un smart contract no puede llamar por sí solo a la API de un proveedor: necesitaría un oráculo que suba la respuesta a la cadena.</p>

<p><strong>En un registro público.</strong> Un verificador escribe el resultado una vez y cualquiera lo puede leer, incluido un contrato, justo en el momento en que importa. Ese es el modelo de KUMPLY. Nuestro <code>AttestationStore</code> en la C-Chain de Avalanche guarda, por cada dirección, un tier, cuándo se emitió, cuándo vence y qué verificador lo emitió. El Tier 5 es la categoría de agentes. Cualquier contrato lo lee con una llamada a <code>verify(address)</code>, y el SDK lo envuelve como <code>isAgent(address)</code>.</p>

<p>Ningún modelo es "mejor" en general. Una plataforma puede revisar mucho más de lo que un registro público debería guardar jamás, y nadie debería subir un escaneo de cara a una blockchain. Lo que agrega una atestación on-chain es un resultado que el siguiente contrato lee directo, sin API key ni integración con el proveedor. Vale lo que valga la revisión que hay detrás.</p>

<h2>Un caso de uso: un agente pide un préstamo</h2>

<p>Un escenario ilustrativo, no una transacción real. Un pool de préstamos en la C-Chain quiere aceptar agentes de IA como deudores, pero solo agentes que alguien ya verificó. Un agente de trading llama a <code>borrow()</code>. Antes de que se mueva nada, el contrato del pool lee la atestación del agente: ¿es válida y es Tier 5? Si sí, el préstamo pasa. Si no, la llamada se revierte y no se mueven fondos. En Solidity, toda la revisión son dos líneas (código ilustrativo, no un contrato desplegado):</p>

<pre><code>interface IAttestationStore {
    function verify(address subject) external view
        returns (bool verified, uint32 tier, uint64 issuedAt, uint64 expiry);
}

function borrow(uint256 amount) external {
    (bool verified, uint32 tier, , ) = store.verify(msg.sender);
    require(verified &amp;&amp; tier == 5, "not a verified agent");
    // ... logica del prestamo
}</code></pre>

<p>Fíjate en el <code>tier == 5</code>: los tiers 1 a 3 son una escalera para personas, y el 4 (empresa) y el 5 (agente) son categorías aparte, así que revisar un agente es una coincidencia exacta, nunca <code>tier &gt;= 5</code>. Fuera de la cadena, el SDK hace lo mismo con <code>isAgent(address)</code>.</p>

<p>Después el mismo agente abre una posición en un DEX que aplica la misma regla, y el DEX no lo vuelve a verificar. Lee el mismo registro.</p>

<p>Eso es lo que significa "componible" aquí: una sola verificación, leída por muchos contratos, sin integración nueva y sin compartir datos entre protocolos.</p>

<h2>Dónde KUMPLY no llega todavía a la definición completa</h2>

<p>Comparado con la lista de a16z (principal, permisos, restricciones, reputación) y la de Elliptic (operador, principal, mandato, revocación), esta es la cuenta honesta de lo que vive on-chain en KUMPLY hoy:</p>

<ul>
<li><strong>Si una dirección está marcada como Tier 5, quién la marcó y hasta cuándo:</strong> sí, cualquiera lo puede leer. Pero las atestaciones Tier 5 de nuestros pilotos y del workshop en Fuji son <strong>de demo, sin verificación de identidad detrás</strong>. Muestran que el mecanismo funciona. No prueban quién opera un agente.</li>
<li><strong>Revocación:</strong> sí. Una atestación revocada o vencida hace que <code>verify()</code> devuelva false, así que todo contrato que revisa lo ve al instante.</li>
<li><strong>El vínculo con el dueño (el principal):</strong> todavía no está on-chain. El contrato de atestaciones no tiene un campo que apunte del agente a la dirección de su dueño. Que el agente responda ante una empresa verificada es el objetivo de diseño del Tier 5, pero hoy no es algo que otro contrato pueda leer.</li>
<li><strong>Mandato, límites, reputación:</strong> no. KUMPLY no guarda qué puede hacer un agente ni cómo se ha comportado. Un protocolo que necesite límites de gasto los tiene que aplicar por su cuenta, por ejemplo en la smart wallet del agente.</li>
<li><strong>Verificación de identidad para Tier 5:</strong> todavía no está activa. Nuestro litepaper (30 de septiembre de 2026) dice que el nivel de verificación que nuestro webhook asigna al Tier 5 aún no está configurado con nuestro proveedor de KYC.</li>
</ul>

<p>El mandato, los límites de comportamiento y el vínculo con el dueño son para lo que está pensada la extensión <code>AgentRegistry.sol</code>. Está en nuestro roadmap sin fecha comprometida, y preferimos decirlo así que redondearlo hacia arriba.</p>

<p>Sobre adopción, los números en vivo a hoy: nuestro AttestationStore en la testnet Fuji marca 50 atestaciones emitidas (el contador incluye reemisiones), de todos los tiers. Nuestro <a href="/blog/kya-workshop-behind-the-scenes-live-bugs">recuento del workshop</a> explica 18, todas de demo. No hemos publicado un desglose del resto. En mainnet el contador sigue en 0. Los rieles ya están, el uso real en mainnet todavía no.</p>

<p>Lo escribimos porque la conversación sobre KYA avanza más rápido que cualquier estándar, y Elliptic tiene razón en que todavía no existe uno. La pregunta útil para quien construye no es "quién hace KYA", sino "¿mi contrato puede leer la respuesta, y qué cubre exactamente esa respuesta?". En KUMPLY, es la lista de arriba, con sus síes y sus noes.</p>

<h2>Pruébalo</h2>

<p>La <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">demo interactiva</a> corre un escenario de marketplace de agentes contra atestaciones reales, sin wallet. Para leer una atestación desde tu propio código, instala <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> y llama a <code>isAgent(address)</code>. Y una nota sobre el nombre, porque las siglas se comparten: el KYA de KUMPLY es nuestro Tier 5, no <a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">KYA-OS</a>, el protocolo aparte para agentes MCP de la Decentralized Identity Foundation.</p>
`,
    },
  },
  {
    slug: "nyse-avalanche-who-gets-to-take-part",
    date: "2026-11-11",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 8,
    category: "AVALANCHE NEWS",
    title: {
      en: "NYSE Picked Avalanche for Its Tokenized Stock Ledger. The Real Story Is Who Gets to Take Part.",
      es: "NYSE eligió Avalanche para el ledger de sus acciones tokenizadas. La historia de fondo es quién puede participar.",
    },
    excerpt: {
      en: "On November 9, Ava Labs announced that Avalanche will provide the core ledger technology for the clearing firm behind NYSE's upcoming tokenized securities platform. Here's what was announced, what wasn't, and why NYSE's own requirement, control over who can take part, is a question every builder on Avalanche now has to answer.",
      es: "El 9 de noviembre, Ava Labs anunció que Avalanche dará la tecnología de ledger a la firma de compensación detrás de la próxima plataforma de valores tokenizados de NYSE. Esto es lo que se anunció, lo que no, y por qué el propio requisito de NYSE, controlar quién puede participar, es una pregunta que todo builder en Avalanche ya tiene que responder.",
    },
    bodyHtml: {
      en: `
<p>On November 9, 2026, Ava Labs <a href="https://www.prnewswire.com/news-releases/avalanche-to-serve-as-core-ledger-technology-for-clearing-and-settlement-of-nyse-affiliated-upcoming-tokenized-securities-platform-302932803.html" target="_blank" rel="noopener noreferrer">announced</a> that Avalanche will serve as the core ledger technology for clearing and settlement of an upcoming NYSE-affiliated tokenized securities platform. The platform is being designed for 24/7 trading, clearing and settlement of tokenized securities, and it is subject to applicable regulatory approvals. According to <a href="https://www.theblock.co/news/business/2026-11-09-nyse-settle-tokenized-stocks-avalanche-planned-24-7-market-436208" target="_blank" rel="noopener noreferrer">The Block</a>, the decision follows about a year of testing.</p>

<h2>Some background: what NYSE is building</h2>

<p>NYSE first described this platform in January. In <a href="https://ir.theice.com/press/news-details/2026/The-New-York-Stock-Exchange-Develops-Tokenized-Securities-Platform/" target="_blank" rel="noopener noreferrer">ICE's announcement</a> on January 19, 2026, the exchange said it is developing a venue for trading and on-chain settlement of tokenized securities, with 24/7 operations, instant settlement, orders sized in dollar amounts and stablecoin-based funding. Tokenized shareholders keep their dividend and governance rights, and access goes through qualified broker-dealers. All of it is subject to regulatory approval. What November 9 added is the ledger under the clearing side: Avalanche.</p>

<h2>What was actually announced</h2>

<p>The split of roles is specific. NYSE keeps its existing technology to match trades. Avalanche provides the core ledger technology to the platform's clearing firm, the ledger that records and settles those trades. The Wall Street Journal, as cited by The Block, reports a fourth-quarter launch target. The press release itself gives no date.</p>

<p>Ava Labs CEO Emin Gün Sirer said Avalanche "will support the platform's 24/7 atomic settlement needs with dedicated infrastructure", with predictable performance and costs and the control the platform needs to meet its regulatory and operational requirements.</p>

<p>He went further on X the same day. As quoted by <a href="https://www.fxstreet.com/cryptocurrencies/news/nyse-taps-avalanche-for-clearing-and-settlement-of-tokenized-securities-202611092237" target="_blank" rel="noopener noreferrer">FXStreet</a>: "For decades, financial markets have operated on infrastructure designed around fixed trading hours and delayed settlement. There is no longer a technical reason for these constraints to exist."</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagram: the announced split of roles. Trades are matched with NYSE's existing technology, then recorded and settled on a ledger built on Avalanche technology for the platform's clearing firm, serving the platform's subscribers 24/7, subject to regulatory approval">
<rect x="8" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">1. MATCHING</text>
<text x="26" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">NYSE technology</text>
<text x="26" y="113" font-size="11" fill="var(--text-tertiary)">existing, trades matched</text>
<rect x="250" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="268" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">2. CLEARING LEDGER</text>
<text x="268" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">Avalanche</text>
<text x="268" y="113" font-size="11" fill="var(--text-tertiary)">records + settles trades</text>
<rect x="492" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">3. SUBSCRIBERS</text>
<text x="510" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">24/7 settlement</text>
<text x="510" y="113" font-size="11" fill="var(--text-tertiary)">tokenized securities</text>
<path d="M210 90 L248 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-arrow1)"/>
<path d="M452 90 L490 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-arrow2)"/>
<text x="350" y="178" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--text-secondary)">subject to applicable regulatory approvals</text>
<defs>
<marker id="nyse-arrow1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-arrow2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>What the announcement doesn't say matters too. It doesn't say whether that dedicated infrastructure is its own Avalanche L1 or something else, and it doesn't name the platform's participants beyond "subscribers". We're not going to fill those gaps with guesses.</p>

<h2>The sentence that matters most</h2>

<p>Dennis Lee, NYSE's Head of Digital Issuance, explained the choice in the same release. The platform will support equities listed on a range of blockchains, but the ledger that records and settles trades "needs to be fast and reliable, let us control who can take part", keep costs predictable and have a large developer community behind it. His conclusion: "Avalanche meets all those needs."</p>

<p>Read that from a builder's seat. One of the largest exchanges in the world, picking a ledger, put control over who can take part right next to speed and reliability. Not as a compliance step bolted on later, but as a requirement for the infrastructure itself.</p>

<h2>Where KUMPLY fits, and where it doesn't</h2>

<p>To be clear: KUMPLY has no relationship with NYSE, ICE or this platform, and nothing in this post suggests otherwise. An exchange-run venue controls participation in its own way, through its own onboarding and its own infrastructure.</p>

<p>What the announcement does is take the question mainstream. Most protocols on Avalanche don't run an exchange, and they still need an answer to "who is on the other side of this wallet?" That's the gap KUMPLY covers on the C-Chain. A verified identity becomes a public on-chain attestation (address, tier, timestamp, expiry and verifier, no identity data), and any contract or backend can check it with one call.</p>

<p>If you've never heard of KUMPLY, here's the short version, in three steps.</p>

<p><strong>1. You verify once.</strong> A person goes through KYC, a company through KYB, or the accountable owner behind an AI agent through KYA.</p>

<p><strong>2. A public credential lands on Avalanche.</strong> It records the wallet's tier, when it was issued, when it expires and who verified it. No name and no document go on-chain.</p>

<p><strong>3. Any app checks it with one call.</strong> A lending pool, a tokenized fund or an agent marketplace reads that credential directly, without asking you for your documents again.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 170" width="100%" role="img" aria-label="Diagram: how KUMPLY works in three steps. You verify once as a person, company or AI agent owner; a public credential with no identity data is written to the Avalanche C-Chain; any app checks it with one call, without asking for documents again">
<rect x="8" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 1</text>
<text x="26" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">You verify once</text>
<text x="26" y="108" font-size="11" fill="var(--text-tertiary)">person, company or agent</text>
<rect x="250" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="268" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 2</text>
<text x="268" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">Public credential</text>
<text x="268" y="108" font-size="11" fill="var(--text-tertiary)">on Avalanche, no identity data</text>
<rect x="492" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 3</text>
<text x="510" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">Any app checks it</text>
<text x="510" y="108" font-size="11" fill="var(--text-tertiary)">one call, no documents again</text>
<path d="M210 85 L248 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-step1)"/>
<path d="M452 85 L490 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-step2)"/>
<defs>
<marker id="nyse-step1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-step2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>The categories are separate, not a ladder: Tiers 1 to 3 are for people (KYC), Tier 4 is for businesses (KYB) and Tier 5 is for AI agents with an accountable owner behind them (KYA).</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 270" width="100%" role="img" aria-label="Diagram: a wallet is checked against KUMPLY's AttestationStore on the Avalanche C-Chain, a public attestation with no identity data, and the answer splits into three separate categories: a person at Tier 1 to 3 via isPersonAtLeast, a business at Tier 4 via isBusiness, and an AI agent at Tier 5 via isAgent">
<rect x="8" y="100" width="160" height="70" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="24" y="127" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">WALLET</text>
<text x="24" y="152" font-family="'Fira Code', Consolas, monospace" font-size="13" fill="var(--text-primary)">0x????</text>
<rect x="210" y="90" width="210" height="90" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="228" y="117" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">C-CHAIN</text>
<text x="228" y="142" font-size="14" font-weight="800" fill="var(--text-primary)">AttestationStore</text>
<text x="228" y="162" font-size="11" fill="var(--text-tertiary)">public, no identity data</text>
<rect x="470" y="8" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="32" font-size="13" font-weight="800" fill="var(--text-primary)">Person, Tier 1-3 (KYC)</text>
<text x="488" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isPersonAtLeast()</text>
<rect x="470" y="103" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="127" font-size="13" font-weight="800" fill="var(--text-primary)">Business, Tier 4 (KYB)</text>
<text x="488" y="147" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isBusiness()</text>
<rect x="470" y="198" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="222" font-size="13" font-weight="800" fill="var(--text-primary)">AI agent, Tier 5 (KYA)</text>
<text x="488" y="242" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isAgent()</text>
<path d="M170 135 L208 135" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who0)"/>
<path d="M422 115 L468 42" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who1)"/>
<path d="M422 135 L468 135" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who2)"/>
<path d="M422 155 L468 228" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who3)"/>
<defs>
<marker id="nyse-who0" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who3" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>In code, with <code>@kumply/sdk</code> 1.3.0, each category is its own check:</p>

<pre><code>import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const client = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

const canDeposit = await client.isPersonAtLeast(wallet, TIER.STANDARD); // a person, Tier 2 or 3
const isCompany  = await client.isBusiness(wallet);                     // Tier 4
const isAgent    = await client.isAgent(wallet);                        // Tier 5</code></pre>

<h2>Three use cases you can try today</h2>

<p>These aren't hypotheticals. <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a> runs them on Fuji with seeded wallets, no login needed:</p>

<blockquote class="blog-scenario">
<p><strong>DeFi lending.</strong> A lending protocol requires a person with Tier 2 (Standard KYC) or higher to deposit. A Tier 2 person gets in. A Tier 4 business wallet is rejected, because a business is a different category, not a higher person level.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Tokenized real estate.</strong> A tokenized real estate fund requires exactly Tier 4 (Business, KYB), so only corporate entities can invest. An unverified wallet is rejected.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>AI agent marketplace.</strong> An on-chain marketplace requires exactly Tier 5 (KYA) before an autonomous agent can list itself. A business wallet that isn't a registered agent is rejected.</p>
</blockquote>

<p>Same contract, three unrelated rules, one call each. That's the point: who gets to take part is a decision each protocol makes for itself, and it shouldn't require running your own onboarding stack to make it.</p>

<h2>What we'll say plainly</h2>

<p>An exchange choosing Avalanche for its settlement ledger is a signal for the whole ecosystem, not for any one project, and we're not going to dress it up as a win for us. What it does show is where the bar is moving: institutions want to settle on-chain, and they want to decide who participates. If you build on Avalanche, that second part is your problem too, and you don't need to run an exchange to solve it.</p>

<p>Sources: <a href="https://www.prnewswire.com/news-releases/avalanche-to-serve-as-core-ledger-technology-for-clearing-and-settlement-of-nyse-affiliated-upcoming-tokenized-securities-platform-302932803.html" target="_blank" rel="noopener noreferrer">Ava Labs press release (PR Newswire, Nov 9, 2026)</a> and <a href="https://www.theblock.co/news/business/2026-11-09-nyse-settle-tokenized-stocks-avalanche-planned-24-7-market-436208" target="_blank" rel="noopener noreferrer">The Block (Nov 9, 2026)</a>, <a href="https://ir.theice.com/press/news-details/2026/The-New-York-Stock-Exchange-Develops-Tokenized-Securities-Platform/" target="_blank" rel="noopener noreferrer">ICE (Jan 19, 2026)</a> and <a href="https://www.fxstreet.com/cryptocurrencies/news/nyse-taps-avalanche-for-clearing-and-settlement-of-tokenized-securities-202611092237" target="_blank" rel="noopener noreferrer">FXStreet (Nov 9, 2026)</a>.</p>
`,
      es: `
<p>El 9 de noviembre de 2026, Ava Labs <a href="https://www.prnewswire.com/news-releases/avalanche-to-serve-as-core-ledger-technology-for-clearing-and-settlement-of-nyse-affiliated-upcoming-tokenized-securities-platform-302932803.html" target="_blank" rel="noopener noreferrer">anunció</a> que Avalanche será la tecnología de ledger central para la compensación y liquidación de una próxima plataforma de valores tokenizados afiliada a NYSE. La plataforma se está diseñando para operar, compensar y liquidar valores tokenizados 24/7, y está sujeta a las aprobaciones regulatorias aplicables. Según <a href="https://www.theblock.co/news/business/2026-11-09-nyse-settle-tokenized-stocks-avalanche-planned-24-7-market-436208" target="_blank" rel="noopener noreferrer">The Block</a>, la decisión llega después de cerca de un año de pruebas.</p>

<h2>Un poco de contexto: qué está construyendo NYSE</h2>

<p>NYSE describió esta plataforma por primera vez en enero. En el <a href="https://ir.theice.com/press/news-details/2026/The-New-York-Stock-Exchange-Develops-Tokenized-Securities-Platform/" target="_blank" rel="noopener noreferrer">anuncio de ICE</a> del 19 de enero de 2026, la bolsa dijo que está desarrollando una plataforma para operar y liquidar on-chain valores tokenizados, con operación 24/7, liquidación inmediata, órdenes por monto en dólares y fondeo con stablecoins. Quienes tengan acciones tokenizadas conservan sus dividendos y sus derechos de voto, y el acceso es a través de broker-dealers calificados. Todo está sujeto a aprobación regulatoria. Lo que agregó el 9 de noviembre es el ledger que va debajo de la parte de compensación: Avalanche.</p>

<h2>Qué se anunció en realidad</h2>

<p>El reparto de papeles es concreto. NYSE mantiene su tecnología actual para emparejar las órdenes. Avalanche aporta la tecnología de ledger a la firma de compensación de la plataforma, el registro donde esas operaciones se anotan y se liquidan. The Wall Street Journal, citado por The Block, reporta que la meta de lanzamiento es el cuarto trimestre. El comunicado en sí no da fecha.</p>

<p>Emin Gün Sirer, CEO de Ava Labs, dijo que Avalanche "will support the platform's 24/7 atomic settlement needs with dedicated infrastructure" (soportará la liquidación atómica 24/7 de la plataforma con infraestructura dedicada), con rendimiento y costos predecibles y el control que la plataforma necesita para cumplir sus requisitos regulatorios y operativos.</p>

<p>Ese mismo día fue más lejos en X. Según cita <a href="https://www.fxstreet.com/cryptocurrencies/news/nyse-taps-avalanche-for-clearing-and-settlement-of-tokenized-securities-202611092237" target="_blank" rel="noopener noreferrer">FXStreet</a>: "For decades, financial markets have operated on infrastructure designed around fixed trading hours and delayed settlement. There is no longer a technical reason for these constraints to exist." (Durante décadas, los mercados financieros han operado sobre infraestructura diseñada en torno a horarios fijos y liquidación con retraso. Ya no hay ninguna razón técnica para que existan esas limitaciones.)</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagrama: el reparto de papeles anunciado. Las operaciones se emparejan con la tecnologia actual de NYSE, luego se registran y liquidan en un ledger construido con tecnologia de Avalanche para la firma de compensacion de la plataforma, al servicio de sus suscriptores 24/7, sujeto a aprobacion regulatoria">
<rect x="8" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">1. EMPAREJAMIENTO</text>
<text x="26" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">Tecnología NYSE</text>
<text x="26" y="113" font-size="11" fill="var(--text-tertiary)">la actual, empareja órdenes</text>
<rect x="250" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="268" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">2. LEDGER</text>
<text x="268" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">Avalanche</text>
<text x="268" y="113" font-size="11" fill="var(--text-tertiary)">registra + liquida</text>
<rect x="492" y="40" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="67" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">3. SUSCRIPTORES</text>
<text x="510" y="93" font-size="15" font-weight="800" fill="var(--text-primary)">Liquidación 24/7</text>
<text x="510" y="113" font-size="11" fill="var(--text-tertiary)">valores tokenizados</text>
<path d="M210 90 L248 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-arrow1-es)"/>
<path d="M452 90 L490 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-arrow2-es)"/>
<text x="350" y="178" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--text-secondary)">sujeto a las aprobaciones regulatorias aplicables</text>
<defs>
<marker id="nyse-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>Lo que el anuncio no dice también importa. No dice si esa infraestructura dedicada es una L1 propia de Avalanche u otra cosa, y no nombra a los participantes de la plataforma más allá de "suscriptores". No vamos a llenar esos huecos con suposiciones.</p>

<h2>La frase que más importa</h2>

<p>Dennis Lee, Head of Digital Issuance de NYSE, explicó la decisión en el mismo comunicado. La plataforma soportará acciones listadas en varias blockchains, pero el ledger que registra y liquida las operaciones "needs to be fast and reliable, let us control who can take part" (tiene que ser rápido y confiable, y dejarnos controlar quién puede participar), mantener costos predecibles y tener una comunidad grande de desarrolladores detrás. Su conclusión: "Avalanche meets all those needs" (Avalanche cumple con todo eso).</p>

<p>Léelo desde la silla de un builder. Una de las bolsas más grandes del mundo, al elegir un ledger, puso el control sobre quién puede participar al mismo nivel que la velocidad y la confiabilidad. No como un paso de compliance que se agrega después, sino como requisito de la infraestructura misma.</p>

<h2>Dónde entra KUMPLY, y dónde no</h2>

<p>Para que quede claro: KUMPLY no tiene ninguna relación con NYSE, con ICE ni con esta plataforma, y nada en este post sugiere lo contrario. Una plataforma operada por una bolsa controla la participación a su manera, con su propio onboarding y su propia infraestructura.</p>

<p>Lo que sí hace el anuncio es volver la pregunta tema de todos. La mayoría de los protocolos en Avalanche no opera una bolsa, y aun así necesita responder "¿quién está del otro lado de esta wallet?". Ese es el hueco que cubre KUMPLY en la C-Chain. Una identidad verificada se convierte en una attestation pública on-chain (dirección, tier, fecha, vencimiento y verificador, sin datos de identidad), y cualquier contrato o backend la puede consultar con una sola llamada.</p>

<p>Si nunca habías oído de KUMPLY, esta es la versión corta, en tres pasos.</p>

<p><strong>1. Te verificas una vez.</strong> Una persona pasa por KYC, una empresa por KYB, o el dueño responsable de un agente de IA por KYA.</p>

<p><strong>2. Queda una credencial pública en Avalanche.</strong> Registra el tier de la wallet, cuándo se emitió, cuándo vence y quién la verificó. Ni tu nombre ni tus documentos van a la cadena.</p>

<p><strong>3. Cualquier app la consulta con una sola llamada.</strong> Un pool de préstamos, un fondo tokenizado o un marketplace de agentes lee esa credencial directo, sin volver a pedirte tus documentos.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 170" width="100%" role="img" aria-label="Diagrama: como funciona KUMPLY en tres pasos. Te verificas una vez como persona, empresa o dueno de un agente de IA; se escribe una credencial publica sin datos de identidad en la C-Chain de Avalanche; cualquier app la consulta con una sola llamada, sin volver a pedir documentos">
<rect x="8" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 1</text>
<text x="26" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">Te verificas una vez</text>
<text x="26" y="108" font-size="11" fill="var(--text-tertiary)">persona, empresa o agente</text>
<rect x="250" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="268" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 2</text>
<text x="268" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">Credencial pública</text>
<text x="268" y="108" font-size="11" fill="var(--text-tertiary)">en Avalanche, sin tus documentos</text>
<rect x="492" y="30" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="58" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 3</text>
<text x="510" y="86" font-size="15" font-weight="800" fill="var(--text-primary)">Cualquier app la consulta</text>
<text x="510" y="108" font-size="11" fill="var(--text-tertiary)">una llamada, sin documentos</text>
<path d="M210 85 L248 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-step1-es)"/>
<path d="M452 85 L490 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-step2-es)"/>
<defs>
<marker id="nyse-step1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-step2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>Las categorías son separadas, no una escalera: los Tiers 1 a 3 son para personas (KYC), el Tier 4 para empresas (KYB) y el Tier 5 para agentes de IA con un dueño responsable detrás (KYA).</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 270" width="100%" role="img" aria-label="Diagrama: una wallet se consulta contra el AttestationStore de KUMPLY en la C-Chain de Avalanche, una attestation publica sin datos de identidad, y la respuesta se divide en tres categorias separadas: una persona en Tier 1 a 3 via isPersonAtLeast, una empresa en Tier 4 via isBusiness, y un agente de IA en Tier 5 via isAgent">
<rect x="8" y="100" width="160" height="70" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="24" y="127" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">WALLET</text>
<text x="24" y="152" font-family="'Fira Code', Consolas, monospace" font-size="13" fill="var(--text-primary)">0x????</text>
<rect x="210" y="90" width="210" height="90" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="228" y="117" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">C-CHAIN</text>
<text x="228" y="142" font-size="14" font-weight="800" fill="var(--text-primary)">AttestationStore</text>
<text x="228" y="162" font-size="11" fill="var(--text-tertiary)">pública, sin datos de identidad</text>
<rect x="470" y="8" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="32" font-size="13" font-weight="800" fill="var(--text-primary)">Persona, Tier 1-3 (KYC)</text>
<text x="488" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isPersonAtLeast()</text>
<rect x="470" y="103" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="127" font-size="13" font-weight="800" fill="var(--text-primary)">Empresa, Tier 4 (KYB)</text>
<text x="488" y="147" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isBusiness()</text>
<rect x="470" y="198" width="222" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="488" y="222" font-size="13" font-weight="800" fill="var(--text-primary)">Agente de IA, Tier 5 (KYA)</text>
<text x="488" y="242" font-family="'Fira Code', Consolas, monospace" font-size="11" fill="var(--accent)">isAgent()</text>
<path d="M170 135 L208 135" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who0-es)"/>
<path d="M422 115 L468 42" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who1-es)"/>
<path d="M422 135 L468 135" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who2-es)"/>
<path d="M422 155 L468 228" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nyse-who3-es)"/>
<defs>
<marker id="nyse-who0-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nyse-who3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>En código, con <code>@kumply/sdk</code> 1.3.0, cada categoría es su propia consulta:</p>

<pre><code>import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const client = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

const canDeposit = await client.isPersonAtLeast(wallet, TIER.STANDARD); // una persona, Tier 2 o 3
const isCompany  = await client.isBusiness(wallet);                     // Tier 4
const isAgent    = await client.isAgent(wallet);                        // Tier 5</code></pre>

<h2>Tres casos de uso que puedes probar hoy</h2>

<p>No son hipotéticos. <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a> los corre en Fuji con wallets de prueba, sin login:</p>

<blockquote class="blog-scenario">
<p><strong>Préstamos DeFi.</strong> Un protocolo de préstamos exige una persona con Tier 2 (KYC Estándar) o más para depositar. Una persona Tier 2 entra. Una wallet de empresa Tier 4 se rechaza, porque una empresa es otra categoría, no un nivel más alto de persona.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Bienes raíces tokenizados.</strong> Un fondo tokenizado de bienes raíces exige exactamente Tier 4 (Empresa, KYB), así que solo invierten entidades corporativas. Una wallet sin verificar se rechaza.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Marketplace de agentes de IA.</strong> Un marketplace on-chain exige exactamente Tier 5 (KYA) antes de que un agente autónomo se pueda listar. Una wallet de empresa que no es un agente registrado se rechaza.</p>
</blockquote>

<p>El mismo contrato, tres reglas sin relación entre sí, una llamada cada una. De eso se trata: quién puede participar es una decisión que cada protocolo toma por su cuenta, y no debería exigir montar tu propio sistema de onboarding para tomarla.</p>

<h2>Lo que decimos sin rodeos</h2>

<p>Que una bolsa elija Avalanche para su ledger de liquidación es una señal para todo el ecosistema, no para un proyecto en particular, y no lo vamos a disfrazar de logro nuestro. Lo que sí muestra es hacia dónde se mueve la vara: las instituciones quieren liquidar on-chain, y quieren decidir quién participa. Si construyes en Avalanche, esa segunda parte también es tu problema, y no necesitas operar una bolsa para resolverla.</p>

<p>Fuentes: <a href="https://www.prnewswire.com/news-releases/avalanche-to-serve-as-core-ledger-technology-for-clearing-and-settlement-of-nyse-affiliated-upcoming-tokenized-securities-platform-302932803.html" target="_blank" rel="noopener noreferrer">comunicado de Ava Labs (PR Newswire, 9 nov 2026)</a> y <a href="https://www.theblock.co/news/business/2026-11-09-nyse-settle-tokenized-stocks-avalanche-planned-24-7-market-436208" target="_blank" rel="noopener noreferrer">The Block (9 nov 2026)</a>, <a href="https://ir.theice.com/press/news-details/2026/The-New-York-Stock-Exchange-Develops-Tokenized-Securities-Platform/" target="_blank" rel="noopener noreferrer">ICE (19 ene 2026)</a> y <a href="https://www.fxstreet.com/cryptocurrencies/news/nyse-taps-avalanche-for-clearing-and-settlement-of-tokenized-securities-202611092237" target="_blank" rel="noopener noreferrer">FXStreet (9 nov 2026)</a>.</p>
`,
    },
  },
  {
    slug: "building-with-kumply-kyc-kyb-kya",
    date: "2026-10-13",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 7,
    category: "GUIDE",
    title: {
      en: "A Builder's Guide to KUMPLY: KYC, KYB, and KYA in One SDK",
      es: "Guía para Builders de KUMPLY: KYC, KYB y KYA en un Solo SDK",
    },
    excerpt: {
      en: "A compliance check often starts with one question: is this address a verified person. KUMPLY's AttestationStore answers three separate questions, person, business, or AI agent, because those aren't rungs on the same ladder. A practical guide: what each category is for, how to call it from the SDK published on npm today, a simple flow diagram, and four product shapes that use it.",
      es: "Una revisión de compliance suele empezar con una pregunta: si esta dirección es una persona verificada. El AttestationStore de KUMPLY responde tres preguntas distintas, persona, empresa o agente de IA, porque no son escalones de la misma escalera. Una guía práctica: para qué sirve cada categoría, cómo llamarla desde el SDK publicado hoy en npm, un diagrama simple del flujo, y cuatro formas de producto que la usan.",
    },
    bodyHtml: {
      en: `
<p>Most "check KYC" integrations answer a single yes-or-no question: is this address a verified person. KUMPLY's AttestationStore answers three separate questions, because an address can be a verified person, a verified business, or a verified AI agent, and those are different kinds of thing, not three steps up the same ladder. This is a practical walkthrough for builders: what each category actually gates, how to call it from the SDK that is live on npm today, a simple diagram of the flow, and four product shapes that use one category or another.</p>

<h2>Three categories, not one ladder</h2>

<p><strong>KYC, tiers 1 to 3 (person):</strong> a ladder for individuals, Basic, Standard, and Enhanced. It answers "is this a verified person, and how deep was the check." Gate a feature on a minimum level with <code>isPersonAtLeast()</code>.</p>

<p><strong>KYB, tier 4 (business):</strong> a separate category, not a level above Enhanced. It answers "is this address controlled by a verified business," for cases like invoicing, payroll, or B2B settlement where the counterparty needs to be a company, not an individual.</p>

<p><strong>KYA, tier 5 (agent):</strong> also separate, built for addresses an autonomous AI agent controls directly. It answers "does a verified operator stand behind this agent," for marketplaces or payment rails where the counterparty might not be a human at all.</p>

<h2>Integrating with the SDK</h2>

<p>The SDK is <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> on npm (version 1.3.0 as of this post). Install it with your package manager of choice:</p>

<pre><code>pnpm add @kumply/sdk    # or npm / yarn</code></pre>

<p>Point a client at Fuji and read an address's attestation with <code>verify()</code>, a free view call that works even while the contract is paused:</p>

<pre><code>import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const client = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

const result = await client.verify(address);
// { verified, tier, timestamp, expiry }</code></pre>

<p><code>result.tier</code> is a raw number, 1 through 5. Comparing it directly makes it easy to get the category wrong: checking <code>tier &gt;= 4</code> for "is this a business" also passes a Tier 5 agent, because 5 is greater than 4 on a plain number line. The SDK's category helpers do the right comparison for you: a range for people, an exact tier for a business or an agent.</p>

<pre><code>const canUsePool = await client.isPersonAtLeast(address, TIER.STANDARD);
const canInvoice = await client.isBusiness(address);
const canTrade = await client.isAgent(address);</code></pre>

<p>There is also a <code>hasTier(address, tier)</code> method, kept for backward compatibility and marked <code>@deprecated</code> in the published types. It does the plain "greater than or equal" comparison, so <code>hasTier(address, TIER.KYB)</code> returns true for a Tier 5 agent too, and <code>hasTier(address, TIER.STANDARD)</code> returns true for a Tier 4 business. Neither of those is usually what you want, which is exactly why the category-specific helpers exist. Use <code>isPersonAtLeast</code>, <code>isBusiness</code>, or <code>isAgent</code> for anything new.</p>

<h2>How the check flows</h2>

<figure class="blog-diagram">
<svg viewBox="0 0 700 340" width="100%" role="img" aria-label="Diagram: an app calls KUMPLY's verify() or a category helper on Fuji for an address, AttestationStore's response comes back, and depending on the category, the app allows a person at or above a tier, a business, or an agent, or blocks the action if nothing matches.">
<rect x="8" y="20" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="47" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">REQUEST</text>
<text x="26" y="72" font-size="15" font-weight="800" fill="var(--text-primary)">Your app</text>
<text x="26" y="94" font-size="12" fill="var(--text-tertiary)">checks an address before</text>
<text x="26" y="110" font-size="12" fill="var(--text-tertiary)">an on-chain action</text>
<rect x="255" y="20" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="273" y="47" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ON-CHAIN, FUJI</text>
<text x="273" y="72" font-size="15" font-weight="800" fill="var(--text-primary)">AttestationStore</text>
<text x="273" y="94" font-size="12" fill="var(--text-tertiary)">verify() or a category</text>
<text x="273" y="110" font-size="12" fill="var(--text-tertiary)">helper, free read</text>
<path d="M198 58 L251 58" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow1-en)"/>
<path d="M251 88 L198 88" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow2-en)"/>
<text x="224" y="49" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">call</text>
<text x="224" y="101" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">ack</text>
<path d="M103 120 L103 150 L597 150" stroke="var(--accent)" stroke-width="2" fill="none"/>
<path d="M103 150 L103 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow3-en)"/>
<path d="M350 150 L350 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow4-en)"/>
<path d="M597 150 L597 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow5-en)"/>
<text x="350" y="142" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">based on tier</text>
<rect x="8" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYC</text>
<text x="26" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Person, tier 1-3</text>
<text x="26" y="264" font-size="12" fill="var(--text-tertiary)">isPersonAtLeast()</text>
<text x="26" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; allow</text>
<rect x="255" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYB</text>
<text x="273" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Business, tier 4</text>
<text x="273" y="264" font-size="12" fill="var(--text-tertiary)">isBusiness()</text>
<text x="273" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; allow</text>
<rect x="502" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYA</text>
<text x="520" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Agent, tier 5</text>
<text x="520" y="264" font-size="12" fill="var(--text-tertiary)">isAgent()</text>
<text x="520" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; allow</text>
<text x="8" y="308" font-size="12" fill="var(--text-tertiary)">No match: request blocked,</text>
<text x="8" y="325" font-size="12" fill="var(--text-tertiary)">no on-chain action, no gas spent</text>
<defs>
<marker id="bld-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow3-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow4-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow5-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>The app reads the address once, either with <code>verify()</code> or with the category helper it actually needs, and KUMPLY's response (whether that address holds a valid, non-expired attestation at the right tier) is what decides which of the three paths the app takes, or whether it blocks the action and spends no gas at all.</p>

<h2>Four things you could build</h2>

<div class="blog-scenario">
<p><strong>1. A DeFi pool gated to verified people.</strong> KYC. Check <code>isPersonAtLeast(address, TIER.BASIC)</code> (or a higher level, your call) before a deposit, so the pool only holds funds from addresses with some identity behind them.</p>
<p><strong>2. A marketplace where only verified agents transact.</strong> KYA. Check <code>isAgent(address)</code> before an autonomous agent is allowed to list, bid, or settle, so a buyer knows a verified operator stands behind whatever it's dealing with.</p>
<p><strong>3. Payments or payroll between verified businesses.</strong> KYB. Check <code>isBusiness(address)</code> on both sides of a B2B transfer, so the counterparty is a company, not an anonymous wallet.</p>
<p><strong>4. One person, one vote, no bots.</strong> KYC. Check <code>isPersonAtLeast(address, TIER.BASIC)</code> before a wallet is allowed to vote, so a single verified person can't split one voice into a hundred addresses.</p>
</div>

<p>Where this stands: everything above runs on Avalanche Fuji testnet. The attestations you'll see there, including any we issue ourselves for testing, are demo attestations: KUMPLY's own team issues them directly, with no document check or identity verification behind them. Please don't read a pilot Tier 5 as proof of who actually operates an address. Mainnet C-Chain hosts the same contracts read-only, with zero attestations issued until we activate Sumsub in production.</p>

<p>Full reference docs and more integration patterns (paymasters, smart accounts) are at <a href="https://kumply.xyz/developers" target="_blank" rel="noopener noreferrer">kumply.xyz/developers</a>, and the general technical documentation is at <a href="https://kumply.xyz/docs" target="_blank" rel="noopener noreferrer">kumply.xyz/docs</a>.</p>
`,
      es: `
<p>La mayoría de las integraciones que "revisan KYC" responden una sola pregunta de sí o no: si esta dirección es una persona verificada. El AttestationStore de KUMPLY responde tres preguntas distintas, porque una dirección puede ser una persona verificada, una empresa verificada o un agente de IA verificado, y son tipos de cosa diferentes, no tres escalones de la misma escalera. Esta es una guía práctica para builders: qué controla en realidad cada categoría, cómo llamarla desde el SDK que hoy está publicado en npm, un diagrama simple del flujo, y cuatro formas de producto que usan una u otra categoría.</p>

<h2>Tres categorías, no una escalera</h2>

<p><strong>KYC, tiers 1 a 3 (persona):</strong> una escalera para individuos, Basic, Standard y Enhanced. Responde "¿es esta una persona verificada, y qué tan profunda fue la revisión?". Controla una función con un nivel mínimo usando <code>isPersonAtLeast()</code>.</p>

<p><strong>KYB, tier 4 (empresa):</strong> una categoría separada, no un nivel arriba de Enhanced. Responde "¿esta dirección la controla una empresa verificada?", para casos como facturación, nómina o liquidación B2B donde la contraparte necesita ser una empresa, no un individuo.</p>

<p><strong>KYA, tier 5 (agente):</strong> también separada, pensada para direcciones que controla directamente un agente de IA autónomo. Responde "¿hay un operador verificado detrás de este agente?", para marketplaces o rieles de pago donde la contraparte podría no ser humana en absoluto.</p>

<h2>Integración con el SDK</h2>

<p>El SDK es <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> en npm (versión 1.3.0 al momento de este post). Instálalo con tu gestor de paquetes favorito:</p>

<pre><code>pnpm add @kumply/sdk    # o npm / yarn</code></pre>

<p>Apunta un cliente a Fuji y lee la attestation de una dirección con <code>verify()</code>, una lectura gratuita que funciona incluso con el contrato pausado:</p>

<pre><code>import { KumplyClient, DEPLOYMENTS, TIER } from "@kumply/sdk";

const client = new KumplyClient({
  network: "fuji",
  contractAddress: DEPLOYMENTS.fuji.attestationStore,
});

const result = await client.verify(address);
// { verified, tier, timestamp, expiry }</code></pre>

<p><code>result.tier</code> es un número crudo, del 1 al 5. Compararlo directamente hace fácil confundir la categoría: revisar <code>tier &gt;= 4</code> para "es una empresa" también deja pasar a un agente Tier 5, porque 5 es mayor que 4 en una recta numérica simple. Los helpers de categoría del SDK hacen la comparación correcta por ti: un rango para personas, un tier exacto para una empresa o un agente.</p>

<pre><code>const puedeUsarPool = await client.isPersonAtLeast(address, TIER.STANDARD);
const puedeFacturar = await client.isBusiness(address);
const puedeOperar = await client.isAgent(address);</code></pre>

<p>También existe un método <code>hasTier(address, tier)</code>, que se mantiene por compatibilidad hacia atrás y está marcado <code>@deprecated</code> en los tipos publicados. Hace la comparación simple de "mayor o igual", así que <code>hasTier(address, TIER.KYB)</code> también regresa true para un agente Tier 5, y <code>hasTier(address, TIER.STANDARD)</code> regresa true para una empresa Tier 4. Casi nunca es lo que quieres, y es justo por eso que existen los helpers de categoría. Usa <code>isPersonAtLeast</code>, <code>isBusiness</code> o <code>isAgent</code> para cualquier cosa nueva.</p>

<h2>Cómo fluye la revisión</h2>

<figure class="blog-diagram">
<svg viewBox="0 0 700 340" width="100%" role="img" aria-label="Diagrama: una app llama al verify() de KUMPLY o a un helper de categoría en Fuji para una dirección, la respuesta de AttestationStore regresa, y según la categoría, la app permite a una persona en un tier o más, a una empresa o a un agente, o bloquea la acción si nada coincide.">
<rect x="8" y="20" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="47" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">SOLICITUD</text>
<text x="26" y="72" font-size="15" font-weight="800" fill="var(--text-primary)">Tu app</text>
<text x="26" y="94" font-size="12" fill="var(--text-tertiary)">revisa una dirección antes</text>
<text x="26" y="110" font-size="12" fill="var(--text-tertiary)">de una acción on-chain</text>
<rect x="255" y="20" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="273" y="47" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ON-CHAIN, FUJI</text>
<text x="273" y="72" font-size="15" font-weight="800" fill="var(--text-primary)">AttestationStore</text>
<text x="273" y="94" font-size="12" fill="var(--text-tertiary)">verify() o un helper</text>
<text x="273" y="110" font-size="12" fill="var(--text-tertiary)">de categoría, lectura gratis</text>
<path d="M198 58 L251 58" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow1-es)"/>
<path d="M251 88 L198 88" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow2-es)"/>
<text x="224" y="49" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">llama</text>
<text x="224" y="101" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">ack</text>
<path d="M103 120 L103 150 L597 150" stroke="var(--accent)" stroke-width="2" fill="none"/>
<path d="M103 150 L103 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow3-es)"/>
<path d="M350 150 L350 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow4-es)"/>
<path d="M597 150 L597 188" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#bld-arrow5-es)"/>
<text x="350" y="142" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">según el tier</text>
<rect x="8" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYC</text>
<text x="26" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Persona, tier 1-3</text>
<text x="26" y="264" font-size="12" fill="var(--text-tertiary)">isPersonAtLeast()</text>
<text x="26" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; permite</text>
<rect x="255" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYB</text>
<text x="273" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Empresa, tier 4</text>
<text x="273" y="264" font-size="12" fill="var(--text-tertiary)">isBusiness()</text>
<text x="273" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; permite</text>
<rect x="502" y="190" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="217" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">KYA</text>
<text x="520" y="242" font-size="14" font-weight="800" fill="var(--text-primary)">Agente, tier 5</text>
<text x="520" y="264" font-size="12" fill="var(--text-tertiary)">isAgent()</text>
<text x="520" y="280" font-size="12" fill="var(--text-tertiary)">-&gt; permite</text>
<text x="8" y="308" font-size="12" fill="var(--text-tertiary)">Sin match: solicitud bloqueada,</text>
<text x="8" y="325" font-size="12" fill="var(--text-tertiary)">sin acción on-chain, sin gastar gas</text>
<defs>
<marker id="bld-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow4-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="bld-arrow5-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>La app lee la dirección una sola vez, con <code>verify()</code> o con el helper de categoría que de verdad necesita, y la respuesta de KUMPLY (si esa dirección tiene una attestation válida y sin vencer en el tier correcto) es lo que decide cuál de los tres caminos toma la app, o si bloquea la acción y no gasta nada de gas.</p>

<h2>Cuatro cosas que podrías construir</h2>

<div class="blog-scenario">
<p><strong>1. Un pool de DeFi solo para usuarios verificados.</strong> KYC. Revisa <code>isPersonAtLeast(address, TIER.BASIC)</code> (o un nivel más alto, tú decides) antes de un depósito, para que el pool solo reciba fondos de direcciones con alguna identidad detrás.</p>
<p><strong>2. Un marketplace donde solo transaccionan agentes verificados.</strong> KYA. Revisa <code>isAgent(address)</code> antes de que un agente autónomo pueda publicar, ofertar o liquidar, para que quien compra sepa que hay un operador verificado detrás de lo que sea que esté tratando.</p>
<p><strong>3. Pagos o nómina entre empresas verificadas.</strong> KYB. Revisa <code>isBusiness(address)</code> en ambos lados de una transferencia B2B, para que la contraparte sea una empresa, no una wallet anónima.</p>
<p><strong>4. Una persona, un voto, sin bots.</strong> KYC. Revisa <code>isPersonAtLeast(address, TIER.BASIC)</code> antes de dejar votar a una wallet, para que una sola persona verificada no pueda dividir su voz en cien direcciones.</p>
</div>

<p>Dónde está esto hoy: todo lo anterior corre en la testnet Fuji de Avalanche. Las attestations que vas a ver ahí, incluyendo cualquiera que emitamos nosotros mismos para pruebas, son attestations de demo: el propio equipo de KUMPLY las emite directamente, sin revisión de documentos ni verificación de identidad detrás. Por favor no leas un Tier 5 de piloto como prueba de quién opera de verdad una dirección. Mainnet C-Chain aloja los mismos contratos en modo de solo lectura, con cero attestations emitidas hasta que activemos Sumsub en producción.</p>

<p>La documentación completa y más patrones de integración (paymasters, smart accounts) están en <a href="https://kumply.xyz/developers" target="_blank" rel="noopener noreferrer">kumply.xyz/developers</a>, y la documentación técnica general está en <a href="https://kumply.xyz/docs" target="_blank" rel="noopener noreferrer">kumply.xyz/docs</a>.</p>
`,
    },
  },
  {
    slug: "0xgasless-paymaster-pilot-kya",
    date: "2026-10-08",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 6,
    category: "PILOT",
    title: {
      en: "How a Paymaster Decides Who Gets Free Gas: Our Testnet Pilot With 0xgasless",
      es: "Cómo un Paymaster Decide a Quién Patrocinarle el Gas: Nuestro Piloto en Testnet con 0xgasless",
    },
    excerpt: {
      en: "A paymaster that sponsors gas for any wallet drains fast. In a technical pilot on Fuji testnet, 0xgasless's sponsorship service checked KUMPLY's verify() before approving gas: a control wallet was refused without an attestation, then sponsored after one was issued. Three transactions you can check, one ERC-7562 detail that breaks on-chain versions of the check, and an honest status: testnet, demo attestations, no mainnet use.",
      es: "Un paymaster que patrocina el gas de cualquier wallet se vacía rápido. En un piloto técnico en testnet Fuji, el servicio de patrocinio de 0xgasless consultó el verify() de KUMPLY antes de aprobar el gas: una wallet de control fue rechazada sin attestation y luego patrocinada después de que se le emitió una. Tres transacciones que puedes revisar, un detalle de ERC-7562 que rompe las versiones on-chain de la revisión, y un estado honesto: testnet, attestations de demo, sin uso en mainnet.",
    },
    bodyHtml: {
      en: `
<p>A paymaster pays the gas fee for someone else's transaction. That is the appeal of ERC-4337 for onboarding: a new user or an AI agent can act without first holding the chain's native token. It is also an open invitation. A paymaster that sponsors every wallet that asks gets scripted wallets, and its deposit drains as fast as someone can write a loop.</p>

<p>We ran a technical pilot on Avalanche Fuji testnet with 0xGasless, which runs ERC-4337 account-abstraction infrastructure (bundler, paymaster, smart accounts) and x402 payment rails on Avalanche, and showed it live on September 30, 2026. It tests one answer to "who do we sponsor?": the accounts that hold a valid KUMPLY attestation, and nobody else. This post covers what ran, three transactions you can check yourself, one ERC-7562 detail that trips up on-chain versions of this check, and what the pilot does not prove.</p>

<h2>The problem: free gas attracts everything</h2>

<p>Gating sponsorship needs a signal with three properties. It has to be cheap to check on every request. It has to expire or be revocable, so a bad actor does not keep access forever. And it has to attach to the address that actually sends the UserOperation, which in ERC-4337 is the smart account (<code>userOp.sender</code>), not the EOA that controls it. An allowlist maintained by hand covers none of that at scale. An attestation read from a public contract covers all three.</p>

<h2>How the pilot is wired</h2>

<p>0xgasless runs a sponsorship service in front of its paymaster. For UserOperations submitted under the pilot's API key on Fuji, the service calls KUMPLY's <code>verify()</code> for the smart account and approves sponsorship only when the account holds a valid attestation. Which tier it requires is their policy to set. The approval travels with the UserOperation as paymaster data, and on-chain their paymaster contract checks that the approval is genuine before the EntryPoint runs the operation.</p>

<p>One point worth being exact about: that on-chain paymaster does not read KUMPLY. It is a <code>VerifyingSingletonPaymaster</code> (source verified on Routescan), and its bytecode contains neither our AttestationStore address nor the selectors for <code>verify()</code> or <code>attestations()</code>. The KUMPLY check happens in the service. The chain only confirms the service's approval.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 250" width="100%" role="img" aria-label="Diagram: a smart account sends a UserOperation asking for sponsored gas, the 0xgasless service calls KUMPLY's verify() on Fuji, and AttestationStore's response is what triggers the service to sign an approval, only when the account holds a valid attestation, then the EntryPoint and the paymaster check that approval on-chain and run the operation. Without a valid attestation the service refuses and no gas is spent. Only step 3 is a transaction.">
<rect x="8" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 1</text>
<text x="26" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">UserOperation</text>
<text x="26" y="100" font-size="12" fill="var(--text-tertiary)">from a smart account</text>
<text x="26" y="118" font-size="12" fill="var(--text-tertiary)">asks for sponsored gas</text>
<rect x="255" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 2</text>
<text x="273" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">0xgasless service</text>
<text x="273" y="100" font-size="12" fill="var(--text-tertiary)">reads KUMPLY verify()</text>
<text x="273" y="118" font-size="12" fill="var(--text-tertiary)">signs approval if valid</text>
<rect x="502" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 3</text>
<text x="520" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">On-chain, Fuji</text>
<text x="520" y="100" font-size="12" fill="var(--text-tertiary)">EntryPoint + paymaster</text>
<text x="520" y="118" font-size="12" fill="var(--text-tertiary)">check approval, run op</text>
<rect x="225" y="178" width="250" height="56" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="243" y="203" font-size="13" font-weight="800" fill="var(--text-primary)">KUMPLY AttestationStore</text>
<text x="243" y="222" font-size="12" fill="var(--text-tertiary)">verify(sender), free read</text>
<path d="M202 82 L251 82" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow1-en)"/>
<path d="M449 82 L498 82" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow2-en)"/>
<path d="M330 144 L330 174" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow3-en)"/>
<path d="M370 174 L370 144" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow4-en)"/>
<text x="322" y="163" font-size="9" fill="var(--text-tertiary)" text-anchor="end">call</text>
<text x="378" y="163" font-size="9" fill="var(--text-tertiary)" text-anchor="start">ack</text>
<text x="8" y="196" font-size="12" fill="var(--text-tertiary)">No valid attestation:</text>
<text x="8" y="214" font-size="12" fill="var(--text-tertiary)">refused, no gas spent</text>
<text x="502" y="196" font-size="12" fill="var(--text-tertiary)">Only step 3 is a</text>
<text x="502" y="214" font-size="12" fill="var(--text-tertiary)">transaction</text>
<defs>
<marker id="pmp-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow3-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow4-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>The demo, in three transactions</h2>

<p>During the live demo, 0xgasless's service refused to sponsor a control wallet that had no attestation. We then issued a Tier 5 attestation to it, and the same wallet was sponsored. The refusal happened inside their service, so it has no transaction. What the chain does show is that the control account had no attestation at block 58,898,378, one block before we issued it. The three moments that did land on-chain are all on Fuji, and you can check each one. All times are UTC, September 30, 2026.</p>

<div class="blog-scenario">
<p><strong>1. Sponsored operation, original pilot wallet.</strong> Block 58,898,127, 15:05:58. A UserOperation from the smart account that already held a demo Tier 5 attestation (issued on September 25), paid for by the paymaster: <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70" target="_blank" rel="noopener noreferrer">0xc3b40a...2b70</a>. Status success. The paymaster paid 0.000191 AVAX in test gas.</p>
<p><strong>2. Attestation issued to the control wallet.</strong> Block 58,898,379, 15:14:04. One <code>AttestationIssued</code> event, with the control account <code>0x91a0...Bf33</code> as the subject, Tier 5, expiry September 30, 2027: <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa" target="_blank" rel="noopener noreferrer">0x084e7d...d8aa</a>. Status success. Issued by KUMPLY's verifier key, on our side.</p>
<p><strong>3. Sponsored operation, control wallet.</strong> Block 58,898,490, 15:17:38. The same account, now sponsored: <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">0x4a4490...d9b1</a>. Status success. The paymaster paid 0.000480 AVAX in test gas.</p>
</div>

<p>One detail in transaction 3 is easy to miss. The control account did not exist yet. That UserOperation carried <code>initCode</code>, and the logs include an <code>AccountDeployed</code> event, so the account was deployed by the very operation that was sponsored. We had issued the attestation to an address that was still counterfactual, and it worked because the attestation is keyed by address, not by whether code lives there yet. It also shows why the check has to run on <code>userOp.sender</code>: that is the address that exists in the UserOperation before anything is deployed.</p>

<h2>The ERC-7562 catch: verify() can't run inside validation</h2>

<p>The pilot checks KUMPLY off-chain, so it never hit this. A team that wants the check inside its own paymaster will. ERC-7562 defines the validation rules bundlers enforce on UserOperations, and rule OP-011 blocks a list of opcodes during validation, including <code>TIMESTAMP</code>. KUMPLY's <code>verify()</code> compares the expiry with <code>block.timestamp</code>, which is exactly that opcode. Call it from <code>validatePaymasterUserOp</code> and a bundler that enforces ERC-7562 will reject the operation.</p>

<p>The fix is to read the raw record instead. <code>attestations(sender)</code> returns the stored fields without comparing time, and the paymaster hands the expiry to the EntryPoint as <code>validUntil</code> in the returned <code>validationData</code>. The EntryPoint enforces that time check itself, outside validation. In our example, <code>kumplyValidationData(sender)</code> returns the rejection value when there is no attestation, when it was revoked, or when the tier is not exactly the required one, and otherwise packs the expiry into <code>validUntil</code>. The tier match is exact on purpose: tiers 1 to 3 are a ladder for people, while 4 (business) and 5 (agent) are separate categories.</p>

<p>The example is <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/contracts/examples/KumplyPaymasterCheck.sol" target="_blank" rel="noopener noreferrer"><code>KumplyPaymasterCheck.sol</code></a>, with <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/test/KumplyPaymasterCheck.test.ts" target="_blank" rel="noopener noreferrer">10 Hardhat tests</a> that pass today. They cover a never-attested account, a person tier, a business, revocation, an expired record, a re-issue, and a trace check that the function never executes <code>TIMESTAMP</code>, unlike <code>verify()</code>. It is example code, not audited, and the pilot does not use it. The integration notes live at <a href="https://kumply.xyz/developers#paymasters" target="_blank" rel="noopener noreferrer">kumply.xyz/developers#paymasters</a>.</p>

<h2>Where this stands</h2>

<p>This is a technical pilot on testnet. The attestations in it are demo attestations: KUMPLY's team issued them directly on Fuji, and there is no identity verification behind them. No document check, no business check, no review of the agent. On-chain, a pilot Tier 5 only records that KUMPLY marked that address as Tier 5 until an expiry. Please don't read it as proof of who operates an agent. Nothing from this pilot touches Mainnet C-Chain, and as of October 8, 2026, the mainnet AttestationStore reports zero attestations issued.</p>

<p>On October 2, 0xgasless said publicly on X: <a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">"Excited to support teams like @KumplyAvax with 0xgasless infrastructure, sponsored transactions and agentic payment rails."</a> We appreciate it. Mainnet is something we expect to discuss with them next, but nothing is scheduled. Before any attestation is issued there, we plan to move our issuing keys to stronger custody and to run identity checks through a production provider.</p>

<h2>If you want to build something similar</h2>

<p>Gate on the account that sends the UserOperation, not its owner. Decide whether your check lives off-chain, like the pilot, or on-chain, and if it is on-chain, read <code>attestations(sender)</code> and return the expiry as <code>validUntil</code>. Match the tier exactly instead of using a "greater than or equal" comparison. Keep any approval you sign short-lived and never longer than the attestation's expiry, so a revocation takes effect quickly. Then start on Fuji, where reading <code>verify()</code> is free.</p>

<p>The guide is at <a href="https://kumply.xyz/developers#paymasters" target="_blank" rel="noopener noreferrer">kumply.xyz/developers</a>, and the TypeScript SDK is on npm as <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> (version 1.3.0 at the time of writing).</p>

<p>Sources: <a href="https://eips.ethereum.org/EIPS/eip-7562" target="_blank" rel="noopener noreferrer">ERC-7562</a>, <a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">0xgasless on X, October 2, 2026</a>, <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70" target="_blank" rel="noopener noreferrer">sponsored operation, original wallet</a>, <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa" target="_blank" rel="noopener noreferrer">attestation to the control wallet</a>, <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">sponsored operation, control wallet</a>.</p>
`,
      es: `
<p>Un paymaster paga la comisión de gas de la transacción de alguien más. Ese es el atractivo de ERC-4337 para el onboarding: un usuario nuevo o un agente de IA puede actuar sin tener antes el token nativo de la cadena. También es una invitación abierta. Un paymaster que patrocina a toda wallet que lo pide recibe wallets generadas con scripts, y su depósito se vacía tan rápido como alguien escriba un ciclo.</p>

<p>Corrimos un piloto técnico en la testnet Fuji de Avalanche con 0xGasless, que opera infraestructura de abstracción de cuentas ERC-4337 (bundler, paymaster, smart accounts) y rieles de pago x402 en Avalanche, y lo mostramos en vivo el 30 de septiembre de 2026. Prueba una respuesta a "¿a quién patrocinamos?": a las cuentas que tienen una attestation válida de KUMPLY, y a nadie más. Este post cubre qué corrió, tres transacciones que puedes revisar tú mismo, un detalle de ERC-7562 que rompe las versiones on-chain de esta revisión, y lo que el piloto no demuestra.</p>

<h2>El problema: el gas gratis atrae de todo</h2>

<p>Para controlar el patrocinio hace falta una señal con tres propiedades. Tiene que ser barata de revisar en cada solicitud. Tiene que expirar o poder revocarse, para que un mal actor no conserve el acceso para siempre. Y tiene que ligarse a la dirección que de verdad envía la UserOperation, que en ERC-4337 es la smart account (<code>userOp.sender</code>), no la EOA que la controla. Una lista de permitidos mantenida a mano no cubre nada de eso a escala. Una attestation leída de un contrato público cubre las tres.</p>

<h2>Cómo está conectado el piloto</h2>

<p>0xgasless corre un servicio de patrocinio frente a su paymaster. Para las UserOperations enviadas bajo la API key del piloto en Fuji, el servicio llama al <code>verify()</code> de KUMPLY para la smart account y aprueba el patrocinio solo cuando la cuenta tiene una attestation válida. Qué tier exige es política suya. La aprobación viaja con la UserOperation como datos del paymaster, y on-chain su contrato paymaster revisa que la aprobación sea genuina antes de que el EntryPoint ejecute la operación.</p>

<p>Un punto en el que conviene ser exactos: ese paymaster on-chain no lee KUMPLY. Es un <code>VerifyingSingletonPaymaster</code> (código verificado en Routescan), y su bytecode no contiene ni la dirección de nuestro AttestationStore ni los selectores de <code>verify()</code> o <code>attestations()</code>. La revisión de KUMPLY ocurre en el servicio. La cadena solo confirma la aprobación del servicio.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 250" width="100%" role="img" aria-label="Diagrama: una smart account envía una UserOperation pidiendo gas patrocinado, el servicio de 0xgasless llama al verify() de KUMPLY en Fuji, y la respuesta de AttestationStore es lo que dispara que el servicio firme una aprobación, solo cuando la cuenta tiene una attestation válida, y luego el EntryPoint y el paymaster revisan esa aprobación on-chain y ejecutan la operación. Sin attestation válida el servicio rechaza y no se gasta gas. Solo el paso 3 es una transacción.">
<rect x="8" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 1</text>
<text x="26" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">UserOperation</text>
<text x="26" y="100" font-size="12" fill="var(--text-tertiary)">de una smart account</text>
<text x="26" y="118" font-size="12" fill="var(--text-tertiary)">pide gas patrocinado</text>
<rect x="255" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 2</text>
<text x="273" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">Servicio 0xgasless</text>
<text x="273" y="100" font-size="12" fill="var(--text-tertiary)">lee verify() de KUMPLY</text>
<text x="273" y="118" font-size="12" fill="var(--text-tertiary)">firma si es válida</text>
<rect x="502" y="25" width="190" height="115" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="52" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 3</text>
<text x="520" y="78" font-size="15" font-weight="800" fill="var(--text-primary)">On-chain, Fuji</text>
<text x="520" y="100" font-size="12" fill="var(--text-tertiary)">EntryPoint + paymaster</text>
<text x="520" y="118" font-size="12" fill="var(--text-tertiary)">revisan y ejecutan</text>
<rect x="225" y="178" width="250" height="56" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="243" y="203" font-size="13" font-weight="800" fill="var(--text-primary)">KUMPLY AttestationStore</text>
<text x="243" y="222" font-size="12" fill="var(--text-tertiary)">verify(sender), lectura gratis</text>
<path d="M202 82 L251 82" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow1-es)"/>
<path d="M449 82 L498 82" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow2-es)"/>
<path d="M330 144 L330 174" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow3-es)"/>
<path d="M370 174 L370 144" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#pmp-arrow4-es)"/>
<text x="322" y="163" font-size="9" fill="var(--text-tertiary)" text-anchor="end">llama</text>
<text x="378" y="163" font-size="9" fill="var(--text-tertiary)" text-anchor="start">ack</text>
<text x="8" y="196" font-size="12" fill="var(--text-tertiary)">Sin attestation válida:</text>
<text x="8" y="214" font-size="12" fill="var(--text-tertiary)">rechazo, sin gastar gas</text>
<text x="502" y="196" font-size="12" fill="var(--text-tertiary)">Solo el paso 3 es</text>
<text x="502" y="214" font-size="12" fill="var(--text-tertiary)">una transacción</text>
<defs>
<marker id="pmp-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="pmp-arrow4-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>La demo, en tres transacciones</h2>

<p>Durante la demo en vivo, el servicio de 0xgasless se negó a patrocinar una wallet de control que no tenía attestation. Después le emitimos una attestation Tier 5, y esa misma wallet fue patrocinada. El rechazo ocurrió dentro de su servicio, así que no tiene transacción. Lo que la cadena sí muestra es que la cuenta de control no tenía attestation en el bloque 58,898,378, un bloque antes de que la emitiéramos. Los tres momentos que sí quedaron on-chain están en Fuji y puedes revisar cada uno. Todas las horas son UTC, 30 de septiembre de 2026.</p>

<div class="blog-scenario">
<p><strong>1. Operación patrocinada, wallet original del piloto.</strong> Bloque 58,898,127, 15:05:58. Una UserOperation de la smart account que ya tenía una attestation Tier 5 de demo (emitida el 25 de septiembre), pagada por el paymaster: <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70" target="_blank" rel="noopener noreferrer">0xc3b40a...2b70</a>. Estado: success. El paymaster pagó 0.000191 AVAX de gas de prueba.</p>
<p><strong>2. Attestation emitida a la wallet de control.</strong> Bloque 58,898,379, 15:14:04. Un evento <code>AttestationIssued</code>, con la cuenta de control <code>0x91a0...Bf33</code> como sujeto, Tier 5, vencimiento el 30 de septiembre de 2027: <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa" target="_blank" rel="noopener noreferrer">0x084e7d...d8aa</a>. Estado: success. La emitió la llave de verificador de KUMPLY, de nuestro lado.</p>
<p><strong>3. Operación patrocinada, wallet de control.</strong> Bloque 58,898,490, 15:17:38. La misma cuenta, ahora patrocinada: <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">0x4a4490...d9b1</a>. Estado: success. El paymaster pagó 0.000480 AVAX de gas de prueba.</p>
</div>

<p>Hay un detalle en la transacción 3 que es fácil pasar por alto. La cuenta de control todavía no existía. Esa UserOperation traía <code>initCode</code> y los logs incluyen un evento <code>AccountDeployed</code>, así que la cuenta se desplegó con la misma operación que fue patrocinada. Le habíamos emitido la attestation a una dirección que todavía era contrafactual, y funcionó porque la attestation está ligada a la dirección, no a que ya haya código ahí. También muestra por qué la revisión debe hacerse sobre <code>userOp.sender</code>: es la dirección que existe en la UserOperation antes de que se despliegue nada.</p>

<h2>El detalle de ERC-7562: verify() no puede correr dentro de la validación</h2>

<p>El piloto revisa KUMPLY off-chain, así que nunca se topó con esto. Un equipo que quiera la revisión dentro de su propio paymaster, sí. ERC-7562 define las reglas de validación que aplican los bundlers a las UserOperations, y la regla OP-011 bloquea una lista de opcodes durante la validación, entre ellos <code>TIMESTAMP</code>. El <code>verify()</code> de KUMPLY compara el vencimiento con <code>block.timestamp</code>, que es justo ese opcode. Si lo llamas desde <code>validatePaymasterUserOp</code>, un bundler que aplique ERC-7562 rechazará la operación.</p>

<p>La solución es leer el registro crudo. <code>attestations(sender)</code> devuelve los campos guardados sin comparar el tiempo, y el paymaster le entrega el vencimiento al EntryPoint como <code>validUntil</code> dentro del <code>validationData</code> que regresa. El EntryPoint aplica esa revisión de tiempo por su cuenta, fuera de la validación. En nuestro ejemplo, <code>kumplyValidationData(sender)</code> devuelve el valor de rechazo cuando no hay attestation, cuando fue revocada o cuando el tier no es exactamente el requerido, y en cualquier otro caso empaca el vencimiento en <code>validUntil</code>. El tier se compara de forma exacta a propósito: los tiers 1 a 3 son una escalera para personas, mientras que el 4 (empresa) y el 5 (agente) son categorías separadas.</p>

<p>El ejemplo es <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/contracts/examples/KumplyPaymasterCheck.sol" target="_blank" rel="noopener noreferrer"><code>KumplyPaymasterCheck.sol</code></a>, con <a href="https://github.com/kumplyprotocol/Kumply/blob/main/contracts/test/KumplyPaymasterCheck.test.ts" target="_blank" rel="noopener noreferrer">10 pruebas de Hardhat</a> que hoy pasan. Cubren una cuenta nunca atestada, un tier de persona, una empresa, la revocación, un registro vencido, una re-emisión, y una prueba de traza de que la función nunca ejecuta <code>TIMESTAMP</code>, a diferencia de <code>verify()</code>. Es código de ejemplo, sin auditar, y el piloto no lo usa. Las notas de integración están en <a href="https://kumply.xyz/developers#paymasters" target="_blank" rel="noopener noreferrer">kumply.xyz/developers#paymasters</a>.</p>

<h2>En qué punto está esto</h2>

<p>Es un piloto técnico en testnet. Las attestations son de demo: el equipo de KUMPLY las emitió directamente en Fuji, y no hay verificación de identidad detrás. No hay revisión de documentos, ni de la empresa, ni del agente. On-chain, un Tier 5 del piloto solo registra que KUMPLY marcó esa dirección como Tier 5 hasta un vencimiento. Por favor no lo tomes como prueba de quién opera un agente. Nada de este piloto toca Mainnet C-Chain, y al 8 de octubre de 2026 el AttestationStore de mainnet reporta cero attestations emitidas.</p>

<p>El 2 de octubre, 0xgasless dijo públicamente en X: <a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">"Excited to support teams like @KumplyAvax with 0xgasless infrastructure, sponsored transactions and agentic payment rails."</a> Lo agradecemos. Mainnet es algo que esperamos platicar con ellos más adelante, pero no hay nada agendado. Antes de emitir cualquier attestation ahí, planeamos mover nuestras llaves de emisión a una custodia más fuerte y hacer las verificaciones de identidad con un proveedor en producción.</p>

<h2>Si quieres construir algo parecido</h2>

<p>Controla con la cuenta que envía la UserOperation, no con su dueño. Decide si tu revisión vive off-chain, como en el piloto, u on-chain, y si es on-chain, lee <code>attestations(sender)</code> y devuelve el vencimiento como <code>validUntil</code>. Compara el tier de forma exacta en vez de usar un "mayor o igual". Mantén cualquier aprobación que firmes de corta duración y nunca más larga que el vencimiento de la attestation, para que una revocación surta efecto rápido. Y empieza en Fuji, donde leer <code>verify()</code> es gratis.</p>

<p>La guía está en <a href="https://kumply.xyz/developers#paymasters" target="_blank" rel="noopener noreferrer">kumply.xyz/developers</a>, y el SDK de TypeScript está en npm como <a href="https://www.npmjs.com/package/@kumply/sdk" target="_blank" rel="noopener noreferrer">@kumply/sdk</a> (versión 1.3.0 al momento de escribir esto).</p>

<p>Fuentes: <a href="https://eips.ethereum.org/EIPS/eip-7562" target="_blank" rel="noopener noreferrer">ERC-7562</a>, <a href="https://x.com/0xGasless/status/2106040076014903341" target="_blank" rel="noopener noreferrer">0xgasless en X, 2 de octubre de 2026</a>, <a href="https://testnet.snowtrace.io/tx/0xc3b40ae2908f3075c10c1cd40755975be48cac817844977cd4db104c69b32b70" target="_blank" rel="noopener noreferrer">operación patrocinada, wallet original</a>, <a href="https://testnet.snowtrace.io/tx/0x084e7d548c08fd3a7440cb2a891a7448b2088c8250e8fb5e7e3e3211a462d8aa" target="_blank" rel="noopener noreferrer">attestation a la wallet de control</a>, <a href="https://testnet.snowtrace.io/tx/0x4a4490f570fdab1d94f539cc839e85222be608525fd61cfd2a43f08c35a1d9b1" target="_blank" rel="noopener noreferrer">operación patrocinada, wallet de control</a>.</p>
`,
    },
  },
  {
    slug: "kya-workshop-behind-the-scenes-live-bugs",
    date: "2026-09-27",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 5,
    category: "WORKSHOP",
    title: {
      en: "What Actually Broke During Our Live KYA Workshop",
      es: "Lo Que Realmente Falló en Nuestro Workshop de KYA en Vivo",
    },
    excerpt: {
      en: "The recap says 13 demo attestations were issued on the night of the workshop on Fuji testnet, plus 5 more afterwards. It doesn't say what it took to get there: a Remix label that changed under us, a wallet option that traps you if you click the wrong one, a network mismatch that could have pointed a deploy at the wrong chain, and a scary error that wasn't real. This isn't the highlight reel, it's the honest version, so it doesn't happen to whoever runs the next one.",
      es: "El resumen dice que la noche del workshop se emitieron 13 attestations de demo en testnet Fuji, más 5 después. No dice lo que costó llegar ahí: una etiqueta de Remix que cambió sin avisar, una opción de wallet que te atrapa si le das clic por error, un desajuste de red que pudo haber mandado un deploy a la cadena equivocada, y un error que asustaba pero no era real. Este no es el highlight reel, es la versión honesta, para que no le pase a quien corra el próximo.",
    },
    bodyHtml: {
      en: `
<p><em>Updated October 2, 2026: final figures. 39 people registered and 19 attended (our team's count). 13 demo attestations were issued on the night of the workshop and 5 more on October 2, to the first 5 respondents of an open follow-up form that wasn't limited to attendees: 18 in total, all on Fuji testnet through a demo flow without identity verification. Prizes: 150 USDC paid on Avalanche C-Chain mainnet in 11 transfers. 6 prizes of 15 USDC were drawn live among those who completed the on-chain exercise, and were paid on September 25. Several of those winners had already left the call, so we opened a form for the first 5 people to fill it in and post their attestation on X. They were paid 5 prizes on October 2 (2 of 15 and 3 of 10 USDC).</em></p>

<p><em>Updated September 30, 2026: clarified that the workshop attestations were issued through a demo flow on Fuji testnet, without identity verification.</em></p>

<p>On September 24, KUMPLY ran a live, hands-on KYA workshop with Team1 LatAm, the one we <a href="/blog/kya-workshop-team1-24-sep">announced here</a> a few days before. The clean version of what happened is already public. 39 people registered and 19 attended, by our team's count. On the night of the workshop, 13 Tier 5 (Agent/KYA) demo attestations were issued on Fuji testnet. 5 more were issued on October 2, to the first 5 respondents of an open follow-up form that wasn't limited to attendees. All 18 are demo attestations with no identity verification behind them, each with a confirmed transaction hash. It is not customer traction yet.</p>

<p>It's also not the whole story. A session planned for 75 minutes (it ran closer to two hours), with attendees deploying a contract live, through Remix, through their own MetaMask, on a testnet most of them had never touched, hits real friction. None of it is in the recap. It should be, because a workshop write-up that only says "it went great" doesn't help whoever runs the next one. Here's what actually went wrong, in the order it happened.</p>

<h2>Remix renamed the exact button we told everyone to click</h2>

<p>Our own instructions, written days earlier, told attendees to connect their wallet in Remix's Deploy &amp; Run panel via the option labeled "Injected Provider - MetaMask." By the night of the workshop, that label was gone. Remix now calls it "Browser Extension." Nobody changed our instructions between writing them and the session, Remix changed its own UI underneath us, with no version note or deprecation warning we'd seen. More than one attendee sat looking at a dropdown for an option that no longer existed by that name, and paused instead of clicking through.</p>

<p>The lesson isn't "check Remix more often." It's that a live workshop shouldn't tell people to look for a specific label at all, it should tell them what the option does ("the one that connects to your already-installed wallet extension, not a QR code") so a rename doesn't strand anyone mid-session.</p>

<h2>The WalletConnect trap, sitting right next to it</h2>

<p>That same dropdown has a second entry: WalletConnect. It looks like a reasonable click if you're used to a generic "Connect Wallet" button and MetaMask isn't the first word you're scanning for. It isn't the same thing. WalletConnect doesn't grab the MetaMask extension already open in the same browser tab, it opens a QR code and waits for a phone to scan it. More than one attendee clicked it by accident, then sat looking at a QR code with no phone out, wondering why their wallet wasn't connecting. It took someone flagging it out loud, mid-session, before the room understood the two options do genuinely different things and only one of them was the one we meant.</p>

<h2>"Main (1)" is not Fuji</h2>

<p>Once Browser Extension was picked correctly, Remix's environment selector shows whatever network the connected MetaMask is actually pointed at, labeled by chain ID, not by name. For at least one attendee that read "Main (1)": chain ID 1, Ethereum mainnet, not Avalanche Fuji. MetaMask simply hadn't been switched over to Fuji before opening Remix, and Remix doesn't stop you or warn you, it just shows the number and assumes you noticed. Nothing catastrophic happened here (a deploy attempt against mainnet with no mainnet AVAX just fails), but it's the kind of mismatch that, in a different session with different balances, silently sends a real transaction to the wrong chain instead of failing loudly. The fix has to happen in MetaMask itself, not in Remix: switch the network first, then connect.</p>

<h2>The error that looked like a broken deploy, and wasn't</h2>

<p>Right after one attendee's deploy transaction went out, Remix's own console threw an error mentioning "reading result," the kind of message that reads exactly like a failed deploy to someone watching it happen in real time. It wasn't one. Pulling up the contract address on Snowtrace, live, in the same minute, showed the transaction already confirmed and the contract already deployed. The error was Remix's UI failing to parse or render the receipt it got back, not the chain rejecting anything. That's a genuinely bad moment to sit through in a room full of people who'd just spent real testnet gas and are watching a red error appear the second they click deploy. The actual fix wasn't in Remix at all, it was checking the block explorer before trusting the IDE's own error message.</p>

<h2>Why the real source of truth ended up being a commit, not a Gist</h2>

<p>The workshop contract, <code>WorkshopKYA.sol</code>, was first published as a public Gist so attendees could copy-paste it into Remix with nothing to install. That's convenient, and also the wrong thing to depend on for something time-sensitive: a Gist can be edited at any point after the link goes out, and nothing about the URL itself guarantees the content behind it stays the same between the day you send it and the day of the event. Days before the 24th, the workshop script and the deck were switched to a raw GitHub link pinned to an exact commit, <a href="https://raw.githubusercontent.com/kumplyprotocol/Kumply/f86eeb6/contracts/contracts/workshop/WorkshopKYA.sol" target="_blank" rel="noopener noreferrer"><code>github.com/kumplyprotocol/Kumply</code> at commit <code>f86eeb6</code></a>, not <code>main</code>, so nothing served would change even if the repo kept moving before the event. The original Gist stayed up as a same-day fallback in case the GitHub link had any problem, and only that: a backup, not the primary link.</p>

<h2>Why this is the post, not just the recap</h2>

<p>Every one of these is small on its own, a renamed button, a wrong click, a network dropdown, a scary-looking console line, a link swapped for a safer one. None of them stopped the workshop, and 13 demo attestations were still issued that night, with 5 more following on October 2. But none of them show up in an announcement post either, and a guide that only says a live crypto workshop "went well" leaves out exactly the friction the next person running one will hit first. If you're planning something similar: check what your tooling's UI actually says the night before, not the week before; call out the wrong-click traps by name before someone finds them; and never trust a link you don't control the content of for anything that has to still be correct on the day.</p>
`,
      es: `
<p><em>Actualizado el 2 de octubre de 2026: cifras finales. Se registraron 39 personas y asistieron 19 (conteo de nuestro equipo). La noche del workshop se emitieron 13 attestations de demo y el 2 de octubre se emitieron 5 más, a las primeras 5 personas que respondieron un formulario de seguimiento abierto, no limitado a asistentes: 18 en total, todas en testnet Fuji con un flujo de demo sin verificación de identidad. Premios: 150 USDC pagados en Avalanche C-Chain mainnet, en 11 transferencias. 6 premios de 15 USDC se sortearon en vivo entre quienes completaron el ejercicio on-chain, y se pagaron el 25 de septiembre. Varios de esos ganadores ya no estaban en la reunión, así que abrimos un formulario para las primeras 5 personas que lo llenaran y publicaran su attestation en X. El 2 de octubre se les pagaron 5 premios (2 de 15 y 3 de 10 USDC).</em></p>

<p><em>Actualizado el 30 de septiembre de 2026: aclaramos que las attestations del workshop se emitieron con un flujo de demo en testnet Fuji, sin verificación de identidad.</em></p>

<p>El 24 de septiembre, KUMPLY corrió un workshop de KYA en vivo y práctico con Team1 LatAm, el mismo que <a href="/blog/kya-workshop-team1-24-sep">anunciamos aquí</a> unos días antes. La versión limpia de lo que pasó ya es pública. Se registraron 39 personas y asistieron 19, según el conteo de nuestro equipo. La noche del workshop se emitieron 13 attestations de demo Tier 5 (Agent/KYA) en testnet Fuji. El 2 de octubre se emitieron 5 más, a las primeras 5 personas que respondieron un formulario de seguimiento abierto, no limitado a asistentes. Las 18 son attestations de demo, sin verificación de identidad detrás y cada una con un hash de transacción confirmado. Todavía no es tracción de clientes.</p>

<p>También no es toda la historia. Una sesión planeada para 75 minutos (duró cerca de dos horas), con asistentes desplegando un contrato en vivo, a través de Remix, a través de su propio MetaMask, en una testnet que la mayoría nunca había tocado, se topa con fricción real. Nada de eso está en el resumen. Debería estarlo, porque un recuento de workshop que solo dice "salió increíble" no le sirve a quien corra el siguiente. Aquí está lo que realmente falló, en el orden en que pasó.</p>

<h2>Remix le cambió el nombre al botón exacto que le dijimos a todos que apretaran</h2>

<p>Nuestras propias instrucciones, escritas días antes, le decían a los asistentes que conectaran su wallet en el panel Deploy &amp; Run de Remix usando la opción llamada "Injected Provider - MetaMask." La noche del workshop, esa etiqueta ya no existía. Remix ahora la llama "Browser Extension." Nadie cambió nuestras instrucciones entre escribirlas y la sesión, Remix cambió su propia interfaz debajo de nosotros, sin nota de versión ni aviso de deprecación que hubiéramos visto. Más de un asistente se quedó viendo un dropdown buscando una opción que ya no existía con ese nombre, y se detuvo en vez de seguir.</p>

<p>La lección no es "revisar Remix más seguido." Es que un workshop en vivo no debería decirle a la gente que busque una etiqueta específica, debería decirle qué hace esa opción ("la que conecta con la extensión de wallet que ya tienes instalada, no un código QR") para que un cambio de nombre no deje a nadie varado a mitad de la sesión.</p>

<h2>La trampa de WalletConnect, justo al lado</h2>

<p>Ese mismo dropdown tiene una segunda entrada: WalletConnect. Parece un clic razonable si estás acostumbrado a un botón genérico de "Conectar Wallet" y MetaMask no es la primera palabra que buscas. No es lo mismo. WalletConnect no toma el MetaMask que ya está abierto en la misma pestaña del navegador, abre un código QR y espera a que un teléfono lo escanee. Más de un asistente le dio clic por error, y se quedó viendo un código QR sin teléfono en mano, preguntándose por qué su wallet no se conectaba. Hizo falta que alguien lo señalara en voz alta, a mitad de la sesión, para que el grupo entendiera que las dos opciones hacen cosas genuinamente distintas y solo una era la que queríamos.</p>

<h2>"Main (1)" no es Fuji</h2>

<p>Una vez elegido correctamente Browser Extension, el selector de entorno de Remix muestra la red a la que en realidad apunta el MetaMask conectado, etiquetada por chain ID, no por nombre. Para al menos un asistente eso decía "Main (1)": chain ID 1, Ethereum mainnet, no Avalanche Fuji. Simplemente no había cambiado su MetaMask a Fuji antes de abrir Remix, y Remix no te detiene ni te avisa, solo muestra el número y asume que lo notaste. Aquí no pasó nada catastrófico (un intento de deploy contra mainnet sin AVAX de mainnet simplemente falla), pero es el tipo de desajuste que, en otra sesión con otros saldos, en silencio manda una transacción real a la cadena equivocada en vez de fallar de forma ruidosa. El arreglo tiene que pasar en el propio MetaMask, no en Remix: cambiar la red primero, conectar después.</p>

<h2>El error que parecía un deploy roto, y no lo era</h2>

<p>Justo después de que la transacción de deploy de un asistente salió, la propia consola de Remix lanzó un error que mencionaba "reading result," el tipo de mensaje que se lee exactamente como un deploy fallido para quien lo está viendo pasar en tiempo real. No lo era. Buscar la dirección del contrato en Snowtrace, en vivo, en el mismo minuto, mostró la transacción ya confirmada y el contrato ya desplegado. El error era la interfaz de Remix fallando al parsear o mostrar el recibo que recibió, no la cadena rechazando nada. Es un momento genuinamente incómodo de vivir en un salón lleno de gente que acaba de gastar gas real de testnet y ve aparecer un error en rojo justo al darle a deploy. El arreglo real no estuvo en Remix en absoluto, estuvo en revisar el explorador de bloques antes de confiarle a la interfaz su propio mensaje de error.</p>

<h2>Por qué la fuente de verdad real terminó siendo un commit, no un Gist</h2>

<p>El contrato del workshop, <code>WorkshopKYA.sol</code>, se publicó primero como un Gist público para que los asistentes pudieran copiarlo y pegarlo en Remix sin instalar nada. Eso es cómodo, y también lo incorrecto de qué depender cuando algo es sensible al tiempo: un Gist se puede editar en cualquier momento después de mandar el link, y nada en la URL misma garantiza que el contenido detrás siga siendo el mismo entre el día que lo mandas y el día del evento. Días antes del 24, el script del workshop y el deck se cambiaron a un link raw de GitHub fijado a un commit exacto, <a href="https://raw.githubusercontent.com/kumplyprotocol/Kumply/f86eeb6/contracts/contracts/workshop/WorkshopKYA.sol" target="_blank" rel="noopener noreferrer"><code>github.com/kumplyprotocol/Kumply</code> en el commit <code>f86eeb6</code></a>, no <code>main</code>, para que nada de lo servido cambiara aunque el repo siguiera moviéndose antes del evento. El Gist original se quedó arriba como respaldo del mismo día por si el link de GitHub tenía algún problema, y solo eso: un respaldo, no el link principal.</p>

<h2>Por qué esto es el post, y no solo el resumen</h2>

<p>Cada una de estas cosas es pequeña por separado: un botón que cambió de nombre, un clic equivocado, un dropdown de red, una línea de consola que asustaba, un link cambiado por uno más seguro. Ninguna detuvo el workshop, y esa noche igual se emitieron 13 attestations de demo, con 5 más el 2 de octubre. Pero tampoco ninguna aparece en un post de anuncio, y una guía que solo dice que un workshop cripto en vivo "salió bien" se salta exactamente la fricción con la que se va a topar primero quien corra el siguiente. Si estás planeando algo parecido: revisa qué dice de verdad la interfaz de tu herramienta la noche antes, no la semana antes; señala las trampas de clic equivocado por su nombre antes de que alguien las encuentre solo; y nunca confíes, para algo que tiene que seguir siendo correcto el día del evento, en un link cuyo contenido no controlas.</p>
`,
    },
  },
  {
    slug: "avaxskills-from-bug-report-to-pull-request",
    date: "2026-09-14",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 5,
    category: "DEEP DIVE",
    title: {
      en: "AVAXSKILLS Had Three Real Bugs. When No One Answered, We Sent the Fixes Ourselves.",
      es: "AVAXSKILLS Tenía Tres Bugs Reales. Cuando Nadie Respondió, Enviamos Los Arreglos Nosotros.",
    },
    excerpt: {
      en: "While auditing our own contracts against real Avalanche source, we found three real documentation bugs in AVAXSKILLS, the community skills package other agents build from. Weeks of silence later, we forked it and sent the fix ourselves, and rereading the real source turned up more bugs than the original reports had.",
      es: "Mientras auditábamos nuestros propios contratos contra el código real de Avalanche, encontramos tres bugs reales de documentación en AVAXSKILLS, el paquete de skills community-maintained del que parten otros agentes. Semanas de silencio después, hicimos fork y enviamos el fix nosotros mismos, y releer el código real destapó más bugs de los que tenían los reportes originales.",
    },
    bodyHtml: {
      en: `
<p><em>Updated September 30, 2026: the title said we "fixed" the bugs; we sent fixes as pull requests, which are still open and unmerged.</em></p>

<p>On August 17, 2026, the same day KUMPLY audited its own <code>KumplyValidatorSetManager</code> contract against Avalanche's real reference implementation and found a bug that would have permanently blocked the L1 from activating, the same method turned up something else: three real, reproducible bugs in AVAXSKILLS itself, the community-maintained package of AI agent skills for building on Avalanche that we'd been using as one of our audit inputs.</p>

<h2>What AVAXSKILLS is, and isn't</h2>

<p>Worth being precise about this up front. AVAXSKILLS (<code>Ayomisco/avaxskills</code>, Apache-2.0) is a 66-skill index meant to teach AI coding agents how to build on Avalanche: Subnets, precompiles, wallet integration, and more. It's community-maintained, not an Ava Labs product, and nothing here should read as a knock on official Avalanche tooling. The bugs we found were in the skill package's own documentation of that tooling, not in the tooling itself.</p>

<h2>Three bugs, filed the same day</h2>

<p>The method was simple: instead of trusting a skill file's prose, check what it claims against the actual source it's describing. That turned up three real mismatches, all filed August 17.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/2" target="_blank" rel="noopener noreferrer">Issue #2</a>: the <code>subnet-deployment</code> skill documents CLI commands like <code>platform subnet create</code> that don't exist anywhere in <code>ava-labs/avalanche-cli</code>'s real source. Two follow-up comments on the same issue found the identical problem repeated in two more skill files: <code>validator-management</code> tells an agent to run <code>avalanche primaryNetwork addValidator</code>, when the real command group is <code>primary</code>, not <code>primaryNetwork</code>; and <code>custom-vm</code> tells an agent to run <code>avalanche subnet create/deploy</code>, when the current CLI has no <code>subnet</code> command group left at all.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/3" target="_blank" rel="noopener noreferrer">Issue #3</a>: the <code>precompiles</code> skill's genesis example uses the key <code>transactionAllowListConfig</code>. The real key, confirmed against <code>ava-labs/subnet-evm</code> source, is <code>txAllowListConfig</code>. This one is quietly worse than a command that errors out: Subnet-EVM ignores genesis keys it doesn't recognize instead of rejecting them, so copy-pasting this exact block silently does nothing at all.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/4" target="_blank" rel="noopener noreferrer">Issue #4</a>: the <code>wagmi</code> skill states v2 is the latest version. v3 has since shipped, and the skill's own example imports <code>useAccount</code>, a hook wagmi's own type declarations mark <code>@deprecated</code> in favor of <code>useConnection</code>.</p>

<h2>Weeks of silence</h2>

<p>All three sat open with no maintainer response. Not unusual for a volunteer-maintained package, and not itself damning, just a fact.</p>

<h2>From report to pull request</h2>

<p>On September 11, 2026, we forked the repo to <code>Eras256/avaxskills</code> and opened three pull requests, each pointed at the issue it closes: <a href="https://github.com/Ayomisco/avaxskills/pull/5" target="_blank" rel="noopener noreferrer">PR #5</a> (subnet-deployment, plus the two follow-up findings), <a href="https://github.com/Ayomisco/avaxskills/pull/6" target="_blank" rel="noopener noreferrer">PR #6</a> (precompiles), and <a href="https://github.com/Ayomisco/avaxskills/pull/7" target="_blank" rel="noopener noreferrer">PR #7</a> (wagmi).</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 240" width="100%" role="img" aria-label="Diagram: three bugs reported as issues on 17 August (subnet-deployment, precompiles, wagmi) sat open with no maintainer response for weeks, then were escalated on 11 September into three pull requests, each closing its own issue">
<rect x="8" y="20" width="200" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #2 &#183; 17 AUG</text>
<text x="26" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">subnet-deployment</text>
<text x="26" y="92" font-size="11" fill="var(--text-tertiary)">+ 2 follow-up comments</text>
<rect x="255" y="20" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #3 &#183; 17 AUG</text>
<text x="273" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">precompiles</text>
<text x="273" y="92" font-size="11" fill="var(--text-tertiary)">wrong genesis key</text>
<rect x="492" y="20" width="200" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #4 &#183; 17 AUG</text>
<text x="510" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">wagmi</text>
<text x="510" y="92" font-size="11" fill="var(--text-tertiary)">v2 claimed, v3 shipped</text>
<text x="350" y="140" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" letter-spacing="0.5" fill="var(--text-secondary)">weeks, no maintainer response</text>
<path d="M108 110 L108 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow1)"/>
<path d="M350 110 L350 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow2)"/>
<path d="M592 110 L592 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow3)"/>
<rect x="8" y="150" width="200" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #5 &#183; 11 SEP</text>
<text x="26" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">subnet-deployment fix</text>
<text x="26" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #2</text>
<rect x="255" y="150" width="190" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #6 &#183; 11 SEP</text>
<text x="273" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">precompiles fix</text>
<text x="273" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #3</text>
<rect x="492" y="150" width="200" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #7 &#183; 11 SEP</text>
<text x="510" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">wagmi fix</text>
<text x="510" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #4</text>
<defs>
<marker id="avx-arrow1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="avx-arrow2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="avx-arrow3" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Writing the actual diff found more bugs than the original report</h2>

<p>Re-reading the real <code>avalanche-cli</code> and <code>platform-cli</code> source line by line, this time to write a working fix rather than just flag a mismatch, surfaced more than the original issue had: <code>subnet convert-l1</code> should be <code>convert-to-l1</code>; <code>l1 add-balance</code> doesn't exist, the real command is <code>l1 increase-validator-balance</code>; and the validator-registration example's flags were wrong too, <code>--stakeAmount</code> should be <code>--weight</code>, <code>--startTime</code>/<code>--endTime</code> should be <code>--start-time</code>/<code>--staking-period</code>. Platform CLI itself turned out to be a genuinely separate binary from <code>avalanche-cli</code>, one Ava Labs' own docs only started pointing to with a deprecation notice sometime between the original issue and the PR, weeks apart. We corrected that detail publicly on the issue thread before opening the PR, rather than let the two accounts quietly disagree.</p>

<h2>Where it actually stands</h2>

<p>As of this post, three PRs, three issues, all still open. None merged. AVAXSKILLS is maintained by one person in their spare time, and that's a completely normal reason for a few weeks of silence, not a strike against the project. We're not going to round "PR opened" up to "accepted," and we'd rather this post age into "still waiting" than into an overclaim someone can check and find wrong.</p>

<p>The habit underneath all of this is the same one that caught the P-Chain conversion bug in our own <code>KumplyValidatorSetManager</code> two days earlier: check the thing against the real, running source, not against what the documentation says about it. It found a critical bug in our own contract, and a quieter but still real one in a tool we use to help write that contract. Full audit trail: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a> and <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/AI-USAGE.md" target="_blank" rel="noopener noreferrer">docs/AI-USAGE.md</a>.</p>
`,
      es: `
<p><em>Actualizado el 30 de septiembre de 2026: el título decía que "arreglamos" los bugs; enviamos los arreglos como pull requests, que siguen abiertos y sin mergear.</em></p>

<p>El 17 de agosto de 2026, el mismo día que KUMPLY auditó su propio contrato <code>KumplyValidatorSetManager</code> contra la implementación de referencia real de Avalanche y encontró un bug que hubiera bloqueado la activación de la L1 para siempre, el mismo método destapó algo más: tres bugs reales y reproducibles en AVAXSKILLS mismo, el paquete de skills de IA community-maintained para construir en Avalanche que veníamos usando como uno de los insumos de esa auditoría.</p>

<h2>Qué es AVAXSKILLS, y qué no es</h2>

<p>Vale la pena ser precisos con esto desde el inicio. AVAXSKILLS (<code>Ayomisco/avaxskills</code>, Apache-2.0) es un índice de 66 skills pensado para enseñarle a agentes de IA a construir en Avalanche: Subnets, precompiles, integración de wallets, y más. Es community-maintained, no un producto de Ava Labs, y nada de esto debería leerse como una crítica al tooling oficial de Avalanche. Los bugs que encontramos estaban en cómo el paquete de skills documenta ese tooling, no en el tooling en sí.</p>

<h2>Tres bugs, reportados el mismo día</h2>

<p>El método fue simple: en vez de confiar en la prosa de un archivo de skill, revisar lo que afirma contra el código fuente real que dice describir. Eso destapó tres desajustes reales, todos reportados el 17 de agosto.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/2" target="_blank" rel="noopener noreferrer">Issue #2</a>: el skill de <code>subnet-deployment</code> documenta comandos de CLI como <code>platform subnet create</code> que no existen en ninguna parte del código real de <code>ava-labs/avalanche-cli</code>. Dos comentarios de seguimiento en ese mismo issue encontraron el mismo problema repetido en dos skills más: <code>validator-management</code> le dice a un agente que corra <code>avalanche primaryNetwork addValidator</code>, cuando el grupo de comando real es <code>primary</code>, no <code>primaryNetwork</code>; y <code>custom-vm</code> le dice que corra <code>avalanche subnet create/deploy</code>, cuando el CLI actual ya no tiene ningún grupo de comando <code>subnet</code>.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/3" target="_blank" rel="noopener noreferrer">Issue #3</a>: el ejemplo de genesis del skill de <code>precompiles</code> usa la clave <code>transactionAllowListConfig</code>. La clave real, confirmada contra el código de <code>ava-labs/subnet-evm</code>, es <code>txAllowListConfig</code>. Este es más traicionero que un comando que falla con un error: Subnet-EVM ignora las claves de genesis que no reconoce en vez de rechazarlas, así que copiar y pegar ese bloque exacto simplemente no hace nada, en silencio.</p>

<p><a href="https://github.com/Ayomisco/avaxskills/issues/4" target="_blank" rel="noopener noreferrer">Issue #4</a>: el skill de <code>wagmi</code> afirma que v2 es la versión más reciente. Desde entonces salió v3, y el ejemplo del propio skill importa <code>useAccount</code>, un hook que los propios tipos de wagmi marcan como <code>@deprecated</code> a favor de <code>useConnection</code>.</p>

<h2>Semanas de silencio</h2>

<p>Los tres quedaron abiertos sin respuesta del mantenedor. No es raro en un paquete mantenido por voluntarios, y no es en sí mismo condenable, es solo un hecho.</p>

<h2>De reporte a pull request</h2>

<p>El 11 de septiembre de 2026 hicimos fork del repo a <code>Eras256/avaxskills</code> y abrimos tres pull requests, cada uno apuntando al issue que cierra: <a href="https://github.com/Ayomisco/avaxskills/pull/5" target="_blank" rel="noopener noreferrer">PR #5</a> (subnet-deployment, más los dos hallazgos de seguimiento), <a href="https://github.com/Ayomisco/avaxskills/pull/6" target="_blank" rel="noopener noreferrer">PR #6</a> (precompiles), y <a href="https://github.com/Ayomisco/avaxskills/pull/7" target="_blank" rel="noopener noreferrer">PR #7</a> (wagmi).</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 240" width="100%" role="img" aria-label="Diagrama: tres bugs reportados como issues el 17 de agosto (subnet-deployment, precompiles, wagmi) quedaron abiertos sin respuesta del mantenedor durante semanas, y luego se escalaron el 11 de septiembre a tres pull requests, cada uno cerrando su propio issue">
<rect x="8" y="20" width="200" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #2 &#183; 17 AGO</text>
<text x="26" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">subnet-deployment</text>
<text x="26" y="92" font-size="11" fill="var(--text-tertiary)">+ 2 comentarios de seguimiento</text>
<rect x="255" y="20" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #3 &#183; 17 AGO</text>
<text x="273" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">precompiles</text>
<text x="273" y="92" font-size="11" fill="var(--text-tertiary)">clave de genesis mal</text>
<rect x="492" y="20" width="200" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="46" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ISSUE #4 &#183; 17 AGO</text>
<text x="510" y="72" font-size="14" font-weight="800" fill="var(--text-primary)">wagmi</text>
<text x="510" y="92" font-size="11" fill="var(--text-tertiary)">dice v2, ya salió v3</text>
<text x="350" y="140" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" letter-spacing="0.5" fill="var(--text-secondary)">semanas, sin respuesta del mantenedor</text>
<path d="M108 110 L108 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow1-es)"/>
<path d="M350 110 L350 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow2-es)"/>
<path d="M592 110 L592 150" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#avx-arrow3-es)"/>
<rect x="8" y="150" width="200" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #5 &#183; 11 SEP</text>
<text x="26" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">fix subnet-deployment</text>
<text x="26" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #2</text>
<rect x="255" y="150" width="190" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #6 &#183; 11 SEP</text>
<text x="273" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">fix precompiles</text>
<text x="273" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #3</text>
<rect x="492" y="150" width="200" height="82" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="176" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PR #7 &#183; 11 SEP</text>
<text x="510" y="202" font-size="14" font-weight="800" fill="var(--text-primary)">fix wagmi</text>
<text x="510" y="222" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">Closes #4</text>
<defs>
<marker id="avx-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="avx-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="avx-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Escribir el diff real encontró más bugs de los que tenía el reporte original</h2>

<p>Releer el código real de <code>avalanche-cli</code> y <code>platform-cli</code> línea por línea, esta vez para escribir un fix que funcionara y no solo para señalar un desajuste, destapó más de lo que tenía el issue original: <code>subnet convert-l1</code> debería ser <code>convert-to-l1</code>; <code>l1 add-balance</code> no existe, el comando real es <code>l1 increase-validator-balance</code>; y las flags del ejemplo de registro de validador también estaban mal, <code>--stakeAmount</code> debería ser <code>--weight</code>, <code>--startTime</code>/<code>--endTime</code> deberían ser <code>--start-time</code>/<code>--staking-period</code>. Platform CLI resultó ser un binario genuinamente separado de <code>avalanche-cli</code>, uno al que la propia documentación de Ava Labs empezó a apuntar con un aviso de deprecación en algún momento entre el issue original y el PR, semanas después. Corregimos ese detalle públicamente en el hilo del issue antes de abrir el PR, en vez de dejar que las dos versiones se contradijeran en silencio.</p>

<h2>Dónde queda esto en realidad</h2>

<p>A la fecha de este post: tres PRs, tres issues, todos siguen abiertos. Ninguno mergeado. AVAXSKILLS lo mantiene una sola persona en su tiempo libre, y esa es una razón completamente normal para unas semanas de silencio, no un punto en contra del proyecto. No vamos a redondear "PR abierto" hacia "aceptado", y preferimos que este post envejezca hacia "seguimos esperando" antes que hacia un overclaim que cualquiera pueda revisar y encontrar falso.</p>

<p>El hábito detrás de todo esto es el mismo que atrapó el bug de conversión de la P-Chain en nuestro propio <code>KumplyValidatorSetManager</code> dos días antes: revisar la cosa contra el código real que corre, no contra lo que la documentación dice de él. Encontró un bug crítico en nuestro propio contrato, y uno más discreto pero igual de real en una herramienta que usamos para ayudarnos a escribirlo. Registro completo de la auditoría: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a> y <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/AI-USAGE.md" target="_blank" rel="noopener noreferrer">docs/AI-USAGE.md</a>.</p>
`,
    },
  },
  {
    slug: "nec-avalanche-biometrics-different-bet",
    date: "2026-09-10",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 5,
    category: "DEEP DIVE",
    title: {
      en: "Everyone Is Racing to Put Biometrics On-Chain. We Made a Different Bet.",
      es: "Todo el mundo corre a meter biometría on-chain. Nosotros apostamos distinto.",
    },
    excerpt: {
      en: "NEC just signed an MOU with Ava Labs to bring face-verified payments to an Avalanche chain. Here's what that architecture actually does, why we're not building the same thing, and why saying we don't use biometrics would be a lie.",
      es: "NEC acaba de firmar un MOU con Ava Labs para llevar pagos verificados por rostro a una cadena de Avalanche. Así funciona esa arquitectura, por qué no estamos construyendo lo mismo, y por qué decir que no usamos biometría sería mentira.",
    },
    bodyHtml: {
      en: `
<p>On July 10, 2026, Ava Labs announced an MOU with NEC, the company that has ranked #1 in NIST's global face-recognition benchmark since 2009, to jointly explore "FaceVC": biometric identity verification built directly into an Avalanche chain. It's the biggest institutional signal an identity project on Avalanche has gotten this year, and it's not us. Worth being honest about what that means, and what it doesn't.</p>

<h2>What NEC and Ava Labs are actually proposing</h2>

<p>The whitepaper behind the MOU describes three purpose-built chains working together over Interchain Messaging: a permissioned Avalanche L1 that stores identity registries and credential-revocation status, a dedicated payment chain called SETTL for stablecoin settlement, and the public C-Chain for rewards and promotional tokens. The first use case is concrete: a traveler gets a FaceVC before landing in Japan, then approves a stablecoin payment with their face at the point of sale.</p>

<p>To their credit, the design keeps a principle we also hold: biometric data never touches the chain. NEC's own language for it is direct: "biometric data never goes on-chain. A user's face and purchase history stay inside their own wallet." Only proof that verification happened, plus the minimum transaction data, gets recorded.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Diagram: NEC and Ava Labs' proposed three-chain design - a permissioned identity chain holding FaceVC registries and revocation status, connected via ICM to SETTL for stablecoin settlement, and separately to the public C-Chain for rewards">
<rect x="8" y="45" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PERMISSIONED L1</text>
<text x="26" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">FaceVC registry</text>
<text x="26" y="118" font-size="11" fill="var(--text-tertiary)">identity + revocation</text>
<rect x="255" y="45" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">SETTL</text>
<text x="273" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Payment chain</text>
<text x="273" y="118" font-size="11" fill="var(--text-tertiary)">stablecoin settlement</text>
<rect x="492" y="45" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">C-CHAIN</text>
<text x="510" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Public chain</text>
<text x="510" y="118" font-size="11" fill="var(--text-tertiary)">rewards, promo tokens</text>
<text x="330" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">ICM</text>
<path d="M210 90 L253 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-arrow1)"/>
<text x="568" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">ICM</text>
<path d="M447 90 L490 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-arrow2)"/>
<defs>
<marker id="nec-arrow1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-arrow2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>The honest part: we're not biometrics-free either</h2>

<p>It would be easy to draw a clean line here, NEC does biometrics, KUMPLY does documents, and it wouldn't be true. Sumsub, the KYC vendor behind our own Tier 1-3 attestations, already runs real facial biometrics as part of a normal verification: 3D face mapping and liveness detection to catch a photo of a photo, and face matching between a selfie and an ID document at around 99% confidence. If we said we don't use biometrics, that would be false, and we'd rather lose an argument than tell you something untrue about our own stack.</p>

<h2>So where's the real difference</h2>

<p>Not in whether biometrics are involved. It's in what kind of company is behind them, and how narrow the thing being built actually is. NEC is a biometrics company first, holding the top spot in NIST's 1:N identification benchmark with a 0.07% error rate against a 12-million-person database, and it built its own recognition technology directly into a three-chain payment architecture, for one specific flow: face-verified stablecoin payments for travelers. It's vertical, specialized, and purpose-built for that use case.</p>

<p>KUMPLY is the opposite bet. We're a general-purpose compliance layer: Tier 1-3 for individual KYC, Tier 4 for business KYB, Tier 5 for the accountable owner behind an AI agent. We don't build our own verification technology, and that's deliberate. Sumsub is a vendor we chose, not a company we are, and we could swap it for another provider without touching <code>AttestationStore</code> or <code>ComplianceGate</code>. Any dApp on Avalanche can call <code>verify(address)</code> against our system for any of those three tiers. NEC built one door for one room. We built the hallway.</p>

<h2>Three doors off that hallway, live today</h2>

<p>Not a hypothetical. <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a> runs the same <code>AttestationStore</code>/<code>ComplianceGate</code> pair against three different real scenarios, no login required: a lending protocol gating deposits behind Tier 2 (Standard KYC), a tokenized real-estate fund requiring Tier 4 (Business/KYB) so only corporate entities can invest, and an AI agent marketplace requiring Tier 5 (KYA) before an agent can list itself for trading. Same two contracts, three unrelated use cases, one <code>verify(address)</code> call each.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 260" width="100%" role="img" aria-label="Diagram: one AttestationStore and ComplianceGate pair, verified via verify(address), serving three unrelated real use cases live at kumply.xyz/demo - DeFi protocol access at Tier 2, a tokenized real-estate fund at Tier 4, and an AI agent marketplace at Tier 5">
<rect x="8" y="80" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="107" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ONE PAIR</text>
<text x="26" y="133" font-size="14" font-weight="800" fill="var(--text-primary)">AttestationStore +</text>
<text x="26" y="151" font-size="14" font-weight="800" fill="var(--text-primary)">ComplianceGate</text>
<text x="26" y="169" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">verify(address)</text>
<rect x="460" y="8" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="30" font-size="13" font-weight="800" fill="var(--text-primary)">DeFi Protocol Access</text>
<text x="478" y="48" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 2 &#183; Standard KYC</text>
<text x="478" y="63" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<rect x="460" y="98" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="120" font-size="13" font-weight="800" fill="var(--text-primary)">RWA Tokenized Asset</text>
<text x="478" y="138" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 4 &#183; Business KYB</text>
<text x="478" y="153" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<rect x="460" y="188" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="210" font-size="13" font-weight="800" fill="var(--text-primary)">AI Agent Marketplace</text>
<text x="478" y="228" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 5 &#183; KYA</text>
<text x="478" y="243" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<path d="M210 100 L458 40" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway1)"/>
<path d="M210 130 L458 130" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway2)"/>
<path d="M210 160 L458 220" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway3)"/>
<defs>
<marker id="nec-hallway1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-hallway2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-hallway3" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>Zoom out further and the market case matches the product one: Franklin Templeton already runs its BENJI money market fund on Avalanche, and KKR tokenized a slice of its Health Care Strategic Growth Fund II here too. Institutional money is already showing up expecting exactly the kind of gate a general compliance layer provides, not a single vertical flow.</p>

<h2>The part we'll say plainly</h2>

<p>Ava Labs partnering directly with the world's top-ranked face-recognition company is a bigger institutional signal than anything we've gotten so far, and it deserves to be treated that way, not minimized. What we can say with no hedging is the stage each of us is at: NEC and Ava Labs are still at "jointly explore," a memorandum signed in July 2026 with a whitepaper and no shipped product yet. KUMPLY's contracts are live today, tested, deployed on mainnet and Fuji. We're ahead on execution. They're ahead on institutional weight. Both things are true at once.</p>

<p>If your protocol needed to let in an AI agent, or a KYB'd business, or a verified individual tomorrow, whose infrastructure would you actually be able to call?</p>
`,
      es: `
<p>El 10 de julio de 2026, Ava Labs anunció un MOU con NEC, la empresa número uno en el benchmark global de reconocimiento facial del NIST desde 2009, para explorar juntos "FaceVC": verificación de identidad biométrica construida directo dentro de una cadena de Avalanche. Es la señal institucional más grande que ha recibido un proyecto de identidad en Avalanche este año, y no somos nosotros. Vale la pena ser honestos sobre qué significa eso, y qué no.</p>

<h2>Qué proponen NEC y Ava Labs en realidad</h2>

<p>El whitepaper detrás del MOU describe tres cadenas separadas trabajando juntas vía Interchain Messaging: una L1 permisionada de Avalanche que guarda registros de identidad y estado de revocación de credenciales, una cadena dedicada a pagos llamada SETTL para settlement de stablecoins, y la C-Chain pública para recompensas y tokens promocionales. El primer caso de uso es concreto: un viajero obtiene su FaceVC antes de aterrizar en Japón, y luego aprueba un pago en stablecoin con su rostro en el punto de venta.</p>

<p>Hay que reconocerles esto: el diseño mantiene un principio que nosotros también sostenemos, el dato biométrico nunca toca la cadena. La frase propia de NEC lo dice directo: "el dato biométrico nunca va on-chain. El rostro y el historial de compra del usuario se quedan dentro de su propia wallet." Solo se registra la prueba de que la verificación ocurrió, más el dato mínimo de la transacción.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Diagrama: el diseno de tres cadenas propuesto por NEC y Ava Labs - una cadena de identidad permisionada con el registro de FaceVC y el estado de revocacion, conectada via ICM a SETTL para el settlement de stablecoins, y por separado a la C-Chain publica para recompensas">
<rect x="8" y="45" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">L1 PERMISIONADA</text>
<text x="26" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Registro FaceVC</text>
<text x="26" y="118" font-size="11" fill="var(--text-tertiary)">identidad + revocación</text>
<rect x="255" y="45" width="190" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">SETTL</text>
<text x="273" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Cadena de pagos</text>
<text x="273" y="118" font-size="11" fill="var(--text-tertiary)">settlement de stablecoins</text>
<rect x="492" y="45" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">C-CHAIN</text>
<text x="510" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Cadena pública</text>
<text x="510" y="118" font-size="11" fill="var(--text-tertiary)">recompensas, tokens promo</text>
<text x="330" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">ICM</text>
<path d="M210 90 L253 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-arrow1-es)"/>
<text x="568" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">ICM</text>
<path d="M447 90 L490 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-arrow2-es)"/>
<defs>
<marker id="nec-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>La parte honesta: nosotros tampoco estamos libres de biometría</h2>

<p>Sería fácil trazar una línea limpia aquí, NEC usa biometría, KUMPLY usa documentos, y sería falso. Sumsub, el proveedor de KYC detrás de nuestras propias attestations Tier 1-3, ya corre reconocimiento facial real como parte de una verificación normal: face-mapping 3D y detección de liveness para atrapar la foto de una foto, y matching entre una selfie y un documento de identidad con cerca de 99% de confianza. Si dijéramos que no usamos biometría, sería falso, y preferimos perder un argumento antes que decirte algo que no es cierto sobre nuestra propia arquitectura.</p>

<h2>Entonces dónde está la diferencia real</h2>

<p>No está en si hay biometría involucrada o no. Está en qué tipo de empresa hay detrás, y qué tan angosto es lo que de verdad se está construyendo. NEC es primero una empresa de biometría, con el primer lugar en el benchmark de identificación 1:N del NIST con una tasa de error de 0.07% contra una base de 12 millones de imágenes, y construyó su propia tecnología de reconocimiento directo dentro de una arquitectura de pagos de tres cadenas, para un flujo específico: pagos en stablecoin verificados por rostro para viajeros. Es vertical, especializada, y construida a la medida de ese caso de uso.</p>

<p>KUMPLY es la apuesta opuesta. Somos una capa de compliance de propósito general: Tier 1-3 para KYC de individuos, Tier 4 para KYB de empresas, Tier 5 para el dueño responsable detrás de un agente de IA. No construimos nuestra propia tecnología de verificación, y eso es deliberado. Sumsub es un proveedor que elegimos, no una empresa que somos, y podríamos cambiarlo por otro proveedor sin tocar <code>AttestationStore</code> ni <code>ComplianceGate</code>. Cualquier dApp en Avalanche puede llamar a <code>verify(address)</code> contra nuestro sistema para cualquiera de esos tres tiers. NEC construyó una puerta para un cuarto. Nosotros construimos el pasillo.</p>

<h2>Tres puertas de ese pasillo, en vivo hoy</h2>

<p>No es hipotético. <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a> corre el mismo par <code>AttestationStore</code>/<code>ComplianceGate</code> contra tres escenarios reales distintos, sin login: un protocolo de préstamos que exige Tier 2 (KYC Estándar) para depositar, un fondo tokenizado de bienes raíces que exige Tier 4 (Empresarial/KYB) para que solo entidades corporativas inviertan, y un marketplace de agentes de IA que exige Tier 5 (KYA) antes de que un agente pueda listarse para operar. Los mismos dos contratos, tres casos de uso sin relación entre sí, una sola llamada a <code>verify(address)</code> cada uno.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 260" width="100%" role="img" aria-label="Diagrama: un solo par AttestationStore y ComplianceGate, verificado via verify(address), sirviendo tres casos de uso reales sin relacion entre si, en vivo en kumply.xyz/demo - acceso a protocolo DeFi en Tier 2, un fondo tokenizado de bienes raices en Tier 4, y un marketplace de agentes de IA en Tier 5">
<rect x="8" y="80" width="200" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="107" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">UN SOLO PAR</text>
<text x="26" y="133" font-size="14" font-weight="800" fill="var(--text-primary)">AttestationStore +</text>
<text x="26" y="151" font-size="14" font-weight="800" fill="var(--text-primary)">ComplianceGate</text>
<text x="26" y="169" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--text-tertiary)">verify(address)</text>
<rect x="460" y="8" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="30" font-size="13" font-weight="800" fill="var(--text-primary)">Acceso a Protocolo DeFi</text>
<text x="478" y="48" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 2 &#183; KYC Estándar</text>
<text x="478" y="63" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<rect x="460" y="98" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="120" font-size="13" font-weight="800" fill="var(--text-primary)">Activo Tokenizado RWA</text>
<text x="478" y="138" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 4 &#183; KYB Empresarial</text>
<text x="478" y="153" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<rect x="460" y="188" width="232" height="64" rx="10" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="210" font-size="13" font-weight="800" fill="var(--text-primary)">Marketplace de Agentes IA</text>
<text x="478" y="228" font-family="'Fira Code', Consolas, monospace" font-size="10" fill="var(--accent)">TIER 5 &#183; KYA</text>
<text x="478" y="243" font-size="10" fill="var(--text-tertiary)">kumply.xyz/demo</text>
<path d="M210 100 L458 40" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway1-es)"/>
<path d="M210 130 L458 130" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway2-es)"/>
<path d="M210 160 L458 220" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#nec-hallway3-es)"/>
<defs>
<marker id="nec-hallway1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-hallway2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="nec-hallway3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<p>Si alejas la mirada, el caso de mercado coincide con el de producto: Franklin Templeton ya corre su fondo del mercado de dinero BENJI en Avalanche, y KKR tokenizó una parte de su Health Care Strategic Growth Fund II acá también. El dinero institucional ya está llegando esperando exactamente el tipo de gate que da una capa de compliance general, no un solo flujo vertical.</p>

<h2>La parte que decimos sin rodeos</h2>

<p>Que Ava Labs se asocie directo con la empresa de reconocimiento facial mejor rankeada del mundo es una señal institucional más grande que cualquier cosa que hayamos tenido hasta ahora, y merece tratarse así, no minimizarse. Lo que sí podemos decir sin matices es en qué etapa está cada quien: NEC y Ava Labs siguen en "explorar juntos," un memorando firmado en julio de 2026 con un whitepaper y sin producto enviado todavía. Los contratos de KUMPLY están en vivo hoy, probados, desplegados en mainnet y en Fuji. Nosotros vamos adelante en ejecución. Ellos van adelante en peso institucional. Las dos cosas son ciertas al mismo tiempo.</p>

<p>Si tu protocolo necesitara dejar entrar mañana a un agente de IA, a una empresa con KYB, o a un individuo verificado, ¿a la infraestructura de quién podrías llamar de verdad?</p>
`,
    },
  },
  {
    slug: "acp99-kyb-gated-consensus-validator-bug",
    date: "2026-09-07",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 6,
    category: "DEEP DIVE",
    title: {
      en: "KYB-Gated Consensus: How KumplyValidatorSetManager Works, and the Bug That Almost Broke It",
      es: "Consenso Gateado por KYB: Cómo Funciona KumplyValidatorSetManager, y el Bug Que Casi lo Rompe",
    },
    excerpt: {
      en: "Once KUMPLY's Compliance L1 is activated, every validator will need a live attestation of Tier 4 (KYB) or higher to join, and anyone can trigger its removal once that attestation expires. Here's how that gate works, plus a bug in our own implementation of the ACP-99 conversion logic that would have permanently blocked the L1 from ever activating, caught by comparing our code against Ava Labs' own reference implementation.",
      es: "Cuando se active la L1 de Compliance de KUMPLY, cada validador necesitará una attestation vigente de Tier 4 (KYB) o superior para entrar, y cualquiera podrá disparar su baja cuando esa attestation expire. Así funciona ese gate, más la historia de un bug en nuestra propia implementación de la lógica de conversión de ACP-99 que hubiera bloqueado la activación de la L1 para siempre, encontrado al comparar nuestro código contra la implementación de referencia real de Ava Labs.",
    },
    bodyHtml: {
      en: `
<p><em>Updated September 30, 2026: clarified that validator removal is permissionless but not automatic, that the deployed manager accepts Tier 4 or higher (a fix restricting it to exactly Tier 4 is in the code and ships with the redeploy), and that the L1 is not activated yet.</em></p>

<p>Avalanche's own pitch for institutional adoption keeps coming back to one idea: a chain where every validator is known and KYC'd. Evergreen Subnets embed that at the chain level through permissioning and allow-lists. KUMPLY's Compliance L1 takes the same idea further and enforces it in contract code, not policy: <code>KumplyValidatorSetManager</code> (ACP-99) requires a live attestation of Tier 4 (KYB) or higher to join the validator set, checked on registration; after that, anyone can trigger removal once it lapses.</p>

<h2>How the gate actually works</h2>

<p>The rule hangs on one immutable constant, <code>REQUIRED_VALIDATOR_TIER == 4</code>. Registering as a validator means the contract calls into <code>AttestationStore</code> and confirms the candidate address holds a valid attestation at that tier or higher. No credential, no seat. After that, if a validator's attestation expires or is revoked while it's active, anyone, not just an admin, can call <code>disableExpiredValidator()</code> to start removing it from the set. That's permissionless, but not automatic: someone has to make the call. A fix that restricts registration to exactly Tier 4 is already in the code and ships with the manager's redeploy before the L1 is activated. The same fix lets anyone purge a validator whose attestation was re-issued below Tier 4.</p>

<p>Two more mechanics keep the set stable while that's happening: churn is capped at <code>MAX_CHURN_PER_PERIOD == 20</code> validator changes per rolling <code>CHURN_PERIOD == 1 day</code>, and no single validator can hold more than <code>MAX_VALIDATOR_WEIGHT_BPS == 2000</code> (20%) of total stake weight. And the contract is <code>Pausable</code> in a specific, deliberate way: pausing blocks new <code>initiate</code> operations (registrations, removals starting) but never blocks <code>complete</code> operations, because those are settlement, and settlement should never get stuck mid-flight just because something else triggered a pause.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Diagram: a Tier 4 KYB-verified institution registers as a validator through the Tier 4 gate, becomes an active validator, and if its attestation expires, anyone can permissionlessly purge it from the set">
<rect x="8" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 4 &#183; KYB</text>
<text x="26" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Institution</text>
<text x="26" y="118" font-size="11" fill="var(--text-tertiary)">verified owner</text>
<rect x="255" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">ACP-99 GATE</text>
<text x="273" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Active validator</text>
<text x="273" y="118" font-size="11" fill="var(--text-tertiary)">in consensus set</text>
<rect x="502" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PERMISSIONLESS</text>
<text x="520" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Removed</text>
<text x="520" y="118" font-size="11" fill="var(--text-tertiary)">anyone can trigger</text>
<text x="326" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">register (tier == 4 required)</text>
<path d="M200 90 L253 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#acp99-arrow1)"/>
<text x="573" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">attestation expires</text>
<path d="M447 90 L500 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#acp99-arrow2)"/>
<defs>
<marker id="acp99-arrow1" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="acp99-arrow2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Tested, not just written</h2>

<p><code>KumplyValidatorSetManager.test.ts</code> has grown to 50 dedicated tests today, covering the full two-phase registration and removal lifecycle, weight updates, the 20-per-day churn cap, and pausable settlement behavior. Across the whole contracts package, that's 110 tests passing (43 for <code>AttestationStore</code>, 17 for <code>ComplianceGate</code>, 50 here), verified live before writing this.</p>

<h2>The bug we found comparing against the real thing</h2>

<p>ACP-99 validator sets activate through a P-Chain conversion message. Building the hash for that message means packing several fields together in an exact byte layout, and Avalanche's reference implementation, <code>icm-contracts</code>, defines what that layout has to be. Comparing KUMPLY's <code>computeConversionID</code> function against that reference directly (not against its own docs) found a real mismatch: KUMPLY's version packed the validator manager's address as raw 20 bytes with no length prefix. The reference implementation packs a <code>uint32(20)</code> length prefix immediately before that same address. Four bytes, in the wrong place, and the resulting hash would never match a genuine P-Chain conversionID. Not a cosmetic bug: <code>initializeValidatorSet</code> would have reverted against every real conversion message, forever, and the L1 could never have activated.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagram: the buggy pre-image packs the manager address with no length prefix, while the fixed version matching Ava Labs' reference implementation inserts a uint32(20) length prefix immediately before the address">
<text x="8" y="20" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" fill="var(--accent)">BEFORE (buggy)</text>
<rect x="8" y="35" width="90" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="53" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">codec</text>
<rect x="98" y="35" width="110" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="153" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">subnetID</text>
<rect x="208" y="35" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="273" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">blockchainID</text>
<rect x="338" y="35" width="160" height="40" stroke-dasharray="4 3" fill="none" stroke="var(--text-tertiary)"/><text x="418" y="59" text-anchor="middle" font-size="9" fill="var(--text-tertiary)">missing prefix</text>
<rect x="498" y="35" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="563" y="59" text-anchor="middle" font-size="9" fill="var(--text-secondary)">managerAddress</text>
<text x="8" y="115" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" fill="var(--accent)">AFTER (matches icm-contracts)</text>
<rect x="8" y="130" width="90" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="53" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">codec</text>
<rect x="98" y="130" width="110" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="153" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">subnetID</text>
<rect x="208" y="130" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="273" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">blockchainID</text>
<rect x="338" y="130" width="70" height="40" fill="var(--accent-glow, rgba(232,65,66,0.15))" stroke="var(--accent)"/><text x="373" y="149" text-anchor="middle" font-size="9" fill="var(--accent)">uint32</text><text x="373" y="161" text-anchor="middle" font-size="9" fill="var(--accent)">(20)</text>
<rect x="408" y="130" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="473" y="154" text-anchor="middle" font-size="9" fill="var(--text-secondary)">managerAddress</text>
</svg>
</figure>

<h2>Why 27/27 passing tests didn't catch it</h2>

<p>At the time this was found, <code>KumplyValidatorSetManager.test.ts</code> had 27 tests, and all 27 passed, every time. That wasn't reassuring once we understood why: the test suite's mock Warp messenger lets a test inject any payload directly, so a test that builds its mock conversion message using KUMPLY's own (buggy) packing function will always agree with itself. Nothing in the suite ever called the real <code>icm-contracts</code> packing function to build the injected message, so the mismatch against reality was invisible from the inside. The fix went in two places at once: the pre-image in <code>ValidatorMessages.sol</code>, and the test suite's own off-chain re-implementation of that same packing, which had the identical gap.</p>

<p>Fixed, redeployed to Fuji, Snowtrace-verified: <a href="https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64" target="_blank" rel="noopener noreferrer"><code>0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64</code></a>. Full writeup, including a second, lower-severity finding from the same pass: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a>.</p>

<h2>Where this actually stands, September 2026</h2>

<p>Honestly: the chain is registered on Fuji and its ACP-99 validator manager is deployed and verified, but the manager is not initialized and the L1 has not been activated. There are no validators yet, institutional or otherwise. What's real today is the mechanism and the demand pattern behind it, not a live customer list. Avalanche is already positioning Evergreen Subnets around exactly this idea for institutions moving into tokenized funds, and KUMPLY's validator gate is that same idea enforced as code instead of chain-level policy. Founding validator slots are open to any KYB-verified institution; none are confirmed and named publicly yet, and this post won't pretend otherwise.</p>
`,
      es: `
<p><em>Actualizado el 30 de septiembre de 2026: aclaramos que la baja de validadores es permissionless pero no automática, que el manager desplegado acepta Tier 4 o superior (un arreglo que lo restringe a exactamente Tier 4 ya está en el código y sale con el redespliegue), y que la L1 todavía no está activada.</em></p>

<p>El propio argumento de Avalanche para adopción institucional vuelve siempre a la misma idea: una cadena donde cada validador es conocido y pasó KYC. Los Evergreen Subnets meten eso a nivel de cadena con permissioning y allow-lists. La Compliance L1 de KUMPLY lleva la misma idea más lejos y la aplica en código de contrato, no en política: <code>KumplyValidatorSetManager</code> (ACP-99) exige una attestation vigente de Tier 4 (KYB) o superior para entrar al validator set, verificada al registrarse; después, cualquiera puede disparar la baja cuando vence.</p>

<h2>Cómo funciona el gate en la práctica</h2>

<p>La regla depende de una constante inmutable, <code>REQUIRED_VALIDATOR_TIER == 4</code>. Registrarse como validador significa que el contrato llama a <code>AttestationStore</code> y confirma que la dirección candidata tiene una attestation vigente de ese tier o superior. Sin credencial, no hay lugar. Después, si la attestation de un validador activo expira o se revoca, cualquiera, no solo un admin, puede llamar a <code>disableExpiredValidator()</code> para iniciar su baja del set. Es permissionless, pero no automático: alguien tiene que hacer la llamada. Un arreglo que restringe el registro a exactamente Tier 4 ya está en el código y sale con el redespliegue del manager antes de activar la L1. El mismo arreglo permite que cualquiera purgue a un validador cuya attestation se reemitió por debajo de Tier 4.</p>

<p>Dos mecanismos más mantienen el set estable mientras eso pasa: el churn está limitado a <code>MAX_CHURN_PER_PERIOD == 20</code> cambios de validador por <code>CHURN_PERIOD == 1 día</code> móvil, y ningún validador puede tener más de <code>MAX_VALIDATOR_WEIGHT_BPS == 2000</code> (20%) del peso total de stake. Y el contrato es <code>Pausable</code> de una forma específica y deliberada: pausar bloquea las operaciones <code>initiate</code> nuevas (registros, remociones que arrancan) pero nunca bloquea las operaciones <code>complete</code>, porque esas son settlement, y el settlement no debería quedar colgado a mitad de camino solo porque algo más disparó una pausa.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Diagrama: una institución verificada con Tier 4 KYB se registra como validador a través del gate Tier 4, se vuelve validador activo, y si su attestation expira, cualquiera puede purgarla del set de forma permissionless">
<rect x="8" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 4 &#183; KYB</text>
<text x="26" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Institución</text>
<text x="26" y="118" font-size="11" fill="var(--text-tertiary)">dueño verificado</text>
<rect x="255" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="273" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">GATE ACP-99</text>
<text x="273" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Validador activo</text>
<text x="273" y="118" font-size="11" fill="var(--text-tertiary)">en el set de consenso</text>
<rect x="502" y="45" width="190" height="90" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="520" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PERMISSIONLESS</text>
<text x="520" y="98" font-size="16" font-weight="800" fill="var(--text-primary)">Removido</text>
<text x="520" y="118" font-size="11" fill="var(--text-tertiary)">cualquiera lo dispara</text>
<text x="326" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">registro (exige tier == 4)</text>
<path d="M200 90 L253 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#acp99-arrow1-es)"/>
<text x="573" y="25" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="10" letter-spacing="0.5" fill="var(--text-secondary)">expira la attestation</text>
<path d="M447 90 L500 90" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#acp99-arrow2-es)"/>
<defs>
<marker id="acp99-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="acp99-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Probado, no solo escrito</h2>

<p><code>KumplyValidatorSetManager.test.ts</code> ya creció a 50 tests dedicados hoy, cubriendo el ciclo de vida completo de dos fases de registro y remoción, actualizaciones de peso, el límite de churn de 20 por día, y el comportamiento de settlement bajo pausa. En todo el paquete de contratos, son 110 tests pasando (43 de <code>AttestationStore</code>, 17 de <code>ComplianceGate</code>, 50 acá), verificado en vivo antes de escribir esto.</p>

<h2>El bug que encontramos comparando contra el original</h2>

<p>Los validator sets de ACP-99 se activan a través de un mensaje de conversión de la P-Chain. Armar el hash de ese mensaje significa empaquetar varios campos juntos en un layout de bytes exacto, y la implementación de referencia de Avalanche, <code>icm-contracts</code>, define cuál tiene que ser ese layout. Comparar la función <code>computeConversionID</code> de KUMPLY directamente contra esa referencia (no contra su propia documentación) encontró un desajuste real: la versión de KUMPLY empaquetaba la dirección del validator manager como 20 bytes crudos, sin prefijo de longitud. La implementación de referencia empaqueta un prefijo de longitud <code>uint32(20)</code> justo antes de esa misma dirección. Cuatro bytes, en el lugar equivocado, y el hash resultante nunca iba a coincidir con un conversionID real de la P-Chain. No era un bug cosmético: <code>initializeValidatorSet</code> hubiera revertido contra cualquier mensaje de conversión real, para siempre, y la L1 nunca hubiera podido activarse.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagrama: el pre-image con el bug empaqueta la direccion del manager sin prefijo de longitud, mientras que la version corregida, igual a la implementacion de referencia de Ava Labs, inserta un prefijo uint32(20) justo antes de la direccion">
<text x="8" y="20" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" fill="var(--accent)">ANTES (con bug)</text>
<rect x="8" y="35" width="90" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="53" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">codec</text>
<rect x="98" y="35" width="110" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="153" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">subnetID</text>
<rect x="208" y="35" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="273" y="59" text-anchor="middle" font-size="10" fill="var(--text-secondary)">blockchainID</text>
<rect x="338" y="35" width="160" height="40" stroke-dasharray="4 3" fill="none" stroke="var(--text-tertiary)"/><text x="418" y="59" text-anchor="middle" font-size="9" fill="var(--text-tertiary)">falta el prefijo</text>
<rect x="498" y="35" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="563" y="59" text-anchor="middle" font-size="9" fill="var(--text-secondary)">managerAddress</text>
<text x="8" y="115" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" fill="var(--accent)">DESPUES (igual a icm-contracts)</text>
<rect x="8" y="130" width="90" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="53" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">codec</text>
<rect x="98" y="130" width="110" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="153" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">subnetID</text>
<rect x="208" y="130" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="273" y="154" text-anchor="middle" font-size="10" fill="var(--text-secondary)">blockchainID</text>
<rect x="338" y="130" width="70" height="40" fill="var(--accent-glow, rgba(232,65,66,0.15))" stroke="var(--accent)"/><text x="373" y="149" text-anchor="middle" font-size="9" fill="var(--accent)">uint32</text><text x="373" y="161" text-anchor="middle" font-size="9" fill="var(--accent)">(20)</text>
<rect x="408" y="130" width="130" height="40" fill="var(--bg-card)" stroke="var(--border)"/><text x="473" y="154" text-anchor="middle" font-size="9" fill="var(--text-secondary)">managerAddress</text>
</svg>
</figure>

<h2>Por qué 27/27 tests pasando no lo agarraron</h2>

<p>Cuando esto se encontró, <code>KumplyValidatorSetManager.test.ts</code> tenía 27 tests, y los 27 pasaban, siempre. Eso no tranquilizaba nada una vez que entendimos por qué: el mock del Warp messenger de la suite de tests deja inyectar cualquier payload directamente, así que un test que arma su mensaje de conversión mock usando la propia función de empaquetado de KUMPLY (con el bug) siempre va a coincidir consigo mismo. Nada en la suite llamaba nunca a la función real de empaquetado de <code>icm-contracts</code> para armar el mensaje inyectado, así que el desajuste contra la realidad era invisible desde adentro. El fix entró en dos lugares a la vez: el pre-image en <code>ValidatorMessages.sol</code>, y la reimplementación off-chain de ese mismo empaquetado en la suite de tests, que tenía el mismo hueco idéntico.</p>

<p>Arreglado, redesplegado en Fuji, verificado en Snowtrace: <a href="https://testnet.snowtrace.io/address/0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64" target="_blank" rel="noopener noreferrer"><code>0x935114966Ac6CB6Ec569c8C6959aDF5Ceb9E6f64</code></a>. Reporte completo, incluyendo un segundo hallazgo de menor severidad de la misma pasada: <a href="https://github.com/kumplyprotocol/Kumply/blob/main/docs/audits/avalanche-ecosystem-audit-2026-08-17.md" target="_blank" rel="noopener noreferrer">docs/audits</a>.</p>

<h2>Dónde queda esto realmente, septiembre 2026</h2>

<p>Con honestidad: la cadena está registrada en Fuji y su validator manager ACP-99 está desplegado y verificado, pero el manager no está inicializado y la L1 no se ha activado. Todavía no hay validadores, institucionales ni de ningún tipo. Lo que es real hoy es el mecanismo y el patrón de demanda detrás de él, no una lista de clientes en vivo. Avalanche ya está posicionando los Evergreen Subnets alrededor de exactamente esta idea para instituciones moviéndose hacia fondos tokenizados, y el gate de validadores de KUMPLY es esa misma idea aplicada como código en vez de política a nivel de cadena. Los slots de validador fundador están abiertos para cualquier institución verificada con KYB; ninguno está confirmado ni nombrado públicamente todavía, y este post no va a fingir lo contrario.</p>
`,
    },
  },
  {
    slug: "kya-know-your-agent-tier-5",
    date: "2026-08-31",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 4,
    category: "DEEP DIVE",
    title: {
      en: "Know Your Agent: Verifying AI Agents Without Losing Accountability",
      es: "Know Your Agent: Verificar Agentes de IA Sin Perder la Responsabilidad",
    },
    excerpt: {
      en: "An autonomous AI agent moving real capital needs to prove it's not an anonymous script, but most compliance tooling wasn't built for that. Here's how KUMPLY's Tier 5 (KYA) is designed to tie an agent's on-chain identity to a KYB-verified, legally accountable owner, and what's shipped today versus what's still roadmap.",
      es: "Un agente de IA autónomo moviendo capital real necesita probar que no es un script anónimo, pero la mayoría del tooling de compliance no fue pensado para eso. Así está diseñado el Tier 5 (KYA) de KUMPLY para ligar la identidad on-chain de un agente a un dueño verificado con KYB, legalmente responsable, y qué está en producción hoy frente a lo que sigue siendo roadmap.",
    },
    bodyHtml: {
      en: `
<p><em>Updated November 24, 2026: corrected. The link from an agent to its KYB-verified owner is the design of Tier 5, not something stored on-chain today. <code>verify()</code> returns verified, tier, timestamp and expiry. It does not return an owner. Earlier versions of this post wrongly said it did.</em></p>

<p><em>Updated September 30, 2026: the AgentRegistry.sol extension no longer has a Q3 2026 date; no date is committed yet. Also removed an unsupported "first" claim.</em></p>

<p>Agentic DeFi is arriving: autonomous market makers, AI portfolio managers, on-chain agents holding real budgets. Every protocol that lets an agent touch real capital will need to answer the same question: is this a trusted, bounded agent, or an anonymous script? Today, there's no composable on-chain compliance rail for that distinction.</p>

<h2>What KYA is designed to verify</h2>

<p>KYA (Know Your Agent) is KUMPLY's Tier 5 attestation. It doesn't try to identify the agent itself as a legal person - agents aren't legal persons. What it's designed to verify is the chain of accountability behind it: a Tier 5 credential backed by a Tier 4 (KYB) verified owner that already went through business verification, so accountability chains upward to that owner. That owner link isn't stored in the contract today. It's part of the planned <code>AgentRegistry.sol</code> design. The goal: not "trust the agent," but "know who answers for the agent."</p>

<figure class="blog-diagram">
<svg viewBox="0 0 640 170" width="100%" role="img" aria-label="Diagram of the planned design, not live: an agent's Tier 5 credential linked to its owner's Tier 4 KYB-verified credential, so accountability chains upward from the agent to the owner">
<rect x="8" y="35" width="230" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="28" y="65" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 5 &#183; KYA</text>
<text x="28" y="92" font-size="18" font-weight="800" fill="var(--text-primary)">Agent</text>
<text x="28" y="112" font-size="12" fill="var(--text-tertiary)">on-chain credential</text>
<rect x="402" y="35" width="230" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="422" y="65" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 4 &#183; KYB</text>
<text x="422" y="92" font-size="18" font-weight="800" fill="var(--text-primary)">Verified owner</text>
<text x="422" y="112" font-size="12" fill="var(--text-tertiary)">legally accountable</text>
<text x="320" y="20" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" letter-spacing="0.5" fill="var(--text-secondary)">planned design, not live: accountability chains upward</text>
<path d="M240 85 L392 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kya-arrowhead-en)"/>
<defs>
<marker id="kya-arrowhead-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
<path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/>
</marker>
</defs>
</svg>
</figure>

<h2>What's live today</h2>

<p>The on-chain check is live: any contract can check an address's tier and expiry with a single <code>verify(address)</code> call, or pay for a stronger read via <code>checkCompliance(address)</code>, a payable function that's fully implemented in AttestationStore on both Fuji and Mainnet C-Chain. That fee is currently set to zero on both networks. It's real, tested code, not a promise - but it's priced at zero while we're in beta, not because the metering doesn't exist yet.</p>

<p>A concrete example of the mechanism, illustrative, not a real transaction: an agent tries to execute a $50,000 trade. Before letting it through, the protocol's contract calls <code>verify(agentAddress)</code>. The response returns whether the attestation is valid, the agent's tier, when it was issued and when it expires. It doesn't return who owns the agent. Valid and exactly Tier 5: the trade proceeds. Missing, expired, or any other tier: the protocol rejects the trade or falls back to a human signer, before any funds move.</p>

<p>You can see the mechanism in action without a wallet: the <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">interactive demo</a> runs three scenarios against real attestations on the network of your choice, including an agent marketplace scenario - the exact context where a Tier 5 check would decide whether an agent can execute.</p>

<h2>What's roadmap, not shipped</h2>

<p>Two things worth being precise about, since it's easy to round "planned" up to "live" when describing your own roadmap. First, the on-chain owner link and deeper agent-specific verification - model fingerprinting, behavior bounds, liveness checks - live in a planned <code>AgentRegistry.sol</code> extension, with no date committed yet. That extension doesn't exist in the contracts yet. And the Tier 5 attestations from our pilots and workshop on Fuji are demo attestations, with no identity verification behind them. Second, per-agent payment standards like x402 are part of where this is heading, not something running in production today. Tier 5 attestation and the compliance check are real; automated micropayment rails on top of it are still ahead of us.</p>

<h2>Why "first" needs a qualifier</h2>

<p>KUMPLY isn't the first project building agent identity on Avalanche. Kite AI's Agent Passport, live on its own Avalanche L1, also gives agents a persistent cryptographic identity - by design pseudonymous, with no KYB behind it. What KUMPLY is aiming for instead: tying that on-chain identity to a KYB-verified, legally accountable owner, inside the same attestation system that already handles KYC and KYB - not agent identity in general.</p>

<p>That distinction is the point. An agent with a pseudonymous passport can prove it's consistently the same agent. The goal for Tier 5 is to also show who's legally on the hook if it isn't. That part isn't live yet.</p>

<p>One more disambiguation, since the acronym is shared: KUMPLY's KYA is not KYA-OS (<a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">github.com/decentralized-identity/kya-os-mcp</a>), a separate identity protocol for MCP agents donated to the Decentralized Identity Foundation. Different standard, different governance, no relationship between the two beyond the name.</p>
`,
      es: `
<p><em>Actualizado el 24 de noviembre de 2026: corregido. El vínculo de un agente con su dueño verificado con KYB es el diseño del Tier 5, no algo guardado on-chain hoy. <code>verify()</code> devuelve verified, tier, timestamp y expiry. No devuelve un dueño. Las versiones anteriores de este post decían, por error, que sí.</em></p>

<p><em>Actualizado el 30 de septiembre de 2026: la extensión AgentRegistry.sol ya no tiene fecha de Q3 2026; todavía no hay fecha comprometida. También quitamos una afirmación de "primero" sin sustento.</em></p>

<p>Las DeFi agénticas están llegando: market makers autónomos, gestores de portafolio con IA, agentes on-chain manejando presupuestos reales. Todo protocolo que deje a un agente tocar capital real va a necesitar responder la misma pregunta: ¿es un agente confiable y acotado, o un script anónimo? Hoy no existe ningún riel de compliance componible on-chain para esa distinción.</p>

<h2>Qué está diseñado para verificar KYA</h2>

<p>KYA (Know Your Agent) es la attestation Tier 5 de KUMPLY. No intenta identificar al agente en sí como persona legal - los agentes no son personas legales. Lo que está diseñado para verificar es la cadena de responsabilidad detrás de él: una credencial Tier 5 respaldada por un dueño verificado con Tier 4 (KYB) que ya pasó por verificación empresarial, para que la responsabilidad encadene hacia arriba, hasta ese dueño. Ese vínculo no se guarda hoy en el contrato. Es parte del diseño planeado de <code>AgentRegistry.sol</code>. El objetivo: no "confía en el agente", sino "sabe quién responde por el agente".</p>

<figure class="blog-diagram">
<svg viewBox="0 0 640 170" width="100%" role="img" aria-label="Diagrama del diseño planeado, todavía no en vivo: la credencial Tier 5 de un agente ligada a la credencial Tier 4 KYB-verificada de su dueño, así que la responsabilidad encadena hacia arriba, del agente al dueño">
<rect x="8" y="35" width="230" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="28" y="65" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 5 &#183; KYA</text>
<text x="28" y="92" font-size="18" font-weight="800" fill="var(--text-primary)">Agente</text>
<text x="28" y="112" font-size="12" fill="var(--text-tertiary)">credencial on-chain</text>
<rect x="402" y="35" width="230" height="100" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="422" y="65" font-family="'Fira Code', Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1" fill="var(--accent)">TIER 4 &#183; KYB</text>
<text x="422" y="92" font-size="18" font-weight="800" fill="var(--text-primary)">Dueño verificado</text>
<text x="422" y="112" font-size="12" fill="var(--text-tertiary)">legalmente responsable</text>
<text x="320" y="20" text-anchor="middle" font-family="'Fira Code', Consolas, monospace" font-size="11" letter-spacing="0.5" fill="var(--text-secondary)">diseño planeado, no en vivo: la responsabilidad encadena hacia arriba</text>
<path d="M240 85 L392 85" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kya-arrowhead-es)"/>
<defs>
<marker id="kya-arrowhead-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
<path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/>
</marker>
</defs>
</svg>
</figure>

<h2>Qué está en vivo hoy</h2>

<p>La revisión on-chain está en vivo: cualquier contrato puede consultar el tier y la expiración de una dirección con una sola llamada <code>verify(address)</code>, o pagar por una lectura más fuerte vía <code>checkCompliance(address)</code>, una función pagable que está completamente implementada en AttestationStore tanto en Fuji como en Mainnet C-Chain. Ese fee está fijado en cero en ambas redes hoy. Es código real, probado, no una promesa - pero está en cero mientras estamos en beta, no porque el medidor todavía no exista.</p>

<p>Un ejemplo concreto del mecanismo, ilustrativo, no una transacción real: un agente intenta ejecutar una operación de $50,000. Antes de dejarlo pasar, el contrato del protocolo llama a <code>verify(agentAddress)</code>. La respuesta trae si la atestación es válida, el tier del agente, cuándo se emitió y cuándo expira. No trae quién es su dueño. Válida y exactamente Tier 5: la operación avanza. Faltante, expirada, o de cualquier otro tier: el protocolo rechaza la operación o recurre a un firmante humano, antes de que se mueva cualquier fondo.</p>

<p>Puedes ver el mecanismo funcionando sin wallet: el <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">demo interactivo</a> corre tres escenarios contra attestations reales en la red que elijas, incluyendo un escenario de marketplace de agentes - justo el contexto donde una verificación Tier 5 decidiría si un agente puede ejecutar.</p>

<h2>Qué es roadmap, no está enviado</h2>

<p>Dos cosas vale la pena precisar, porque es fácil redondear "planeado" hacia "en vivo" cuando describes tu propio roadmap. Primero, el vínculo on-chain con el dueño y la verificación específica de agentes más profunda - huella del modelo, límites de comportamiento, checks de liveness - viven en una extensión planeada, <code>AgentRegistry.sol</code>, sin fecha comprometida todavía. Esa extensión todavía no existe en los contratos. Y las atestaciones Tier 5 de nuestros pilotos y del workshop en Fuji son de demo, sin verificación de identidad detrás. Segundo, los estándares de pago por agente como x402 son parte de hacia dónde va esto, no algo corriendo en producción hoy. La attestation Tier 5 y el check de compliance son reales; los rieles de micropago automatizado encima de eso todavía están por delante.</p>

<h2>Por qué "primero" necesita un matiz</h2>

<p>KUMPLY no es el primer proyecto construyendo identidad de agentes en Avalanche. El Agent Passport de Kite AI, en vivo en su propia L1 de Avalanche, también le da a los agentes una identidad criptográfica persistente - por diseño pseudónima, sin KYB detrás. Lo que KUMPLY busca en cambio: atar esa identidad on-chain a un dueño verificado con KYB, legalmente responsable, dentro del mismo sistema de atestaciones que ya maneja KYC y KYB - no identidad de agentes en general.</p>

<p>Esa distinción es el punto. Un agente con un passport pseudónimo puede probar que es consistentemente el mismo agente. El objetivo del Tier 5 es mostrar además quién responde legalmente si no lo es. Esa parte todavía no está en vivo.</p>

<p>Una aclaración más, ya que el acrónimo se comparte: el KYA de KUMPLY no es KYA-OS (<a href="https://github.com/decentralized-identity/kya-os-mcp" target="_blank" rel="noopener noreferrer">github.com/decentralized-identity/kya-os-mcp</a>), un protocolo de identidad separado para agentes MCP donado a la Decentralized Identity Foundation. Estándar distinto, gobernanza distinta, sin relación entre los dos más allá del nombre.</p>
`,
    },
  },
  {
    slug: "kyc-composability-ai-agents",
    date: "2026-08-18",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 4,
    title: {
      en: "Traditional KYC Is Killing DeFi Composability. Can AI Agents Make It Worse?",
      es: "El KYC tradicional está matando la componibilidad en DeFi. ¿Y los agentes de IA pueden empeorarlo?",
    },
    excerpt: {
      en: "Every dApp collecting its own passports and selfies isn't innovation — it's fragmented liquidity and a legal-risk problem nobody wants. Here's how KUMPLY verifies once, on-chain, with no PII, and what happens when the next counterparty isn't a person at all.",
      es: "Que cada dApp coleccione sus propios pasaportes y selfies no es innovación — es liquidez fragmentada y un problema de riesgo legal que nadie quiere. Así verifica KUMPLY una sola vez, on-chain, sin PII — y qué pasa cuando la siguiente contraparte ya no es una persona.",
    },
    bodyHtml: {
      en: `
<p><em>Updated September 30, 2026: removed an unsupported "first layer on Avalanche" claim and a "legal risk disappears" claim.</em></p>

<p>Everyone in the ecosystem is talking about bringing the great wave of institutional capital on-chain. But while the industry spends its time debating how to onboard banks, the real paradigm shift has already arrived: autonomous AI agents operating real capital.</p>

<p>Not too far out, a huge share of on-chain volume will have no direct human involvement at all. It will be agents executing complex strategies at machine speed. But here's a problem nobody wants to look at: most protocols can't tell the difference between an audited autonomous agent and an anonymous, malicious script.</p>

<h2>The institutional adoption industry's small, dirty secret</h2>

<p>Forcing every dApp to collect its own passports and selfies isn't innovation. It's wasted time and a bad user experience. If I have to verify ten times to use ten different protocols, liquidity fragments and walled gardens win. We didn't build crypto to reinvent traditional banks with worse databases — we built an ecosystem meant to be accessible to everyone.</p>

<h2>Verify once. No detours. One identity, the whole Avalanche ecosystem.</h2>

<p>Your identity in DeFi shouldn't require handing your documents to every dApp you touch. It should be a mathematical proof, not an attachment. At KUMPLY, we decided the only way to scale this on Avalanche is through cryptographic proofs, not copies of personal documents.</p>

<p>Our <code>AttestationStore</code> doesn't know your name. It only knows that a specific wallet holds a verification level (Tier) and an expiry date. Any contract on the network can check your status in under a second with one <code>verify(address)</code> call. The protocol never handles the underlying documents, and DeFi's global composability stays intact.</p>

<p>That's why we built KUMPLY: an attestation layer on Avalanche designed to tie an AI agent's identity to a human or business owner verified through KYB, in the same system that handles KYC and KYB for people and companies.</p>

<p>What does this look like in practice? Picture this scenario:</p>

<blockquote class="blog-scenario">
<p>An AI agent spots an arbitrage opportunity in an institutional DeFi pool. In the old model, the agent gets blocked — there's no "passport," no human available to sign the transaction in that instant.</p>
<p>On KUMPLY, the Agent (holding a Tier 5 credential) presents its on-chain credential. The pool's smart contract queries our system and instantly confirms this bot is cryptographically tied to "Company X" (Tier 4), which already went through a legal KYB process.</p>
<p>The agent executes the trade, liquidity flows, and legal accountability stays anchored to the corporate owner. All of it in under a second, with zero friction.</p>
</blockquote>

<h2>Fewer promises, more code</h2>

<p>People are tired of infrastructure projects that are just a PDF and a speculative token. KUMPLY is code, plain and simple. We don't have an investment token.</p>

<p>Our core architecture is already live on Mainnet C-Chain (Beta), and the full suite runs on Fuji Testnet, using primitives like ACP-99 to force validators to pass KYB by consensus.</p>

<p>So — do you think your protocol is ready to survive the arrival of AI agents operating real capital, or will you keep trusting centralized databases?</p>

<p><em>Note, November 28, 2026: no documents or identity data go on-chain, but an address with its level is public and can be linked to a person. Who answers for an agent is decided by law and contracts; an attestation does not assign it.</em></p>
`,
      es: `
<p><em>Actualizado el 30 de septiembre de 2026: quitamos una afirmación de "primera capa en Avalanche" sin sustento y otra de que "el riesgo legal desaparece".</em></p>

<p>Todos en el ecosistema hablan de traer la gran ola de capital institucional a la blockchain. Pero mientras la industria pierde el tiempo discutiendo cómo incorporar a los bancos, el verdadero cambio de paradigma ya llegó: agentes de IA autónomos operando capital real.</p>

<p>Se proyecta que, en un futuro no muy lejano, una inmensa parte del volumen on-chain no tendrá intervención humana directa. Serán agentes ejecutando estrategias complejas a la velocidad de la luz. Pero aquí hay un problema enorme que nadie quiere mirar: la mayoría de los protocolos no puede distinguir entre un agente autónomo auditado y un script anónimo malicioso.</p>

<h2>El pequeño secreto de la adopción institucional</h2>

<p>Obligar a cada dApp a coleccionar pasaportes y fotografías no es innovación. Es tiempo perdido y una fea experiencia de usuario. Si tengo que verificar 10 veces para usar 10 protocolos distintos, la liquidez se fragmenta y los silos de liquidez ganan. No construimos cripto para volver a inventar los bancos tradicionales con peores bases de datos, construimos un imperio accesible para todos y todas.</p>

<h2>Verifica una vez. Sin rodeos. Acceso a una identidad total al ecosistema de Avalanche.</h2>

<p>Tu identidad en DeFi no debería requerir que entregues tus documentos a cada dApp que utilizas. Debería ser una prueba matemática, no un archivo adjunto. En KUMPLY decidimos que la única forma de escalar esto en Avalanche es mediante pruebas criptográficas, no copias de documentos personales.</p>

<p>Nuestro <code>AttestationStore</code> no sabe tu nombre. Solo sabe que una wallet específica tiene un nivel de verificación (Tier) y una fecha de expiración. Cualquier contrato en la red puede consultar tu estado en menos de un segundo con una llamada <code>verify(address)</code>. El protocolo nunca maneja los documentos de fondo, y la componibilidad global de DeFi se mantiene intacta.</p>

<p>Por eso construimos KUMPLY: una capa de atestaciones en Avalanche diseñada para atar la identidad de un agente de IA a un dueño humano o empresarial verificado con KYB, en el mismo sistema que maneja KYC y KYB para personas y empresas.</p>

<p>¿Cómo se ve esto en la práctica? Imagina este escenario:</p>

<blockquote class="blog-scenario">
<p>Un agente de IA detecta una oportunidad de arbitraje en un pool institucional de DeFi. En el modelo viejo, el agente es bloqueado porque no tiene un "pasaporte" o un humano que firme la transacción en ese momento.</p>
<p>En KUMPLY, el Agente (con nivel de verificación Tier 5) presenta su credencial on-chain. El contrato inteligente del pool consulta nuestro sistema y verifica instantáneamente que este bot está vinculado criptográficamente a la "Empresa X" (Tier 4), la cual ya pasó por un proceso legal de KYB.</p>
<p>El agente ejecuta la operación, la liquidez fluye y la responsabilidad legal queda anclada al dueño corporativo. Todo en menos de un segundo, sin fricción.</p>
</blockquote>

<h2>Menos promesas, más código</h2>

<p>Las personas están hartas de proyectos de infraestructura que son solo un PDF y un token especulativo. KUMPLY es código puro y duro. No tenemos token de inversión.</p>

<p>Nuestra arquitectura base ya está viva en la Mainnet C-Chain (Beta) y la suite completa corre en Fuji Testnet, usando primitivas como ACP-99 para obligar a los validadores a pasar un KYB por consenso.</p>

<p>¿Y tú, crees que tu protocolo está listo para sobrevivir a la llegada de los agentes de IA operando capital, o seguirás confiando en bases de datos centralizadas?</p>

<p><em>Nota, 28 de noviembre de 2026: a la cadena no van documentos ni datos de identidad, pero la dirección con su nivel es pública y puede relacionarse con una persona. Quién responde por un agente lo deciden la ley y los contratos; una atestación no lo asigna.</em></p>
`,
    },
  },
  {
    slug: "avalanche-news-august-2026",
    date: "2026-08-24",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 3,
    category: "AVALANCHE NEWS",
    title: {
      en: "Three Signals From Avalanche's August",
      es: "Tres señales del agosto de Avalanche",
    },
    excerpt: {
      en: "New leadership at Ava Labs, a new metric that shows who actually captures Avalanche's value, and 15 million academic records anchored in Kenya — three verified signals from the ecosystem this August, sourced directly from Ava Labs, not aggregators.",
      es: "Nuevo liderazgo en Ava Labs, una métrica nueva que muestra quién captura realmente el valor de Avalanche, y 15 millones de registros académicos anclados en Kenia — tres señales verificadas del ecosistema este agosto, con fuente directa en Ava Labs, no en agregadores.",
    },
    bodyHtml: {
      en: `
<p>Three stories from Avalanche this month point in the same direction: the ecosystem is being asked to prove itself with numbers, not narratives.</p>

<h2>New leadership, an operator's focus</h2>

<p>On August 18, Ava Labs announced a leadership shift: Charley Cooper, previously COO, becomes President, with day-to-day operations now his mandate. John Wu, stepping back from the President role, moves to Senior Advisor, focused on long-term strategy. Lydia Chiu, who had been serving as interim CFO, is now CFO.</p>

<p>Cooper brings a background spanning R3, State Street, Deutsche Bank, and the CFTC — public and private sector experience in exactly the kind of institutional plumbing Avalanche has been courting. His stated focus areas — 24/7 markets, tokenization, AI — aren't new territory for Avalanche, but the framing is: turning existing traction into "sustainable business growth" rather than expansion for its own sake. For builders, the signal worth watching is whether that translates into closer, faster engagement from Ava Labs itself.</p>

<h2>A new way to measure who actually gets paid</h2>

<p>On August 12, the Avalanche Foundation published a new framework: Gross Chain Income (GCI). Where Gross Chain Product (GCP) measures what the on-chain economy produces, GCI asks who actually captures the value — including income that originates off-chain but flows to residents holding tokenized assets and yield-bearing stablecoins. A further layer, GCI-general, adds issuer reserve income currently captured by external parties rather than ecosystem participants.</p>

<p>The June 2026 numbers make the gap concrete: $3.1M of on-chain production (NGCP) for the month, $2.7M more once holder yield is added ($5.8M NGCI), and $6.9M more once reserve income is counted ($12.7M NGCI-general). Since January 2024, the ecosystem has burned roughly $23.5M in fees against a cumulative $954.8M of GCP and $242.8M of issuer reserve income — most of which isn't landing with ecosystem residents yet. It's a metric built to be uncomfortable, and that's the point: it names a growth lever (routing more of that reserve income back to residents) that a vaguer metric would have left invisible.</p>

<h2>Fifteen million records, one country, zero paper</h2>

<p>On August 3, Kenya's National Examinations Council (KNEC) anchored more than 15 million academic records onto Avalanche's C-Chain, in partnership with local technology provider LegitDoc. The dataset reaches back to 1989 — decades of primary, secondary, advanced diploma, and teacher-training results — and nearly 1 million KCSE 2025 certificates are now issued exclusively through the resulting e-certificate platform. Employers and institutions that used to wait weeks for a paper verification can now check a credential in seconds.</p>

<p>It's a reminder of what "real-world usage" looks like when it isn't denominated in TVL: a national institution moving its actual system of record on-chain, at a scale — fifteen million records and counting — that most crypto infrastructure never gets asked to handle.</p>

<p>Sources: <a href="https://web.archive.org/web/20260826205345/https://www.avax.network/about/blog/leadership-announcement-from-ava-labs" target="_blank" rel="noopener noreferrer">Ava Labs leadership announcement (archived copy)</a>, <a href="https://www.avax.network/about/blog/from-gross-chain-product-to-gross-chain-income-where-the-value-goes" target="_blank" rel="noopener noreferrer">Avalanche Foundation, Gross Chain Income</a>, <a href="https://www.avax.network/about/blog/securing-a-nations-credentials-kenya-anchors-academic-records-on-avalanche" target="_blank" rel="noopener noreferrer">Ava Labs, Kenya academic records</a>.</p>
`,
      es: `
<p>Tres noticias de Avalanche este mes apuntan en la misma dirección: al ecosistema le están pidiendo que se demuestre con números, no con narrativa.</p>

<h2>Nuevo liderazgo, enfoque de operador</h2>

<p>El 18 de agosto, Ava Labs anunció un cambio de liderazgo: Charley Cooper, antes COO, pasa a ser Presidente, con la operación del día a día ahora bajo su mandato. John Wu, que deja el rol de Presidente, pasa a Senior Advisor, enfocado en estrategia de largo plazo. Lydia Chiu, que venía como CFO interina, ahora es CFO.</p>

<p>Cooper trae una trayectoria que pasa por R3, State Street, Deutsche Bank y la CFTC — experiencia tanto en sector público como privado, justo el tipo de infraestructura institucional que Avalanche ha estado cortejando. Sus áreas de foco declaradas — mercados 24/7, tokenización, IA — no son territorio nuevo para Avalanche, pero el enfoque sí lo es: convertir la tracción ya existente en "crecimiento de negocio sostenible" en vez de expansión por sí misma. Para los builders, la señal a seguir es si eso se traduce en un involucramiento más cercano y rápido de Ava Labs.</p>

<h2>Una nueva forma de medir quién realmente cobra</h2>

<p>El 12 de agosto, la Avalanche Foundation publicó un nuevo marco: Gross Chain Income (GCI). Donde Gross Chain Product (GCP) mide lo que produce la economía on-chain, GCI pregunta quién captura realmente ese valor — incluyendo ingresos que se originan fuera de la cadena pero fluyen hacia residentes que tienen activos tokenizados y stablecoins que generan yield. Una capa adicional, GCI-general, suma el ingreso de reservas de emisores que hoy captan terceros externos en vez de participantes del ecosistema.</p>

<p>Los números de junio de 2026 hacen el hueco concreto: $3.1M de producción on-chain (NGCP) en el mes, $2.7M más al sumar el holder yield ($5.8M de NGCI), y $6.9M más al contar el ingreso de reservas ($12.7M de NGCI-general). Desde enero de 2024, el ecosistema ha quemado cerca de $23.5M en fees contra un acumulado de $954.8M de GCP y $242.8M de ingreso de reservas de emisores — la mayoría de lo cual todavía no llega a los residentes del ecosistema. Es una métrica diseñada para ser incómoda, y ese es el punto: nombra una palanca de crecimiento (redirigir más de ese ingreso de reservas hacia los residentes) que una métrica más vaga habría dejado invisible.</p>

<h2>Quince millones de registros, un país, cero papel</h2>

<p>El 3 de agosto, el Consejo Nacional de Exámenes de Kenia (KNEC) ancló más de 15 millones de registros académicos en la C-Chain de Avalanche, en alianza con el proveedor de tecnología local LegitDoc. El conjunto de datos llega hasta 1989 — décadas de resultados de primaria, secundaria, diplomados avanzados y formación docente — y casi 1 millón de certificados KCSE 2025 ya se emiten exclusivamente a través de la plataforma de e-certificados resultante. Empleadores e instituciones que antes esperaban semanas por una verificación en papel ahora pueden confirmar una credencial en segundos.</p>

<p>Es un recordatorio de cómo se ve el "uso real" cuando no se mide en TVL: una institución nacional moviendo su sistema de registro real on-chain, a una escala — quince millones de registros y sumando — que a la mayoría de la infraestructura cripto nunca le piden manejar.</p>

<p>Fuentes: <a href="https://web.archive.org/web/20260826205345/https://www.avax.network/about/blog/leadership-announcement-from-ava-labs" target="_blank" rel="noopener noreferrer">anuncio de liderazgo de Ava Labs (copia archivada)</a>, <a href="https://www.avax.network/about/blog/from-gross-chain-product-to-gross-chain-income-where-the-value-goes" target="_blank" rel="noopener noreferrer">Avalanche Foundation, Gross Chain Income</a>, <a href="https://www.avax.network/about/blog/securing-a-nations-credentials-kenya-anchors-academic-records-on-avalanche" target="_blank" rel="noopener noreferrer">Ava Labs, registros académicos de Kenia</a>.</p>
`,
    },
  },
  {
    slug: "kya-workshop-team1-24-sep",
    date: "2026-09-20",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 6,
    category: "WORKSHOP",
    title: {
      en: "KYA: Verifying AI Agents On-Chain - Live Workshop with Team1 LatAm, Sept 24",
      es: "KYA: Verificando Agentes de IA On-Chain - Workshop en vivo con Team1 LatAm, 24 de septiembre",
    },
    excerpt: {
      en: "AI agents can now discover each other (A2A) and pay each other (x402) at real, growing scale. Neither protocol answers who's accountable when one of them moves real money. Join us live with Team1 LatAm on September 24 to build against KUMPLY's Tier 5 (KYA) layer - and leave with a demo attestation issued live to your own wallet on Fuji testnet.",
      es: "Los agentes de IA ya pueden descubrirse entre sí (A2A) y pagarse entre sí (x402), a una escala real y creciente. Ninguno de los dos protocolos responde quién es responsable cuando uno de ellos mueve dinero real. Únete en vivo con Team1 LatAm el 24 de septiembre para construir contra la capa Tier 5 (KYA) de KUMPLY - y llévate una atestación de demo emitida en vivo a tu propia wallet en testnet Fuji.",
    },
    bodyHtml: {
      en: `
<p><em>Updated October 2, 2026: the workshop took place on September 24. 39 people registered and 19 attended (our team's count). 13 demo attestations were issued on the night of the workshop and 5 more on October 2, to the first 5 respondents of an open follow-up form, 18 in total, all on Fuji testnet through a demo flow without identity verification. 150 USDC in prizes were paid on Avalanche C-Chain mainnet in 11 transfers: 6 prizes of 15 USDC drawn live among those who completed the on-chain exercise, and 5 more on October 2 (2 of 15 and 3 of 10 USDC) to the first people who filled in the follow-up form and posted their attestation on X. The text below was written before the event and is unchanged.</em></p>

<p><em>Updated September 30, 2026: clarified that the workshop attestations were issued through a demo flow on Fuji testnet, without identity verification.</em></p>

<p>Two protocols shipped this year that quietly changed what an autonomous AI agent can do on its own. A2A (Agent2Agent), originally contributed by Google and now hosted by the Linux Foundation, lets agents from different vendors discover, authenticate, and delegate tasks to each other over a standard open protocol. x402, Coinbase's HTTP-native payment standard now co-governed with the Linux Foundation, lets an agent hit an HTTP 402 "Payment Required" response, sign a stablecoin payment, and complete the transaction - no account, no human in the loop. This isn't a paper protocol: x402's own live dashboard shows 75.41M transactions and $24.24M in volume in just the last 30 days (checked September 20, 2026).</p>

<p>Neither protocol answers a simple question: when one of those agents moves real money, who's accountable if it goes wrong? A2A authenticates that an agent is who it claims to be. x402 moves the payment. Neither one verifies who stands behind the agent.</p>

<p>That's the gap KUMPLY's Tier 5 (KYA) attestation is built to close - see our <a href="/blog/kya-know-your-agent-tier-5">deep dive on the mechanism</a> if you want the full technical breakdown. On <strong>September 24, 2026, 7:00 PM Mexico City time (CDMX)</strong>, we're running a live, hands-on workshop with <strong>Team1 LatAm</strong> to show it working end-to-end, not slides.</p>

<div class="blog-cta">
<a
  href="https://luma.com/event/evt-W7ORN6FSwIPEO2B"
  class="luma-checkout--button btn btn-primary"
  data-luma-action="checkout"
  data-luma-event-id="evt-W7ORN6FSwIPEO2B"
>Reserve your spot</a>
</div>

<h2>Where this actually bites</h2>

<p>Three scenarios, illustrative mechanism examples, not documented incidents - the point is the shape of the gap, not that any specific one already happened:</p>

<blockquote class="blog-scenario">
<p><strong>An autonomous trading agent requests a large fill from a lending protocol.</strong> Today, the protocol has no way to tell a vetted institutional bot from an anonymous exploit script probing for a bad price - both look like a wallet calling a function. With a Tier 5 check in front of the fill, the protocol either sees a valid, unexpired credential tied to a KYB'd owner and proceeds knowing who's accountable, or it doesn't, and falls back to a human signer or rejects the trade outright - before any capital moves.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>An agent pays another agent's service for compute via x402.</strong> The payment itself settles in seconds, no account needed - that part already works, at the real scale cited above. But the seller has no standard way to know who's actually behind the paying agent if the request turns out to be abusive, fraudulent, or simply needs a dispute resolved. A Tier 5 credential gives the seller something to check before fulfilling a high-value request: not just "this wallet paid," but "this wallet is accountable to a real, KYB-verified entity."</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Two agents from different companies negotiate a multi-step task over A2A.</strong> A2A's Agent Cards handle "who are you and what can you do" - real interoperability, genuinely useful. What they don't answer is "should I delegate something with real stakes to you, and who's on the hook if you don't deliver." Requiring a Tier 5 credential before accepting a delegation with real value attached adds exactly that missing check, on top of A2A's own discovery layer rather than instead of it.</p>
</blockquote>

<h2>Why this matters now, not in two years</h2>

<p>This isn't a future-proofing exercise. x402's own live numbers, cited above and checked the same day this post went up, are already real: <strong>75.41M transactions and $24.24M in volume in the last 30 days alone</strong>. That volume is moving today, through a protocol that's barely a year past its foundational governance moving to the Linux Foundation. The payment and discovery rails already carry real value; the accountability layer riding alongside them doesn't exist yet as a standard. That's not a two-years-out problem - it's a today problem with real money already flowing through the gap.</p>

<h2>What KYA doesn't solve</h2>

<p>Worth being precise about the limits, the same way we're precise about what's shipped versus roadmap in the <a href="/blog/kya-know-your-agent-tier-5">deep dive</a>. A Tier 5 credential is not a legal-personhood determination - agents aren't legal persons, and KYA doesn't pretend otherwise; it verifies the accountable owner behind the agent, not the agent's own standing. It's not a substitute for a real regulatory or legal opinion in any specific jurisdiction - it's a technical verification layer, not legal advice. It doesn't prove the agent's own model or behavior is safe, bounded, or bug-free - deeper agent-specific verification (model fingerprinting, behavior bounds, liveness checks) is planned, scoped for a future <code>AgentRegistry.sol</code> extension, and doesn't exist in the contracts today. And it doesn't force a bad-faith owner to make things right - it ties accountability to a real, KYB-verified entity so there's someone to hold accountable, but enforcing that accountability in the real world is still a legal and regulatory question, not something a smart contract can do on its own.</p>

<h2>Who's presenting</h2>

<p><strong>Monserrat Mendoza</strong> and <strong>Giovanny Amador</strong>, KUMPLY's co-founders and Avalanche Team1 LatAm Collaborators, are running the session together. Giovanny ships most of what's in the repository today - every commit attributable to him, verifiable in the public history. Monserrat has led KUMPLY's product and UX/UI direction, and has shipped real code here too (commit <code>49177e0</code>, address validation before a contract read) - a second technical contributor, genuinely real, just not yet shipping at the same pace.</p>

<h2>What you'll build - and leave with</h2>

<p>This isn't a slide deck about compliance theory. You'll deploy your own attestation contract live, in Remix, no local setup: <code>WorkshopKYA.sol</code>, a stripped-down practice version built for the session (open <code>issueTier()</code>, no roles or expiry logic) that mirrors the same attest -&gt; tier -&gt; verify() pattern KUMPLY actually runs in production, without the production complexity - fast enough to deploy live in one sitting. It's a teaching tool, not KUMPLY's real code, and it says so in the contract itself.</p>

<p>Then every attendee leaves with an on-chain Tier 5 attestation issued live by KUMPLY to your own wallet (Fuji testnet, demo flow without identity verification), address-only, no name or documents ever requested - the same batch-issuance path we already tested end-to-end ahead of the session. And KUMPLY's actual production contracts are real and live too, not a claim you have to take on faith: <code>AttestationStore</code> and <code>ComplianceGate</code> are deployed and verified on both Fuji and Mainnet C-Chain today - see the addresses below and check them yourself.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagram: three steps of the workshop - register on Luma, deploy your own WorkshopKYA.sol practice contract live in Remix with Team1 LatAm, and leave with a demo Tier 5 KYA attestation issued live by KUMPLY to your own wallet on Fuji testnet">
<rect x="8" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 1</text>
<text x="26" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Register on Luma</text>
<text x="26" y="120" font-size="11" fill="var(--text-tertiary)">Sept 24, 7PM CDMX</text>
<text x="26" y="138" font-size="11" fill="var(--text-tertiary)">with Team1 LatAm</text>
<rect x="250" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="268" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 2</text>
<text x="268" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Deploy WorkshopKYA.sol</text>
<text x="268" y="120" font-size="11" fill="var(--text-tertiary)">live, in Remix, no setup</text>
<text x="268" y="138" font-size="11" fill="var(--text-tertiary)">with Monserrat &amp; Giovanny</text>
<rect x="492" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">STEP 3</text>
<text x="510" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Leave with a demo Tier 5</text>
<text x="510" y="120" font-size="11" fill="var(--text-tertiary)">issued by KUMPLY to your wallet</text>
<text x="510" y="138" font-size="11" fill="var(--text-tertiary)">address only, no identity data</text>
<path d="M212 100 L246 100" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kyaw-arrow1-en)"/>
<path d="M454 100 L488 100" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kyaw-arrow2-en)"/>
<defs>
<marker id="kyaw-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="kyaw-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>The contracts are real, and you can check them yourself</h2>

<p>Nothing shown live is staged. <code>AttestationStore</code> is deployed and verified at <code>0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD</code> on Fuji and at <code>0xa116261Ed3a848A9E1cd34923D5A0442D1455F71</code> on Mainnet C-Chain (read-only beta, fee at zero) - both confirmed live on-chain the same week this post went up. <em>Update, December 22, 2026: the Mainnet contract was redeployed at <code>0xe796e3dF685Fd9C813948aC6f993597a198B9596</code>, with a Safe as its admin.</em> Bring a browser and check <code>totalAttestations()</code> yourself on <a href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD" target="_blank" rel="noopener noreferrer">Snowtrace</a> before, during, or after the session.</p>

<div class="blog-cta">
<a
  href="https://luma.com/event/evt-W7ORN6FSwIPEO2B"
  class="luma-checkout--button btn btn-primary"
  data-luma-action="checkout"
  data-luma-event-id="evt-W7ORN6FSwIPEO2B"
>Reserve your spot</a>
</div>

<p>Sources: <a href="https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/" target="_blank" rel="noopener noreferrer">Google Developers Blog, A2A announcement</a>, <a href="https://github.com/a2aproject/A2A" target="_blank" rel="noopener noreferrer">A2A Project, Linux Foundation</a>, <a href="https://www.coinbase.com/developer-platform/discover/launches/x402" target="_blank" rel="noopener noreferrer">Coinbase, introducing x402</a>, <a href="https://x402.org" target="_blank" rel="noopener noreferrer">x402.org, live protocol stats (checked 20-Sep-2026)</a>.</p>
`,
      es: `
<p><em>Actualizado el 2 de octubre de 2026: el workshop se realizó el 24 de septiembre. Se registraron 39 personas y asistieron 19 (conteo de nuestro equipo). La noche del workshop se emitieron 13 atestaciones de demo y el 2 de octubre se emitieron 5 más, a las primeras 5 personas que respondieron un formulario de seguimiento abierto, 18 en total, todas en testnet Fuji con un flujo de demo sin verificación de identidad. Se pagaron 150 USDC en premios en Avalanche C-Chain mainnet, en 11 transferencias: 6 premios de 15 USDC sorteados en vivo entre quienes completaron el ejercicio on-chain, y 5 más el 2 de octubre (2 de 15 y 3 de 10 USDC) a las primeras personas que llenaron el formulario de seguimiento y publicaron su atestación en X. El texto de abajo se escribió antes del evento y no cambió.</em></p>

<p><em>Actualizado el 30 de septiembre de 2026: aclaramos que las atestaciones del workshop se emitieron con un flujo de demo en testnet Fuji, sin verificación de identidad.</em></p>

<p>Dos protocolos salieron este año que cambiaron, sin hacer mucho ruido, lo que un agente de IA autónomo puede hacer por sí solo. A2A (Agent2Agent), contribuido originalmente por Google y ahora alojado por la Linux Foundation, deja que agentes de distintos proveedores se descubran, se autentiquen y se deleguen tareas entre sí sobre un protocolo abierto estándar. x402, el estándar de pagos HTTP-nativo de Coinbase, ahora co-gobernado con la Linux Foundation, deja que un agente reciba una respuesta HTTP 402 "Payment Required", firme un pago en stablecoin, y complete la transacción - sin cuenta, sin humano en el medio. Esto no es un protocolo de papel: el propio dashboard en vivo de x402 muestra 75.41M transacciones y $24.24M en volumen solo en los últimos 30 días (revisado el 20 de septiembre de 2026).</p>

<p>Ninguno de los dos protocolos responde una pregunta simple: cuando uno de esos agentes mueve dinero real, ¿quién es responsable si algo sale mal? A2A autentica que un agente es quien dice ser. x402 mueve el pago. Ninguno de los dos verifica quién responde por el agente.</p>

<p>Ese es el hueco que la attestation Tier 5 (KYA) de KUMPLY está construida para cerrar - mira nuestro <a href="/blog/kya-know-your-agent-tier-5">deep dive del mecanismo completo</a> si quieres el desglose técnico entero. El <strong>24 de septiembre de 2026, 7:00 p.m., hora de Ciudad de México (CDMX)</strong>, corremos un workshop en vivo y práctico con <strong>Team1 LatAm</strong> para mostrarlo funcionando de punta a punta, no slides.</p>

<div class="blog-cta">
<a
  href="https://luma.com/event/evt-W7ORN6FSwIPEO2B"
  class="luma-checkout--button btn btn-primary"
  data-luma-action="checkout"
  data-luma-event-id="evt-W7ORN6FSwIPEO2B"
>Reserva tu lugar</a>
</div>

<h2>Dónde muerde esto de verdad</h2>

<p>Tres escenarios, ejemplos ilustrativos de mecanismo, no incidentes documentados - lo que importa es la forma del hueco, no que alguno de estos ya haya pasado tal cual:</p>

<blockquote class="blog-scenario">
<p><strong>Un agente de trading autónomo pide una operación grande a un protocolo de préstamos.</strong> Hoy, el protocolo no tiene forma de distinguir un bot institucional verificado de un script de exploit anónimo probando un mal precio - los dos se ven igual, una wallet llamando a una función. Con un check Tier 5 delante de la operación, el protocolo ve una credencial válida y sin expirar ligada a un dueño verificado con KYB y avanza sabiendo quién responde, o no la ve, y recurre a un firmante humano o rechaza la operación directamente - antes de que se mueva cualquier capital.</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Un agente le paga el cómputo a otro agente vía x402.</strong> El pago en sí se resuelve en segundos, sin necesidad de cuenta - esa parte ya funciona, a la escala real citada arriba. Pero el vendedor no tiene ninguna forma estándar de saber quién está realmente detrás del agente que paga si la solicitud resulta ser abusiva, fraudulenta, o simplemente necesita resolverse una disputa. Una credencial Tier 5 le da al vendedor algo que revisar antes de cumplir una solicitud de alto valor: no solo "esta wallet pagó", sino "esta wallet responde ante una entidad real, verificada con KYB".</p>
</blockquote>

<blockquote class="blog-scenario">
<p><strong>Dos agentes de empresas distintas negocian una tarea de varios pasos vía A2A.</strong> Las Agent Cards de A2A resuelven "quién eres y qué puedes hacer" - interoperabilidad real, genuinamente útil. Lo que no responden es "¿debería delegarte algo con valor real en juego, y quién responde si no entregas?". Exigir una credencial Tier 5 antes de aceptar una delegación con valor real en juego agrega exactamente ese check que falta, encima de la propia capa de descubrimiento de A2A, no en lugar de ella.</p>
</blockquote>

<h2>Por qué esto importa ahora, no en dos años</h2>

<p>Esto no es un ejercicio de prepararse para el futuro. Las cifras en vivo del propio x402, citadas arriba y revisadas el mismo día que se publicó este post, ya son reales: <strong>75.41M transacciones y $24.24M en volumen solo en los últimos 30 días</strong>. Ese volumen se mueve hoy, a través de un protocolo que apenas lleva un año desde su momento fundacional de gobernanza pasando a la Linux Foundation. Los rieles de pago y descubrimiento ya cargan valor real; la capa de responsabilidad que debería acompañarlos todavía no existe como estándar. Ese no es un problema de dentro de dos años - es un problema de hoy, con dinero real ya fluyendo por el hueco.</p>

<h2>Qué NO resuelve KYA</h2>

<p>Vale la pena ser precisos sobre los límites, de la misma forma en que somos precisos sobre qué está en vivo y qué es roadmap en el <a href="/blog/kya-know-your-agent-tier-5">deep dive</a>. Una credencial Tier 5 no es una determinación de personalidad jurídica - los agentes no son personas legales, y KYA no pretende lo contrario; verifica al dueño responsable detrás del agente, no la condición legal del agente en sí. No sustituye una opinión legal o regulatoria real en ninguna jurisdicción específica - es una capa de verificación técnica, no asesoría legal. No prueba que el modelo o el comportamiento del agente en sí sea seguro, acotado, o esté libre de bugs - la verificación específica de agentes más profunda (huella del modelo, límites de comportamiento, checks de liveness) está planeada, programada para una futura extensión <code>AgentRegistry.sol</code>, y todavía no existe en los contratos hoy. Y no obliga a un dueño de mala fe a resolver las cosas - ata la responsabilidad a una entidad real, verificada con KYB, para que haya alguien a quien responsabilizar, pero hacer cumplir esa responsabilidad en el mundo real sigue siendo una cuestión legal y regulatoria, no algo que un smart contract pueda hacer por sí solo.</p>

<h2>Quién presenta</h2>

<p><strong>Monserrat Mendoza</strong> y <strong>Giovanny Amador</strong>, co-founders de KUMPLY y Avalanche Team1 LatAm Collaborators, dan la sesión juntos. Giovanny envía la mayoría de lo que hoy está en el repositorio - cada commit atribuible a él, verificable en el historial público. Monserrat ha liderado el producto y la colaboración de UX/UI de KUMPLY, y ya envió código real aquí también (commit <code>49177e0</code>, validación de dirección antes de una lectura de contrato) - un segundo contribuidor técnico, genuinamente real, aunque todavía no al mismo ritmo.</p>

<h2>Qué vas a construir - y qué te llevas</h2>

<p>Esto no es un deck de slides sobre teoría de compliance. Vas a desplegar tu propio contrato de atestación en vivo, en Remix, sin setup local: <code>WorkshopKYA.sol</code>, una versión de práctica simplificada construida para la sesión (<code>issueTier()</code> abierto, sin roles ni lógica de expiración) que replica el mismo patrón attest -&gt; tier -&gt; verify() que KUMPLY corre de verdad en producción, sin la complejidad de producción - suficientemente rápido para desplegarse en vivo en una sola sesión. Es una herramienta educativa, no el código real de KUMPLY, y lo dice el propio contrato.</p>

<p>Después, cada asistente se lleva una atestación Tier 5 on-chain emitida en vivo por KUMPLY a tu propia wallet (testnet Fuji, flujo de demo sin verificación de identidad), solo con la dirección, sin pedir jamás nombre ni documentos - el mismo camino de emisión por lote que ya probamos de punta a punta antes de la sesión. Y los contratos reales de producción de KUMPLY también son reales y están en vivo, no es una afirmación que tengas que creer sin más: <code>AttestationStore</code> y <code>ComplianceGate</code> están desplegados y verificados tanto en Fuji como en Mainnet C-Chain hoy - mira las direcciones abajo y revísalas tú mismo.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Diagrama: tres pasos del workshop - regístrate en Luma, despliega tu propio contrato de práctica WorkshopKYA.sol en vivo en Remix con Team1 LatAm, y llévate una atestación Tier 5 KYA de demo emitida en vivo por KUMPLY a tu propia wallet en testnet Fuji">
<rect x="8" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="26" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 1</text>
<text x="26" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Regístrate en Luma</text>
<text x="26" y="120" font-size="11" fill="var(--text-tertiary)">24 sep, 7PM CDMX</text>
<text x="26" y="138" font-size="11" fill="var(--text-tertiary)">con Team1 LatAm</text>
<rect x="250" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="268" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 2</text>
<text x="268" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Despliega WorkshopKYA.sol</text>
<text x="268" y="120" font-size="11" fill="var(--text-tertiary)">en vivo, en Remix, sin setup</text>
<text x="268" y="138" font-size="11" fill="var(--text-tertiary)">con Monserrat y Giovanny</text>
<rect x="492" y="45" width="200" height="110" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="510" y="72" font-family="'Fira Code', Consolas, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="var(--accent)">PASO 3</text>
<text x="510" y="98" font-size="15" font-weight="800" fill="var(--text-primary)">Llévate un Tier 5 demo</text>
<text x="510" y="120" font-size="11" fill="var(--text-tertiary)">emitido por KUMPLY a tu wallet</text>
<text x="510" y="138" font-size="11" fill="var(--text-tertiary)">solo dirección, sin documentos</text>
<path d="M212 100 L246 100" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kyaw-arrow1-es)"/>
<path d="M454 100 L488 100" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#kyaw-arrow2-es)"/>
<defs>
<marker id="kyaw-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="kyaw-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Los contratos son reales, y puedes revisarlos tú mismo</h2>

<p>Nada de lo que se muestra en vivo está armado. <code>AttestationStore</code> está desplegado y verificado en <code>0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD</code> en Fuji y en <code>0xa116261Ed3a848A9E1cd34923D5A0442D1455F71</code> en Mainnet C-Chain (beta de solo lectura, fee en cero) - ambos confirmados en vivo on-chain la misma semana que se publicó este post. <em>Actualización, 22 de diciembre de 2026: el contrato de Mainnet se volvió a desplegar en <code>0xe796e3dF685Fd9C813948aC6f993597a198B9596</code>, con una Safe como administradora.</em> Trae un navegador y revisa <code>totalAttestations()</code> tú mismo en <a href="https://testnet.snowtrace.io/address/0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD" target="_blank" rel="noopener noreferrer">Snowtrace</a> antes, durante, o después de la sesión.</p>

<div class="blog-cta">
<a
  href="https://luma.com/event/evt-W7ORN6FSwIPEO2B"
  class="luma-checkout--button btn btn-primary"
  data-luma-action="checkout"
  data-luma-event-id="evt-W7ORN6FSwIPEO2B"
>Reserva tu lugar</a>
</div>

<p>Fuentes: <a href="https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/" target="_blank" rel="noopener noreferrer">Google Developers Blog, anuncio de A2A</a>, <a href="https://github.com/a2aproject/A2A" target="_blank" rel="noopener noreferrer">A2A Project, Linux Foundation</a>, <a href="https://www.coinbase.com/developer-platform/discover/launches/x402" target="_blank" rel="noopener noreferrer">Coinbase, introduciendo x402</a>, <a href="https://x402.org" target="_blank" rel="noopener noreferrer">x402.org, estadísticas en vivo del protocolo (revisado 20-sep-2026)</a>.</p>
`,
    },
    hasLumaCheckout: true,
  },
  {
    slug: "multi-address-identity-linking",
    date: "2026-11-01",
    author: {
      name: "Giovanny Amador",
      role: { en: "Co-founder, Engineering Lead", es: "Co-founder, Líder de Ingeniería" },
    },
    readMinutes: 7,
    category: "DEEP DIVE",
    title: {
      en: "One KYC, Many Wallets: Why We Built Multi-Address Identity Linking (and Haven't Shipped It)",
      es: "Un KYC, Varias Wallets: Por Qué Construimos la Vinculación de Identidad Multi-Dirección (y Todavía No la Lanzamos)",
    },
    excerpt: {
      en: "AttestationStore ties a verified identity to exactly one address. Real users don't work that way: an EOA, a smart account, sometimes several, especially as account abstraction spreads. We built a standalone contract, IdentityLinkRegistry, to link a verified identity across addresses without touching the live AttestationStore or holding anyone's keys. It's built and tested, not deployed, and a real candidate integrator's feedback already surfaced a limit in the design worth sharing honestly.",
      es: "AttestationStore ata una identidad verificada a exactamente una dirección. Los usuarios reales no funcionan así: una EOA, una smart account, a veces varias, sobre todo con el avance de account abstraction. Construimos un contrato independiente, IdentityLinkRegistry, para vincular una identidad verificada entre direcciones sin tocar el AttestationStore en vivo ni custodiar las llaves de nadie. Está construido y probado, no desplegado, y la retroalimentación de un candidato a integrador real ya reveló un límite del diseño que vale la pena contar con honestidad.",
    },
    bodyHtml: {
      en: `
<p><em>Updated November 28, 2026: this is now live on Fuji. Two things in this post are no longer current. The registry now also keeps an on-chain list of each group's members (<code>membersOf()</code>), not only a counter, and revoking a link is still a fixed cost. We did not build the variant for wallets that can't sign; what shipped serves wallets that can. Details in <a href="/blog/identity-linking-live-on-fuji">the launch post</a>.</em></p>
<p>Most identity checks assume one address, one identity. <code>AttestationStore</code> is built that way today: <code>attestations</code> is a <code>mapping(address => Attestation)</code>, so an address either holds a valid attestation or it doesn't, with no concept of identity above that. That assumption breaks the moment a real user shows up with more than one address attached to the same person or business - an EOA for one app, a smart account for another, sometimes several smart accounts as account abstraction (<a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a>) wallets spread across chains and apps. Today, every new address means KYC or KYB from zero, even for someone KUMPLY already verified yesterday on a different address.</p>

<p>This isn't a hypothetical. It's the specific friction a candidate integrator evaluating KUMPLY flagged to us directly: their users accumulate wallets over time, and re-verifying each one from scratch is a real product problem for them, not just an abstract gap in our contracts. We're not naming them here - they haven't given explicit permission for public mention, and this post doesn't need their name to make the point. What's true either way is that we built something in response, and we're laying out exactly what it does, what it doesn't do yet, and the real limit their feedback surfaced.</p>

<h2>A separate registry, not a bigger AttestationStore</h2>

<p><code>AttestationStore</code> and <code>ComplianceGate</code> are live and verified on both Fuji and Mainnet C-Chain, and the SDK, the Sumsub webhook, and the workshop issuance script all depend on today's exact <code>verify(address)</code> semantics. Reshaping that mapping to hold multiple addresses per identity would mean a redeploy and re-pointing every one of those consumers - the same category of pain as <a href="/blog/acp99-kyb-gated-consensus-validator-bug">August's ValidatorSetManager redeploy</a>, except this time against a contract that already holds real attestations, not a validator set that hadn't gone live yet.</p>

<p>So <code>IdentityLinkRegistry.sol</code> is a new, standalone contract. It never touches <code>AttestationStore</code>'s storage. It answers a narrower question - do these two addresses belong to the same verified identity - and a backend process uses that answer to mirror an existing attestation onto the new address through the same, unmodified <code>issueAttestation()</code> call every other attestation already goes through.</p>

<h2>How the link gets proven</h2>

<p>Linking two addresses takes a signature from both: the address that's already verified, and the new one, each signing an EIP-712 typed message naming the other address, a nonce, and a deadline. Both signatures are checked with OpenZeppelin's <code>SignatureChecker.isValidSignatureNow</code>, not raw <code>ECDSA.recover</code> - so a smart-contract wallet using <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a> (a Safe, for instance) can produce a valid signature too, not only a plain EOA private key. One address becomes the canonical identity; the registry tracks group size as a single counter instead of an on-chain array, specifically so revoking a link never costs unbounded gas as a group grows. Per-address nonces plus the EIP-712 domain (chain ID and verifying contract) stop a signature made for one chain, or one link request, from being replayed somewhere else.</p>

<p>Once both signatures check out, a backend process - gated by the same <code>VERIFIER_ROLE</code> that already gates <code>issueAttestation()</code> - submits the link on-chain, then calls <code>issueAttestation()</code> again, this time for the new address, mirroring whatever tier the canonical identity already holds. That's two separate transactions, deliberately not one atomic call: it means the registry never needs its own grant of <code>VERIFIER_ROLE</code> on the live <code>AttestationStore</code>.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 300" width="100%" role="img" aria-label="Diagram: an already-verified address and a new address each sign an EIP-712 message naming the other, both signatures are checked by IdentityLinkRegistry using OpenZeppelin's SignatureChecker, and once the link is recorded a backend process calls AttestationStore's existing issueAttestation to mirror the verified tier onto the new address">
<rect x="20" y="15" width="220" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Address A (verified)</text>
<text x="38" y="68" font-size="11" fill="var(--text-tertiary)">signs EIP-712 link message</text>

<rect x="460" y="15" width="220" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Address B (new)</text>
<text x="478" y="68" font-size="11" fill="var(--text-tertiary)">signs too (EOA or ERC-1271)</text>

<rect x="220" y="140" width="260" height="70" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="238" y="168" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">IdentityLinkRegistry</text>
<text x="238" y="188" font-size="11" fill="var(--text-tertiary)">checks both sigs, records the link</text>

<rect x="200" y="245" width="300" height="55" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="218" y="268" font-size="12" font-weight="800" fill="var(--text-primary)">issueAttestation() mirrors the tier</text>
<text x="218" y="286" font-size="11" fill="var(--text-tertiary)">to Address B - same call, not a new path</text>

<path d="M140 95 L280 138" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow1-en)"/>
<path d="M560 95 L420 138" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow2-en)"/>
<path d="M350 210 L350 243" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow3-en)"/>
<defs>
<marker id="idlink-arrow1-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlink-arrow2-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlink-arrow3-en" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>What this doesn't make KUMPLY</h2>

<p>Nothing in this design gives KUMPLY anyone's keys or funds. Both signatures come from the user's own wallets - the backend only verifies them, it never signs the link on anyone's behalf. One nuance worth being precise about, the same way we're precise about the limits of <a href="/blog/kya-know-your-agent-tier-5">KYA</a> elsewhere: the second step, mirroring the attestation onto the new address, runs with KUMPLY's own verifier key, not the user's signature. It only fires after both addresses have already proven the link themselves, but it's still KUMPLY's own on-chain act, not something the contract forces automatically - a policy question worth settling before this goes anywhere near production, not just an implementation detail to wave past.</p>

<h2>Where it actually stands today</h2>

<p>Plainly: this is built, not shipped. The contract is 319 lines with 26 passing Hardhat tests, plus a mock ERC-1271 wallet covering the smart-wallet signing path. The SDK, the API, and the dashboard frontend all have working code for it already - a wallet-linking card, a backend endpoint, read methods for the registry. None of it is deployed, not on Fuji and not on Mainnet, and no contract address exists anywhere for it to even point at. It hasn't been tested against a single real, non-mock wallet yet.</p>

<p>We already shared this design with the candidate integrator mentioned above, for exactly the use case described - their users rotate and accumulate wallets over time. Their answer surfaced a real limit worth sharing rather than glossing over: their users' wallets can't produce an EIP-712 signature at all, because the users themselves never hold a seed phrase to sign with. The ERC-1271 path already covers smart-contract wallets that can sign on their own - that part isn't the obstacle. The obstacle is a wallet architecture that can't sign anything by itself, and this design currently assumes both sides always can. That's a real constraint across part of the account-abstraction space, not an edge case to patch over later, and it's why nothing is deployed yet: shipping a design that can't serve the integrator who asked for it in the first place isn't a milestone worth claiming.</p>

<h2>What's next</h2>

<p>Before this goes anywhere near Fuji, we're evaluating a variant that doesn't require every linked address to self-sign - most likely some form of on-chain authorization from whoever actually controls the wallet, instead of an off-chain EIP-712 signature from the wallet itself. Whichever shape it takes, deploying it is a separate, explicit decision from writing the code, and we'll report it here when it actually happens instead of letting a commit speak for us.</p>

<p>Sources: <a href="https://eips.ethereum.org/EIPS/eip-712" target="_blank" rel="noopener noreferrer">EIP-712, typed structured data signing</a>, <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271, signature validation for contract wallets</a>, <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337, account abstraction</a>, <a href="https://docs.openzeppelin.com/contracts/5.x/api/utils#SignatureChecker" target="_blank" rel="noopener noreferrer">OpenZeppelin Contracts, SignatureChecker</a>.</p>
`,
      es: `
<p><em>Actualizado el 28 de noviembre de 2026: esto ya está en vivo en Fuji. Dos cosas de este post ya no son actuales. El registro ahora también guarda on-chain la lista de miembros de cada grupo (<code>membersOf()</code>), no solo un contador, y revocar un vínculo sigue teniendo un costo fijo. No construimos la variante para wallets que no pueden firmar; lo que salió sirve a las wallets que sí pueden. Los detalles están en <a href="/blog/identity-linking-live-on-fuji">el post del lanzamiento</a>.</em></p>
<p>La mayoría de las revisiones de identidad asumen una dirección, una identidad. <code>AttestationStore</code> hoy está construido así: <code>attestations</code> es un <code>mapping(address => Attestation)</code>, así que una dirección tiene una attestation válida o no la tiene, sin ningún concepto de identidad por encima de eso. Esa suposición se rompe en el momento en que aparece un usuario real con más de una dirección ligada a la misma persona o empresa - una EOA para una app, una smart account para otra, a veces varias smart accounts conforme las wallets de account abstraction (<a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337</a>) se extienden entre cadenas y apps. Hoy, cada dirección nueva significa KYC o KYB desde cero, incluso para alguien a quien KUMPLY ya verificó ayer en otra dirección.</p>

<p>Esto no es hipotético. Es la friction específica que un candidato a integrador evaluando a KUMPLY nos señaló directamente: sus usuarios acumulan wallets con el tiempo, y reverificar cada una desde cero es un problema de producto real para ellos, no solo un hueco abstracto en nuestros contratos. No los nombramos aquí - no nos han dado permiso explícito para mencionarlos públicamente, y este post no necesita su nombre para hacer el punto. Lo que sí es cierto en cualquier caso es que construimos algo en respuesta, y vamos a detallar exactamente qué hace, qué todavía no hace, y el límite real que su retroalimentación reveló.</p>

<h2>Un registro separado, no un AttestationStore más grande</h2>

<p><code>AttestationStore</code> y <code>ComplianceGate</code> están en vivo y verificados tanto en Fuji como en Mainnet C-Chain, y el SDK, el webhook de Sumsub y el script de emisión del workshop dependen de la semántica exacta de <code>verify(address)</code> de hoy. Rediseñar ese mapping para que sostenga varias direcciones por identidad significaría un redeploy y reapuntar cada uno de esos consumidores - la misma categoría de dolor que el <a href="/blog/acp99-kyb-gated-consensus-validator-bug">redeploy de ValidatorSetManager en agosto</a>, solo que esta vez contra un contrato que ya sostiene attestations reales, no un validator set que todavía no estaba en vivo.</p>

<p>Así que <code>IdentityLinkRegistry.sol</code> es un contrato nuevo, independiente. Nunca toca el storage de <code>AttestationStore</code>. Responde una pregunta más acotada - si estas dos direcciones pertenecen a la misma identidad verificada - y un proceso de backend usa esa respuesta para replicar una attestation existente en la dirección nueva, a través de la misma llamada <code>issueAttestation()</code>, sin modificar, por la que ya pasa cualquier otra attestation.</p>

<h2>Cómo se demuestra el vínculo</h2>

<p>Vincular dos direcciones requiere una firma de ambas: la dirección que ya está verificada, y la nueva, cada una firmando un mensaje tipado EIP-712 que nombra a la otra dirección, un nonce, y una fecha límite. Las dos firmas se revisan con <code>SignatureChecker.isValidSignatureNow</code> de OpenZeppelin, no con <code>ECDSA.recover</code> directo - así que una wallet de contrato inteligente que use <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271</a> (una Safe, por ejemplo) también puede producir una firma válida, no solo una llave privada de EOA. Una dirección se vuelve la identidad canónica; el registro lleva el tamaño del grupo como un solo contador en vez de un arreglo on-chain, específicamente para que revocar un vínculo nunca cueste un gas sin límite conforme un grupo crece. Los nonces por dirección más el dominio EIP-712 (chain ID y contrato verificador) evitan que una firma hecha para una cadena, o para una solicitud de vínculo, se reutilice en otro lugar.</p>

<p>Una vez que ambas firmas pasan la revisión, un proceso de backend - protegido por el mismo <code>VERIFIER_ROLE</code> que ya protege <code>issueAttestation()</code> - somete el vínculo on-chain, y luego llama a <code>issueAttestation()</code> otra vez, ahora para la dirección nueva, replicando el tier que la identidad canónica ya tiene. Son dos transacciones separadas, deliberadamente no una sola llamada atómica: significa que el registro nunca necesita su propio otorgamiento de <code>VERIFIER_ROLE</code> sobre el <code>AttestationStore</code> en vivo.</p>

<figure class="blog-diagram">
<svg viewBox="0 0 700 300" width="100%" role="img" aria-label="Diagrama: una dirección ya verificada y una dirección nueva firman cada una un mensaje EIP-712 que nombra a la otra, ambas firmas son revisadas por IdentityLinkRegistry usando SignatureChecker de OpenZeppelin, y una vez registrado el vínculo un proceso de backend llama al issueAttestation existente de AttestationStore para replicar el tier verificado en la dirección nueva">
<rect x="20" y="15" width="220" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="38" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Dirección A (verificada)</text>
<text x="38" y="68" font-size="11" fill="var(--text-tertiary)">firma el mensaje EIP-712</text>

<rect x="460" y="15" width="220" height="80" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="478" y="45" font-size="15" font-weight="800" fill="var(--text-primary)">Dirección B (nueva)</text>
<text x="478" y="68" font-size="11" fill="var(--text-tertiary)">firma también (EOA o ERC-1271)</text>

<rect x="220" y="140" width="260" height="70" rx="12" fill="var(--bg-card)" stroke="var(--accent)"/>
<text x="238" y="168" font-family="'Fira Code', Consolas, monospace" font-size="13" font-weight="700" fill="var(--accent)">IdentityLinkRegistry</text>
<text x="238" y="188" font-size="11" fill="var(--text-tertiary)">revisa ambas firmas, registra el vínculo</text>

<rect x="200" y="245" width="300" height="55" rx="12" fill="var(--bg-card)" stroke="var(--border)"/>
<text x="218" y="268" font-size="12" font-weight="800" fill="var(--text-primary)">issueAttestation() replica el tier</text>
<text x="218" y="286" font-size="11" fill="var(--text-tertiary)">en la Dirección B - misma llamada, no un camino nuevo</text>

<path d="M140 95 L280 138" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow1-es)"/>
<path d="M560 95 L420 138" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow2-es)"/>
<path d="M350 210 L350 243" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#idlink-arrow3-es)"/>
<defs>
<marker id="idlink-arrow1-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlink-arrow2-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
<marker id="idlink-arrow3-es" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--accent)"/></marker>
</defs>
</svg>
</figure>

<h2>Qué NO vuelve a KUMPLY con esto</h2>

<p>Nada en este diseño le da a KUMPLY las llaves o los fondos de nadie. Las dos firmas vienen de las propias wallets del usuario - el backend solo las verifica, nunca firma el vínculo en nombre de nadie. Un matiz vale la pena precisar, de la misma forma en que somos precisos sobre los límites de <a href="/blog/kya-know-your-agent-tier-5">KYA</a> en otro lado: el segundo paso, replicar la attestation en la dirección nueva, corre con la propia llave de verificador de KUMPLY, no con la firma del usuario. Solo se dispara después de que ambas direcciones ya probaron el vínculo por su cuenta, pero sigue siendo un acto on-chain propio de KUMPLY, no algo que el contrato fuerce automáticamente - una decisión de política que vale la pena resolver antes de que esto se acerque a producción, no solo un detalle de implementación para pasar por alto.</p>

<h2>Dónde está parado esto hoy, en realidad</h2>

<p>Con claridad: esto está construido, no lanzado. El contrato tiene 319 líneas con 26 pruebas de Hardhat pasando, más una wallet mock ERC-1271 que cubre el camino de firma de smart wallets. El SDK, la API y el frontend del dashboard ya tienen código funcionando para esto - una tarjeta para vincular wallets, un endpoint de backend, métodos de lectura para el registro. Nada de eso está desplegado, ni en Fuji ni en Mainnet, y no existe ninguna dirección de contrato a la cual apuntar siquiera. Todavía no se ha probado contra una sola wallet real, que no sea mock.</p>

<p>Ya compartimos este diseño con el candidato a integrador mencionado arriba, exactamente para el caso de uso descrito - sus usuarios rotan y acumulan wallets con el tiempo. Su respuesta reveló un límite real que vale la pena contar en vez de disimular: las wallets de sus usuarios no pueden producir una firma EIP-712 en absoluto, porque los usuarios mismos nunca tienen una seed phrase con la que firmar. El camino ERC-1271 ya cubre las smart-contract wallets que pueden firmar por su cuenta - esa parte no es el obstáculo. El obstáculo es una arquitectura de wallet que no puede firmar nada por sí misma, y este diseño por ahora asume que ambos lados siempre pueden. Esa es una restricción real en parte del espacio de account abstraction, no un caso extremo para parchar después, y es la razón por la que nada está desplegado todavía: lanzar un diseño que no puede servir al integrador que lo pidió en primer lugar no es un hito que valga la pena presumir.</p>

<h2>Qué sigue</h2>

<p>Antes de que esto se acerque a Fuji, estamos evaluando una variante que no requiera que cada dirección vinculada firme por su cuenta - probablemente alguna forma de autorización on-chain de quien de verdad controla la wallet, en vez de una firma EIP-712 off-chain de la propia wallet. Cualquiera que sea la forma final, desplegarlo es una decisión separada y explícita de escribir el código, y la reportaremos aquí cuando de verdad suceda, en vez de dejar que un commit hable por nosotros.</p>

<p>Fuentes: <a href="https://eips.ethereum.org/EIPS/eip-712" target="_blank" rel="noopener noreferrer">EIP-712, firma de datos estructurados tipados</a>, <a href="https://eips.ethereum.org/EIPS/eip-1271" target="_blank" rel="noopener noreferrer">ERC-1271, validación de firmas para wallets de contrato</a>, <a href="https://eips.ethereum.org/EIPS/eip-4337" target="_blank" rel="noopener noreferrer">ERC-4337, account abstraction</a>, <a href="https://docs.openzeppelin.com/contracts/5.x/api/utils#SignatureChecker" target="_blank" rel="noopener noreferrer">OpenZeppelin Contracts, SignatureChecker</a>.</p>
`,
    },
  },
  {
    slug: "team1-global-weekly-recognition",
    date: "2026-11-04",
    ogImage: "/images/blog/team1-global-weekly-recognition-og.png",
    author: {
      name: "Monserrat Mendoza",
      role: { en: "Co-founder, Dev Lead", es: "Co-founder, Líder de Desarrollo" },
    },
    readMinutes: 7,
    category: "COMMUNITY",
    title: {
      en: "Named on Team1's Global Weekly Call",
      es: "Nos Nombraron en la Llamada Semanal Global de Team1",
    },
    excerpt: {
      en: "On November 4, 2026, Team1 named both of us on a global weekly call - not just the LatAm chapter - with a dedicated slide and a real quote. This isn't a technical milestone or a product announcement, just a community recognition worth recording honestly, with the source attached.",
      es: "El 4 de noviembre de 2026, Team1 nos nombró a ambos en una llamada semanal global - no solo el chapter LatAm - con una diapositiva dedicada y una cita real. No es un hito técnico ni un anuncio de producto, solo un reconocimiento de comunidad que vale la pena registrar con honestidad, con la fuente adjunta.",
    },
    bodyHtml: {
      en: `
<p>On November 4, 2026, Team1 named both KUMPLY founders - Giovanny Amador and Monserrat Mendoza - during a global weekly call, not the LatAm chapter's own weekly. A dedicated slide, titled "Giovanny & Monserrat - Mexico", carried this text:</p>

<blockquote class="blog-scenario">
<p>"They are building in the Avalanche ecosystem and have shown great commitment to Team1 LATAM. They are very collaborative and make an excellent team together, always supporting each other on every project. They join all our meetings, share ideas, and bring new perspectives to the community. They also post regularly about Avalanche, helping more people learn about the ecosystem and stay connected. Their energy and teamwork make our community stronger."</p>
</blockquote>

<figure class="blog-photo">
<img src="/images/blog/team1-global-weekly-recognition.png" alt="Screen share of the Team1 global weekly call showing the dedicated slide 'Giovanny & Monserrat - Mexico' with the recognition text, next to the Avalanche logo" width="1140" height="746" loading="lazy" />
<figcaption>The slide, live on the Team1 global weekly call (November 4, 2026).</figcaption>
</figure>

<p>Right after, Sofi - Team1 LatAm's chapter lead - tagged both of us in the "Miembros Team1 LatAm" Telegram channel (<code>@Vaiosx</code> <code>@M0nsxx</code>), and the channel reacted with real congratulations from people in the community: Karotlover, Gerardo Vela, Cisn3ronauta, and Aritoshi, among others.</p>

<blockquote class="blog-scenario">
<p><strong>In plain language</strong> (because people outside crypto are going to read this too): an international community of people building technology on the Avalanche blockchain - spread across dozens of countries, not just Mexico - named us by name on a call that includes teams from all over the world, not only Latin America. It was public recognition that we've spent over a year building something real, not just talking about it.</p>
<p>What did we actually build? KUMPLY works like a digital ID card. Today, to use a serious financial app - a bank, an insurance company - you have to show ID, prove you're an adult, or prove your business is legally registered. KUMPLY does the same thing, but for apps built on blockchain: it lets a person or a business prove, once, that they already passed that check, without handing over their documents again every time they use a new app, and without those documents sitting in one company's hands.</p>
<p>Why does this matter for Mexico and Latin America? Because most of the digital identity infrastructure for blockchain gets built in the US or Europe. Two people building from Mexico, in Spanish, working on this exact problem - and an international community noticing it - is a sign that this kind of technology can be built here too, not just used here. And globally: Avalanche is one of the networks where serious financial applications get built around the world, so a Mexican project handling identity and rule-following on it matters beyond our own region.</p>
<p>The rest of this post goes into detail most readers won't need, so here's the short version of everything in it. First, the proof that this isn't just talk: a workshop we ran with real attendees, and a real company called 0xgasless that connected its app to ours - it now only pays a user's transaction fee (something apps sometimes do for their users, the way a store might cover shipping) once that user's wallet has already proven who they are through KUMPLY. It's a small pilot, not something millions of people use yet, but it shows the idea working outside our own demo, with someone else's real product. Second, one more thing mentioned near the end: Avalanche City is also ours - a racing game built on Avalanche that already uses our own KUMPLY SDK, shared with the same community that just recognized us.</p>
</blockquote>

<h2>What the "commitment" in that slide is actually made of</h2>

<p>The slide credits "great commitment to Team1 LATAM," so here's what that's been in practice, not just a status badge. <code>AttestationStore</code> and <code>ComplianceGate</code> are deployed and verified on both Avalanche Fuji and Avalanche Mainnet C-Chain (mainnet is a read-only beta today - <code>verificationFee=0</code>, no custody of funds or identity documents). The test suite behind that is real: 127 Hardhat tests on the contracts, 87 on the SDK, 17 on the API, all green as of this post. <code>@kumply/sdk</code> is published on npm under Apache-2.0.</p>

<p>On September 24, 2026, we ran a Team1-approved live technical workshop on KYA (Know Your Agent) with the LatAm chapter - 13 on-chain Tier 5 attestations issued to real attendees that night on Fuji testnet, plus 5 more to the first respondents of an open follow-up form. Six days later, on September 30, 2026, 0xgasless - a builder in the Team1 community - ran a live pilot with us: their own demo smart account got a real Tier 5 attestation, checked against their paymaster logic (that check runs off-chain today, not as an on-chain gate - the <a href="/blog/0xgasless-paymaster-pilot-kya">dedicated post</a> covers the exact mechanics). That pilot was then presented on the Team1 LatAm livestream, Los Doritos, that same day.</p>

<figure class="blog-photo">
<img src="/images/blog/kya-workshop-live.webp" alt="Live screen share of the KUMPLY x Team1 LatAm KYA workshop, showing the agenda slide (problem, live demo, hands-on deploy, Q&A and SDK integration) next to video tiles of the presenters and attendees" width="1280" height="601" loading="lazy" />
<figcaption>The KYA workshop, live with the Team1 LatAm chapter (September 24, 2026).</figcaption>
</figure>

<p>KUMPLY itself started as a submission to Avalanche's LatAm Institucional hackathon back in May 2026 - we didn't win that one, but it's where the project was born. We've kept building on Avalanche since: two more weekend builds, shipped and shared with the community - Tequio, an invisible-blockchain museum ticketing app, and Chanampa, an agricultural traceability demo.</p>

<p>Outside the Avalanche ecosystem specifically, we've also placed in hackathon sponsor tracks. Giovanny placed in two at ETH Mexico Monterrey - first place in the Creator Economies track and third place in the Arbitrum Innovation track - both with other teammates, not Monserrat. Both founders together won first place at ETH Uruguay 2025, and first place in the FDA Track at the DeSci Builders Hackathon 2025 with BioShield Insurance, an insurance project deployed on Solana, Base, and Optimism. None of that is Avalanche-specific, but it's part of why "building" is a fair word for what we've been doing, not just Avalanche content.</p>

<p>And there's an open thread still in motion: an active Team1 mini-grant proposal, currently under review, not yet decided either way. We're naming it here as exactly that - a pending proposal, not a result.</p>

<h2>What this is, and what it isn't</h2>

<p>It's worth being precise about the scope. This was a Team1 global weekly call - the same kind of recurring call every Team1 chapter joins, not an event built around us or an Avalanche-wide announcement. It's a real signal that two people building consistently in this community got noticed beyond their own chapter, nothing more and nothing less. We're not reading it as a partnership, a grant decision, or any kind of official Avalanche Foundation statement - it's community recognition from Team1, and we're treating it as exactly that.</p>

<p>It's also a different kind of post than everything else on this blog so far: no contract, no SDK release, no workshop, no pilot. We're writing it up anyway because it's real, it happened in front of us, and because "Team1 Collaborator" status on its own undersells what this specific moment was: two names read out loud on a global call, not just a status field.</p>

<h2>Try it yourself</h2>

<p>Since this post is already recapping what we've built, here's where to actually poke at it. The <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">live demo</a> runs a real compliance check against Fuji or Mainnet, no wallet required - pick a use case (DeFi access, a tokenized RWA fund, an AI agent marketplace) and watch <code>ComplianceGate</code> accept or reject a seeded address in real time. The <a href="https://kumply.xyz/build" target="_blank" rel="noopener noreferrer">Build page</a> lists concrete software ideas on top of KUMPLY - anti-Sybil airdrop filters, one-person-one-vote DAO voting, gas sponsorship limited to verified wallets, and more - and the <a href="https://kumply.xyz/developers" target="_blank" rel="noopener noreferrer">SDK docs</a> have the actual TypeScript to integrate it.</p>

<figure class="blog-photo">
<img src="/images/blog/kumply-demo-live.webp" alt="KUMPLY's live demo page at kumply.xyz/demo, showing the use case selector for DeFi Protocol Access, RWA Tokenized Asset, and AI Agent Marketplace" width="1280" height="920" loading="lazy" />
<figcaption>KUMPLY's live demo - <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a>.</figcaption>
</figure>

<p>The 0xgasless integration mentioned above is also real and inspectable, not just a claim: the <a href="https://kumply.xyz/ecosystem" target="_blank" rel="noopener noreferrer">Ecosystem page</a> lists the exact mechanism (their sponsorship service calls <code>verify()</code> before approving gas for a UserOperation) plus the three on-chain transaction hashes behind it.</p>

<figure class="blog-photo">
<img src="/images/blog/kumply-0xgasless-integration.webp" alt="The 0xgasless pilot integration card on kumply.xyz/ecosystem, describing how their sponsorship service calls KUMPLY's verify() before approving gas" width="760" height="765" loading="lazy" />
<figcaption>The 0xgasless pilot card - <a href="https://kumply.xyz/ecosystem" target="_blank" rel="noopener noreferrer">kumply.xyz/ecosystem</a>.</figcaption>
</figure>

<h2>One more thing we built: Avalanche City</h2>

<p>Easy to miss at the bottom of a post about Team1, so we'll say it plainly: <a href="https://www.avalanchecity.fun/" target="_blank" rel="noopener noreferrer">Avalanche City</a> is ours too - a racing arcade built on Avalanche, shared with the Team1 LatAm community, and it already integrates <code>@kumply/sdk</code>, not just our own demo. Its first game, AvaxRacing, is actually playable today at <a href="https://www.avalanchecity.fun/play" target="_blank" rel="noopener noreferrer">avalanchecity.fun/play</a> - 14 tracks, a story mode, and lap times signed server-side and recorded on a LapRegistry contract on Fuji. A few more cabinets (an L1-building game, an ICM courier game, a validator-uptime game) are listed as in design, not live yet. Like the rest of our work, it's not affiliated with or endorsed by Ava Labs or the Avalanche Foundation.</p>

<figure class="blog-photo">
<img src="/images/blog/avalanchecity-play.webp" alt="AvaxRacing, the playable racing game inside Avalanche City, showing the garage screen with the full roster of 13 cars and a track list" width="1600" height="535" loading="lazy" />
<figcaption>AvaxRacing, live at <a href="https://www.avalanchecity.fun/play" target="_blank" rel="noopener noreferrer">avalanchecity.fun/play</a>.</figcaption>
</figure>

<h2>Source</h2>

<p>Everything above comes from screenshots of the actual "Miembros Team1 LatAm" Telegram channel taken at the time, not a secondhand account relayed by someone else. We're not linking the channel itself since it's a private community space, not a public one.</p>
`,
      es: `
<p>El 4 de noviembre de 2026, Team1 nombró a los dos founders de KUMPLY - Giovanny Amador y Monserrat Mendoza - durante una llamada semanal global, no la llamada semanal propia del chapter LatAm. Una diapositiva dedicada, titulada "Giovanny & Monserrat - Mexico", traía este texto (cita original en inglés, el idioma de la llamada):</p>

<blockquote class="blog-scenario">
<p>"They are building in the Avalanche ecosystem and have shown great commitment to Team1 LATAM. They are very collaborative and make an excellent team together, always supporting each other on every project. They join all our meetings, share ideas, and bring new perspectives to the community. They also post regularly about Avalanche, helping more people learn about the ecosystem and stay connected. Their energy and teamwork make our community stronger."</p>
</blockquote>

<figure class="blog-photo">
<img src="/images/blog/team1-global-weekly-recognition.png" alt="Captura de pantalla de la llamada semanal global de Team1 mostrando la diapositiva dedicada 'Giovanny & Monserrat - Mexico' con el texto de reconocimiento, junto al logo de Avalanche" width="1140" height="746" loading="lazy" />
<figcaption>La diapositiva, en vivo en la llamada semanal global de Team1 (4 de noviembre de 2026).</figcaption>
</figure>

<p>Justo después, Sofi - chapter lead de Team1 LatAm - nos etiquetó en el canal de Telegram "Miembros Team1 LatAm" (<code>@Vaiosx</code> <code>@M0nsxx</code>), y el canal reaccionó con felicitaciones reales de personas de la comunidad: Karotlover, Gerardo Vela, Cisn3ronauta y Aritoshi, entre otros.</p>

<blockquote class="blog-scenario">
<p><strong>En palabras simples</strong> (porque esto también lo va a leer gente que no está metida en cripto): una comunidad internacional de personas que construyen tecnología sobre la blockchain de Avalanche -repartida en decenas de países, no solo México- nos mencionó por nuestro nombre en una llamada en la que participan equipos de todo el mundo, no solo de Latinoamérica. Fue un reconocimiento público a que llevamos más de un año construyendo algo real, no solo hablando de ello.</p>
<p>¿Qué es lo que construimos? KUMPLY funciona como una credencial digital. Hoy, para usar una app financiera seria -un banco, una aseguradora- tienes que mostrar tu identificación, comprobar que eres mayor de edad, o que tu negocio está registrado legalmente. KUMPLY hace lo mismo, pero para apps construidas sobre blockchain: deja que una persona o una empresa demuestre, una sola vez, que ya pasó esa revisión, sin tener que volver a enseñar sus documentos cada vez que usa una app nueva, y sin que esos documentos queden guardados en manos de una sola empresa.</p>
<p>¿Por qué importa esto para México y Latinoamérica? Porque la mayoría de la infraestructura de identidad digital para blockchain se construye en Estados Unidos o Europa. Que dos personas construyan desde México, en español, resolviendo exactamente este problema -y que una comunidad internacional lo note- es una señal de que esta tecnología también se puede construir aquí, no solo usarse aquí. Y a nivel global: Avalanche es una de las redes donde se construyen aplicaciones financieras serias alrededor del mundo, así que un proyecto mexicano encargado de la identidad y el cumplimiento de reglas en esa red importa más allá de nuestra región.</p>
<p>El resto de este post entra en detalles que la mayoría no va a necesitar, así que aquí va la versión corta de todo lo demás. Primero, la prueba de que esto no es solo hablar: un workshop que dimos con asistentes reales, y una empresa real llamada 0xgasless que conectó su app con la nuestra -ahora solo paga la comisión de transacción de un usuario (algo que algunas apps hacen por sus usuarios, como cuando una tienda cubre el envío) una vez que la wallet de ese usuario ya comprobó quién es a través de KUMPLY. Es un piloto pequeño, todavía no algo que usan millones de personas, pero muestra que la idea funciona fuera de nuestra propia demo, con el producto real de alguien más. Segundo, otra cosa que se menciona cerca del final: Avalanche City también es nuestra -un videojuego de carreras construido sobre Avalanche que ya usa nuestro propio SDK de KUMPLY, compartido con la misma comunidad que acaba de reconocernos.</p>
</blockquote>

<h2>De qué está hecho realmente el "compromiso" de esa diapositiva</h2>

<p>La diapositiva reconoce "gran compromiso con Team1 LATAM", así que esto es lo que eso ha significado en la práctica, no solo una insignia de estatus. <code>AttestationStore</code> y <code>ComplianceGate</code> están desplegados y verificados tanto en Avalanche Fuji como en Avalanche Mainnet C-Chain (mainnet hoy es una beta de solo lectura - <code>verificationFee=0</code>, sin custodia de fondos ni de documentos de identidad). La suite de pruebas detrás de eso es real: 127 pruebas de Hardhat en los contratos, 87 en el SDK, 17 en la API, todas en verde al momento de este post. <code>@kumply/sdk</code> está publicado en npm bajo Apache-2.0.</p>

<p>El 24 de septiembre de 2026 corrimos un workshop técnico en vivo sobre KYA (Know Your Agent) aprobado por Team1 con el chapter LatAm - 13 attestations on-chain de Tier 5 emitidas esa noche a asistentes reales en testnet Fuji, más 5 emitidas después a las primeras personas que respondieron un formulario de seguimiento abierto. Seis días después, el 30 de septiembre de 2026, 0xgasless - un builder de la comunidad Team1 - corrió un piloto en vivo con nosotros: su propia smart account de demo recibió una attestation real de Tier 5, revisada contra su lógica de paymaster (esa revisión corre off-chain hoy, no como un gate on-chain - el <a href="/blog/0xgasless-paymaster-pilot-kya">post dedicado</a> cubre la mecánica exacta). Ese piloto se presentó después en el livestream de Team1 LatAm, Los Doritos, ese mismo día.</p>

<figure class="blog-photo">
<img src="/images/blog/kya-workshop-live.webp" alt="Captura en vivo del workshop de KYA de KUMPLY x Team1 LatAm, mostrando la diapositiva de agenda (el problema, demo en vivo, deploy práctico, Q&A e integración del SDK) junto a los recuadros de video de los presentadores y asistentes" width="1280" height="601" loading="lazy" />
<figcaption>El workshop de KYA, en vivo con el chapter LatAm de Team1 (24 de septiembre de 2026).</figcaption>
</figure>

<p>KUMPLY mismo empezó como una submission al hackathon LatAm Institucional de Avalanche en mayo de 2026 - no ganamos ese, pero de ahí nació el proyecto. Hemos seguido construyendo en Avalanche desde entonces: dos builds de fin de semana más, enviados y compartidos con la comunidad - Tequio, una app de boletos de museo con blockchain invisible, y Chanampa, una demo de trazabilidad agrícola.</p>

<p>Fuera del ecosistema de Avalanche específicamente, también hemos quedado en tracks de patrocinadores en hackathones. Giovanny quedó en dos en ETH Mexico Monterrey - primer lugar en el track de Creator Economies y tercer lugar en el track de Arbitrum Innovation - ambos con otros compañeros de equipo, no con Monserrat. Ambos founders juntos ganaron el primer lugar en ETH Uruguay 2025, y primer lugar en el FDA Track del DeSci Builders Hackathon 2025 con BioShield Insurance, un proyecto de seguros desplegado en Solana, Base y Optimism. Nada de eso es específico de Avalanche, pero es parte de por qué "construir" es una palabra justa para lo que hemos estado haciendo, no solo contenido sobre Avalanche.</p>

<p>Y hay un hilo abierto todavía en movimiento: una propuesta activa de mini-grant con Team1, actualmente en revisión, sin decisión todavía en ningún sentido. La nombramos aquí exactamente como eso - una propuesta pendiente, no un resultado.</p>

<h2>Qué es esto, y qué no es</h2>

<p>Vale la pena ser precisos sobre el alcance. Esto fue una llamada semanal global de Team1 - el mismo tipo de llamada recurrente a la que se une cada chapter de Team1, no un evento construido alrededor de nosotros ni un anuncio a nivel de todo Avalanche. Es una señal real de que dos personas construyendo de forma consistente en esta comunidad fueron notadas más allá de su propio chapter, ni más ni menos. No lo leemos como una alianza, una decisión de grant, ni ningún tipo de declaración oficial de la Avalanche Foundation - es reconocimiento de comunidad por parte de Team1, y lo tratamos exactamente así.</p>

<p>También es un tipo de post distinto a todo lo demás que hemos publicado en este blog: sin contrato, sin release de SDK, sin workshop, sin piloto. Lo escribimos de todas formas porque es real, pasó frente a nosotros, y porque el estatus de "Team1 Collaborator" por sí solo se queda corto frente a lo que fue este momento específico: dos nombres leídos en voz alta en una llamada global, no solo un campo de estatus.</p>

<h2>Pruébalo tú mismo</h2>

<p>Ya que este post está haciendo recuento de lo que hemos construido, aquí es donde de verdad puedes tocarlo. El <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">demo en vivo</a> corre una revisión de compliance real contra Fuji o Mainnet, sin necesidad de wallet - elige un caso de uso (acceso a DeFi, un fondo RWA tokenizado, un marketplace de agentes IA) y mira a <code>ComplianceGate</code> aceptar o rechazar una dirección sembrada en tiempo real. La <a href="https://kumply.xyz/build" target="_blank" rel="noopener noreferrer">página de Build</a> enumera ideas de software concretas sobre KUMPLY - filtros anti-Sybil para airdrops, votación de una persona un voto en una DAO, patrocinio de gas limitado a wallets verificadas, y más - y los <a href="https://kumply.xyz/developers" target="_blank" rel="noopener noreferrer">docs del SDK</a> tienen el TypeScript real para integrarlo.</p>

<figure class="blog-photo">
<img src="/images/blog/kumply-demo-live.webp" alt="El demo en vivo de KUMPLY en kumply.xyz/demo, mostrando el selector de casos de uso para DeFi Protocol Access, RWA Tokenized Asset y AI Agent Marketplace" width="1280" height="920" loading="lazy" />
<figcaption>El demo en vivo de KUMPLY - <a href="https://kumply.xyz/demo" target="_blank" rel="noopener noreferrer">kumply.xyz/demo</a>.</figcaption>
</figure>

<p>La integración con 0xgasless mencionada arriba también es real e inspeccionable, no solo una afirmación: la <a href="https://kumply.xyz/ecosystem" target="_blank" rel="noopener noreferrer">página de Ecosystem</a> enumera el mecanismo exacto (su servicio de sponsorship llama a <code>verify()</code> antes de aprobar gas para una UserOperation) más los tres hashes de transacción on-chain detrás de eso.</p>

<figure class="blog-photo">
<img src="/images/blog/kumply-0xgasless-integration.webp" alt="La tarjeta de integración piloto con 0xgasless en kumply.xyz/ecosystem, describiendo cómo su servicio de sponsorship llama a verify() de KUMPLY antes de aprobar gas" width="760" height="765" loading="lazy" />
<figcaption>La tarjeta del piloto con 0xgasless - <a href="https://kumply.xyz/ecosystem" target="_blank" rel="noopener noreferrer">kumply.xyz/ecosystem</a>.</figcaption>
</figure>

<h2>Otra cosa que construimos: Avalanche City</h2>

<p>Fácil de pasar por alto al final de un post sobre Team1, así que lo decimos directo: <a href="https://www.avalanchecity.fun/" target="_blank" rel="noopener noreferrer">Avalanche City</a> también es nuestro -un arcade de carreras construido sobre Avalanche, compartido con la comunidad de Team1 LatAm, y que ya integra <code>@kumply/sdk</code>, no solo nuestra propia demo. Su primer juego, AvaxRacing, de verdad se puede jugar hoy en <a href="https://www.avalanchecity.fun/play" target="_blank" rel="noopener noreferrer">avalanchecity.fun/play</a> - 14 pistas, un modo historia, y tiempos de vuelta firmados del lado del servidor y registrados en un contrato LapRegistry en Fuji. Un par de cabinas más (un juego de construir tu propia L1, uno de mensajería ICM, uno de uptime de validadores) están listadas como en diseño, todavía no en vivo. Como el resto de nuestro trabajo, no está afiliado ni avalado por Ava Labs ni la Avalanche Foundation.</p>

<figure class="blog-photo">
<img src="/images/blog/avalanchecity-play.webp" alt="AvaxRacing, el juego de carreras jugable dentro de Avalanche City, mostrando la pantalla de garage con los 13 autos completos y una lista de pistas" width="1600" height="535" loading="lazy" />
<figcaption>AvaxRacing, en vivo en <a href="https://www.avalanchecity.fun/play" target="_blank" rel="noopener noreferrer">avalanchecity.fun/play</a>.</figcaption>
</figure>

<h2>Fuente</h2>

<p>Todo lo anterior viene de capturas de pantalla del canal real de Telegram "Miembros Team1 LatAm" tomadas en el momento, no de un relato de segunda mano contado por otra persona. No enlazamos el canal en sí porque es un espacio privado de la comunidad, no uno público.</p>
`,
    },
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
