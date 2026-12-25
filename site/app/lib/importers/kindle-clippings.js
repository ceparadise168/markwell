/* Markwell web — Kindle "My Clippings.txt".

   Every Kindle keeps one append-only text file, documents/My Clippings.txt,
   and writes each highlight, note and bookmark to it as a block:

       Title of the Book (Author Name)
       - Your Highlight on page 12 | Location 150-152 | Added on Monday, March 4, 2024 10:15:32 AM
       <blank line>
       The highlighted passage.
       ==========

   Three things make the file harder than it looks, and each is handled here:

   1. The second line is written in the Kindle's MENU LANGUAGE. A German
      device says "Ihre Markierung bei Position 150-152 | Hinzugefügt am …",
      a Japanese one "位置No. 150-152のハイライト |作成日: …". So nothing below
      matches whole sentences: the entry type is recognised by one keyword
      from a multilingual list, numbers are read as numbers, and the date goes
      through lib/dates.js, which understands any language Intl knows.

   2. The file is append-only. Lengthening a highlight leaves the old, shorter
      one in the file; deleting one never removes it. Overlapping versions of
      the same passage are collapsed to the latest.

   3. A note is its own block, tied to its passage only by location. Notes
      are folded back under the highlight they belong to.

   Also recognised: the "<You have reached the clipping limit for this item>"
   placeholder Kindle writes once a publisher's export allowance is used up —
   kept as a flagged entry so the reader learns WHY a line is missing rather
   than finding a strange sentence among their highlights. */

import { clean, cleanKeepBreaks, splitTitleAuthor, prettyAuthor, commonPrefix } from "../util.js";
import { readDate } from "../dates.js";

/* One keyword is enough to tell the three entry types apart. Lower-case;
   matched against the lower-cased metadata line. Order of checks below is
   bookmark → note → highlight, so a language whose word for "highlight"
   happens to contain its word for "note" cannot be misread. */
const KEYWORDS = {
  bookmark: ["bookmark", "lesezeichen", "signet", "marcador", "segnalibro", "bladwijzer",
    "ブックマーク", "しおり", "书签", "書籤", "закладк", "bokmärke", "bogmærke", "bokmerke"],
  note: ["note", "notiz", "nota", "notitie", "メモ", "笔记", "筆記", "заметк", "anteckning"],
  highlight: ["highlight", "markierung", "surlign", "subrayado", "resaltado", "evidenzia",
    "destaque", "markering", "ハイライト", "标注", "標註", "выдел", "clip this article"],
};

/* Words meaning "page" — only needed to tell "page 12" from "location 12"
   when a block carries a single number (PDFs and personal documents). */
export const PAGE_WORD = /page|seite|p[áa]gina|pagina|ページ|页|頁|strona|sida|side|страниц|стр\./i;

const LIMIT_HINT = /clipping limit|ausschnittlimit|limite d|límite de|limite di|クリップの上限|剪贴上限|剪貼上限/i;

export function entryType(metaLower, hasText) {
  for (const type of ["bookmark", "note", "highlight"]) {
    if (KEYWORDS[type].some((k) => metaLower.includes(k))) return type;
  }
  // Unknown menu language: a block with text is, in practice, a highlight.
  return hasText ? "highlight" : "bookmark";
}

/* "page 12 | Location 150-152" → {page:"12", loc:150, locEnd:152}. Roman-numeral
   front-matter pages ("page ix") are kept as written. */
function positions(where) {
  const out = { page: "", loc: null, locEnd: null };
  const hasPageWord = PAGE_WORD.test(where);
  const roman = /(?:page|seite|p[áa]gina|pagina)\s+([ivxlcdm]+)\b/i.exec(where);
  const groups = [];
  const re = /(\d+)(?:\s*[-–]\s*(\d+))?/g;
  let m;
  while ((m = re.exec(where))) {
    const from = Number(m[1]);
    let to = m[2] ? Number(m[2]) : from;
    // early firmware abbreviates the end: "Loc. 1234-35" means 1234–1235
    if (m[2] && to < from && m[2].length < m[1].length) {
      to = Number(m[1].slice(0, m[1].length - m[2].length) + m[2]);
    }
    groups.push([from, Math.max(from, to)]);
  }
  if (roman) {
    out.page = roman[1].toLowerCase();
    if (groups.length) { out.loc = groups[0][0]; out.locEnd = groups[0][1]; }
    return out;
  }
  if (hasPageWord && groups.length >= 2) {
    out.page = String(groups[0][0]);
    out.loc = groups[1][0]; out.locEnd = groups[1][1];
  } else if (hasPageWord && groups.length === 1) {
    // a page only — still usable for ordering, so mirror it into loc
    out.page = String(groups[0][0]);
    out.loc = groups[0][0]; out.locEnd = groups[0][1];
  } else if (groups.length) {
    const g = groups[groups.length - 1];
    out.loc = g[0]; out.locEnd = g[1];
  }
  return out;
}

