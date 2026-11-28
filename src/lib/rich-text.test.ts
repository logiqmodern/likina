import { describe, expect, it } from "vitest";
import { htmlToText, textToHtml } from "./rich-text";

describe("rich text", () => {
  it("text → HTML: paragraphs, line breaks, headings, lists; escapes HTML", () => {
    expect(textToHtml("Първи ред\nвтори ред\n\n## Детайли\n- злато\n• темпера\n\n<b>x</b>")).toBe(
      "<p>Първи ред<br>втори ред</p>\n<h3>Детайли</h3>\n<ul><li>злато</li><li>темпера</li></ul>\n<p>&lt;b&gt;x&lt;/b&gt;</p>",
    );
    expect(textToHtml("  \n ")).toBe("");
  });

  it("round-trips what the site stores", () => {
    const text = "Икона, рисувана на ръка.\nС рамка.\n\n## Материали\n\n- дърво\n- 23 К злато\n\nКрай & още.";
    expect(htmlToText(textToHtml(text))).toBe(text);
  });

  it("reads imported HTML", () => {
    expect(htmlToText('<p>Текст <strong>важен</strong></p>\n<ul><li>а</li><li>б</li></ul>')).toBe("Текст важен\n\n- а\n- б");
    expect(htmlToText(null)).toBe("");
  });
});
