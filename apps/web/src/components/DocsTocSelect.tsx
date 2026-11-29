"use client";

/** Phone version of the /docs index: one select instead of an 11-link list above the content. */
export function DocsTocSelect({ label, items }: { label: string; items: { id: string; num: string; label: string }[] }) {
  return (
    <label className="docs-toc-select">
      <span className="docs-toc-select__label">{label}</span>
      <select
        defaultValue=""
        onChange={(e) => {
          const id = e.target.value;
          if (!id) return;
          document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          history.replaceState(null, "", `#${id}`);
        }}
      >
        <option value="" disabled>{label}</option>
        {items.map((it) => (
          <option key={it.id} value={it.id}>{it.num} {it.label}</option>
        ))}
      </select>
    </label>
  );
}
