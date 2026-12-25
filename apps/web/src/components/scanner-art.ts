// "The scanner": geometry, motion and markup for the hero illustration, kept in one pure module so
// the page and any frame-by-frame export draw exactly the same thing.
//
// The four brackets and the red diamond are the official logo (public/branding-kumply/svg/
// kumply-icon.svg) at its own proportions: brackets from 14 to 86 on a 100 grid, 18-unit arms,
// a 7-unit stroke, and the two-tone diamond in the middle. The story of one 6 s cycle:
//   1. the brackets close on a subject (a wallet, an agent or a company, in turn),
//   2. a scan line passes while the identity document sits far behind, at the provider,
//   3. the subject gives way to the diamond, so the frame becomes the KUMPLY mark ("verified"),
//   4. a credential with a green check comes out below it,
//   5. a line runs to an on-chain read: verify(address) → true.
// Everything animates with transform and opacity only. The resting state (no JS, before the page
// load event, or with reduced motion) is step 5 for the first subject, still.

export type ScannerLabels = {
  person: string;
  business: string;
  agent: string;
  agentSubject: string;
  illustrative: string;
  aria: string;
};

export const CYCLE_MS = 6000;
export const SUBJECTS = 3;
export const LOOP_MS = CYCLE_MS * SUBJECTS;

/* ── Geometry (viewBox 440 x 470) ─────────────────────────────────────────────────────────────── */
export const VB = { w: 440, h: 470 };
const FRAME = { x: 100, y: 24, size: 240 }; // the brackets' outer square
const K = FRAME.size / 72; // logo units -> px (the logo's brackets span 72 units: 14..86)
const L = (x: number, y: number) => [FRAME.x + (x - 14) * K, FRAME.y + (y - 14) * K] as const;
const C = L(50, 50); // centre of the mark
const r = (n: number) => Math.round(n * 100) / 100;
const pt = (x: number, y: number) => L(x, y).map(r).join(",");

/* ── Motion ─────────────────────────────────────────────────────────────────────────────────────
   A track moves one element. Keyframes are fractions of the track's duration; o = opacity,
   x/y = translate in px, s = scale around (ox, oy) in viewBox px. */
type KF = { at: number; o?: number; x?: number; y?: number; s?: number };
type Track = { id: string; dur: number; delay?: number; ox?: number; oy?: number; kf: KF[]; rest: Required<Omit<KF, "at">> };

const SCAN_TOP = FRAME.y + 10;
const SCAN_TRAVEL = FRAME.size - 20;
const subjectKf = (): KF[] => [
  // in its own third of the 18 s loop: appear, get scanned, give way to the diamond
  { at: 0, o: 0, s: 0.92 },
  { at: 0.03, o: 1, s: 1 },
  { at: 0.14, o: 1, s: 1 },
  { at: 0.165, o: 0, s: 0.6 },
  { at: 1, o: 0, s: 0.6 },
];
const credKf = (): KF[] => [
  { at: 0, o: 0, y: 10 },
  { at: 0.155, o: 0, y: 10 },
  { at: 0.185, o: 1, y: 0 },
  { at: 0.3, o: 1, y: 0 },
  { at: 0.325, o: 0, y: 0 },
  { at: 1, o: 0, y: 0 },
];
const labelKf = (): KF[] => [
  { at: 0, o: 0 },
  { at: 0.03, o: 1 },
  { at: 0.3, o: 1 },
  { at: 0.325, o: 0 },
  { at: 1, o: 0 },
];

