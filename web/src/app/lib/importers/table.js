/* Markwell web — highlights from a table (CSV) or from Markwell's own JSON.

   CSV: there is no standard, so columns are matched by what their headers
   mean, in any order and any of the languages people actually keep such
   sheets in. That one mapping reads:
     * a Readwise export   (Highlight, Book Title, Book Author, Note, Location, Highlighted at …)
     * the Markwell desktop app's highlights.csv (title, author, text, note, date …)
     * a spreadsheet someone has been keeping by hand (Quote / Book / Author / Page)

   JSON: the documented `markwell/1` schema written by the desktop app
   (README → "JSON format"), and this web app's own backup file — a superset
   of it. Unknown fields are ignored, as the schema contract requires. */

import { parseCsv } from "../csv.js";
import { clean, cleanKeepBreaks, prettyAuthor } from "../util.js";
import { readDate } from "../dates.js";

const HEADERS = {
  text: ["highlight", "text", "quote", "passage", "content", "excerpt", "zitat", "citation",
    "markierung", "surlignement", "ハイライト", "引用", "本文", "劃線", "畫線", "金句", "書摘", "하이라이트", "문장", "구절"],
  title: ["book title", "title", "book", "titel", "buch", "titre", "livre", "書名", "书名", "タイトル", "本", "제목", "책"],
  author: ["book author", "author", "authors", "autor", "auteur", "作者", "著者", "저자", "지은이"],
  note: ["note", "notes", "annotation", "comment", "notiz", "anmerkung", "commentaire", "筆記", "笔记", "メモ", "感想", "메모"],
  date: ["highlighted at", "date", "created", "created at", "added", "datum", "日期", "日付", "날짜"],
  page: ["page", "seite", "頁", "页", "ページ", "쪽", "페이지"],
  location: ["location", "loc", "position", "位置"],
  chapter: ["chapter", "kapitel", "chapitre", "章", "章節", "챕터"],
  color: ["color", "colour", "farbe", "couleur"],
  favorite: ["favorite", "favourite", "starred", "fav"],
  locType: ["location type"],
  chapterIndex: ["chapter_index"],
  tags: ["tags"],
};

function mapHeaders(header) {
  const map = {};
  const lowered = header.map((h) => clean(h).toLowerCase());
  for (const [field, names] of Object.entries(HEADERS)) {
    // exact match first, so "Book Title" wins over a looser "title" elsewhere
    let idx = -1;
    for (const name of names) { idx = lowered.indexOf(name); if (idx >= 0) break; }
    if (idx >= 0) map[field] = idx;
  }
  return map;
}

const emptyStats = () => ({ entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 });

/**
 * @param {string} text — CSV file contents
 * @returns {{books: Array, stats: object}}
 * @throws {Error} with code "no_text_column" when no column holds the highlight
 */
export function parseHighlightsCsv(text) {
  const rows = parseCsv(text);
  const stats = emptyStats();
  if (rows.length < 2) return { books: [], stats };
  const map = mapHeaders(rows[0]);
  if (map.text === undefined) {
    const err = new Error("CSV has no highlight/text column");
    err.code = "no_text_column";
    throw err;
  }
  const byBook = new Map();
  const cell = (row, field) => (map[field] === undefined ? "" : row[map[field]] || "");
  for (const row of rows.slice(1)) {
    const textCell = clean(cell(row, "text"));
    const note = cleanKeepBreaks(cell(row, "note"));
    if (!textCell && !note) { stats.skipped++; continue; }
    stats.entries++;
    if (textCell) stats.highlights++;
    if (note) stats.notes++;
    const title = clean(cell(row, "title")) || "—";
    const author = prettyAuthor(cell(row, "author"));
    const key = title + "\u0000" + author;
    let book = byBook.get(key);
    if (!book) { book = { title, author, highlights: [] }; byBook.set(key, book); }
    const stamp = readDate(cell(row, "date"));
    const locRaw = clean(cell(row, "location"));
    const isPage = /page/i.test(cell(row, "locType"));
    const locNum = /^\d+$/.test(locRaw) ? Number(locRaw) : null;
    const chapIdx = Number(cell(row, "chapterIndex")) || 0;
    book.highlights.push({
      text: textCell, note, date: stamp.date, ts: stamp.ts,
      loc: locNum, locEnd: locNum,
      page: clean(cell(row, "page")) || (isPage ? locRaw : ""),
      chapter: clean(cell(row, "chapter")), chapterIndex: chapIdx,
      color: clean(cell(row, "color")).toLowerCase(),
      fav: /^(1|true|yes|y|x|★)$/i.test(clean(cell(row, "favorite"))) ||
        /\bfavorite\b/i.test(cell(row, "tags")),
      limited: false,
    });
  }
  return { books: Array.from(byBook.values()), stats };
}

