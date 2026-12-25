/* Library and export tests — run with `node --test "test/*.test.mjs"` in web/. */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  emptyLibrary, mergeBooks, mergeVocab, addManualQuote, totals, search,
  dailyPicks, onThisDay, stats, flatten, readable,
} from "../src/app/lib/library.js";
import { holds, pageFor } from "../src/app/lib/pages.js";
import { readFiles } from "../src/app/lib/importers/index.js";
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
  assert.deepEqual(again, { newBooks: 0, newHighlights: 1, newWithNote: 0, updated: 0, newNotes: 0, total: 2 });
  assert.equal(lib.books.length, 2);                       // same book despite spacing and case
  assert.equal(walden.highlights.length, 3);
  assert.equal(walden.highlights[0].fav, true);            // …and the re-import kept it
  assert.equal(walden.highlights[0].note, "Still true.");
});

test("merge: a second source fills gaps and adds its note, without overwriting", () => {
  const lib = sampleLibrary();
  const fromKobo = () => [{ title: "Walden", author: "Henry David Thoreau", highlights: [
    hl("The mass of men lead lives of quiet desperation.", { note: "another note", chapter: "Economy", page: "9" }),
  ] }];
  const r = mergeBooks(lib, fromKobo(), "kobo");
  const h = lib.books.find((b) => b.title === "Walden").highlights[0];
  assert.equal(h.note, "Still true.\nanother note");      // the note that was here stays first, and stays as it was
  assert.equal(h.chapter, "Economy");                     // a gap is filled
  assert.equal(h.page, "5");                              // what was here is not replaced
  assert.deepEqual([r.updated, r.newNotes], [1, 1]);
  assert.deepEqual(lib.books.find((b) => b.title === "Walden").sources, ["kindle", "kobo"]);

  const again = mergeBooks(lib, fromKobo(), "kobo");     // and nothing is ever added twice
  assert.deepEqual([again.updated, again.newNotes], [0, 0]);
  assert.equal(h.note, "Still true.\nanother note");
});

test("merge: a note written after the first import arrives with the next one", () => {
  // My Clippings.txt only grows. In June it lists the March note and the new
  // one, and the importer hands both over as one note of two lines.
  const passage = "The mass of men lead lives of quiet desperation.";
  const file = (note) => [{ title: "Walden", author: "Henry David Thoreau", highlights: [hl(passage, { loc: 62, note })] }];
  const lib = emptyLibrary();
  assert.equal(mergeBooks(lib, file("Still true."), "kindle").newWithNote, 1);
  const h = lib.books[0].highlights[0];
  h.fav = true;

  const june = mergeBooks(lib, file("Still true.\nRead it again in June: truer."), "kindle");
  assert.deepEqual(june, { newBooks: 0, newHighlights: 0, newWithNote: 0, updated: 1, newNotes: 1, total: 1 });
  assert.equal(h.note, "Still true.\nRead it again in June: truer.");     // exactly what a first import of the June file gives
  assert.equal(h.fav, true);

  // the same lines in another typographic dress, in another order, or fewer of them: nothing to add
  for (const note of ["Read it again in June:  truer.\nStill true.", "Still true.", "", "  \n"]) {
    assert.equal(mergeBooks(lib, file(note), "kindle").newNotes, 0);
  }
  assert.equal(h.note, "Still true.\nRead it again in June: truer.");

  // a highlight that had no note gets the whole note, line breaks and all
  const bare = emptyLibrary();
  mergeBooks(bare, file(""), "kindle");
  assert.equal(mergeBooks(bare, file("first\n\nsecond"), "kobo").newNotes, 1);
  assert.equal(bare.books[0].highlights[0].note, "first\n\nsecond");
});

test("merge: one book spelled many ways is one book, but C, C++ and C# are three", () => {
  const lib = emptyLibrary();
  const by = (title, text, author = "Paul Deitel") => ({ title, author, highlights: [hl(text)] });
  mergeBooks(lib, [
    by("C How to Program", "A pointer holds an address."),
    by("C++ How to Program", "A reference is an alias."),
    by("C# How to Program", "A delegate holds a method."),
    by("\uFF23\uFF0B\uFF0B  how to program", "Destructors run in reverse order.", "PAUL  DEITEL"),      // full-width, from another shop
    by("Walden; or, Life in the Woods", "Simplify, simplify.", "Henry David Thoreau"),
    by("WALDEN, or Life in the Woods", "Our life is frittered away by detail.", "Henry David Thoreau"),
  ], "kindle");
  assert.deepEqual(lib.books.map((b) => [b.title, b.highlights.length]), [
    ["C How to Program", 1], ["C++ How to Program", 2], ["C# How to Program", 1], ["Walden; or, Life in the Woods", 2],
  ]);
});

