"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";

/**
 * A code block with its own horizontal scroll and a copy button. Copies exactly what is shown
 * (line breaks kept, non-breaking spaces turned into normal spaces).
 */
export function CodeBlock({ as = "code", className, style, children }: {
  as?: "code" | "div";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const t = useTranslations("Code");
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const Tag = as;

  const copy = async () => {
    const text = (ref.current?.innerText ?? "").replace(/ /g, " ").trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the text is still selectable
    }
  };

  return (
    <div className="cb">
      <Tag ref={ref as never} className={className} style={{ ...style, overflowX: "auto" }}>{children}</Tag>
      <button type="button" className="cb__btn" onClick={copy} aria-label={copied ? t("copied") : t("copy")}>
        {copied ? t("copied") : t("copy")}
      </button>
      <span className="cb__status" aria-live="polite">{copied ? t("copied") : ""}</span>
      <style dangerouslySetInnerHTML={{ __html: `
        .cb { position: relative; }
        .cb > code, .cb > div { padding-right: 4.75rem !important; }
        .cb__btn { position: absolute; top: 0.5rem; right: 0.5rem; font: inherit; font-size: 0.72rem; font-weight: 600; cursor: pointer;
          padding: 0.25rem 0.6rem; border-radius: 999px; border: 1px solid var(--border-hover); background: var(--bg-primary); color: var(--text-secondary);
          transition: color 0.15s, border-color 0.15s; }
        .cb__btn:hover { color: var(--text-primary); border-color: var(--text-tertiary); }
        .cb__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      ` }} />
    </div>
  );
}