export const TRACKS: Track[] = [
  // brackets close from open (1.22) onto the subject, hold, then open again
  { id: "brackets", dur: CYCLE_MS, ox: C[0], oy: C[1], rest: { o: 1, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0.45, s: 1.22 }, { at: 0.12, o: 1, s: 1 }, { at: 0.88, o: 1, s: 1 }, { at: 1, o: 0.45, s: 1.22 }] },
  // the scan line travels down inside the frame
  { id: "scan", dur: CYCLE_MS, rest: { o: 0, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0, y: 0 }, { at: 0.13, o: 0, y: 0 }, { at: 0.16, o: 1, y: 0 }, { at: 0.4, o: 1, y: SCAN_TRAVEL }, { at: 0.43, o: 0, y: SCAN_TRAVEL }, { at: 1, o: 0, y: SCAN_TRAVEL }] },
  // the document: present while the scan runs, far behind, then it recedes (it stays with the provider)
  { id: "doc", dur: CYCLE_MS, ox: C[0], oy: C[1], rest: { o: 0, x: 0, y: 0, s: 0.9 },
    kf: [{ at: 0, o: 0, s: 0.9 }, { at: 0.14, o: 1, s: 1 }, { at: 0.4, o: 1, s: 1 }, { at: 0.5, o: 0, s: 0.9 }, { at: 1, o: 0, s: 0.9 }] },
  // the logo's diamond: the confirm
  { id: "diamond", dur: CYCLE_MS, ox: C[0], oy: C[1], rest: { o: 1, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0, s: 0.4 }, { at: 0.44, o: 0, s: 0.4 }, { at: 0.52, o: 1, s: 1 }, { at: 0.86, o: 1, s: 1 }, { at: 0.94, o: 0, s: 1 }, { at: 1, o: 0, s: 1 }] },
  // the line from the credential to the chain, then the read
  { id: "wire", dur: CYCLE_MS, ox: 220, oy: 392, rest: { o: 1, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0 }, { at: 0.6, o: 0 }, { at: 0.64, o: 1 }, { at: 0.86, o: 1 }, { at: 0.92, o: 0 }, { at: 1, o: 0 }] },
  { id: "read", dur: CYCLE_MS, rest: { o: 1, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0, y: -6 }, { at: 0.64, o: 0, y: -6 }, { at: 0.7, o: 1, y: 0 }, { at: 0.86, o: 1, y: 0 }, { at: 0.92, o: 0, y: 0 }, { at: 1, o: 0, y: 0 }] },
  // the "true" lights up last, in the verified green
  { id: "true", dur: CYCLE_MS, rest: { o: 1, x: 0, y: 0, s: 1 },
    kf: [{ at: 0, o: 0 }, { at: 0.72, o: 0 }, { at: 0.76, o: 1 }, { at: 0.86, o: 1 }, { at: 0.92, o: 0 }, { at: 1, o: 0 }] },
  ...[0, 1, 2].flatMap((i) => [
    { id: `subject${i}`, dur: LOOP_MS, delay: i * CYCLE_MS, ox: C[0], oy: C[1], rest: { o: 0, x: 0, y: 0, s: 0.6 }, kf: subjectKf() },
    { id: `label${i}`, dur: LOOP_MS, delay: i * CYCLE_MS, rest: { o: i === 0 ? 1 : 0, x: 0, y: 0, s: 1 }, kf: labelKf() },
    { id: `cred${i}`, dur: LOOP_MS, delay: i * CYCLE_MS, ox: 220, oy: 351, rest: { o: i === 0 ? 1 : 0, x: 0, y: 0, s: 1 }, kf: credKf() },
  ] as Track[]),
];

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const full = (k: KF, prev: Required<Omit<KF, "at">>) => ({ o: k.o ?? prev.o, x: k.x ?? prev.x, y: k.y ?? prev.y, s: k.s ?? prev.s });

function transformOf(t: Track, v: { x: number; y: number; s: number }) {
  const parts: string[] = [];
  if (v.x || v.y) parts.push(`translate(${r(v.x)}px, ${r(v.y)}px)`);
  if (v.s !== 1) parts.push(`scale(${r(v.s)})`);
  return parts.join(" ") || "none";
}

/** CSS for the running animation and for the resting state. */
export function scannerCss(): string {
  const out: string[] = [];
  for (const t of TRACKS) {
    const origin = t.ox !== undefined ? `transform-box: view-box; transform-origin: ${r(t.ox)}px ${r(t.oy!)}px;` : "";
    out.push(`.sc-${t.id} { ${origin} opacity: ${t.rest.o}; transform: ${transformOf(t, t.rest)}; }`);
    let prev = { o: 1, x: 0, y: 0, s: 1 };
    const frames = t.kf.map((k) => {
      prev = full(k, prev);
      return `${r(k.at * 100)}% { opacity: ${prev.o}; transform: ${transformOf(t, prev)}; }`;
    });
    out.push(`@keyframes sc-${t.id} { ${frames.join(" ")} }`);
    out.push(`.sc--run .sc-${t.id} { animation: sc-${t.id} ${t.dur}ms ${EASE} ${t.delay ?? 0}ms infinite both; }`);
  }
  return out.join("\n");
}

