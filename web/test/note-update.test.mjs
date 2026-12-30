/* Bringing a reader's Obsidian notes up to date — run with `node --test "test/*.test.mjs"` in web/. */

import { test } from "node:test";
import assert from "node:assert/strict";

import { emptyLibrary, mergeBooks, readable } from "../src/app/lib/library.js";
import { exportHighlights } from "../src/app/lib/exporters.js";
import { updateNotes } from "../src/app/lib/note-update.js";

const WALDEN = { title: "Walden: Or, Life", author: "Henry David Thoreau" };
const hl = (text, extra = {}) => ({ text, note: "", date: "2024-05-02", loc: 1, ...extra });
const FIRST = [hl("The mass of men lead lives of quiet desperation.", { loc: 62, note: "Still true." }), hl("Simplify, simplify.", { loc: 900 })];
const LATER = hl("Simplify.", { loc: 950, date: "2026-12-30" });       // its words also occur inside an older passage

const add = (lib, book, highlights) => mergeBooks(lib, [{ ...book, highlights }], "kindle");
const entries = (lib) => lib.books.map((book) => ({ book, highlights: readable(book) }));
const bytes = (s) => new TextEncoder().encode(s);
const file = (name, text) => ({ name, bytes: bytes(text) });
const OPTS = { date: "2026-12-30" };

/** What the Obsidian export puts in the vault, unpacked. */
function vault(lib, options = {}) {
  const zip = Buffer.from(exportHighlights("obsidian", entries(lib), { date: "2026-12-01", ...options }).bytes);
  const out = {};
  for (let at = 0; zip.readUInt32LE(at) === 0x04034b50;) {
    const size = zip.readUInt32LE(at + 18), nameLength = zip.readUInt16LE(at + 26), start = at + 30 + nameLength;
    out[zip.toString("utf8", at + 30, start)] = zip.toString("utf8", start, start + size);
    at = start + size;
  }
  return out;
}
function start(options) {
  const lib = emptyLibrary();
  add(lib, WALDEN, FIRST);
  return { lib, note: vault(lib, options)["Walden.md"] };
}
const unmarked = (note) => note.replace(/\n<!-- markwell .*-->\n/, "");      // as exported before there were marks
const count = (text, part) => text.split(part).length - 1;

