/* Markwell web — tolino "notes.txt".

   tolino readers (Thalia, Hugendubel, Weltbild, and others across the
   German-speaking world) keep highlights in one text file in the device's
   root folder:

       Ender's Game (Card, Orson Scott)
       Markierung auf Seite 77: "The highlighted passage."
       Hinzugefügt am 20.08.2023 | 14:42

       -----------------------------------

   A note carries the reader's words first and the quoted passage after it:

       Notiz auf Seite 99: My thought about this.
       "The passage the note is attached to."

   As on a Kindle, the wording follows the device language (German, English,
   French, Spanish, Italian, Dutch). The type is read from one keyword, the
   page from the number before the first colon, and the date from the last
   line — English devices write month/day/year, all others day.month.year. */

import { clean, cleanKeepBreaks, splitTitleAuthor, prettyAuthor } from "../util.js";
import { readDate } from "../dates.js";

const DATE_LINE = /\d{1,2}[./]\d{1,2}[./]\d{2,4}\s*\|\s*\d{1,2}:\d{2}/;
const ENGLISH_DATE = /^(added|changed) on\b/i;

const BOOKMARK = /^(bookmark|lesezeichen|signet|segnalibro|bladwijzer|selecci[oó]n)\b/i;
const NOTE = /^(note|notiz|nota|notitie)\b/i;

/* Curly and angle quotes around the passage vary by firmware; trim one layer. */
function unquote(s) {
  let t = s.trim();
  t = t.replace(/^["“„«»]\s?/, "").replace(/\s?["”“«»]$/, "");
  return t.trim();
}

function parseBlock(block) {
  const lines = block.replace(/[^\S\n]/g, " ").split("\n").map((l) => l.trim());
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  if (lines.length < 3) return null;

  const dateIdx = lines.map((l) => DATE_LINE.test(l)).lastIndexOf(true);
  if (dateIdx < 2) return null;
  const dateLine = lines[dateIdx];
  const stamp = readDate(dateLine.replace("|", " "),
    { order: ENGLISH_DATE.test(dateLine) ? "mdy" : "dmy" });

  const { title, author } = splitTitleAuthor(lines[0]);
  const body = lines.slice(1, dateIdx).join("\n");

  // "<words> <page>[-<page>]: rest" — a few firmware versions omit the page
  // and the colon altogether ("Markierung"…"), so both shapes are accepted.
  let prefix = "", page = "", rest = body;
  const withPage = /^([^\n:"“„«]*?)\s(\d+)(?:-\d+)?:\s?([\s\S]*)$/.exec(body);
  if (withPage) { prefix = withPage[1]; page = withPage[2]; rest = withPage[3]; }
  else {
    const bare = /^([^\n:"“„«]*?)\s*(["“„«][\s\S]*)$/.exec(body);
    if (bare) { prefix = bare[1]; rest = bare[2]; }
  }

  if (BOOKMARK.test(prefix)) return { title, author, type: "bookmark" };

  let text = "", note = "";
  if (NOTE.test(prefix)) {
    // The passage is the last quoted paragraph; everything before is the note.
    const cut = rest.lastIndexOf('\n"') >= 0 ? rest.lastIndexOf('\n"')
      : Math.max(rest.lastIndexOf("\n“"), rest.lastIndexOf("\n„"), rest.lastIndexOf("\n«"));
    if (cut >= 0) { note = rest.slice(0, cut); text = rest.slice(cut + 1); }
    else note = rest;
  } else {
    text = rest;
  }
  return {
    title, author: prettyAuthor(author),
    type: NOTE.test(prefix) ? "note" : "highlight",
    text: clean(unquote(text)), note: cleanKeepBreaks(note),
    page, date: stamp.date, ts: stamp.ts,
  };
}

/**
 * @param {string} text — the decoded contents of notes.txt
 * @returns {{books: Array, stats: object}}
 */
export function parseTolinoNotes(text) {
  const blocks = String(text || "").replace(/\uFEFF/g, "").replace(/\r\n?/g, "\n")
    .split(/^\s*-{5,}\s*$/m);
  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const byBook = new Map();
  for (const raw of blocks) {
    if (!raw.trim()) continue;
    const e = parseBlock(raw);
    if (!e || !e.title) { stats.skipped++; continue; }
    stats.entries++;
    if (e.type === "bookmark") { stats.bookmarks++; continue; }
    if (!e.text && !e.note) { stats.skipped++; continue; }
    const key = e.title + "\u0000" + e.author;
    let book = byBook.get(key);
    if (!book) { book = { title: e.title, author: e.author, highlights: [], seen: new Map() }; byBook.set(key, book); }
    // "Changed on" rewrites the same passage: keep the latest version.
    const dupKey = e.text || e.note;
    if (book.seen.has(dupKey)) {
      book.highlights[book.seen.get(dupKey)] = e;
      stats.merged++;
    } else {
      book.seen.set(dupKey, book.highlights.length);
      book.highlights.push(e);
    }
  }
  const books = [];
  for (const book of byBook.values()) {
    const pageNum = (h) => (h.page ? Number(h.page) : Infinity);
    book.highlights.sort((a, b) => pageNum(a) - pageNum(b) || (a.ts || 0) - (b.ts || 0));
    books.push({
      title: book.title, author: book.author,
      highlights: book.highlights.map((h, i) => {
        if (h.text) stats.highlights++;
        if (h.note) stats.notes++;
        return { text: h.text, note: h.note, date: h.date, ts: h.ts,
          loc: h.page ? Number(h.page) : null, locEnd: h.page ? Number(h.page) : null,
          page: h.page, chapter: "", color: "", limited: false, order: i };
      }),
    });
  }
  return { books, stats };
}

export function looksLikeTolinoNotes(text) {
  return DATE_LINE.test(text) && /^\s*-{5,}\s*$/m.test(text) && !/^={8,}\s*$/m.test(text);
}
