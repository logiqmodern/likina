/*
 * Plain-text editing for descriptions and bios in the admin (§10: no HTML for
 * the client). Text ↔ the small HTML subset the site renders:
 *   blank line → new paragraph, "## Заглавие" → <h3>, "- " or "• " → list item.
 */

function escape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unescape(s: string): string {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

export function textToHtml(text: string): string {
  const blocks: string[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) blocks.push(`<p>${para.map(escape).join("<br>")}</p>`);
    if (list.length) blocks.push(`<ul>${list.map((i) => `<li>${escape(i)}</li>`).join("")}</ul>`);
    para = [];
    list = [];
  };
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^#{2,3}\s+(.+)$/.exec(line);
    const item = /^[-•*]\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      blocks.push(`<h3>${escape(heading[1]!)}</h3>`);
    } else if (item) {
      if (para.length) flush();
      list.push(item[1]!);
    } else {
      if (list.length) flush();
      para.push(line);
    }
  }
  flush();
  return blocks.join("\n");
}

export function htmlToText(html: string | null): string {
  if (!html) return "";
  return unescape(
    html
      .replace(/\r\n?/g, "\n")
      .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_m, t: string) => `\n\n## ${t.replace(/<[^>]+>/g, "").trim()}\n\n`)
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, t: string) => `\n- ${t.replace(/<[^>]+>/g, "").trim()}`)
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|ul|ol|div)>/gi, "\n\n")
      .replace(/<[^>]+>/g, ""),
  )
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
