/* Markwell web — the library: every book and highlight a reader has brought in.

   One plain object, saved whole (store.js) and exported whole (JSON backup):

     { version: 1,
       books: [{ id, title, author, sources: ["kindle"], added,
                 highlights: [{ id, text, note, date, ts, loc, locEnd, page,
                                chapter, chapterIndex, color, source, fav, limited }] }],
       vocab: [{ id, word, stem, lang, usage, book, author, date, ts, mastered }] }

   Ids are derived from content, not from position, so importing the same file
   again — next month, with forty new highlights at the end — adds exactly the
   forty new ones and keeps every favourite the reader has marked since. */

import { hash, matchKey, titleKey, textKey, clean, today } from "./util.js";

export const LIBRARY_VERSION = 1;

export function emptyLibrary() {
  return { version: LIBRARY_VERSION, books: [], vocab: [] };
}

/* A book is matched loosely (letters and digits, and the "+" and "#" that
   tell C from C++ from C#), because shops and devices spell one title in
   many ways. What a reader marked inside it is matched closely: every sign
   of the passage counts, so two passages are only ever taken for one when a
   reader would call them the same text. */

export function bookId(title, author) {
  return "b" + hash(titleKey(title) + "|" + matchKey(author));
}

/** What tells one entry of a book from the others. */
function highlightKey(h) {
  const text = textKey(h.text);
  if (text) return "t" + text;
  // A note with no passage is identified by the note itself.
  const note = textKey(h.note);
  if (note) return "n" + note;
  // Nothing to read at all: a passage a publisher's clipping limit held back.
  // Where it sits in the book is the only thing that tells it from the next.
  if (h.loc != null) return "@" + h.loc + "-" + (h.locEnd ?? h.loc);
  return h.page ? "@p" + h.page : "@t" + (h.ts || 0);
}

export function highlightId(bId, h) {
  return "h" + hash(bId + "|" + highlightKey(h));
}

export function vocabId(v) {
  // The same word looked up in two sentences is two cards, even when the
  // sentences differ by nothing but a question mark.
  return "v" + hash(matchKey(v.stem || v.word) + "|" + textKey(v.usage) + "|" + matchKey(v.book));
}

function orderHighlights(list) {
  // Reading order: chapter (when the source knows it), then position, then time.
  list.sort((a, b) =>
    (a.chapterIndex || 0) - (b.chapterIndex || 0) ||
    (a.loc ?? Infinity) - (b.loc ?? Infinity) ||
    (a.ts || 0) - (b.ts || 0));
}

/* A note is never overwritten, and a note written since is never left
   behind. A reader who adds a second note on the device and imports the file
   again gets that note under the first; one who restores a backup over the
   library it came from gets nothing twice. Lines are compared, because a
   Kindle lists every note of a passage and the importer joins them. */
function withNewNotes(mine, incoming) {
  if (!textKey(incoming)) return mine || "";      // nothing in it that can be read
  if (!mine) return incoming;
  const have = new Set(mine.split("\n").map(textKey));
  const fresh = [];
  for (const line of incoming.split("\n")) {
    const key = textKey(line);
    if (!key || have.has(key)) continue;
    have.add(key);
    fresh.push(line.trim());
  }
  return fresh.length ? mine + "\n" + fresh.join("\n") : mine;
}

/**
 * Merge freshly imported books into the library, in place.
 * @returns {{newBooks: number, newHighlights: number, newWithNote: number, updated: number, newNotes: number, total: number}}
 *   `newWithNote` counts the new highlights that carry a note. `updated`
 *   counts highlights that were here already and gained something, and
 *   `newNotes` those among them that gained a note.
 */
