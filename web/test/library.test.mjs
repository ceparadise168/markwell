/* Library and export tests — run with `node --test "test/*.test.mjs"` in web/. */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  emptyLibrary, mergeBooks, mergeVocab, addManualQuote, totals, search,
  dailyPicks, onThisDay, stats, flatten,
} from "../src/app/lib/library.js";
import { exportHighlights, exportVocab, bookAsMarkdown, FORMAT_IDS } from "../src/app/lib/exporters.js";
import { parseCsv, toCsv } from "../src/app/lib/csv.js";
import { makeZip, crc32 } from "../src/app/lib/zip.js";
import { parseMarkwellJson } from "../src/app/lib/importers/table.js";
import { fileStem } from "../src/app/lib/util.js";

const hl = (text, extra = {}) => ({ text, note: "", date: "", ts: 0, loc: null, locEnd: null, page: "", chapter: "", color: "", limited: false, ...extra });

function sampleLibrary() {
  const lib = emptyLibrary();
  mergeBooks(lib, [
    { title: "Walden", author: "Henry David Thoreau", highlights: [
      hl("I went to the woods because I wished to live deliberately.", { loc: 1370, date: "2024-05-02", ts: Date.parse("2024-05-02T10:00:00") }),
      hl("The mass of men lead lives of quiet desperation.", { loc: 62, page: "5", note: "Still true.", date: "2023-12-24", ts: Date.parse("2023-12-24T09:00:00") }),
    ] },
    { title: "道德經", author: "老子", highlights: [
      hl("千里之行，始於足下。", { loc: 3, date: "2025-04-07", ts: Date.parse("2025-04-07T08:00:00") }),
    ] },
  ], "kindle");
  return lib;
}

test("merge: reading order, and a re-import adds only what is new", () => {
  const lib = sampleLibrary();
  assert.deepEqual(totals(lib), { books: 2, highlights: 3, notes: 1, favs: 0, limited: 0, vocab: 0 });
  const walden = lib.books.find((b) => b.title === "Walden");
  assert.equal(walden.highlights[0].loc, 62);            // sorted by position, not arrival

  walden.highlights[0].fav = true;                         // the reader marks a favourite…
  const again = mergeBooks(lib, [
    { title: "  walden ", author: "HENRY DAVID THOREAU", highlights: [
      hl("The mass of men lead lives of quiet desperation.", { loc: 62 }),
      hl("Simplify, simplify.", { loc: 900, date: "2024-07-01" }),
    ] },
  ], "kindle");
  assert.deepEqual(again, { newBooks: 0, newHighlights: 1, updated: 0, total: 2 });
  assert.equal(lib.books.length, 2);                       // same book despite spacing and case
  assert.equal(walden.highlights.length, 3);
  assert.equal(walden.highlights[0].fav, true);            // …and the re-import kept it
  assert.equal(walden.highlights[0].note, "Still true.");
});

test("merge: a second source fills gaps without overwriting", () => {
  const lib = sampleLibrary();
  const r = mergeBooks(lib, [{ title: "Walden", author: "Henry David Thoreau", highlights: [
    hl("The mass of men lead lives of quiet desperation.", { note: "another note", chapter: "Economy" }),
  ] }], "kobo");
  const h = lib.books.find((b) => b.title === "Walden").highlights[0];
  assert.equal(h.note, "Still true.");
  assert.equal(h.chapter, "Economy");
  assert.equal(r.updated, 1);
  assert.deepEqual(lib.books.find((b) => b.title === "Walden").sources, ["kindle", "kobo"]);
});

test("manual quotes and vocabulary", () => {
  const lib = emptyLibrary();
  addManualQuote(lib, { title: "Letters", author: "Franz Kafka", text: " A book must be the axe for the frozen sea within us. ", page: "27" });
  assert.equal(lib.books[0].highlights[0].text, "A book must be the axe for the frozen sea within us.");
  assert.equal(lib.books[0].highlights[0].source, "manual");
  const v = { word: "deliberately", stem: "deliberate", lang: "en", usage: "to live deliberately", book: "Walden", ts: 5 };
  assert.equal(mergeVocab(lib, [v, { ...v }]), 1);
  assert.equal(mergeVocab(lib, [v]), 0);
});

