/* Markwell site — a small Markdown dialect for the guides.

   The pages are written by hand in seven languages; keeping them as
   Markdown-like text (not HTML) keeps the prose readable in review and makes
   it hard to ship a broken tag. Only what the guides need is supported:

     ## Heading            (h2, gets an id for the "on this page" list)
     ### Sub-heading       (h3)
     paragraph text        (blank line between blocks)
     1. numbered steps     - bullet lists
     > a quotation         (last line starting with "— " becomes the credit)
     !! a note worth a box
     | a | table |         (first row is the header)
     {{name}}              (a slot the page template fills: cta, ad, faq,
                           screenshot …)

   Inline: **bold**, *emphasis*, `code`, [text](target) where target is
   page:<id> (a page of this site, in the current language), app: (the app),
   or an https:// address (opens in a new tab, as leaving the site should). */

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ESC[c]);

export function slugify(text) {
  return String(text).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
}

/**
 * @param {string} text
 * @param {(target: string) => {href: string, external?: boolean} | null} link — resolves link targets
 */
export function inline(text, link) {
  // Protect code spans first so their contents are never re-read as markup.
  const codes = [];
  let s = String(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, target) => {
    const to = link ? link(target.replace(/&amp;/g, "&")) : { href: target };
    if (!to) throw new Error(`unknown link target: ${target}`);
    const attrs = to.external ? ' target="_blank" rel="noopener"' : "";
    return `<a href="${esc(to.href)}"${attrs}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?=[^*\w]|$)/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
}

/**
 * @returns {{html: string, headings: Array<{id: string, text: string}>}}
 */
export function render(source, { link, slots = {} } = {}) {
  const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
  const out = [], headings = [], used = new Set();
  const il = (t) => inline(t, link);
  let i = 0;
  const isBlank = (l) => !l || !l.trim();

  while (i < lines.length) {
    const line = lines[i].trim();
    if (isBlank(line)) { i++; continue; }

    const slot = /^\{\{(\w+)\}\}$/.exec(line);
    if (slot) {
      if (!(slot[1] in slots)) throw new Error(`unknown slot {{${slot[1]}}}`);
      out.push(slots[slot[1]]);
      i++; continue;
    }
    if (line.startsWith("### ")) { out.push(`<h3>${il(line.slice(4))}</h3>`); i++; continue; }
    if (line.startsWith("## ")) {
      const text = line.slice(3).trim();
      let id = slugify(text);
      for (let n = 2; used.has(id); n++) id = `${slugify(text)}-${n}`;
      used.add(id);
      headings.push({ id, text });
      out.push(`<h2 id="${esc(id)}">${il(text)}</h2>`);
      i++; continue;
    }
    if (line.startsWith("!! ")) {
      const parts = [];
      while (i < lines.length && lines[i].trim().startsWith("!! ")) { parts.push(lines[i].trim().slice(3)); i++; }
      out.push(`<p class="callout">${il(parts.join(" "))}</p>`);
      continue;
    }
    if (line.startsWith("> ")) {
      const parts = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) { parts.push(lines[i].trim().replace(/^>\s?/, "")); i++; }
      let cite = "";
      if (parts.length > 1 && /^[—–-]\s/.test(parts[parts.length - 1])) cite = parts.pop().replace(/^[—–-]\s+/, "");
      out.push(`<figure class="pull"><blockquote><p>${parts.map(il).join("<br>")}</p></blockquote>${cite ? `<figcaption>${il(cite)}</figcaption>` : ""}</figure>`);
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s+/, "")); i++; }
      out.push(`<ol class="steps">${items.map((t) => `<li>${il(t)}</li>`).join("")}</ol>`);
      continue;
    }
    if (/^[-•]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-•]\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^[-•]\s+/, "")); i++; }
      out.push(`<ul>${items.map((t) => `<li>${il(t)}</li>`).join("")}</ul>`);
      continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      // A wide table scrolls sideways on a phone, so its box can take keyboard focus and has a
      // name (its column titles). An empty corner cell is a plain cell, not a header with no text.
      const name = head.filter(Boolean).map((c) => c.replace(/[*`]/g, "")).join(" · ");
      out.push(`<div class="table-wrap" role="region" aria-label="${esc(name)}" tabindex="0"><table><thead><tr>${head.map((c) => (c ? `<th scope="col">${il(c)}</th>` : "<td></td>")).join("")}</tr></thead>` +
        `<tbody>${body.map((r) => `<tr>${r.map((c, k) => (k === 0 ? `<th scope="row">${il(c)}</th>` : `<td>${il(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    // a paragraph runs until a blank line or the start of another block
    const parts = [];
    while (i < lines.length && !isBlank(lines[i]) && !/^(##|###|!!|>|\||\{\{|\d+\.\s|[-•]\s)/.test(lines[i].trim())) { parts.push(lines[i].trim()); i++; }
    if (!parts.length) { parts.push(line); i++; }   // a line no block claimed: keep it as text
    out.push(`<p>${il(parts.join(" "))}</p>`);
  }
  return { html: out.join("\n"), headings };
}

/** Rough reading time in minutes: words for spaced scripts, characters for CJK. */
export function readingMinutes(text) {
  const plain = String(text).replace(/\{\{\w+\}\}|[#>*`|!\[\]()]/g, " ");
  const cjk = (plain.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length;
  const words = (plain.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, " ").match(/\S+/g) || []).length;
  return Math.max(1, Math.round(words / 220 + cjk / 500));
}
