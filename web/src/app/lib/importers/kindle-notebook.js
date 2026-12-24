/* Markwell web — the Kindle app's "Export notebook" file.

   On a phone or tablet there is no My Clippings.txt. Instead the Kindle app
   (and read.amazon.com) can e-mail one book's notebook as an HTML file:

       <div class="bookTitle">Walden</div>
       <div class="authors">Thoreau, Henry David</div>
       <div class="sectionHeading">Economy</div>
       <div class="noteHeading">Highlight (<span class="highlight_yellow">yellow</span>) - Page 5 · Location 62</div>
       <div class="noteText">The mass of men lead lives of quiet desperation.</div>
       <div class="noteHeading">Note - Page 5 · Location 62</div>
       <div class="noteText">Still true.</div>

   Amazon's markup is famously careless (some app versions open an <h3> and
   close it with </div>), so this does not parse the HTML as a tree. It finds
   each tagged block by its class name and takes everything up to the next
   tagged block as its content. The heading words are in the app's language;
   as with My Clippings, one keyword decides the type. */

import { clean, cleanKeepBreaks, prettyAuthor } from "../util.js";

const BLOCK = /<[a-z0-9]+[^>]*class=["']?(bookTitle|authors|sectionHeading|noteHeading|noteText)["']?[^>]*>/gi;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      try { return String.fromCodePoint(n); } catch (_) { return all; }
    }
    const v = ENTITIES[code.toLowerCase()];
    return v === undefined ? all : v;
  });
}

function textOf(html, keepBreaks) {
  const noTags = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h\d)>/gi, "\n")
    .replace(/<[^>]*>/g, "");
  const decoded = decodeEntities(noTags);
  return keepBreaks ? cleanKeepBreaks(decoded) : clean(decoded);
}

const NOTE_WORD = /\bnote\b|notiz|\bnota\b|notitie|メモ|笔记|筆記|заметк/i;
const BOOKMARK_WORD = /bookmark|lesezeichen|signet|marcador|segnalibro|bladwijzer|ブックマーク|书签|書籤|закладк/i;

function headingInfo(raw) {
  const color = (/highlight_([a-z]+)/i.exec(raw) || [])[1] || "";
  const label = textOf(raw, false);
  // "Highlight (yellow) - Chapter 2 > Page 5 · Location 62": type is the part
  // before the dash; positions are the numbers after it, location last.
  const dash = label.search(/\s[-–—]\s/);
  const head = dash >= 0 ? label.slice(0, dash) : label;
  const tail = dash >= 0 ? label.slice(dash + 3) : "";
  let type = "highlight";
  if (BOOKMARK_WORD.test(head)) type = "bookmark";
  else if (NOTE_WORD.test(head)) type = "note";
  const nums = (tail.match(/\d+/g) || []).map(Number);
  const loc = nums.length ? nums[nums.length - 1] : null;
  const page = nums.length > 1 ? String(nums[nums.length - 2]) : "";
  return { type, color: color.toLowerCase(), loc, page };
}

/**
 * @param {string} html — the exported notebook file
 * @returns {{books: Array, stats: object}}
 */
export function parseKindleNotebook(html) {
  const src = String(html || "");
  const marks = [];
  BLOCK.lastIndex = 0;
  let m;
  while ((m = BLOCK.exec(src))) marks.push({ kind: m[1], start: m.index, bodyStart: m.index + m[0].length });
  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const books = [];
  let book = null, chapter = "", pending = null;

  for (let i = 0; i < marks.length; i++) {
    const mk = marks[i];
    const end = i + 1 < marks.length ? marks[i + 1].start : src.length;
    // A block ends at its first closing block tag — whichever tag that is
    // (see the note on mismatched markup above) — or at the next tagged block.
    let body = src.slice(mk.bodyStart, end);
    const close = body.search(/<\/(div|h\d|p)>/i);
    if (close >= 0) body = body.slice(0, close);
    if (mk.kind === "bookTitle") {
      book = { title: textOf(body, false), author: "", highlights: [] };
      books.push(book); chapter = ""; pending = null;
    } else if (mk.kind === "authors") {
      if (book) book.author = prettyAuthor(textOf(body, false));
    } else if (mk.kind === "sectionHeading") {
      chapter = textOf(body, false);
    } else if (mk.kind === "noteHeading") {
      pending = headingInfo(body);
    } else if (mk.kind === "noteText" && pending) {
      if (!book) { book = { title: "", author: "", highlights: [] }; books.push(book); }
      stats.entries++;
      const text = textOf(body, pending.type === "note");
      if (pending.type === "bookmark" || !text) {
        if (pending.type === "bookmark") stats.bookmarks++; else stats.skipped++;
      } else if (pending.type === "note") {
        stats.notes++;
        // the app lists a note directly after the passage it annotates
        const last = book.highlights[book.highlights.length - 1];
        if (last && last.text && !last.note && (last.loc === pending.loc || pending.loc == null)) {
          last.note = text;
        } else {
          book.highlights.push({ text: "", note: text, date: "", ts: 0, loc: pending.loc,
            locEnd: pending.loc, page: pending.page, chapter, color: "", limited: false });
        }
      } else {
        stats.highlights++;
        book.highlights.push({ text, note: "", date: "", ts: 0, loc: pending.loc,
          locEnd: pending.loc, page: pending.page, chapter, color: pending.color, limited: false });
      }
      pending = null;
    }
  }
  return { books: books.filter((b) => b.title && b.highlights.length), stats };
}

export function looksLikeKindleNotebook(text) {
  return /class=["']?noteHeading/i.test(text) && /class=["']?noteText/i.test(text);
}