test("search folds case, accents and width; every word must match", () => {
  const lib = sampleLibrary();
  mergeBooks(lib, [{ title: "Du côté de chez Swann", author: "Marcel Proust", highlights: [hl("Longtemps, je me suis couché de bonne heure.")] }], "kindle");
  assert.equal(search(lib, "COUCHE longtemps").total, 1);
  assert.equal(search(lib, "woods desperation").total, 0);
  assert.equal(search(lib, "千里").total, 1);
  assert.equal(search(lib, "thoreau").total, 2);           // an author match lists the book's lines
  assert.equal(search(lib, "   ").total, 0);
});

test("today's line is stable for a day and changes with the day", () => {
  const lib = sampleLibrary();
  const a = dailyPicks(lib, "2026-12-24", 1)[0], b = dailyPicks(lib, "2026-12-24", 1)[0];
  assert.equal(a.h.id, b.h.id);
  const ids = new Set();
  for (let d = 1; d <= 28; d++) ids.add(dailyPicks(lib, `2026-11-${String(d).padStart(2, "0")}`, 1)[0].h.id);
  assert.ok(ids.size > 1);
  assert.equal(dailyPicks(lib, "2026-12-24", 5).length, 2); // only two lines are long enough to review
  const back = onThisDay(lib, "2026-12-24");
  assert.equal(back.length, 1);
  assert.equal(back[0].yearsAgo, 3);
});

test("stats: totals, per-year and the busiest month", () => {
  const s = stats(sampleLibrary());
  assert.equal(s.total, 3);
  assert.equal(s.first, "2023-12-24");
  assert.equal(s.last, "2025-04-07");
  assert.deepEqual(s.years, [["2023", 1], ["2024", 1], ["2025", 1]]);
  assert.equal(stats(sampleLibrary(), 2024).total, 1);
  assert.equal(stats(sampleLibrary(), 2024).busiestMonth, 4);
});

const entriesOf = (lib) => lib.books.map((book) => ({ book, highlights: book.highlights }));

test("export: every format produces a file", () => {
  const entries = entriesOf(sampleLibrary());
  for (const id of FORMAT_IDS) {
    const out = exportHighlights(id, entries, { date: "2026-12-24" });
    assert.ok(out.filename && out.mime, id);
    assert.ok(out.text || out.bytes, id);
  }
  assert.throws(() => exportHighlights("nope", entries));
});