export function mergeBooks(library, books, source) {
  const index = new Map(library.books.map((b) => [b.id, b]));
  const report = { newBooks: 0, newHighlights: 0, newWithNote: 0, updated: 0, newNotes: 0, total: 0 };
  for (const incoming of books) {
    const title = clean(incoming.title) || "—";
    const author = clean(incoming.author);
    const id = bookId(title, author);
    let book = index.get(id);
    if (!book) {
      book = { id, title, author, sources: [], added: today(), highlights: [] };
      library.books.push(book);
      index.set(id, book);
      report.newBooks++;
    }
    const known = new Map(book.highlights.map((h) => [h.id, h]));
    for (const h of incoming.highlights) {
      const src = h.source || source;
      if (src && !book.sources.includes(src)) book.sources.push(src);
      const hid = highlightId(id, h);
      report.total++;
      const prior = known.get(hid);
      if (prior) {
        // The same passage again: fill gaps, never overwrite what is there —
        // above all not a favourite or a note the reader added here.
        let changed = false;
        for (const k of ["date", "page", "chapter", "color"]) {
          if (!prior[k] && h[k]) { prior[k] = h[k]; changed = true; }
        }
        const note = withNewNotes(prior.note, h.note);
        if (note !== (prior.note || "")) { prior.note = note; changed = true; report.newNotes++; }
        if (!prior.ts && h.ts) { prior.ts = h.ts; changed = true; }
        if (prior.loc == null && h.loc != null) { prior.loc = h.loc; prior.locEnd = h.locEnd; changed = true; }
        if (h.fav && !prior.fav) { prior.fav = true; changed = true; }
        if (changed) report.updated++;
        continue;
      }
      const item = {
        id: hid, text: h.text || "", note: h.note || "", date: h.date || "", ts: h.ts || 0,
        loc: h.loc ?? null, locEnd: h.locEnd ?? h.loc ?? null, page: h.page || "",
        chapter: h.chapter || "", chapterIndex: h.chapterIndex || 0, color: h.color || "",
        source: src || "", fav: !!h.fav, limited: !!h.limited,
      };
      book.highlights.push(item);
      known.set(hid, item);
      report.newHighlights++;
      if (item.note) report.newWithNote++;
    }
    orderHighlights(book.highlights);
  }
  library.books = library.books.filter((b) => b.highlights.length);
  return report;
}

/** Merge Vocabulary Builder words; returns how many were new. */
export function mergeVocab(library, vocab) {
  if (!library.vocab) library.vocab = [];
  const known = new Set(library.vocab.map((v) => v.id));
  let added = 0;
  for (const v of vocab) {
    const id = v.id || vocabId(v);
    if (known.has(id)) continue;
    known.add(id);
    library.vocab.push({ ...v, id });
    added++;
  }
  library.vocab.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return added;
}

/** Add one hand-typed quote. Returns the stored highlight. */
export function addManualQuote(library, { title, author, text, note, page }) {
  const report = mergeBooks(library, [{
    title: clean(title) || "—", author: clean(author),
    highlights: [{
      text: clean(text), note: (note || "").trim(), date: today(), ts: Date.now(),
      loc: null, locEnd: null, page: clean(page), chapter: "", color: "", limited: false,
    }],
  }], "manual");
  return report;
}

/* ---------- the reader's own changes ----------

   Each finds what it changes by id, and leaves a library alone that does not
   have it: a change may be made a second time, on what another tab of the
   app has stored in the meantime (see tabs.js). */

export function markFav(library, bookId, hid, fav) {
  const book = library.books.find((b) => b.id === bookId);
  const h = book && book.highlights.find((x) => x.id === hid);
  if (h) h.fav = !!fav;
}

/** Remove one highlight, and its book with it if that was the last. */
export function dropHighlight(library, bookId, hid) {
  const book = library.books.find((b) => b.id === bookId);
  if (!book) return;
  book.highlights = book.highlights.filter((h) => h.id !== hid);
  if (!book.highlights.length) library.books = library.books.filter((b) => b !== book);
}

export function dropBook(library, bookId) {
  library.books = library.books.filter((b) => b.id !== bookId);
}

/* ---------- reading the library ---------- */

/** Highlights that carry something to read (not the clipping-limit stubs). */
export function readable(book) {
  return book.highlights.filter((h) => !h.limited && (h.text || h.note));
}

export function totals(library) {
  let highlights = 0, notes = 0, favs = 0, limited = 0;
  for (const b of library.books) {
    for (const h of b.highlights) {
      if (h.limited) { limited++; continue; }
      if (h.text) highlights++;
      if (h.note) notes++;
      if (h.fav) favs++;
    }
  }
  return { books: library.books.length, highlights, notes, favs, limited, vocab: (library.vocab || []).length };
}

/** Every readable highlight with its book attached — the flat list that
    search, review and export work from. */
export function flatten(library, filter) {
  const out = [];
  for (const b of library.books) {
    for (const h of b.highlights) {
      if (h.limited) continue;
      if (filter && !filter(h, b)) continue;
      out.push({ h, book: b });
    }
  }
  return out;
}

/** Latest activity in a book, for "recently highlighted" ordering. */
export function lastTouched(book) {
  let ts = 0;
  for (const h of book.highlights) if (h.ts > ts) ts = h.ts;
  return ts;
}