for (const style of ["quote", "bullet"]) for (const old of [false, true]) {
  test(`only what is new is added (${style}${old ? ", a note without marks" : ""})`, () => {
    const { lib, note } = start({ style });
    const mine = (old ? unmarked(note) : note) + "\nMy own thought.\n";
    assert.equal(updateNotes([file("Walden.md", mine)], entries(lib), { ...OPTS, style }).files(false).length, 0);

    add(lib, WALDEN, [...FIRST, LATER]);
    const r = updateNotes([file("Walden.md", mine)], entries(lib), { ...OPTS, style });
    assert.deepEqual(r.notes.map((n) => [n.newHighlights, n.newNotes]), [[1, 0]]);
    const [out] = r.files(false);
    assert.equal(out.name, "Walden.md");
    assert.equal(count(out.text, "quiet desperation"), 1);
    assert.ok(out.text.indexOf("My own thought.") < out.text.indexOf("## New highlights · 2026-12-30"));
    assert.match(out.text, style === "bullet" ? /^- Simplify\. \(/m : /^> Simplify\.$/m);
    assert.match(out.text, /^highlights: 3$/m);
    assert.match(out.text, /^\*Henry David Thoreau\* · 3 highlights · 2024–2026$/m);
    assert.equal(count(out.text, "<!-- markwell"), 1);
    // and a second time there is nothing to do
    assert.equal(updateNotes([file("Walden.md", out.text)], entries(lib), { ...OPTS, style }).files(false).length, 0);
  });
}

test("every line the reader wrote survives, in order; what they deleted or trimmed is not brought back", () => {
  const { lib, note } = start();
  const mine = note
    .replace(/> The mass of men[^\n]*\n\n\*\*Note:\*\*[^\n]*\n/, "")            // deleted
    .replace("> Simplify, simplify.", () => "> Simplify… $& $1\n\nWhy *twice*?")   // trimmed, and written under
    .replace("tags:\n", "rating: 5\ntags:\n") + "\n## My summary\n\n- a\n- b\n";
  add(lib, WALDEN, [LATER]);
  const [out] = updateNotes([file("Renamed by me.md", mine)], entries(lib), OPTS).files(false);
  assert.equal(out.name, "Renamed by me.md");
  assert.doesNotMatch(out.text, /quiet desperation|Simplify, simplify/);
  const after = out.text.split("\n");
  let at = -1;
  for (const line of mine.split("\n").filter((l) => l && !/^(<!-- markwell|highlights:|exported:|\*Henry)/.test(l))) {
    at = after.indexOf(line, at + 1);
    assert.ok(at >= 0, line);
  }
});

test("a note written since is added with its passage quoted, and is not counted as a highlight", () => {
  const { lib, note } = start();
  add(lib, WALDEN, [hl("The mass of men lead lives of quiet desperation.", { loc: 62, note: "On a second reading." })]);
  const r = updateNotes([file("Walden.md", note)], entries(lib), OPTS);
  assert.deepEqual(r.notes.map((n) => [n.newHighlights, n.newNotes]), [[0, 1]]);
  const text = r.files(false)[0].text;
  assert.match(text, /\*\*Note:\*\* On a second reading\./);
  assert.equal(count(text, "Still true."), 1);
  assert.match(text, /^highlights: 2$/m);
});

test("a note is matched to its book, or left alone", () => {
  const lib = emptyLibrary();
  add(lib, { title: "Poems", author: "A" }, [hl("one")]);
  add(lib, { title: "Poems", author: "B" }, [hl("two")]);
  const r = updateNotes([
    file("x.md", "---\ntitle: Poems\nauthor: 'B'\n---\n\nmine\n"),             // re-quoted by Obsidian
    file("y.md", "# Poems\n\nwhose?\n"),                                       // two books could be meant
    file("Diary.md", "Dear diary\n"),
    { name: "z.md", bytes: new Uint8Array([0x23, 0x20, 0xff, 0xfe, 0x41]) },   // not UTF-8
  ], entries(lib), OPTS);
  assert.deepEqual(r.notes.map((n) => n.name), ["x.md"]);
  assert.equal(r.others, 3);
  assert.deepEqual(r.missing.map((e) => e.book.author), ["A"]);
  assert.deepEqual(r.files(false).map((f) => f.name), ["x.md"]);
  assert.deepEqual(r.files(true).map((f) => f.name), ["x.md", "Poems.md"]);
});

test("Windows line endings and a byte-order mark are kept", () => {
  const { lib, note } = start();
  add(lib, WALDEN, [LATER]);
  const [out] = updateNotes([file("Walden.md", "\uFEFF" + note.replace(/\n/g, "\r\n"))], entries(lib), OPTS).files(false);
  assert.ok(out.text.startsWith("\uFEFF---\r\n"));
  assert.doesNotMatch(out.text, /[^\r]\n/);
  assert.match(out.text, /^highlights: 3\r$/m);
});

test("index.md follows: counts go up, and a new book gets its line", () => {
  const lib = emptyLibrary();
  add(lib, WALDEN, FIRST);
  const before = vault(lib);
  add(lib, WALDEN, [LATER]);
  add(lib, { title: "道德經", author: "老子" }, [hl("千里之行，始於足下。")]);
  const r = updateNotes(Object.entries(before).map(([n, t]) => file(n, t)), entries(lib), OPTS);
  assert.equal(r.others, 0);
  const files = Object.fromEntries(r.files(true).map((f) => [f.name, f.text]));
  assert.deepEqual(Object.keys(files), ["Walden.md", "道德經.md", "index.md"]);
  assert.match(files["index.md"], /^\*\*4\*\* highlights · 2 · 2026-12-30$/m);
  assert.match(files["index.md"], /^\| \[\[Walden\\\|.* \| 3 \| 2024–2026 \|\n\| \[\[道德經\\\|/m);
  assert.match(files["道德經.md"], /<!-- markwell b/);
});

for (const old of [false, true]) {
  test(`the same words noted under a second passage are not taken for the first${old ? " (a note without marks)" : ""}`, () => {
    const lib = emptyLibrary();
    add(lib, WALDEN, [hl("One.", { loc: 1, note: "Important" }), hl("Two.", { loc: 2 })]);
    const note = vault(lib)["Walden.md"];
    add(lib, WALDEN, [hl("Two.", { loc: 2, note: "Important" })]);
    const r = updateNotes([file("Walden.md", old ? unmarked(note) : note)], entries(lib), OPTS);
    assert.deepEqual(r.notes.map((n) => [n.newHighlights, n.newNotes]), [[0, 1]]);
    assert.match(r.files(false)[0].text, /## New highlights[^\n]*\n\n> Two\.\n\n\*\*Note:\*\* Important/);
  });
}

test("a book index.md lists, but whose note was not chosen, gets no new note over the old one", () => {
  const lib = emptyLibrary();
  add(lib, WALDEN, FIRST);
  add(lib, { title: "A | B", author: "C" }, [hl("x")]);
  const before = vault(lib);
  add(lib, WALDEN, [LATER]);
  const r = updateNotes([file("Walden.md", before["Walden.md"]), file("index.md", before["index.md"])], entries(lib), OPTS);
  assert.deepEqual([r.missing.length, r.notChosen], [0, 1]);
  const files = Object.fromEntries(r.files(true).map((f) => [f.name, f.text]));
  assert.deepEqual(Object.keys(files), ["Walden.md", "index.md"]);
  assert.match(files["index.md"], /^\*\*4\*\* highlights · 2 · /m);
});
