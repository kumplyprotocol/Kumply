"use client";

import { useState } from "react";

type Props = {
  address: string;
  copyLabel: string;
  copiedLabel: string;
};

// Shows a contract address shortened (0xa116...5F71) so it never splits in half on a
// phone. The full address stays in the title, in the accessible name and in what is copied.
export function CopyAddress({ address, copyLabel, copiedLabel }: Props) {
  const [copied, setCopied] = useState(false);
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the full address is still in the title.
    }
  };

  return (
    <span className="copy-address">
      <code className="copy-address__value" title={address} aria-label={address}>{short}</code>
      <button type="button" className="copy-address__btn" onClick={copy} aria-label={`${copyLabel}: ${address}`}>
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
        <span className="copy-address__label">{copied ? copiedLabel : copyLabel}</span>
      </button>
      <span className="copy-address__status" aria-live="polite">{copied ? copiedLabel : ""}</span>
      <style dangerouslySetInnerHTML={{ __html: `
        .copy-address { display: flex; align-items: center; gap: 0.5rem; background: var(--bg-secondary); padding: 0.35rem 0.4rem 0.35rem 0.65rem; border-radius: var(--radius-sm); border: 1px solid var(--border); }
        .copy-address__value { font-family: 'Fira Code', Consolas, monospace; font-size: 0.8rem; color: var(--text-primary); white-space: nowrap; flex: 1; min-width: 0; }
        .copy-address__btn { display: inline-flex; align-items: center; gap: 0.35rem; background: transparent; border: 1px solid var(--border); border-radius: 999px; padding: 0.25rem 0.6rem; font-size: 0.72rem; color: var(--text-secondary); cursor: pointer; flex-shrink: 0; transition: color 0.15s, border-color 0.15s; }
        .copy-address__btn:hover { color: var(--text-primary); border-color: var(--text-tertiary); }
        .copy-address__btn:focus-visible { outline: 2px solid var(--text-primary); outline-offset: 2px; }
        .copy-address__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        @media (max-width: 360px) { .copy-address__label { display: none; } }
      ` }} />
    </span>
  );
}
