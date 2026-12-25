"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { scannerSvg, scannerCss, SCANNER_THEME_CSS, type ScannerLabels } from "@/components/scanner-art";

export type { ScannerLabels };

const CSS = SCANNER_THEME_CSS + scannerCss();

/**
 * "The scanner" (see scanner-art.ts for what each step means). It is an illustration, not data:
 * short example addresses, no counters, and an "illustrative" note under it.
 *
 * The still, confirmed frame is what renders first and what stays with reduced motion or without
 * JS. The loop starts only after the window load event, pauses off screen and in a hidden tab,
 * and on a mouse the layers shift a few pixels with the pointer to give depth (transform only).
 */
export function HeroScanner({ labels }: { labels: ScannerLabels }) {
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const markup = useMemo(() => scannerSvg(labels), [labels]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const on = () => setLoaded(true);
    if (document.readyState === "complete") {
      const id = requestAnimationFrame(on);
      return () => cancelAnimationFrame(id);
    }
    window.addEventListener("load", on, { once: true });
    return () => window.removeEventListener("load", on);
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

  // Pointer depth: only with a fine pointer and motion allowed. One rAF per move at most.
  useEffect(() => {
    const el = ref.current;
    if (!el || !loaded) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const hero = el.closest("section") ?? el;
    let frame = 0;
    const onMove = (e: Event) => {
      const pe = e as PointerEvent;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const b = el.getBoundingClientRect();
        const px = Math.max(-1, Math.min(1, (pe.clientX - (b.left + b.width / 2)) / (b.width / 2)));
        const py = Math.max(-1, Math.min(1, (pe.clientY - (b.top + b.height / 2)) / (b.height / 2)));
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
      });
    };
    const onLeave = () => { el.style.setProperty("--px", "0"); el.style.setProperty("--py", "0"); };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [loaded]);

  const cls = ["sc", loaded ? "sc--run" : "", loaded && !(visible && tabVisible) ? "sc--paused" : ""].join(" ").trim();

  return (
    <div ref={ref} className={cls}>
      <div dangerouslySetInnerHTML={{ __html: markup }} />
      <p className="sc__note">{labels.illustrative}</p>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </div>
  );
}
