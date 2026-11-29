"use client";

import { useEffect, useRef, useState } from "react";

export type ScannerLabels = {
  person: string;
  business: string;
  agent: string;
  agentSubject: string;
  illustrative: string;
  aria: string;
};

/**
 * "The scanner": the logo's four brackets act as a viewfinder. A wallet, an agent and a company
 * take turns: the brackets close on the subject, a scan line passes, the red diamond confirms and a
 * credential label appears, then a small on-chain read fades in. Pure SVG + CSS (transform and
 * opacity only). It is an illustration, not data: short example addresses, no counters, and an
 * "illustrative" note under it.
 *
 * Starts after window load, pauses when off screen or when the tab is hidden, and with
 * prefers-reduced-motion it shows the confirmed state of the first subject, still.
 */
export function HeroScanner({ labels }: { labels: ScannerLabels }) {
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (document.readyState === "complete") setLoaded(true);
    else {
      const on = () => setLoaded(true);
      window.addEventListener("load", on, { once: true });
      return () => window.removeEventListener("load", on);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  const running = loaded && visible && tabVisible;

  return (
    <div ref={ref} className={`sc ${running ? "" : "sc--paused"}`}>
      <svg viewBox="0 0 400 410" role="img" aria-label={labels.aria} className="sc__svg">
        {/* confirm diamond, the logo's red rhombus */}
        <polygon className="sc-diamond" points="200,40 218,60 200,80 182,60" />

        {/* viewfinder brackets */}
        <g className="sc-brackets" fill="none" strokeWidth="10" strokeLinecap="square">
          <path d="M100 132 V92 H140" />
          <path d="M260 92 H300 V132" />
          <path d="M100 248 V288 H140" />
          <path d="M260 288 H300 V248" />
        </g>

        {/* subjects */}
        <g className="sc-subject sc-s1">
          <rect x="163" y="140" width="74" height="50" rx="9" className="sc-ink-stroke" fill="none" strokeWidth="4" />
          <rect x="205" y="156" width="32" height="18" rx="5" className="sc-ink-stroke" fill="none" strokeWidth="4" />
          <circle cx="219" cy="165" r="3.5" className="sc-ink-fill" />
          <text x="200" y="230" className="sc-mono" textAnchor="middle">0x7f3...a21</text>
        </g>
        <g className="sc-subject sc-s2">
          <line x1="200" y1="128" x2="200" y2="140" className="sc-ink-stroke" strokeWidth="4" strokeLinecap="round" />
          <circle cx="200" cy="125" r="5" className="sc-ink-fill" />
          <rect x="170" y="140" width="60" height="48" rx="12" className="sc-ink-stroke" fill="none" strokeWidth="4" />
          <circle cx="188" cy="162" r="5" className="sc-ink-fill" />
          <circle cx="212" cy="162" r="5" className="sc-ink-fill" />
          <line x1="189" y1="177" x2="211" y2="177" className="sc-ink-stroke" strokeWidth="4" strokeLinecap="round" />
          <text x="200" y="230" className="sc-mono" textAnchor="middle">{labels.agentSubject}</text>
        </g>
        <g className="sc-subject sc-s3">
          <rect x="174" y="128" width="52" height="64" rx="4" className="sc-ink-stroke" fill="none" strokeWidth="4" />
          <rect x="184" y="140" width="10" height="9" rx="1.5" className="sc-ink-fill" />
          <rect x="206" y="140" width="10" height="9" rx="1.5" className="sc-ink-fill" />
          <rect x="184" y="157" width="10" height="9" rx="1.5" className="sc-ink-fill" />
          <rect x="206" y="157" width="10" height="9" rx="1.5" className="sc-ink-fill" />
          <rect x="193" y="175" width="14" height="17" rx="1.5" className="sc-ink-fill" />
          <text x="200" y="230" className="sc-mono" textAnchor="middle">0x4b1...e07</text>
        </g>

        {/* scan line */}
        <rect className="sc-scan" x="106" y="96" width="188" height="3" rx="1.5" />

        {/* credential labels, one per subject */}
        {[labels.person, labels.agent, labels.business].map((label, i) => (
          <g key={i} className={`sc-cred sc-c${i + 1}`}>
            <rect x="50" y="304" width="300" height="36" rx="18" className="sc-pill" />
            <circle cx="74" cy="322" r="10" className="sc-ok" />
            <path d="M69 322 l3.5 3.5 l6.5 -7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <text x="92" y="327" className="sc-cred-text">{label}</text>
          </g>
        ))}

        {/* on-chain read */}
        <g className="sc-chain">
          <line x1="200" y1="340" x2="200" y2="356" className="sc-ink-stroke" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="128" y="356" width="144" height="46" rx="8" className="sc-block" />
          <text x="142" y="375" className="sc-code">verify(addr)</text>
          <text x="142" y="393" className="sc-code">verified: <tspan className="sc-true">true</tspan></text>
        </g>
      </svg>
      <p className="sc__note">{labels.illustrative}</p>

      <style dangerouslySetInnerHTML={{ __html: SCANNER_CSS }} />
    </div>
  );
}

const SCANNER_CSS = `
.sc { --sc-ink: #e2e8f0; position: relative; width: 100%; margin: 0 auto; }
[data-theme="light"] .sc { --sc-ink: var(--navy); }
.sc::before { content: ""; position: absolute; inset: -8% -10% 6%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(215, 38, 61, 0.06), transparent); }
.sc__svg { position: relative; display: block; width: 100%; height: auto; overflow: visible; }
.sc__note { margin: 0.25rem 0 0; text-align: center; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-tertiary); }
.sc-ink-stroke { stroke: var(--sc-ink); }
.sc-ink-fill { fill: var(--sc-ink); }
.sc-brackets { stroke: var(--sc-ink); transform-box: view-box; transform-origin: 200px 190px; }
.sc-diamond { fill: var(--accent); transform-box: fill-box; transform-origin: center; }
.sc-mono { font-family: var(--font-mono); font-size: 15px; fill: var(--text-tertiary); }
.sc-scan { fill: var(--sc-ink); opacity: 0; }
.sc-pill { fill: var(--bg-secondary); stroke: var(--border-hover); stroke-width: 1; }
.sc-ok { fill: var(--success); }
.sc-cred-text { font-family: var(--font-sans); font-size: 15px; font-weight: 700; fill: var(--text-primary); }
.sc-cred { transform-box: fill-box; transform-origin: center; }
.sc-block { fill: var(--bg-secondary); stroke: var(--border-hover); stroke-width: 1; }
.sc-code { font-family: var(--font-mono); font-size: 12.5px; fill: var(--text-secondary); }
.sc-true { fill: var(--success-text); font-weight: 700; }

/* Static state (also what reduced motion shows): first subject, confirmed. */
.sc-s2, .sc-s3, .sc-c2, .sc-c3, .sc-chain { opacity: 0; }

@media (prefers-reduced-motion: no-preference) {
  .sc-brackets { animation: scBrackets 6s cubic-bezier(0.2,0.8,0.2,1) infinite; }
  .sc-scan { animation: scScan 6s linear infinite; }
  .sc-diamond { animation: scDiamond 6s cubic-bezier(0.2,0.8,0.2,1) infinite; }
  .sc-chain { animation: scChain 6s ease infinite; }
  .sc-subject { animation: scSubject 18s ease infinite both; }
  .sc-cred { animation: scCred 18s cubic-bezier(0.2,0.8,0.2,1) infinite both; }
  .sc-s2, .sc-c2 { animation-delay: 6s; }
  .sc-s3, .sc-c3 { animation-delay: 12s; }
  .sc--paused * { animation-play-state: paused !important; }
}

@keyframes scBrackets { 0%, 8% { transform: scale(1.15); opacity: 0.55; } 18%, 88% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.15); opacity: 0.55; } }
@keyframes scScan { 0%, 12% { transform: translateY(0); opacity: 0; } 14% { opacity: 0.2; } 40% { transform: translateY(188px); opacity: 0.2; } 43%, 100% { transform: translateY(188px); opacity: 0; } }
@keyframes scDiamond { 0%, 42% { opacity: 0; transform: scale(0.6); } 50%, 86% { opacity: 1; transform: scale(1); } 94%, 100% { opacity: 0; transform: scale(1); } }
@keyframes scChain { 0%, 58% { opacity: 0; transform: translateY(-6px); } 65%, 84% { opacity: 1; transform: none; } 92%, 100% { opacity: 0; transform: none; } }
@keyframes scSubject { 0% { opacity: 0; transform: translateY(8px); } 3%, 29% { opacity: 1; transform: none; } 32%, 100% { opacity: 0; transform: none; } }
@keyframes scCred { 0%, 15% { opacity: 0; transform: translateY(6px); } 17.5%, 29% { opacity: 1; transform: none; } 31.5%, 100% { opacity: 0; transform: none; } }
`;
