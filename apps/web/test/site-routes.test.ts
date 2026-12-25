import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DEPLOYMENTS } from "@kumply/sdk";
import en from "../messages/en.json";
import es from "../messages/es.json";
import { BLOG_POSTS } from "../src/content/blog";
import { indexableRoutes, isKnownPath, NOINDEX_ROUTES, STATIC_ROUTES } from "../src/lib/site-routes";
import { llmsTxt } from "../src/lib/llms-txt";

const APP = join(__dirname, "../src/app/[locale]");

function keysOf(o: unknown, prefix = ""): string[] {
  if (typeof o !== "object" || o === null) return [prefix];
  return Object.entries(o).flatMap(([k, v]) => keysOf(v, prefix ? `${prefix}.${k}` : k));
}

describe("site routes", () => {
  it("lists every page folder, and only those", () => {
    const folders = readdirSync(APP, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(APP, d.name, "page.tsx")))
      .map((d) => `/${d.name}`)
      .filter((d) => d !== "/[...rest]");
    expect([...STATIC_ROUTES].sort()).toEqual(["/", ...folders].sort());
  });

  it("knows every page that exists", () => {
    for (const { path } of indexableRoutes().filter((r) => r.path !== "/pitch")) {
      expect(isKnownPath(path), path).toBe(true);
      expect(isKnownPath(`/es${path}`), path).toBe(true);
    }
    expect(isKnownPath(`/blog/${BLOG_POSTS[0].slug}/opengraph-image`)).toBe(true);
    expect(isKnownPath("/check/0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076")).toBe(true);
    expect(isKnownPath("/check/agent/374")).toBe(true);
  });

  it("rejects paths without a page", () => {
    for (const p of ["/nope", "/blog/nope", "/legal/nope", "/solutions/nope", "/developers/nope", "/legal", "/docs/x", "/legal/terms/x", "/toString/x"]) {
      expect(isKnownPath(p), p).toBe(false);
    }
  });

  it("keeps noindex pages out of the sitemap", () => {
    const paths = indexableRoutes().map((r) => r.path);
    for (const p of NOINDEX_ROUTES) expect(paths).not.toContain(p);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe("messages", () => {
  it("has the same keys in English and Spanish", () => {
    expect(keysOf(es).sort()).toEqual(keysOf(en).sort());
  });

  it("gives every metadata entry its own title and a description that fits a search result card", () => {
    for (const m of [en, es]) {
      const entries = Object.entries(m.Meta);
      expect(new Set(entries.map(([, e]) => e.title)).size).toBe(entries.length);
      for (const [k, e] of entries) expect(e.description.length, k).toBeGreaterThan(50);
    }
  });
});

describe("llms.txt", () => {
  it("carries the addresses of the SDK and no undefined entry", () => {
    const txt = llmsTxt();
    for (const n of ["mainnet", "fuji"] as const) {
      expect(txt).toContain(DEPLOYMENTS[n].attestationStore);
      expect(txt).toContain(DEPLOYMENTS[n].complianceGate);
    }
    expect(txt).not.toContain("undefined");
  });

  it("links every indexable page and blog post, once each", () => {
    const urls = [...llmsTxt().matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]);
    expect(new Set(urls).size).toBe(urls.length);
    // The home page is the summary itself, /blog is listed post by post and /pitch is a slide deck.
    const skip = ["/", "/blog", "/pitch"];
    const expected = indexableRoutes().map((r) => r.path).filter((p) => !skip.includes(p));
    expect(expected.filter((p) => !urls.includes(`https://kumply.xyz${p}`))).toEqual([]);
  });
});

describe("robots.txt", () => {
  it("announces the sitemap that exists", () => {
    expect(readFileSync(join(__dirname, "../public/robots.txt"), "utf8")).toContain("https://kumply.xyz/sitemap.xml");
    expect(existsSync(join(__dirname, "../src/app/sitemap.ts"))).toBe(true);
  });
});
