/* Markwell web — the CSV a Kindle sends by e-mail.

   Every Kindle e-reader and Kindle app can mail a book's notebook to its
   owner ("Share" → "Send" / "Export notes"). The message carries a PDF and a
   CSV named "<title>-notebook.csv". No cable is involved, which matters now
   that recent Kindles no longer mount as a USB drive on a Mac.

   The file is a few preamble rows with one cell each, then a four-column table:

       "Your Kindle Notes For:",,,
       "PRIDE AND PREJUDICE",,,
       "by Jane Austen",,,
       "Free Kindle instant preview:",,,
       "https://a.co/…",,,
       "----------------------------------------------",,,
       ,,,
       "Annotation Type","Location","Starred?","Annotation"
       "Highlight (Yellow)","Location 21","","It is a truth universally acknowledged…"
       "Note","Location 21","*","the most quoted opening in English"

   The wording follows the account's language, so the table is found by its
   SHAPE (a full four-cell row after single-cell rows), never by its English
   words; entry types reuse the keyword lists that read My Clippings.txt. */

import { clean, cleanKeepBreaks, prettyAuthor } from "../util.js";
import { entryType, PAGE_WORD } from "./kindle-clippings.js";

const filled = (row) => row.filter((c) => clean(c)).length;

/** Index of the table's header row, or -1 when this is some other CSV. */
export function kindleNotesHeaderRow(rows) {
  const limit = Math.min(rows.length, 14);
  for (let i = 3; i < limit; i++) {
    if (rows[i].length === 4 && filled(rows[i]) === 4) {
      const before = rows.slice(0, i);
      const lonely = before.every((r) => filled(r) <= 1 && !clean(r[1]) && !clean(r[2]) && !clean(r[3]));
      return lonely && filled(rows[1] || []) === 1 ? i : -1;
    }
    if (filled(rows[i]) > 1) return -1;
  }
  return -1;
}

const BY = /^(by|von|de|par|di|por|door|av|af|作者[:：]?|著者[:：]?|저자[:：]?)\s*/i;

/**
 * @param {string[][]} rows — the parsed CSV
 * @returns {{books: Array, stats: object}}
 */
export function parseKindleNotesCsv(rows) {
  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const head = kindleNotesHeaderRow(rows);
  if (head < 0) return { books: [], stats };
  const title = clean(rows[1][0]);
  const authorRaw = clean((rows[2] || [])[0]);
  // The third row is the author line only when it is not already the
  // "instant preview" caption (personal documents have no author).
  const author = /:\s*$|^https?:/.test(authorRaw) ? "" : prettyAuthor(authorRaw.replace(BY, ""));

  const highlights = [];
  let last = null;
  rows.slice(head + 1).forEach((row) => {
    const kind = clean(row[0]);
    const where = clean(row[1]);
    const body = cleanKeepBreaks(row[3]);
    if (!kind && !body) return;
    stats.entries++;
    const type = entryType(kind.toLowerCase(), !!body);
    if (type === "bookmark") { stats.bookmarks++; return; }
    if (!body) { stats.skipped++; return; }
    const n = ((/\d[\d.,]*/.exec(where) || [])[0] || "").replace(/[.,]/g, "");
    const isPage = PAGE_WORD.test(where);
    // "Location 21" is a real Kindle location; a page-numbered book gives
    // pages only, and then the file's own (reading) order is kept as is.
    const loc = !isPage && n ? Number(n) : null;
    const starred = !!clean(row[2]);
    if (type === "note") {
      stats.notes++;
      // a note follows the passage it was written on
      if (last && last.where === where && !last.item.note) { last.item.note = body; if (starred) last.item.fav = true; return; }
      highlights.push({ text: "", note: body, date: "", ts: 0, loc, locEnd: loc,
        page: isPage && n ? n : "", chapter: "", color: "", fav: starred, limited: false });
      last = null;
      return;
    }
    stats.highlights++;
    const color = (/\(([^)]+)\)/.exec(kind) || [])[1] || "";
    const item = {
      text: clean(body), note: "", date: "", ts: 0, loc, locEnd: loc,
      page: isPage && n ? n : "", chapter: "", color: color.toLowerCase(), fav: starred, limited: false,
    };
    highlights.push(item);
    last = { where, item };
  });
  return { books: highlights.length ? [{ title: title || "—", author, highlights }] : [], stats };
}