/* Looked-up words in a backup. The file may have been edited by hand, so only
   entries that still name a word are kept, and every field as plain text. */
function readVocab(list) {
  const text = (x) => (typeof x === "string" ? clean(x) : "");
  const out = [];
  for (const v of list) {
    if (!v || typeof v !== "object") continue;
    const word = text(v.word);
    if (!word) continue;
    const date = typeof v.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v.date : "";
    const ts = Number(v.ts);
    out.push({
      word, stem: text(v.stem) || word, lang: text(v.lang), usage: text(v.usage),
      book: text(v.book), author: text(v.author), date,
      ts: Number.isFinite(ts) && ts > 0 ? ts : (date ? new Date(date + "T12:00:00").getTime() : 0),
      mastered: !!v.mastered,
    });
  }
  return out;
}

/**
 * @param {string|object} input — JSON text or an already-parsed document
 * @returns {{books: Array, stats: object, vocab?: Array}}
 */
export function parseMarkwellJson(input) {
  const doc = typeof input === "string" ? JSON.parse(input) : input;
  const stats = emptyStats();
  if (!doc || !Array.isArray(doc.books)) {
    const err = new Error("Not a Markwell JSON document");
    err.code = "not_markwell_json";
    throw err;
  }
  const books = [];
  for (const b of doc.books) {
    if (!b || !Array.isArray(b.highlights)) continue;
    const highlights = [];
    b.highlights.forEach((h, i) => {
      if (!h) return;
      const text = clean(h.text), note = cleanKeepBreaks(h.note);
      if (!text && !note) return;
      stats.entries++;
      if (text) stats.highlights++;
      if (note) stats.notes++;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(h.date || "") ? h.date : "";
      highlights.push({
        text, note, date,
        ts: Number(h.ts) || (date ? new Date(date + "T12:00:00").getTime() : 0),
        loc: Number.isFinite(h.loc) ? h.loc : i + 1,
        locEnd: Number.isFinite(h.locEnd) ? h.locEnd : (Number.isFinite(h.loc) ? h.loc : i + 1),
        page: h.page ? String(h.page) : "",
        chapter: clean(h.chapter), chapterIndex: Number(h.chapter_index) || 0,
        color: clean(h.color), fav: !!h.fav, limited: !!h.limited,
        source: typeof h.source === "string" ? h.source : undefined,
      });
    });
    if (highlights.length) {
      books.push({ title: clean(b.title) || "—", author: clean(b.author), highlights });
    }
  }
  const out = { books, stats };
  if (Array.isArray(doc.vocab)) out.vocab = readVocab(doc.vocab);
  return out;
}

export function looksLikeMarkwellJson(text) {
  return /^\s*\{/.test(text) && /"books"\s*:/.test(text.slice(0, 4000) + text.slice(-200));
}

export function looksLikeCsv(text) {
  const first = text.slice(0, 2000).split(/\r?\n/)[0] || "";
  return /[,;\t]/.test(first) && !/^\s*[{<]/.test(first);
}