test("merge: passages that differ only in a sign, a capital or a space are all kept", () => {
  // Inside one book these are different things somebody marked. A key of
  // letters and digits alone would take each pair for one passage and drop
  // the second without a word.
  const texts = ["a < b", "a > b", "x = y", "x == y", "***", "—", "Weg", "weg", "every day", "everyday", "Why?", "Why!"];
  const book = () => [{ title: "Structure and Interpretation", author: "Abelson", highlights: texts.map((t, i) => hl(t, { loc: i + 1 })) }];
  const lib = emptyLibrary();
  assert.equal(mergeBooks(lib, book(), "kindle").newHighlights, texts.length);
  assert.deepEqual(lib.books[0].highlights.map((h) => h.text), texts);
  assert.equal(new Set(lib.books[0].highlights.map((h) => h.id)).size, texts.length);
  assert.equal(mergeBooks(lib, book(), "kindle").newHighlights, 0);       // the same file again adds nothing
});

test("merge: one passage in another typographic dress is still one passage", () => {
  const lib = emptyLibrary();
  mergeBooks(lib, [{ title: "Walden", author: "Henry David Thoreau", highlights: [
    hl("\u201CSimplify, simplify\u201D \u2014 don\u2019t wait.", { fav: true }),
    hl("Caf\u00E9 society, na\u00EFve and fine"),
    hl("\uFF21\uFF22\uFF23\u3000\uFF11\uFF12\uFF13"),
  ] }], "kindle");
  const again = mergeBooks(lib, [{ title: "Walden", author: "Henry David Thoreau", highlights: [
    hl("\"Simplify,  simplify\" - don't\u00A0wait.", { note: "from the other shop" }),   // straight quotes, a hyphen, other spaces
    hl("Cafe\u0301 so\u00ADciety, nai\u0308ve and\u200B fine"),                         // decomposed accents, a soft hyphen, a zero-width space
    hl("ABC 123"),                                                                       // half-width
  ] }], "kobo");
  assert.equal(again.newHighlights, 0);
  const [first, ...rest] = lib.books[0].highlights;
  assert.equal(rest.length, 2);
  assert.equal(first.text, "\u201CSimplify, simplify\u201D \u2014 don\u2019t wait.");      // the text that was there stays as it was
  assert.equal(first.fav, true);
  assert.equal(first.note, "from the other shop");                                      // and the gap is filled
});

test("merge: a note with no passage, and passages the clipping limit held back, each keep their place", () => {
  const book = () => [{ title: "Deep Work", author: "Cal Newport", highlights: [
    hl("", { limited: true, loc: 100, locEnd: 102 }),
    hl("", { limited: true, loc: 300, locEnd: 301 }),
    hl("", { limited: true, page: "12" }),                 // an old Kindle: pages, no locations
    hl("", { limited: true, page: "40" }),
    hl("", { note: "first thought", loc: 102 }),
    hl("note: first thought", { loc: 400 }),               // a passage that happens to read like a note
  ] }];
  const lib = emptyLibrary();
  assert.equal(mergeBooks(lib, book(), "kindle").newHighlights, 6);
  assert.equal(totals(lib).limited, 4);
  assert.deepEqual(readable(lib.books[0]).map((h) => h.text || h.note), ["first thought", "note: first thought"]);
  assert.equal(mergeBooks(lib, book(), "kindle").newHighlights, 0);
});

