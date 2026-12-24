/* Markwell web — a Kobo's KoboReader.sqlite, read in the browser.

   A Kobo keeps every highlight and note in one SQLite file, .kobo/KoboReader.sqlite.
   The desktop app reads it with Python's sqlite3 (markwell/reader.py — the one
   module that knows Kobo's schema). This is the same query, run through sql.js
   so the file never has to leave the tab it was dropped into.

   Two tables matter:
     Bookmark — one row per highlight / note / dogear (Text, Annotation,
                DateCreated, VolumeID = the book, ContentID = the chapter file)
     content  — one row per book (ContentType 6) and per chapter (ContentType 9,
                with VolumeIndex = position in the spine, and a Title)

   Schema drift is expected across a decade of firmware, so the query is built
   from the columns that actually exist (PRAGMA table_info) rather than assumed:
   a missing optional column degrades one feature instead of failing the read. */

import { clean, cleanKeepBreaks, isoDate } from "../util.js";

export class UnsupportedKoboSchema extends Error {}

function columns(db, table) {
  const out = new Set();
  let res;
  try { res = db.exec(`PRAGMA table_info(${table})`); } catch (_) { return out; }
  if (res.length) for (const row of res[0].values) out.add(String(row[1]));
  return out;
}

/* Kobo stores DateCreated as UTC, with or without a trailing Z. */
function koboStamp(created) {
  if (!created) return { date: "", ts: 0 };
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})/.exec(String(created));
  if (!m) return { date: "", ts: 0 };
  const ts = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  return { date: isoDate(ts), ts };
}

/* A book that was removed from the device leaves its highlights behind with
   no row in `content`. Its VolumeID is the file path — make a title of that. */
function titleFromVolumeId(vid) {
  const s = String(vid || "");
  const base = decodeURIComponentSafe(s.split(/[\\/]/).pop() || s);
  return base.replace(/\.(kepub\.epub|epub|pdf|mobi|cbz|txt)$/i, "").replace(/[_]+/g, " ").trim() || s;
}

function decodeURIComponentSafe(s) {
  try { return decodeURIComponent(s); } catch (_) { return s; }
}

/* Chapter rows are sometimes titled with their file name; that is not a
   chapter title a reader would recognise. */
function niceChapter(title) {
  const t = clean(title);
  if (!t || /\.(x?html?|xml)$/i.test(t) || /^[\w-]+\/[\w./-]+$/.test(t)) return "";
  return t;
}

const KOBO_COLORS = { 0: "yellow", 1: "pink", 2: "blue", 3: "green" };

/**
 * @param {object} db — an open sql.js Database
 * @returns {{books: Array, stats: object}}
 */
export function parseKoboDatabase(db) {
  const bm = columns(db, "Bookmark");
  const ct = columns(db, "content");
  for (const need of ["VolumeID", "Text", "ContentID"]) {
    if (!bm.has(need)) throw new UnsupportedKoboSchema(`Bookmark.${need}`);
  }
  for (const need of ["ContentID", "Title"]) {
    if (!ct.has(need)) throw new UnsupportedKoboSchema(`content.${need}`);
  }
  const opt = (set, col, expr, fallback = "NULL") => (set.has(col) ? expr : fallback);
  const chapRow = (col) => (ct.has("ContentType") && ct.has(col)
    ? `(SELECT MIN(ch.${col}) FROM content ch WHERE ch.ContentID = b.ContentID AND ch.ContentType = 9)`
    : "NULL");
  const chapIndex = chapRow("VolumeIndex");
  const hidden = bm.has("Hidden")
    ? "COALESCE(b.Hidden, 0) NOT IN (1, '1', 'true', 'TRUE') AND " : "";

  const sql = `
    SELECT b.VolumeID AS vid,
           c.Title AS title,
           ${opt(ct, "Attribution", "c.Attribution")} AS author,
           b.Text AS text,
           ${opt(bm, "Annotation", "b.Annotation")} AS note,
           ${opt(bm, "DateCreated", "b.DateCreated")} AS created,
           b.ContentID AS chap,
           ${chapRow("Title")} AS chapTitle,
           ${opt(bm, "Color", "b.Color")} AS color
    FROM Bookmark b
    LEFT JOIN content c ON b.VolumeID = c.ContentID
    WHERE ${hidden}
          ( (b.Text IS NOT NULL AND TRIM(b.Text) <> '')
            ${bm.has("Annotation") ? "OR (b.Annotation IS NOT NULL AND TRIM(b.Annotation) <> '')" : ""} )
    ORDER BY b.VolumeID,
             CASE WHEN ${chapIndex} IS NULL THEN 1 ELSE 0 END,
             ${chapIndex},
             b.ContentID
             ${bm.has("ChapterProgress") ? ", b.ChapterProgress" : ""}
             ${bm.has("StartOffset") ? ", b.StartOffset" : ""}`;

  let res;
  try { res = db.exec(sql); } catch (e) { throw new UnsupportedKoboSchema(String(e && e.message || e)); }

  const stats = { entries: 0, highlights: 0, notes: 0, bookmarks: 0, merged: 0, limited: 0, skipped: 0 };
  const books = new Map();
  if (res.length) {
    const cols = res[0].columns;
    const ix = Object.fromEntries(cols.map((c, i) => [c, i]));
    let order = 0, prevVid = null, prevChap = null, chapN = 0;
    for (const row of res[0].values) {
      const vid = row[ix.vid];
      if (vid !== prevVid) { prevVid = vid; prevChap = null; chapN = 0; order = 0; }
      if (row[ix.chap] !== prevChap) { prevChap = row[ix.chap]; chapN++; }
      let book = books.get(vid);
      if (!book) {
        book = {
          title: clean(row[ix.title]) || titleFromVolumeId(vid),
          author: clean(row[ix.author]),
          highlights: [],
        };
        books.set(vid, book);
      }
      const text = clean(row[ix.text]);
      const note = cleanKeepBreaks(row[ix.note]);
      const stamp = koboStamp(row[ix.created]);
      stats.entries++;
      if (text) stats.highlights++;
      if (note) stats.notes++;
      book.highlights.push({
        text, note, date: stamp.date, ts: stamp.ts,
        // Kobo has no numeric "location"; the reading-order rank stands in
        loc: ++order, locEnd: order, page: "",
        chapter: niceChapter(row[ix.chapTitle]), chapterIndex: chapN,
        color: KOBO_COLORS[row[ix.color]] || "", limited: false,
      });
    }
  }
  return { books: Array.from(books.values()), stats };
}

export function isKoboDatabase(db) {
  const bm = columns(db, "Bookmark");
  return bm.has("VolumeID") && bm.has("Text");
}