test("export: Markdown keeps text verbatim and neutralises leading syntax", () => {
  const lib = emptyLibrary();
  mergeBooks(lib, [{ title: 'A "Quoted" Title: Sub', author: "A. Author", highlights: [
    hl("# not a heading", { page: "3", date: "2024-01-02", chapter: "One" }),
    hl("Second line.", { note: "first\nsecond", chapter: "One", loc: 9 }),
  ] }], "kindle");
  const md = bookAsMarkdown(lib.books[0], lib.books[0].highlights, { date: "2026-12-24" });
  assert.match(md, /^# A "Quoted" Title: Sub$/m);
  assert.match(md, /^> \\# not a heading$/m);
  assert.match(md, /^## One$/m);
  assert.equal(md.match(/^## One$/gm).length, 1);
  assert.match(md, /\*\*Note:\*\* first {2}\nsecond/);
  assert.match(md, /p\. 3 · 2024-01-02/);
  const bullets = bookAsMarkdown(lib.books[0], lib.books[0].highlights, { style: "bullet" });
  assert.match(bullets, /^- # not a heading \(p\. 3, 2024-01-02\)$/m);
  assert.match(bullets, /^ {2}- \*\*Note:\*\* first\n {4}second$/m);
});

test("export: the Obsidian zip is a valid archive with UTF-8 names", () => {
  const out = exportHighlights("obsidian", entriesOf(sampleLibrary()), { date: "2026-12-24" });
  assert.equal(out.files, 3);
  const bytes = out.bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  const eocd = bytes.length - 22;
  assert.equal(view.getUint32(eocd, true), 0x06054b50);
  assert.equal(view.getUint16(eocd + 10, true), 3);
  const text = Buffer.from(bytes).toString("utf8");
  assert.ok(text.includes("道德經.md"));
  assert.ok(text.includes('title: "Walden"'));
  assert.ok(text.includes("[[Walden\\|Walden]]"));
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);   // the standard check value
  assert.equal(makeZip([]).length, 22);
});

test("export: CSV round-trips through the parser; JSON round-trips through the importer", () => {
  const lib = sampleLibrary();
  lib.books[0].highlights[0].note = 'He said "no",\nthen left.';
  const csv = exportHighlights("csv", entriesOf(lib)).text;
  assert.equal(csv.charCodeAt(0), 0xfeff);                 // BOM for Excel
  const rows = parseCsv(csv);
  assert.equal(rows.length, 4);
  assert.equal(rows[1][3], 'He said "no",\nthen left.');
  assert.deepEqual(parseCsv(toCsv([["a", "b,c"], ["", "x"]])), [["a", "b,c"], ["", "x"]]);

  lib.books[0].highlights[0].fav = true;
  const json = exportHighlights("json", entriesOf(lib), { date: "2026-12-24" }).text;
  assert.equal(JSON.parse(json).schema, "markwell/1");
  const back = emptyLibrary();
  mergeBooks(back, parseMarkwellJson(json).books, "markwell");
  assert.deepEqual(totals(back), totals(lib));
  assert.equal(flatten(back).filter((x) => x.h.fav).length, 1);
  assert.equal(back.books[0].highlights[0].source, "kindle");   // the original source survives a backup
});

test("export: Anki, Notion and Readwise layouts", () => {
  const entries = entriesOf(sampleLibrary());
  const anki = exportHighlights("anki", entries).text.split("\n");
  assert.deepEqual(anki.slice(0, 3), ["#separator:tab", "#html:true", "#tags column:3"]);
  const card = anki.find((l) => l.startsWith("The mass of men")).split("\t");
  assert.equal(card.length, 3);
  assert.equal(card[1], "Still true.<br><br><small>Walden — Henry David Thoreau</small>");
  assert.equal(card[2], "markwell Walden");
  assert.deepEqual(parseCsv(exportHighlights("notion", entries).text)[0].slice(0, 3), ["Highlight", "Book", "Author"]);
  assert.deepEqual(parseCsv(exportHighlights("readwise", entries).text)[0],
    ["Highlight", "Title", "Author", "URL", "Note", "Location", "Date"]);
});

test("export: vocabulary cards blank the word in its sentence", () => {
  const vocab = [{ word: "deliberately", stem: "deliberate", lang: "en", usage: "I wished to live deliberately.", book: "Walden" }];
  const line = exportVocab("anki", vocab).text.split("\n")[3].split("\t");
  assert.equal(line[0], "I wished to live <b>[ … ]</b>.");
  assert.match(line[1], /^<b>deliberately<\/b> \(deliberate\)<br><br>I wished to live <b>deliberately<\/b>\./);
  assert.equal(parseCsv(exportVocab("csv", vocab).text)[1][0], "deliberately");
});

test("file names: safe on every OS, unique, and never empty", () => {
  const used = new Set();
  assert.equal(fileStem("Sapiens: A Brief History of Humankind", used), "Sapiens");
  assert.equal(fileStem("Sapiens", used), "Sapiens 2");
  assert.equal(fileStem('a/b\\c:d*e?"f<g>h|i', used), "abc");
  assert.equal(fileStem("CON", used), "CON_");
  assert.equal(fileStem("???", used), "book");
  assert.equal(fileStem("道德經", used), "道德經");
});