test("manual quotes and vocabulary", () => {
  const lib = emptyLibrary();
  addManualQuote(lib, { title: "Letters", author: "Franz Kafka", text: " A book must be the axe for the frozen sea within us. ", page: "27" });
  assert.equal(lib.books[0].highlights[0].text, "A book must be the axe for the frozen sea within us.");
  assert.equal(lib.books[0].highlights[0].source, "manual");
  const v = { word: "deliberately", stem: "deliberate", lang: "en", usage: "to live deliberately", book: "Walden", ts: 5 };
  assert.equal(mergeVocab(lib, [v, { ...v }]), 1);
  assert.equal(mergeVocab(lib, [v]), 0);
  // one word met in two sentences is two cards, even when a question mark is all that differs
  const weg = (usage) => ({ word: "Weg", stem: "Weg", lang: "de", usage, book: "Der Zauberberg" });
  assert.equal(mergeVocab(lib, [weg("War das der Weg?"), weg("War das der Weg!"), weg("War  das der Weg?")]), 2);
});

test("pages: looked-up words alone are a library, and every route leads somewhere", () => {
  const routes = ["home", "library", "book", "review", "cards", "export", "import", "settings", "vocab"];
  const nothing = emptyLibrary();
  const words = { ...emptyLibrary(), vocab: [{ id: "v1", word: "deliberately" }] };
  const books = sampleLibrary();
  const both = { ...sampleLibrary(), vocab: words.vocab };

  assert.deepEqual(holds(nothing), { books: false, words: false });
  assert.deepEqual(holds(words), { books: false, words: true });
  assert.deepEqual(holds({ books: books.books }), { books: true, words: false });     // a library saved before words existed

  // nothing yet: the welcome (""), except where no highlight is needed
  assert.deepEqual(routes.map((r) => pageFor(r, nothing)), ["", "", "", "", "cards", "", "", "settings", ""]);
  // words and no highlight: the vocabulary stands in for every page that needs one,
  // and the reader can still add highlights, make a card, back up and delete
  assert.deepEqual(routes.map((r) => pageFor(r, words)),
    ["vocab", "vocab", "vocab", "vocab", "cards", "vocab", "import", "settings", "vocab"]);
  // highlights, with or without words: every route is its own page
  for (const lib of [books, both]) assert.deepEqual(routes.map((r) => pageFor(r, lib)), routes);
});

test("backup: a library of words alone comes back whole", async () => {
  const lib = emptyLibrary();
  mergeVocab(lib, [
    { word: "deliberately", stem: "deliberate", lang: "en", usage: "I wished to live deliberately.", book: "Walden", author: "Henry David Thoreau", date: "2024-05-02", ts: 1714640000000, mastered: false },
    { word: "marrow", stem: "", lang: "en", usage: "suck out all the marrow of life", book: "Walden", author: "Henry David Thoreau", date: "2024-05-02", ts: 1714650000000, mastered: true },
  ]);
  const file = exportHighlights("json", [], { name: "markwell-backup", vocab: lib.vocab });
  const [r] = await readFiles([{ name: file.filename, bytes: new TextEncoder().encode(file.text) }]);
  assert.equal(r.error, "");                       // words and no book is not an empty file
  assert.equal(r.kind, "json");
  assert.equal(r.books.length, 0);

  const restored = emptyLibrary();
  assert.equal(mergeVocab(restored, r.vocab), 2);
  assert.deepEqual(restored.vocab.map((v) => [v.id, v.word, v.usage, v.mastered]), lib.vocab.map((v) => [v.id, v.word, v.usage, v.mastered]));
  assert.equal(mergeVocab(lib, r.vocab), 0);       // restored over the library it came from: nothing is doubled

  // a file with neither is still an empty file
  const [none] = await readFiles([{ name: "empty.json", bytes: new TextEncoder().encode('{"schema":"markwell/1","books":[],"vocab":[]}') }]);
  assert.equal(none.error, "empty");
});

test("backup: words from a file someone edited by hand are read as plain text, and nothing else", () => {
  const r = parseMarkwellJson({ books: [], vocab: [
    null, 7, "x", [], { word: "" }, { word: { a: 1 } },
    { id: "v-not-ours", word: " kept ", usage: 5, ts: "nope", date: "2024-05-02", mastered: 1, extra: "<b>" },
  ] });
  assert.deepEqual(r.vocab, [{
    word: "kept", stem: "kept", lang: "", usage: "", book: "", author: "",
    date: "2024-05-02", ts: new Date("2024-05-02T12:00:00").getTime(), mastered: true,
  }]);
  const lib = emptyLibrary();
  assert.equal(mergeVocab(lib, r.vocab), 1);       // and merging them cannot throw half-way through an import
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
