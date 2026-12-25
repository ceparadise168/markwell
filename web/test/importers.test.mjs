/* Importer tests — run with `node --test web/test`.

   The Kindle fixture mixes the menu languages a real My Clippings.txt can
   contain. The English, French, Spanish, Italian, Portuguese and Chinese
   metadata lines are taken verbatim from files people have published with
   their bug reports to open-source parsers; the German and Japanese lines
   follow the same device templates. The tolino blocks are the shapes
   documented by the tolino-notes project's test-suite. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { parseKindleClippings } from "../src/app/lib/importers/kindle-clippings.js";
import { parseKindleNotebook } from "../src/app/lib/importers/kindle-notebook.js";
import { parseTolinoNotes } from "../src/app/lib/importers/tolino.js";
import { parseHighlightsCsv, parseMarkwellJson } from "../src/app/lib/importers/table.js";
import { readFiles, isSqlite } from "../src/app/lib/importers/index.js";
import { parseLooseDate } from "../src/app/lib/dates.js";
import { splitTitleAuthor, prettyAuthor } from "../src/app/lib/util.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name) => readFileSync(path.join(here, "fixtures", name));
const require = createRequire(import.meta.url);
const initSqlJs = require("../src/app/vendor/sql-wasm.js");
const SQL = await initSqlJs({ locateFile: (f) => path.join(here, "../src/app/vendor", f) });
const openSqlite = async (bytes) => { const db = new SQL.Database(bytes); return { db, close: () => db.close() }; };

const book = (books, title) => books.find((b) => b.title === title);

test("dates: every Kindle menu language", () => {
  const cases = [
    ["Added on Monday, March 4, 2024 10:15:32 AM", [2024, 3, 4, 10, 15, 32]],
    ["Added on Tuesday, March 5, 2024 9:01:00 PM", [2024, 3, 5, 21, 1, 0]],
    ["Added on Friday, July 20, 2020 12:58:07 AM", [2020, 7, 20, 0, 58, 7]],
    ["Added on Sunday, 18 February 2018 22:30:47", [2018, 2, 18, 22, 30, 47]],
    ["Added on Monday, 3 December 12 19:51:33 Greenwich Mean Time", [2012, 12, 3, 19, 51, 33]],
    ["Added on Monday, March 04, 2013, 07:27 PM", [2013, 3, 4, 19, 27, 0]],
    ["Hinzugefügt am Montag, 4. März 2024 21:15:32", [2024, 3, 4, 21, 15, 32]],
    ["Ajouté le mercredi 16 août 2017 02:14:10", [2017, 8, 16, 2, 14, 10]],
    ["Añadido el sábado, 12 de octubre de 2019 0:37:31", [2019, 10, 12, 0, 37, 31]],
    ["Aggiunto in data lunedì 8 marzo 2021 22:52:57", [2021, 3, 8, 22, 52, 57]],
    ["Adicionado: sexta-feira, 29 de novembro de 2019 18:00:13", [2019, 11, 29, 18, 0, 13]],
    ["Toegevoegd op maandag 4 maart 2024 10:15:32", [2024, 3, 4, 10, 15, 32]],
    ["Добавлено: понедельник, 4 марта 2024 г. в 10:15:32", [2024, 3, 4, 10, 15, 32]],
    ["作成日: 2024年3月4日月曜日 22:43:37", [2024, 3, 4, 22, 43, 37]],
    ["添加于 2017年11月13日星期一 下午9:00:00", [2017, 11, 13, 21, 0, 0]],
    ["添加于 2017年11月13日星期一 上午9:00:00", [2017, 11, 13, 9, 0, 0]],
    ["2024-03-04 10:15:32+00:00", [2024, 3, 4, 10, 15, 32]],
  ];
  for (const [input, [y, m, d, hh, mm, ss]] of cases) {
    const got = parseLooseDate(input);
    assert.ok(got, `unparsed: ${input}`);
    assert.deepEqual([got.y, got.m, got.d, got.hh, got.mm, got.ss], [y, m, d, hh, mm, ss], input);
  }
  assert.equal(parseLooseDate("no date here"), null);
  assert.equal(parseLooseDate(""), null);
});

test("dates: all-numeric dates honour the day/month order hint", () => {
  const de = parseLooseDate("Hinzugefügt am 15.08.2023 18:00", { order: "dmy" });
  assert.deepEqual([de.y, de.m, de.d, de.hh, de.mm], [2023, 8, 15, 18, 0]);
  const us = parseLooseDate("Added on 08/20/2023 7:48", { order: "mdy" });
  assert.deepEqual([us.y, us.m, us.d, us.hh, us.mm], [2023, 8, 20, 7, 48]);
  const ambiguous = parseLooseDate("03.01.2024 09:05", { order: "dmy" });
  assert.deepEqual([ambiguous.m, ambiguous.d], [1, 3]);
});

test("title line: the last balanced parenthesis is the author", () => {
  assert.deepEqual(splitTitleAuthor("The Effective Manager (Horstman, (Mark))"),
    { title: "The Effective Manager", author: "Horstman, (Mark)" });
  assert.deepEqual(splitTitleAuthor("The (Big) Book of Science Fiction"),
    { title: "The (Big) Book of Science Fiction", author: "" });
  assert.deepEqual(splitTitleAuthor("飘（上下） (外国文学名著名译丛书) ((美)米切尔)"),
    { title: "飘（上下） (外国文学名著名译丛书)", author: "(美)米切尔" });
  assert.equal(prettyAuthor("Thoreau, Henry David"), "Henry David Thoreau");
  assert.equal(prettyAuthor("Kahneman, Daniel;Tversky, Amos"), "Daniel Kahneman, Amos Tversky");
  assert.equal(prettyAuthor("夏目漱石"), "夏目漱石");
  assert.equal(prettyAuthor("King, Martin Luther, Jr."), "King, Martin Luther, Jr.");
});

test("Kindle clippings: multilingual file, versions merged, notes folded in", () => {
  const { books, stats } = parseKindleClippings(fixture("my-clippings-multilang.txt").toString("utf8"));
  const titles = books.map((b) => b.title);
  for (const t of ["Walden", "Pride and Prejudice", "Die Verwandlung", "Du côté de chez Swann",
    "Don Quijote de la Mancha", "La Divina Commedia", "Dom Casmurro", "草枕", "道德經",
    "飘（上下） (外国文学名著名译丛书)", "Some Recent Bestseller", "My Research Paper.pdf", "Old Kindle Book"]) {
    assert.ok(titles.includes(t), `missing book: ${t}`);
  }

  const walden = book(books, "Walden");
  assert.equal(walden.author, "Henry David Thoreau");
  // the shorter first version of the highlight was replaced by the longer one
  assert.equal(walden.highlights.length, 2);
  assert.equal(walden.highlights[0].text, "The mass of men lead lives of quiet desperation.");
  assert.equal(walden.highlights[0].note, "Still true.");
  assert.equal(walden.highlights[0].page, "5");
  assert.equal(walden.highlights[0].loc, 62);
  assert.equal(walden.highlights[0].date, "2024-03-04");
  assert.equal(walden.highlights[1].loc, 1370);
  assert.equal(stats.merged, 1);
  assert.equal(stats.bookmarks, 1);

  const kafka = book(books, "Die Verwandlung");
  assert.equal(kafka.author, "Franz Kafka");
  assert.equal(kafka.highlights.length, 1);
  assert.equal(kafka.highlights[0].note, "Der berühmteste erste Satz.");
  assert.equal(kafka.highlights[0].date, "2024-03-04");
  assert.equal(kafka.highlights[0].page, "3");
  assert.equal(kafka.highlights[0].loc, 35);

  const soseki = book(books, "草枕");
  assert.equal(soseki.highlights.length, 1);
  assert.equal(soseki.highlights[0].note, "何度読んでも身につまされる。");
  assert.equal(soseki.highlights[0].page, "3");
  assert.equal(soseki.highlights[0].loc, 12);
  assert.equal(soseki.highlights[0].date, "2024-03-04");

  assert.equal(book(books, "道德經").highlights[0].page, "3");
  assert.equal(book(books, "道德經").highlights[0].loc, 41);
  assert.equal(book(books, "道德經").highlights[0].date, "2017-11-13");
  assert.equal(book(books, "Pride and Prejudice").highlights[0].page, "ix");
  assert.equal(book(books, "Pride and Prejudice").highlights[0].loc, 247);
  assert.equal(book(books, "Du côté de chez Swann").highlights[0].date, "2017-08-16");
  assert.equal(book(books, "Don Quijote de la Mancha").highlights[0].date, "2019-10-12");
  assert.equal(book(books, "La Divina Commedia").highlights[0].loc, 453);
  assert.equal(book(books, "Dom Casmurro").highlights[0].date, "2019-11-29");
  assert.equal(book(books, "飘（上下） (外国文学名著名译丛书)").author, "(美)米切尔");

  // the publisher's clipping limit is flagged, not shown as a highlight
  const limited = book(books, "Some Recent Bestseller").highlights[0];
  assert.equal(limited.limited, true);
  assert.equal(limited.text, "");
  assert.equal(stats.limited, 1);

  const pdf = book(books, "My Research Paper.pdf");
  assert.equal(pdf.author, "");
  assert.equal(pdf.highlights[0].page, "14");

  // "Loc. 1234-35" is firmware shorthand for 1234–1235
  const old = book(books, "Old Kindle Book").highlights[0];
  assert.equal(old.loc, 1234);
  assert.equal(old.locEnd, 1235);
  assert.equal(old.date, "2013-03-04");
});

test("Kindle clippings: a note on a passage the clipping limit held back is still the reader's", () => {
  const entry = (kind, loc, text) =>
    `Deep Work (Cal Newport)\r\n- Your ${kind} on Location ${loc} | Added on Monday, March 4, 2024 9:15:02 PM\r\n\r\n${text}\r\n==========\r\n`;
  const withheld = "<You have reached the clipping limit for this item>";
  const r = parseKindleClippings(
    entry("Highlight", "100-102", withheld) +
    entry("Note", "102", "my own thought about this") +
    entry("Highlight", "300-301", withheld));
  assert.equal(r.stats.limited, 2);
  // The withheld passages are counted and never shown. Folded under one of
  // them, the note would be hidden with it; it stands on its own instead.
  assert.deepEqual(r.books[0].highlights.map((h) => [h.limited, h.text, h.note, h.loc]), [
    [true, "", "", 100],
    [false, "", "my own thought about this", 102],
    [true, "", "", 300],
  ]);
});

test("Kindle clippings: a UTF-16 file and an empty file", async () => {
  const text = "Book (A B)\r\n- Your Highlight on Location 1-2 | Added on Monday, March 4, 2024 10:15:32 AM\r\n\r\nHello there.\r\n==========\r\n";
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]);
  const [r] = await readFiles([{ name: "My Clippings.txt", bytes: new Uint8Array(utf16) }]);
  assert.equal(r.kind, "kindle");
  assert.equal(r.books[0].highlights[0].text, "Hello there.");
  const [empty] = await readFiles([{ name: "x.txt", bytes: new Uint8Array(Buffer.from("hello world")) }]);
  assert.equal(empty.error, "unknown_format");
});

test("Kindle app notebook export: mismatched tags, note attached to its passage", () => {
  const { books, stats } = parseKindleNotebook(fixture("kindle-notebook.html").toString("utf8"));
  assert.equal(books.length, 1);
  assert.equal(books[0].title, "Walden & Civil Disobedience");
  assert.equal(books[0].author, "Henry David Thoreau");
  assert.equal(books[0].highlights.length, 2);
  const [a, b] = books[0].highlights;
  assert.equal(a.text, "The mass of men lead lives of quiet desperation.");
  assert.equal(a.note, "Still true.");
  assert.equal(a.color, "yellow");
  assert.equal(a.page, "5");
  assert.equal(a.loc, 62);
  assert.equal(a.chapter, "Economy");
  assert.equal(b.chapter, "Where I Lived, and What I Lived For");
  assert.equal(b.color, "blue");
  assert.equal(stats.bookmarks, 1);
});

test("tolino notes.txt: German, English and French devices", () => {
  const { books, stats } = parseTolinoNotes(fixture("tolino-notes.txt").toString("utf8"));
  const goal = book(books, "The Goal: A Process of Ongoing Improvement");
  assert.equal(goal.author, "Eliyahu M. Goldratt");
  assert.equal(goal.highlights[0].page, "286");
  assert.equal(goal.highlights[0].date, "2023-08-15");
  assert.match(goal.highlights[0].text, /^"So why do you think/);

  const ender = book(books, "Ender's Game");
  assert.equal(ender.highlights.length, 2);
  assert.equal(ender.highlights[0].page, "77");
  assert.equal(ender.highlights[0].date, "2023-08-20");       // month/day/year on an English device
  assert.match(ender.highlights[0].text, /^Ender laughed\./);
  assert.equal(ender.highlights[1].note, 'Test Note\n"Double quotes" at beginning.');
  assert.equal(ender.highlights[1].text, "Then run the simulations and see which ones are hardest, which easiest.");

  const merkel = book(books, "Miss Merkel");
  assert.match(merkel.highlights[0].text, /^In diesem Moment realisierte Angela/);
  assert.equal(merkel.highlights[0].date, "2022-08-21");

  const daudet = book(books, "Le Petit Chose");
  assert.equal(daudet.highlights[0].date, "2024-01-03");
  assert.equal(daudet.highlights[0].page, "12");
  assert.equal(stats.bookmarks, 1);
});

test("CSV: a Readwise export, quoted commas and line breaks", () => {
  const { books } = parseHighlightsCsv(fixture("readwise.csv").toString("utf8"));
  const walden = book(books, "Walden");
  assert.equal(walden.author, "Henry David Thoreau");
  assert.equal(walden.highlights.length, 2);
  assert.equal(walden.highlights[0].note, 'Still true, "always".');
  assert.equal(walden.highlights[0].loc, 62);
  assert.equal(walden.highlights[0].date, "2024-03-04");
  assert.equal(walden.highlights[0].fav, true);
  assert.equal(walden.highlights[1].text, "A second line, with a break");
  assert.equal(walden.highlights[1].page, "12");
  assert.equal(book(books, "道德經").highlights[0].text, "千里之行，始於足下。");
});

test("CSV: semicolon-separated sheet with localized headers; missing text column", () => {
  const de = "Zitat;Buch;Autor;Seite\r\n\"Ein Buch muß die Axt sein für das gefrorene Meer in uns.\";Briefe;Franz Kafka;27\r\n";
  const { books } = parseHighlightsCsv(de);
  assert.equal(books[0].title, "Briefe");
  assert.equal(books[0].author, "Franz Kafka");
  assert.equal(books[0].highlights[0].page, "27");
  assert.throws(() => parseHighlightsCsv("a,b\n1,2\n"), (e) => e.code === "no_text_column");
});

test("JSON: the desktop app's markwell/1 document", () => {
  const doc = {
    schema: "markwell/1", generator: "markwell/0.2.1", generated: "2026-06-01",
    books: [{ title: "Walden", author: "Henry David Thoreau", volume_id: "x",
      highlights: [{ text: "Simplify, simplify.", note: null, date: "2024-07-01", chapter_index: 2 }] }],
  };
  const { books } = parseMarkwellJson(JSON.stringify(doc));
  assert.equal(books[0].highlights[0].text, "Simplify, simplify.");
  assert.equal(books[0].highlights[0].chapterIndex, 2);
  assert.equal(books[0].highlights[0].date, "2024-07-01");
  assert.throws(() => parseMarkwellJson("{}"), (e) => e.code === "not_markwell_json");
});

function koboFixture() {
  const db = new SQL.Database();
  db.run(`
    CREATE TABLE content (ContentID TEXT, ContentType TEXT, Title TEXT, Attribution TEXT, VolumeIndex INTEGER);
    CREATE TABLE Bookmark (BookmarkID TEXT, VolumeID TEXT, ContentID TEXT, Text TEXT, Annotation TEXT,
                           DateCreated TEXT, ChapterProgress REAL, StartOffset INTEGER, Hidden TEXT, Color INTEGER);
    INSERT INTO content VALUES ('vol-walden', '6', 'Walden', 'Henry David Thoreau', NULL);
    INSERT INTO content VALUES ('vol-walden!ch02.xhtml', '9', 'Where I Lived', NULL, 2);
    INSERT INTO content VALUES ('vol-walden!ch01.xhtml', '9', 'Economy', NULL, 1);
    INSERT INTO content VALUES ('vol-walden!ch01.xhtml', '9', 'Economy', NULL, 1);
    INSERT INTO Bookmark VALUES ('b1', 'vol-walden', 'vol-walden!ch02.xhtml', 'I went to the woods because I wished to live deliberately.', NULL, '2024-05-02T10:10:53.000', 0.1, 10, 'false', 0);
    INSERT INTO Bookmark VALUES ('b2', 'vol-walden', 'vol-walden!ch01.xhtml', '  The mass of men lead lives
       of quiet desperation. ', 'Still true.', '2024-05-09T09:00:00Z', 0.5, 4, 'false', 2);
    INSERT INTO Bookmark VALUES ('b3', 'vol-walden', 'vol-walden!ch01.xhtml', 'hidden one', NULL, '2024-05-09T09:00:00Z', 0.6, 4, 'true', 0);
    INSERT INTO Bookmark VALUES ('b4', 'vol-walden', 'vol-walden!ch01.xhtml', NULL, NULL, '2024-05-09T09:00:00Z', 0.7, 4, 'false', 0);
    INSERT INTO Bookmark VALUES ('b5', 'file:///mnt/onboard/Removed%20Book.epub', 'x!c1', 'An orphan highlight.', NULL, NULL, 0, 0, 'false', NULL);
  `);
  const bytes = db.export();
  db.close();
  return bytes;
}

test("Kobo: reading order, duplicated chapter rows, hidden rows, removed books", async () => {
  const bytes = koboFixture();
  assert.equal(isSqlite(bytes), true);
  const [r] = await readFiles([{ name: "KoboReader.sqlite", bytes }], { openSqlite });
  assert.equal(r.kind, "kobo");
  assert.equal(r.error, "");
  const walden = book(r.books, "Walden");
  assert.equal(walden.author, "Henry David Thoreau");
  // chapter 1 sorts before chapter 2 although it was highlighted later; the
  // duplicated chapter row did not double the highlight
  assert.deepEqual(walden.highlights.map((h) => h.text), [
    "The mass of men lead lives of quiet desperation.",
    "I went to the woods because I wished to live deliberately.",
  ]);
  assert.equal(walden.highlights[0].note, "Still true.");
  assert.equal(walden.highlights[0].chapter, "Economy");
  assert.equal(walden.highlights[0].color, "blue");
  assert.equal(walden.highlights[1].chapter, "Where I Lived");
  assert.ok(walden.highlights[0].date.startsWith("2024-05-0"));
  assert.equal(book(r.books, "Removed Book").highlights[0].text, "An orphan highlight.");
});

test("Kobo: an old firmware without optional columns still reads", async () => {
  const db = new SQL.Database();
  db.run(`CREATE TABLE content (ContentID TEXT, Title TEXT);
          CREATE TABLE Bookmark (VolumeID TEXT, ContentID TEXT, Text TEXT);
          INSERT INTO content VALUES ('v', 'Old Book');
          INSERT INTO Bookmark VALUES ('v', 'v!c1', 'A line.');`);
  const bytes = db.export(); db.close();
  const [r] = await readFiles([{ name: "KoboReader.sqlite", bytes }], { openSqlite });
  assert.equal(r.kind, "kobo");
  assert.equal(r.books[0].title, "Old Book");
  assert.equal(r.books[0].highlights[0].text, "A line.");
});

test("SQLite: an unrelated database is named as such, and no engine is a clean error", async () => {
  const db = new SQL.Database();
  db.run("CREATE TABLE t (x); INSERT INTO t VALUES (1);");
  const bytes = db.export(); db.close();
  const [r] = await readFiles([{ name: "other.sqlite", bytes }], { openSqlite });
  assert.equal(r.error, "unknown_database");
  const [noEngine] = await readFiles([{ name: "other.sqlite", bytes }]);
  assert.equal(noEngine.error, "sqlite_unavailable");
});

test("Kindle Vocabulary Builder: words with the sentence they were met in", async () => {
  const db = new SQL.Database();
  db.run(`CREATE TABLE WORDS (id TEXT, word TEXT, stem TEXT, lang TEXT, category INTEGER, timestamp INTEGER, profileid TEXT);
          CREATE TABLE LOOKUPS (id TEXT, word_key TEXT, book_key TEXT, dict_key TEXT, pos TEXT, usage TEXT, timestamp INTEGER);
          CREATE TABLE BOOK_INFO (id TEXT, asin TEXT, guid TEXT, lang TEXT, title TEXT, authors TEXT);
          INSERT INTO WORDS VALUES ('en:deliberately', 'deliberately', 'deliberate', 'en', 0, 1714640000000, '');
          INSERT INTO BOOK_INFO VALUES ('b1', 'A', 'G', 'en', 'Walden', 'Thoreau, Henry David');
          INSERT INTO LOOKUPS VALUES ('l1', 'en:deliberately', 'b1', 'd', '100', 'I wished to live deliberately. ', 1714640000000);`);
  const bytes = db.export(); db.close();
  const [r] = await readFiles([{ name: "vocab.db", bytes }], { openSqlite });
  assert.equal(r.kind, "vocab");
  assert.deepEqual(
    { word: r.vocab[0].word, stem: r.vocab[0].stem, usage: r.vocab[0].usage, book: r.vocab[0].book, author: r.vocab[0].author },
    { word: "deliberately", stem: "deliberate", usage: "I wished to live deliberately.", book: "Walden", author: "Henry David Thoreau" });
});

test("Apple Books: highlights get their titles from the library file, in reading order", async () => {
  const ann = new SQL.Database();
  ann.run(`CREATE TABLE ZAEANNOTATION (ZANNOTATIONASSETID TEXT, ZANNOTATIONSELECTEDTEXT TEXT, ZANNOTATIONNOTE TEXT,
             ZANNOTATIONCREATIONDATE REAL, ZANNOTATIONSTYLE INTEGER, ZANNOTATIONDELETED INTEGER,
             ZFUTUREPROOFING5 TEXT, ZPLLOCATIONRANGESTART INTEGER, ZANNOTATIONLOCATION TEXT);
           INSERT INTO ZAEANNOTATION VALUES ('ASSET1', 'Second in the book.', NULL, 730000000, 3, 0, 'Two', 0, 'epubcfi(/6/14[c2]!/4/2,/1:0,/1:9)');
           INSERT INTO ZAEANNOTATION VALUES ('ASSET1', 'First in the book.', 'a note', 730000100, 2, 0, 'One', 0, 'epubcfi(/6/8[c1]!/4/10,/1:0,/1:9)');
           INSERT INTO ZAEANNOTATION VALUES ('ASSET1', 'Deleted.', NULL, 730000200, 3, 1, 'One', 0, 'epubcfi(/6/8[c1]!/4/12,/1:0,/1:9)');`);
  const lib = new SQL.Database();
  lib.run(`CREATE TABLE ZBKLIBRARYASSET (ZASSETID TEXT, ZTITLE TEXT, ZAUTHOR TEXT);
           INSERT INTO ZBKLIBRARYASSET VALUES ('ASSET1', 'Walden', 'Henry David Thoreau');`);
  const annBytes = ann.export(), libBytes = lib.export();
  ann.close(); lib.close();

  const both = await readFiles([
    { name: "AEAnnotation.sqlite", bytes: annBytes }, { name: "BKLibrary.sqlite", bytes: libBytes },
  ], { openSqlite });
  const hl = both.find((r) => r.kind === "apple");
  assert.equal(hl.books[0].title, "Walden");
  assert.deepEqual(hl.books[0].highlights.map((h) => h.text), ["First in the book.", "Second in the book."]);
  assert.equal(hl.books[0].highlights[0].note, "a note");
  assert.equal(hl.books[0].highlights[0].color, "blue");
  assert.equal(hl.hint, "");

  const [alone] = await readFiles([{ name: "AEAnnotation.sqlite", bytes: annBytes }], { openSqlite });
  assert.equal(alone.hint, "apple_needs_library");
  assert.equal(alone.books[0].title, "ASSET1");
});

test("Kindle e-mail export: the notebook CSV is recognised by its shape", async () => {
  const bytes = fixture("kindle-email-notebook.csv");
  const [r] = await readFiles([{ name: "PRIDE AND PREJUDICE-notebook.csv", bytes }], { openSqlite });
  assert.equal(r.kind, "kindle-email");
  assert.equal(r.source, "kindle");
  assert.equal(r.books.length, 1);
  const [book] = r.books;
  assert.equal(book.title, "PRIDE AND PREJUDICE");
  assert.equal(book.author, "Jane Austen");
  assert.equal(book.highlights.length, 3);
  const [first, second, third] = book.highlights;
  assert.match(first.text, /^It is a truth universally acknowledged/);
  assert.equal(first.note, "The most quoted opening in English.");
  assert.equal(first.fav, true, "a starred note stars its passage");
  assert.equal(first.color, "yellow");
  assert.equal(first.loc, 21);
  assert.equal(second.loc, 1204, "thousands separators are not decimal points");
  assert.equal(third.text, "");
  assert.equal(third.note, "A note that stands alone.");
  assert.equal(r.stats.bookmarks, 1);
});

test("an ordinary four-column CSV is not mistaken for a Kindle e-mail export", async () => {
  const csv = "Highlight,Title,Author,Note\nA line,Book,Someone,\nAnother,Book,Someone,why\nThird,Book,Someone,\nFourth,Book,Someone,\n";
  const [r] = await readFiles([{ name: "sheet.csv", bytes: new TextEncoder().encode(csv) }], { openSqlite });
  assert.equal(r.kind, "csv");
  assert.equal(r.books[0].highlights.length, 4);
});
