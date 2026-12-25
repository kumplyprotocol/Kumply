import { describe, expect, it } from "vitest";
import { DECK_HTML, DECK_HTML_ES } from "../src/app/pitch/pitch-deck";

const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).sort();
const amounts = (html: string) => [...html.matchAll(/<td class="num">(\$[\d,]+)<\/td>/g)].map((m) => m[1]);

describe("pitch deck", () => {
  it("has the same 12 slides in English and Spanish", () => {
    for (const html of [DECK_HTML, DECK_HTML_ES]) {
      expect(html.match(/<section class="slide/g)).toHaveLength(12);
      expect(html.match(/<section/g)?.length).toBe(html.match(/<\/section>/g)?.length);
    }
  });

  it("links to the same places in both languages", () => {
    expect(hrefs(DECK_HTML_ES)).toEqual(hrefs(DECK_HTML));
  });

  it("has milestone amounts that add up to the $10,000 ask, stated on the last slide", () => {
    for (const html of [DECK_HTML, DECK_HTML_ES]) {
      const total = amounts(html).reduce((sum, a) => sum + Number(a.replace(/[$,]/g, "")), 0);
      expect(total).toBe(10_000);
      expect(html.slice(html.lastIndexOf("<section"))).toContain("$10,000");
    }
  });
});
