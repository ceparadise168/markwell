/* Markwell web — one front door for every file a reader might drop.

   Nobody should have to say what kind of file they are holding. Each file is
   recognised by what is inside it (never by its name, which people rename):
   a SQLite header leads to the database readers, anything else is decoded as
   text and offered to each text format's own "does this look like mine?" check.

   The SQLite engine (sql.js, ~700 KB of WebAssembly) is injected as
   `openSqlite` so that it is only downloaded when a database is actually
   dropped, and so the tests can run the same code under Node. */

import { decodeText } from "../util.js";
import { parseKindleClippings, looksLikeKindleClippings } from "./kindle-clippings.js";
import { parseKindleNotebook, looksLikeKindleNotebook } from "./kindle-notebook.js";
import { parseTolinoNotes, looksLikeTolinoNotes } from "./tolino.js";
import { parseHighlightsCsv, parseMarkwellJson, looksLikeMarkwellJson, looksLikeCsv } from "./table.js";
import { parseKindleNotesCsv, kindleNotesHeaderRow } from "./kindle-email.js";
import { parseCsv } from "../csv.js";
import { parseKoboDatabase, isKoboDatabase, UnsupportedKoboSchema } from "./kobo.js";
import {
  isKindleVocabDatabase, parseKindleVocab, isAppleAnnotationDatabase,
  isAppleLibraryDatabase, readAppleLibrary, parseAppleAnnotations,
} from "./sqlite-extra.js";

const SQLITE_MAGIC = "SQLite format 3\u0000";

export function isSqlite(bytes) {
  if (bytes.length < 16) return false;
  for (let i = 0; i < 16; i++) if (bytes[i] !== SQLITE_MAGIC.charCodeAt(i)) return false;
  return true;
}

/* A database last written in WAL mode (Apple Books always is) cannot be
   opened by an engine without shared memory. Bytes 18 and 19 of the header
   are the read/write format versions; 2 means WAL, 1 means the classic
   rollback journal. Flipping them — on our in-memory copy only — makes the
   file readable. Whatever was still waiting in a separate -wal file is not in
   this file, which is why the guides say to quit the reading app first. */
function withoutWal(bytes) {
  if (bytes[18] !== 2 && bytes[19] !== 2) return bytes;
  const copy = new Uint8Array(bytes);
  copy[18] = 1; copy[19] = 1;
  return copy;
}

/**
 * Read every dropped file and say what each one was.
 * @param {Array<{name: string, bytes: Uint8Array}>} files
 * @param {{openSqlite?: (bytes: Uint8Array) => Promise<{db: object, close: () => void}>}} deps
 * @returns {Promise<Array<{name, kind, source, books, vocab, stats, error, hint}>>}
 *   kind: kindle | kindle-notebook | kindle-email | kobo | tolino | apple | vocab | csv | json | unknown
 *   error: a stable code the UI translates (never a raw exception message)
 */
export async function readFiles(files, deps = {}) {
  const results = [];
  const appleTitles = new Map();
  const appleAnnotationJobs = [];
  const opened = [];

  const openDb = async (bytes) => {
    if (!deps.openSqlite) { const e = new Error("no sqlite engine"); e.code = "sqlite_unavailable"; throw e; }
    const handle = await deps.openSqlite(withoutWal(bytes));
    opened.push(handle);
    return handle.db;
  };

  for (const file of files) {
    const base = { name: file.name, kind: "unknown", source: "", books: [], vocab: [], stats: null, error: "", hint: "" };
    try {
      if (isSqlite(file.bytes)) {
        const db = await openDb(file.bytes);
        if (isKoboDatabase(db)) {
          const r = parseKoboDatabase(db);
          results.push({ ...base, kind: "kobo", source: "kobo", books: r.books, stats: r.stats });
        } else if (isKindleVocabDatabase(db)) {
          const r = parseKindleVocab(db);
          results.push({ ...base, kind: "vocab", source: "kindle", vocab: r.vocab });
        } else if (isAppleLibraryDatabase(db)) {
          for (const [k, v] of readAppleLibrary(db)) appleTitles.set(k, v);
          results.push({ ...base, kind: "apple-library", source: "apple" });
        } else if (isAppleAnnotationDatabase(db)) {
          const slot = { ...base, kind: "apple", source: "apple" };
          results.push(slot);
          appleAnnotationJobs.push({ db, slot });
        } else {
          results.push({ ...base, error: "unknown_database" });
        }
        continue;
      }
      const text = decodeText(file.bytes);
      if (looksLikeKindleClippings(text)) {
        const r = parseKindleClippings(text);
        results.push({ ...base, kind: "kindle", source: "kindle", books: r.books, stats: r.stats });
      } else if (looksLikeKindleNotebook(text)) {
        const r = parseKindleNotebook(text);
        results.push({ ...base, kind: "kindle-notebook", source: "kindle", books: r.books, stats: r.stats });
      } else if (looksLikeTolinoNotes(text)) {
        const r = parseTolinoNotes(text);
        results.push({ ...base, kind: "tolino", source: "tolino", books: r.books, stats: r.stats });
      } else if (looksLikeMarkwellJson(text)) {
        const r = parseMarkwellJson(text);
        results.push({ ...base, kind: "json", source: "markwell", books: r.books, vocab: r.vocab || [], stats: r.stats });
      } else if (looksLikeCsv(text)) {
        const rows = parseCsv(text);
        if (kindleNotesHeaderRow(rows) >= 0) {
          const r = parseKindleNotesCsv(rows);
          results.push({ ...base, kind: "kindle-email", source: "kindle", books: r.books, stats: r.stats });
        } else {
          const r = parseHighlightsCsv(text);
          results.push({ ...base, kind: "csv", source: "csv", books: r.books, stats: r.stats });
        }
      } else {
        results.push({ ...base, error: "unknown_format" });
      }
    } catch (e) {
      let code = "unreadable";
      if (e instanceof UnsupportedKoboSchema) code = "kobo_schema";
      else if (e && e.code) code = e.code;
      results.push({ ...base, error: code });
    }
  }

  // Apple Books: highlights are named only once every library file has been seen.
  for (const job of appleAnnotationJobs) {
    try {
      const r = parseAppleAnnotations(job.db, appleTitles);
      job.slot.books = r.books; job.slot.stats = r.stats;
      if (r.missingTitles) job.slot.hint = "apple_needs_library";
    } catch (_) { job.slot.error = "unreadable"; }
  }
  for (const h of opened) { try { h.close(); } catch (_) { /* already closed */ } }

  // A library file on its own teaches nothing; say what else is needed.
  for (const r of results) {
    if (r.kind === "apple-library" && !appleAnnotationJobs.length) r.hint = "apple_needs_annotations";
    // Looked-up words count: a backup may hold those and no highlight at all.
    if (!r.error && r.kind !== "apple-library" && !r.books.length && !r.vocab.length) r.error = "empty";
  }
  return results;
}