export function yearRange(book) {
  const years = book.highlights.map((h) => (h.date || "").slice(0, 4)).filter(Boolean).sort();
  if (!years.length) return "";
  return years[0] === years[years.length - 1] ? years[0] : `${years[0]}–${years[years.length - 1]}`;
}

/* Search folds case, accents and width, so "cafe" finds "café" and a
   half-width query finds full-width text. Every word must appear (in any
   order) in the passage, the note, the title or the author. */
export function foldForSearch(s) {
  return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function search(library, query, { limit = 200 } = {}) {
  const words = foldForSearch(query).split(/\s+/).filter(Boolean);
  if (!words.length) return { hits: [], total: 0 };
  const hits = [];
  let total = 0;
  for (const b of library.books) {
    const head = foldForSearch(b.title + " " + b.author);
    for (const h of b.highlights) {
      if (h.limited) continue;
      const body = foldForSearch(h.text + " " + h.note);
      if (words.every((w) => body.includes(w) || head.includes(w))) {
        // a match on title/author alone lists the whole book; keep those
        // behind matches inside the words of the passage itself
        const inBody = words.some((w) => body.includes(w));
        total++;
        if (hits.length < limit) hits.push({ h, book: b, inBody });
      }
    }
  }
  hits.sort((a, b) => Number(b.inBody) - Number(a.inBody));
  return { hits, total };
}

/* ---------- a line for today ---------- */

/** A small seeded PRNG (mulberry32) so "today's line" is the same all day,
    on every visit, without storing anything. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lines worth meeting again: real passages, neither fragments nor pages. */
export function reviewPool(library, bookIdFilter) {
  return flatten(library, (h, b) => {
    if (bookIdFilter && b.id !== bookIdFilter) return false;
    const n = Array.from(h.text).length;
    return n >= 12 && n <= 600;
  });
}

/** Draw `count` distinct items from a pool, the same ones for the same key. */
export function pickSeeded(pool, seedKey, count = 1) {
  if (!pool.length) return [];
  const rand = seeded(parseInt(hash(seedKey + "|" + pool.length), 36) % 4294967296);
  const picks = [], used = new Set();
  while (picks.length < Math.min(count, pool.length)) {
    const i = Math.floor(rand() * pool.length);
    if (used.has(i)) continue;
    used.add(i);
    picks.push(pool[i]);
  }
  return picks;
}

/** The day's picks: deterministic for a given date and library. */
export function dailyPicks(library, dateStr, count = 1, bookIdFilter) {
  return pickSeeded(reviewPool(library, bookIdFilter), dateStr, count);
}

/** A line highlighted on this calendar day in an earlier year, if any —
    "three years ago today you marked this". */
export function onThisDay(library, dateStr) {
  const md = dateStr.slice(5), year = Number(dateStr.slice(0, 4));
  const found = flatten(library, (h) => h.text && h.date && h.date.slice(5) === md && Number(h.date.slice(0, 4)) < year);
  found.sort((a, b) => a.h.date.localeCompare(b.h.date));
  return found.map((f) => ({ ...f, yearsAgo: year - Number(f.h.date.slice(0, 4)) }));
}

/* ---------- your reading, in numbers ---------- */

export function stats(library, year) {
  const perYear = new Map(), perMonth = new Array(12).fill(0), perBook = [];
  let first = "", last = "", total = 0, longest = null;
  for (const b of library.books) {
    let n = 0;
    for (const h of b.highlights) {
      if (h.limited || !h.text) continue;
      const y = (h.date || "").slice(0, 4);
      if (y) perYear.set(y, (perYear.get(y) || 0) + 1);
      if (year && y !== String(year)) continue;
      n++; total++;
      if (h.date) {
        if (!first || h.date < first) first = h.date;
        if (!last || h.date > last) last = h.date;
        perMonth[Number(h.date.slice(5, 7)) - 1]++;
      }
      if (!longest || h.text.length > longest.h.text.length) longest = { h, book: b };
    }
    if (n) perBook.push({ book: b, count: n });
  }
  perBook.sort((a, b) => b.count - a.count);
  const years = Array.from(perYear.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  let busiest = -1;
  perMonth.forEach((n, i) => { if (n > 0 && (busiest < 0 || n > perMonth[busiest])) busiest = i; });
  return { total, books: perBook.length, perBook, years, perMonth, busiestMonth: busiest, first, last, longest };
}