function parseBlock(block) {
  const lines = block.split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  if (lines.length < 2) return null;
  const titleLine = lines.shift();
  // The metadata line is the first one that begins with a dash.
  let metaIdx = lines.findIndex((l) => /^\s*[-–—]\s*\S/.test(l));
  if (metaIdx < 0 || metaIdx > 1) return null;
  const meta = lines[metaIdx].replace(/^\s*[-–—]\s*/, "").trim();
  const body = lines.slice(metaIdx + 1).join("\n");

  const segs = meta.split(/\s*[|｜]\s*/);
  const datePart = segs.length > 1 ? segs[segs.length - 1] : "";
  const where = segs.length > 1 ? segs.slice(0, -1).join(" | ") : meta;

  const text = cleanKeepBreaks(body);
  const type = entryType(meta.toLowerCase(), !!text);
  const { title, author } = splitTitleAuthor(titleLine);
  const stamp = readDate(datePart);
  // The placeholder is one sentence wrapped in angle brackets. Known wordings
  // are matched by keyword; for other languages, a bracketed sentence with no
  // markup characters in it is taken to be the same thing.
  const limited = /^<[^<>]{6,}>$/.test(text) &&
    (LIMIT_HINT.test(text) || (type === "highlight" && /^<[^<>=/"]{10,}>$/.test(text)));
  return {
    title, author: prettyAuthor(author), type,
    ...positions(where), date: stamp.date, ts: stamp.ts,
    text: limited ? "" : text, limited,
  };
}

function overlaps(a, b) {
  if (a.loc == null || b.loc == null) return false;
  return a.loc <= b.locEnd + 1 && b.loc <= a.locEnd + 1;
}

/* Two clippings are versions of one passage when they sit on overlapping
   locations and one text contains the other, or they share a long opening.
   (`flat` is the whitespace-collapsed text, computed once per entry.) */
function sameSpot(a, b) {
  if (!overlaps(a, b)) return false;
  const x = a.flat, y = b.flat;
  if (x.includes(y) || y.includes(x)) return true;
  const short = Math.min(x.length, y.length);
  return short >= 12 && commonPrefix(x, y) >= short * 0.6;
}

/**
 * @param {string} text — the decoded contents of My Clippings.txt
 * @returns {{books: Array, stats: object}}
 */
export function parseKindleClippings(text) {
  const blocks = String(text || "").replace(/\uFEFF/g, "").replace(/\r\n?/g, "\n")
    .split(/^={8,}[ \t]*$/m);
  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const byBook = new Map();   // key → {title, author, highlights:[], notes:[], seen: Map}

  for (const raw of blocks) {
    if (!raw.trim()) continue;
    const e = parseBlock(raw);
    if (!e || !e.title) { stats.skipped++; continue; }
    stats.entries++;
    if (e.type === "bookmark") { stats.bookmarks++; continue; }
    if (!e.text && !e.limited) { stats.skipped++; continue; }
    const key = e.title + "\u0000" + e.author;
    let book = byBook.get(key);
    if (!book) {
      book = { title: e.title, author: e.author, highlights: [], notes: [], seen: new Map() };
      byBook.set(key, book);
    }
    if (e.type === "note") { book.notes.push(e); continue; }
    if (e.limited) { book.highlights.push(e); continue; }

    // highlight: replace an earlier version of the same passage, if any.
    // An identical text is found in O(1); only then the overlap scan runs.
    e.flat = clean(e.text);
    let prior = book.seen.has(e.flat) ? book.seen.get(e.flat) : -1;
    if (prior < 0) prior = book.highlights.findIndex((h) => !h.limited && sameSpot(h, e));
    if (prior >= 0) {
      // the file is chronological, so `e` is the reader's latest version
      book.seen.delete(book.highlights[prior].flat);
      book.highlights[prior] = e;
      book.seen.set(e.flat, prior);
      stats.merged++;
    } else {
      book.seen.set(e.flat, book.highlights.length);
      book.highlights.push(e);
    }
  }

  const books = [];
  for (const book of byBook.values()) {
    // fold each note under the highlight whose location range holds it
    for (const n of book.notes) {
      stats.notes++;
      let best = null, bestGap = Infinity;
      for (const h of book.highlights) {
        // A passage the clipping limit held back is never shown, and a note
        // folded under it would vanish with it. The note is the reader's own.
        if (h.limited) continue;
        if (n.loc == null || h.loc == null) continue;
        if (n.loc >= h.loc - 1 && n.loc <= h.locEnd + 1) {
          const gap = Math.abs((n.ts || 0) - (h.ts || 0));
          if (gap < bestGap) { best = h; bestGap = gap; }
        }
      }
      if (best) {
        if (!best.note) best.note = n.text;
        else if (!best.note.includes(n.text)) best.note += "\n" + n.text;
      } else {
        // a note with no passage under it still deserves a place
        book.highlights.push({ ...n, text: "", note: n.text });
      }
    }
    book.highlights.sort((a, b) =>
      (a.loc ?? Infinity) - (b.loc ?? Infinity) || (a.ts || 0) - (b.ts || 0));
    const highlights = book.highlights.map((h) => {
      if (h.limited) stats.limited++; else if (h.text) stats.highlights++;
      return {
        text: h.limited ? "" : clean(h.text), note: h.note || "",
        date: h.date, ts: h.ts, loc: h.loc, locEnd: h.locEnd, page: h.page,
        chapter: "", color: "", limited: !!h.limited,
      };
    });
    if (highlights.length) books.push({ title: book.title, author: book.author, highlights });
  }
  return { books, stats };
}

/** Does this text look like a My Clippings.txt? (Used by auto-detection.) */
export function looksLikeKindleClippings(text) {
  return /^={8,}[ \t]*\r?$/m.test(text) && /^\s*[-–—]\s*\S.*\d/m.test(text);
}
