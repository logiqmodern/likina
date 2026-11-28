import { describe, expect, it } from "vitest";
import { CATEGORY_SLUGS, LANGS } from "@/i18n";
import { ARTICLES, findArticle, readingMinutes } from "./articles";

/** Pages an article may link to (both languages). */
const STATIC_LINKS = new Set([
  "/ikona-po-porachka",
  "/kontakti",
  "/magazin",
  "/en/custom-icon",
  "/en/contact",
  "/en/shop",
  ...CATEGORY_SLUGS.flatMap((c) => [`/${c.bg}`, `/en/${c.en}`]),
]);

/** Phrases that make a text read machine-written (BG and EN). */
const STOCK = [/в днешно време/i, /не просто/i, /нека разгледаме/i, /в заключение/i, /потопете се/i, /delve/i, /tapestry/i, /testament to/i, /in today's/i, /whether you're/i, /not just/i];

describe("articles", () => {
  it("have unique slugs, short descriptions and a BG/EN pair", () => {
    for (const lang of LANGS) {
      const slugs = ARTICLES.map((a) => a[lang].slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
    for (const a of ARTICLES) {
      for (const lang of LANGS) {
        expect(a[lang].description.length, a[lang].slug).toBeLessThanOrEqual(160);
        expect(findArticle(lang, a[lang].slug)).toBe(a);
      }
      expect(a.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("use no long dashes and no stock phrases", () => {
    for (const a of ARTICLES)
      for (const lang of LANGS) {
        const text = Object.values(a[lang]).join(" ");
        expect(text, a[lang].slug).not.toMatch(/[—–]/);
        for (const p of STOCK) expect(text, `${a[lang].slug}: ${p}`).not.toMatch(p);
      }
  });

  it("link only to pages that exist, in their own language", () => {
    for (const a of ARTICLES)
      for (const lang of LANGS)
        for (const [, href] of a[lang].html.matchAll(/href="([^"]+)"/g)) {
          const article = href!.match(/^(?:\/en)?\/(?:statii|articles)\/(.+)$/);
          if (article) expect(findArticle(lang, article[1]!), href).toBeDefined();
          else expect(STATIC_LINKS.has(href!), href).toBe(true);
          expect(href!.startsWith("/en"), href).toBe(lang === "en");
        }
  });

  it("estimates reading time", () => {
    expect(readingMinutes("<p>кратко</p>")).toBe(1);
    expect(readingMinutes(`<p>${"дума ".repeat(1000)}</p>`)).toBe(5);
  });
});