const bez = (p1: number, p2: number, u: number) => 3 * (1 - u) * (1 - u) * u * p1 + 3 * (1 - u) * u * u * p2 + u * u * u;
function ease(x: number) {
  // cubic-bezier(0.2, 0.8, 0.2, 1): solve for u where bx(u) = x, return by(u)
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bez(0.2, 0.2, m) < x) lo = m; else hi = m; }
  return bez(0.8, 1, (lo + hi) / 2);
}

/** Each element's state at time `ms` of the running loop (used for a frame-by-frame export). */
export function sampleAt(ms: number): Record<string, { o: number; x: number; y: number; s: number; ox?: number; oy?: number }> {
  const res: Record<string, { o: number; x: number; y: number; s: number; ox?: number; oy?: number }> = {};
  for (const t of TRACKS) {
    let local = ms - (t.delay ?? 0);
    local = ((local % t.dur) + t.dur) % t.dur;
    const p = local / t.dur;
    let prev = { o: 1, x: 0, y: 0, s: 1 };
    const kfs = t.kf.map((k) => { prev = full(k, prev); return { at: k.at, ...prev }; });
    let a = kfs[0], b = kfs[kfs.length - 1];
    for (let i = 0; i < kfs.length - 1; i++) if (p >= kfs[i].at && p <= kfs[i + 1].at) { a = kfs[i]; b = kfs[i + 1]; break; }
    const span = b.at - a.at || 1;
    const e = ease(Math.min(1, Math.max(0, (p - a.at) / span)));
    const lerp = (u: number, v: number) => u + (v - u) * e;
    res[t.id] = { o: lerp(a.o, b.o), x: lerp(a.x, b.x), y: lerp(a.y, b.y), s: lerp(a.s, b.s), ox: t.ox, oy: t.oy };
  }
  return res;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The SVG markup. With `frame` it draws one still frame with inline transforms (for exports);
 * without it, the classes above animate it. Parallax layers carry data-depth.
 */
export function scannerSvg(labels: ScannerLabels, frame?: ReturnType<typeof sampleAt>): string {
  const g = (id: string, inner: string, extra = "") => {
    if (!frame) return `<g class="sc-${id}"${extra}>${inner}</g>`;
    const v = frame[id];
    const tr = [`translate(${r(v.x)} ${r(v.y)})`];
    if (v.s !== 1 && v.ox !== undefined) tr.push(`translate(${r(v.ox)} ${r(v.oy!)}) scale(${r(v.s)}) translate(${-r(v.ox)} ${-r(v.oy!)})`);
    return `<g opacity="${r(v.o)}" transform="${tr.join(" ")}"${extra}>${inner}</g>`;
  };
  const [cx, cy] = C;
  const sw = r(7 * K);

  // Subjects, drawn around the centre of the mark at about the size of the logo's inner space.
  const wallet = `<rect x="${cx - 44}" y="${cy - 30}" width="88" height="60" rx="11" class="sc-bg-f"/><rect x="${cx - 44}" y="${cy - 30}" width="88" height="60" rx="11" class="sc-ink-s" fill="none" stroke-width="5"/>
    <rect x="${cx + 6}" y="${cy - 11}" width="38" height="22" rx="6" class="sc-ink-s" fill="none" stroke-width="5"/>
    <circle cx="${cx + 23}" cy="${cy}" r="4" class="sc-ink-f"/>`;
  const agent = `<rect x="${cx - 38}" y="${cy - 30}" width="76" height="60" rx="15" class="sc-bg-f"/><line x1="${cx}" y1="${cy - 44}" x2="${cx}" y2="${cy - 30}" class="sc-ink-s" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy - 47}" r="5.5" class="sc-ink-f"/>
    <rect x="${cx - 38}" y="${cy - 30}" width="76" height="60" rx="15" class="sc-ink-s" fill="none" stroke-width="5"/>
    <circle cx="${cx - 15}" cy="${cy - 4}" r="6" class="sc-ink-f"/><circle cx="${cx + 15}" cy="${cy - 4}" r="6" class="sc-ink-f"/>
    <line x1="${cx - 14}" y1="${cy + 14}" x2="${cx + 14}" y2="${cy + 14}" class="sc-ink-s" stroke-width="5" stroke-linecap="round"/>`;
  const company = `<rect x="${cx - 32}" y="${cy - 42}" width="64" height="80" rx="5" class="sc-bg-f"/><rect x="${cx - 32}" y="${cy - 42}" width="64" height="80" rx="5" class="sc-ink-s" fill="none" stroke-width="5"/>
    ${[[-18, -28], [6, -28], [-18, -8], [6, -8]].map(([dx, dy]) => `<rect x="${cx + dx}" y="${cy + dy}" width="12" height="11" rx="2" class="sc-ink-f"/>`).join("")}
    <rect x="${cx - 8}" y="${cy + 16}" width="16" height="22" rx="2" class="sc-ink-f"/>`;

  // The identity document: far back, faint, offset. It never comes forward.
  const doc = `<rect x="${cx - 18}" y="${cy - 70}" width="104" height="68" rx="9" class="sc-doc-card"/>
    <circle cx="${cx + 2}" cy="${cy - 44}" r="10" class="sc-doc-ink"/>
    <rect x="${cx + 20}" y="${cy - 52}" width="50" height="6" rx="3" class="sc-doc-ink"/>
    <rect x="${cx + 20}" y="${cy - 40}" width="36" height="6" rx="3" class="sc-doc-ink"/>
    <rect x="${cx - 6}" y="${cy - 22}" width="78" height="6" rx="3" class="sc-doc-ink"/>`;

  const brackets = `<g fill="none" class="sc-mark-s" stroke-width="${sw}" stroke-linecap="square" stroke-linejoin="miter">
    <path d="M${pt(14, 32)} L${pt(14, 14)} L${pt(32, 14)}"/><path d="M${pt(68, 14)} L${pt(86, 14)} L${pt(86, 32)}"/>
    <path d="M${pt(86, 68)} L${pt(86, 86)} L${pt(68, 86)}"/><path d="M${pt(32, 86)} L${pt(14, 86)} L${pt(14, 68)}"/></g>`;
  const diamond = `<path d="M${pt(50, 36)} L${pt(62, 50)} L${pt(38, 50)} Z" class="sc-d1"/><path d="M${pt(38, 50)} L${pt(62, 50)} L${pt(50, 64)} Z" class="sc-d2"/>`;
  const scan = `<rect x="${FRAME.x + 18}" y="${SCAN_TOP}" width="${FRAME.size - 36}" height="2" rx="1" class="sc-scanline"/>
    <rect x="${FRAME.x + 18}" y="${SCAN_TOP - 34}" width="${FRAME.size - 36}" height="34" fill="url(#sc-glow)"/>`;

  const labelY = FRAME.y + FRAME.size + 32;
  const subjectLabels = ["0x7f3…a21", labels.agentSubject, "0x4b1…e07"];
  const creds = [labels.person, labels.agent, labels.business];
  // The pill is sized from the label length (no text measuring on the server), centred.
  const pill = (text: string) => {
    const w = Math.round(Math.min(410, Math.max(230, 66 + [...text].length * 8.9)));
    const x = 220 - w / 2;
    return `<rect x="${x}" y="333" width="${w}" height="38" rx="19" class="sc-pill"/>
    <circle cx="${x + 26}" cy="352" r="11" class="sc-ok"/>
    <path d="M${x + 20.5} 352.2 l3.8 3.8 l7 -7.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${x + 46}" y="357.5" class="sc-cred-text">${esc(text)}</text>`;
  };

  const wire = `<line x1="220" y1="371" x2="220" y2="398" class="sc-wire" stroke-width="2" stroke-dasharray="3 4"/>
    <circle cx="220" cy="398" r="3" class="sc-ink-f"/>`;
  const read = `<rect x="104" y="404" width="232" height="44" rx="10" class="sc-block"/>
    <text x="220" y="431" text-anchor="middle" class="sc-code">verify(address) → <tspan class="sc-true-ph">true</tspan></text>`;
  // "true" drawn again on top in green, so it can light up on its own
  const trueWord = `<text x="220" y="431" text-anchor="middle" class="sc-code sc-code--ghost">verify(address) → <tspan class="sc-true">true</tspan></text>`;

  return `<svg viewBox="0 0 ${VB.w} ${VB.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(labels.aria)}" class="sc__svg">
  <defs><linearGradient id="sc-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sc-g0"/><stop offset="1" class="sc-g1"/></linearGradient></defs>
  <g class="sc-layer" data-depth="0.35">${g("doc", doc)}</g>
  <g class="sc-layer" data-depth="0.7">
    ${[wallet, agent, company].map((s, i) => g(`subject${i}`, s)).join("")}
    ${g("diamond", diamond)}
  </g>
  <g class="sc-layer" data-depth="1">
    ${g("scan", scan)}
    ${g("brackets", brackets)}
  </g>
  ${subjectLabels.map((t, i) => g(`label${i}`, `<text x="220" y="${labelY}" text-anchor="middle" class="sc-mono">${esc(t)}</text>`)).join("")}
  ${creds.map((t, i) => g(`cred${i}`, pill(t))).join("")}
  ${g("wire", wire)}
  ${g("read", read)}
  ${g("true", trueWord)}
</svg>`;
}

/** Colours and type. Light: navy ink; dark: near-white ink. Red only in the diamond. */
export const SCANNER_THEME_CSS = `
.sc { --sc-ink: #e2e8f0; --sc-doc: rgba(226, 232, 240, 0.10); --sc-doc-line: rgba(226, 232, 240, 0.16); position: relative; width: 100%; margin: 0 auto; }
[data-theme="light"] .sc { --sc-ink: var(--navy); --sc-doc: rgba(11, 27, 58, 0.05); --sc-doc-line: rgba(11, 27, 58, 0.10); }
.sc__svg { display: block; width: 100%; height: auto; overflow: visible; }
.sc-layer { transform: translate(calc(var(--px, 0) * 14px * var(--d, 1)), calc(var(--py, 0) * 10px * var(--d, 1)));
  transition: transform 600ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.sc-layer[data-depth="0.35"] { --d: -0.6; }
.sc-layer[data-depth="0.7"] { --d: 0.45; }
.sc-layer[data-depth="1"] { --d: 1; }
.sc-ink-s { stroke: var(--sc-ink); }
.sc-mark-s { stroke: #FFFFFF; } /* the official icon's own bracket colours: on-dark white, light #0E1220 */
[data-theme="light"] .sc-mark-s { stroke: #0E1220; }
.sc-ink-f { fill: var(--sc-ink); }
.sc-d1 { fill: #E84142; }
.sc-d2 { fill: #A02D2E; }
.sc-doc-card { fill: var(--sc-doc); stroke: var(--sc-doc-line); stroke-width: 1.5; }
.sc-doc-ink { fill: var(--sc-doc-line); }
.sc-scanline { fill: var(--sc-ink); opacity: 0.55; }
.sc-g0 { stop-color: var(--sc-ink); stop-opacity: 0; }
.sc-g1 { stop-color: var(--sc-ink); stop-opacity: 0.09; }
.sc-bg-f { fill: var(--bg-primary); }
.sc-mono { font-family: var(--font-mono); font-size: 15px; font-variant-numeric: tabular-nums; fill: var(--text-tertiary); }
.sc-pill { fill: var(--bg-secondary); stroke: var(--border-hover); stroke-width: 1; }
.sc-ok { fill: var(--verified, #15803D); }
.sc-cred-text { font-family: var(--font-sans); font-size: 15.5px; font-weight: 700; fill: var(--text-primary); }
.sc-wire { stroke: var(--text-tertiary); }
.sc-block { fill: var(--bg-secondary); stroke: var(--border-hover); stroke-width: 1; }
.sc-code { font-family: var(--font-mono); font-size: 14px; font-variant-numeric: tabular-nums; fill: var(--text-secondary); }
.sc-true-ph { fill: var(--text-tertiary); }
.sc-code--ghost { fill: transparent; }
.sc-true { fill: var(--success-text); font-weight: 700; }
.sc__note { margin: 0.35rem 0 0; text-align: center; font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-tertiary); }
.sc--paused * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { .sc--run * { animation: none !important; } .sc-layer { transform: none !important; } }
`;
