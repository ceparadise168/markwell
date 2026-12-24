/* Markwell web — two more SQLite files readers ask about.

   1. Kindle Vocabulary Builder — system/vocabulary/vocab.db
      Every word looked up on a Kindle is logged with the sentence it was
      found in. For someone reading in a second language that file is a
      ready-made deck of flashcards in context:
        WORDS     (id, word, stem, lang, category, timestamp)   category 100 = mastered
        LOOKUPS   (word_key → WORDS.id, book_key → BOOK_INFO.id, usage, timestamp)
        BOOK_INFO (id, title, authors)

   2. Apple Books on a Mac — two files under
      ~/Library/Containers/com.apple.iBooksX/Data/Documents/
        AEAnnotation/AEAnnotation…sqlite  (table ZAEANNOTATION — the highlights)
        BKLibrary/BKLibrary…sqlite        (table ZBKLIBRARYASSET — titles and authors)
      The highlights file only knows a book by its asset id, so both files are
      read together; given only the first, books are listed by id and the
      reader is told which second file supplies the names. */

import { clean, cleanKeepBreaks, isoDate, prettyAuthor } from "../util.js";

function tableColumns(db, table) {
  const out = new Set();
  let res;
  try { res = db.exec(`PRAGMA table_info(${table})`); } catch (_) { return out; }
  if (res.length) for (const row of res[0].values) out.add(String(row[1]));
  return out;
}

function rowsOf(db, sql) {
  const res = db.exec(sql);
  if (!res.length) return [];
  const cols = res[0].columns;
  return res[0].values.map((v) => Object.fromEntries(cols.map((c, i) => [c, v[i]])));
}

/* ---------- Kindle Vocabulary Builder ---------- */

export function isKindleVocabDatabase(db) {
  return tableColumns(db, "WORDS").has("stem") && tableColumns(db, "LOOKUPS").has("usage");
}

/** @returns {{vocab: Array<{word,stem,lang,usage,book,author,date,ts,mastered}>}} */
export function parseKindleVocab(db) {
  const rows = rowsOf(db, `
    SELECT w.word AS word, w.stem AS stem, w.lang AS lang, w.category AS category,
           l.usage AS usage, l.timestamp AS ts, b.title AS title, b.authors AS authors
    FROM LOOKUPS l
    JOIN WORDS w ON l.word_key = w.id
    LEFT JOIN BOOK_INFO b ON l.book_key = b.id
    ORDER BY l.timestamp`);
  const vocab = rows.map((r) => {
    const ts = Number(r.ts) || 0;
    return {
      word: clean(r.word), stem: clean(r.stem) || clean(r.word),
      lang: clean(r.lang), usage: clean(r.usage),
      book: clean(r.title), author: prettyAuthor(r.authors),
      date: ts ? isoDate(ts) : "", ts, mastered: Number(r.category) === 100,
    };
  }).filter((v) => v.word);
  return { vocab };
}

/* ---------- Apple Books ---------- */

const APPLE_EPOCH = Date.UTC(2001, 0, 1);   // Core Data counts seconds from here
const APPLE_COLORS = { 1: "green", 2: "blue", 3: "yellow", 4: "pink", 5: "purple" };

export function isAppleAnnotationDatabase(db) {
  return tableColumns(db, "ZAEANNOTATION").has("ZANNOTATIONSELECTEDTEXT");
}

export function isAppleLibraryDatabase(db) {
  return tableColumns(db, "ZBKLIBRARYASSET").has("ZASSETID");
}

/** asset id → {title, author}, from the BKLibrary file */
export function readAppleLibrary(db) {
  const map = new Map();
  for (const r of rowsOf(db, "SELECT ZASSETID AS id, ZTITLE AS title, ZAUTHOR AS author FROM ZBKLIBRARYASSET")) {
    if (r.id) map.set(String(r.id), { title: clean(r.title), author: clean(r.author) });
  }
  return map;
}

/**
 * @param {object} db — the AEAnnotation database
 * @param {Map<string,{title:string,author:string}>} [titles] — from readAppleLibrary
 * @returns {{books: Array, stats: object, missingTitles: number}}
 */
export function parseAppleAnnotations(db, titles = new Map()) {
  const cols = tableColumns(db, "ZAEANNOTATION");
  const opt = (c) => (cols.has(c) ? c : "NULL");
  const rows = rowsOf(db, `
    SELECT ZANNOTATIONASSETID AS asset,
           ZANNOTATIONSELECTEDTEXT AS text,
           ${opt("ZANNOTATIONNOTE")} AS note,
           ${opt("ZANNOTATIONCREATIONDATE")} AS created,
           ${opt("ZANNOTATIONSTYLE")} AS style,
           ${opt("ZFUTUREPROOFING5")} AS chapter,
           ${opt("ZPLLOCATIONRANGESTART")} AS rangeStart,
           ${opt("ZANNOTATIONLOCATION")} AS cfi
    FROM ZAEANNOTATION
    WHERE ${cols.has("ZANNOTATIONDELETED") ? "COALESCE(ZANNOTATIONDELETED, 0) = 0 AND" : ""}
          ( (ZANNOTATIONSELECTEDTEXT IS NOT NULL AND TRIM(ZANNOTATIONSELECTEDTEXT) <> '')
            ${cols.has("ZANNOTATIONNOTE") ? "OR (ZANNOTATIONNOTE IS NOT NULL AND TRIM(ZANNOTATIONNOTE) <> '')" : ""} )`);
  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const byBook = new Map();
  let missingTitles = 0;
  for (const r of rows) {
    const id = String(r.asset || "");
    let book = byBook.get(id);
    if (!book) {
      const known = titles.get(id);
      if (!known) missingTitles++;
      book = { title: (known && known.title) || id || "—", author: (known && known.author) || "", highlights: [] };
      byBook.set(id, book);
    }
    const text = clean(r.text), note = cleanKeepBreaks(r.note);
    const ts = r.created != null ? APPLE_EPOCH + Number(r.created) * 1000 : 0;
    stats.entries++;
    if (text) stats.highlights++;
    if (note) stats.notes++;
    book.highlights.push({
      text, note, date: ts ? isoDate(ts) : "", ts,
      loc: null, locEnd: null, page: "", chapter: clean(r.chapter),
      color: APPLE_COLORS[r.style] || "", limited: false,
      _cfi: cfiKey(r.cfi), _range: Number(r.rangeStart) || 0,
    });
  }
  const books = [];
  for (const book of byBook.values()) {
    book.highlights.sort((a, b) => compareCfi(a._cfi, b._cfi) || a._range - b._range || a.ts - b.ts);
    book.highlights.forEach((h, i) => { h.loc = i + 1; h.locEnd = i + 1; delete h._cfi; delete h._range; });
    books.push(book);
  }
  return { books, stats, missingTitles };
}

/* An EPUB CFI such as epubcfi(/6/14[ch03]!/4/2/10,/1:0,/1:42) orders a
   passage in its book. Reduce it to the list of step numbers and compare
   element-wise; that is reading order to within a paragraph. */
function cfiKey(cfi) {
  if (!cfi) return null;
  const nums = String(cfi).replace(/\[[^\]]*\]/g, "").match(/\d+/g);
  return nums ? nums.map(Number) : null;
}

function compareCfi(a, b) {
  if (!a || !b) return 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
