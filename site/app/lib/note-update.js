/* Markwell web — bringing notes that are already in Obsidian up to date.

   A reader exports a book, writes their own thoughts into the note, and goes
   on reading. This adds what they have marked since to that same note, and
   nothing else about it changes: no line they wrote is moved or rewritten,
   a passage they deleted stays deleted, one they trimmed stays trimmed.

   What is new goes to the end, under a dated heading. Sorting it in between
   the older passages would mean guessing which of them the reader's own
   lines belong to.

   How a passage is known to be in a note already:
     - by the marks the export leaves in a comment (exporters.js, noteMarks),
       which hold even when the reader has edited or deleted the passage;
     - for notes exported before there were marks, and for passages pasted in
       by hand, by a line of the note that reads the same.

   Pure, like the exporters: files in, files out. The reader picks the notes
   and saves the result; nothing here knows where either lives. */

import { bookId } from "./library.js";
import { fileStem, textKey, titleKey } from "./util.js";
import { bookNote, indexRow, marksComment, noteMarks, passageLines, withDefaults } from "./exporters.js";

const MARKS = /<!-- markwell (b[0-9a-z]+): ?([0-9a-z ]*)-->\n?/g;
const FRONT = /^---\n([\s\S]*?\n)?---(?:\n|$)/;

const stemOf = (name) => name.replace(/\.(md|markdown)$/i, "");

/** One property of the front matter, however Obsidian has re-quoted it. */
function property(front, key) {
  const m = new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(front);
  const v = m ? m[1].trim() : "";
  if (/^".*"$/.test(v)) return v.slice(1, -1).replace(/\\(["\\])/g, "$1");
  if (/^'.*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
  return v;
}

function readNote(file) {
  let raw;
  // Not UTF-8 means not ours, and writing it back would damage it.
  try { raw = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(file.bytes); } catch (_) { return null; }
  const text = raw.replace(/\r\n/g, "\n");
  const plain = text.replace(/^\uFEFF/, "");
  const front = FRONT.exec(plain);
  const props = front ? front[1] || "" : "";
  const body = front ? plain.slice(front[0].length) : plain;
  const h1 = /^# (.+)$/m.exec(body);
  const marks = new Set();
  let book = "";
  for (const m of text.matchAll(MARKS)) {
    book = book || m[1];
    m[2].split(" ").filter(Boolean).forEach((x) => marks.add(x));
  }
  return {
    file, text, crlf: raw !== text, marks, book,
    title: property(props, "title") || (h1 ? h1[1].trim() : ""), author: property(props, "author"),
  };
}

/** Which book each note is about. A book has one note: the surest match wins. */
function matchNotes(notes, entries) {
  const byId = new Map(entries.map((e) => [e.book.id, e]));
  const byTitle = new Map();
  for (const e of entries) {
    const key = titleKey(e.book.title);
    byTitle.set(key, byTitle.has(key) ? null : e);      // two books of one title: the title alone won't do
  }
  const matched = new Map();
  const tries = [
    (n) => byId.get(n.book),
    (n) => !n.book && n.title && byId.get(bookId(n.title, n.author)),
    (n) => !n.book && n.title && byTitle.get(titleKey(n.title)),
  ];
  for (const find of tries) {
    for (const n of notes) {
      if (matched.has(n)) continue;
      const e = find(n);
      if (e && !Array.from(matched.values()).includes(e)) matched.set(n, e);
    }
  }
  return matched;
}

/* Every line of the note as the text it carries, without the Markdown the
   export puts around a passage or a note. Whole lines are compared: a short
   passage ("Simplify.") may well occur inside a longer one. */
function formsOf(line) {
  const bare = line.trim().replace(/^(?:>\s?)+/, "").replace(/^[-*+]\s+/, "").trim();
  return new Set([bare, bare.replace(/^\*\*[^*]+:\*\*\s*/, "")].flatMap((f) => [
    textKey(f),
    textKey(f.replace(/^\\/, "").replace(/^(\d+)\\/, "$1")),
    textKey(f.replace(/ \([^()]*\)$/, "")),      // a bullet's "(p. 3, 2024-01-02)"
  ]));
}

/* What can be read in a note: which passages are there, and which lines stand
   under each of them. "Important" may be written under two passages, so a
   line of a note counts only where its own passage is. */
function reader(text, highlights) {
  const lines = text.split("\n").map(formsOf);
  const at = new Map();                              // what a line says → where it stands
  lines.forEach((forms, i) => forms.forEach((f) => { if (at.has(f)) at.get(f).push(i); else at.set(f, [i]); }));
  const rows = (s) => s.split("\n").filter((l) => textKey(l));
  const anywhere = (s) => at.has(textKey(s));
  const ends = new Set(highlights.flatMap((h) => rows(h.text).slice(-1)).map(textKey));
  return {
    passage: (h) => rows(h.text).every(anywhere),
    noteLine(h, line) {
      const last = rows(h.text).pop();
      if (!last) return anywhere(line);              // a note that has no passage
      const key = textKey(line);
      for (const i of at.get(textKey(last)) || []) {
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].has(key)) return true;
          if (Array.from(lines[j]).some((f) => ends.has(f))) break;
        }
      }
      return false;
    },
  };
}

function widen(years, highlights) {
  const all = [...(years.match(/\d{4}/g) || []), ...highlights.map((h) => (h.date || "").slice(0, 4)).filter(Boolean)].sort();
  if (!all.length) return years;
  return all[0] === all[all.length - 1] ? all[0] : `${all[0]}–${all[all.length - 1]}`;
}

/* The counts Markwell wrote at the top of a note. They are corrected where
   they still read as Markwell wrote them, and left alone where they do not. */
function recount(text, fresh, opts) {
  const n = fresh.length;
  let head = "", body = text;
  const front = FRONT.exec(text.replace(/^\uFEFF/, ""));
  if (front) {
    const at = front[0].length + (text.startsWith("\uFEFF") ? 1 : 0);
    head = text.slice(0, at)
      .replace(/^(highlights:[ \t]*)(\d+)[ \t]*$/m, (_, k, old) => k + (Number(old) + n))
      .replace(/^(exported:[ \t]*)\d{4}-\d{2}-\d{2}[ \t]*$/m, (_, k) => k + opts.date);
    body = text.slice(at);
  }
  const label = opts.labels.highlights.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const sub = new RegExp(`^(\\uFEFF?# .+\\n\\n(?:\\*.+\\* · )?)(\\d+)( ${label})(?: · (\\d{4}(?:–\\d{4})?))?(?=\\n|$)`, "m");
  body = body.replace(sub, (_, before, old, words, years) => {
    const range = widen(years || "", fresh);
    return before + (Number(old) + n) + words + (range ? ` · ${range}` : "");
  });
  return head + body;
}

function updateNote(note, { book, highlights }, opts) {
  const there = reader(note.text, highlights);
  const marks = new Set(note.marks);
  const fresh = [];
  let newHighlights = 0, newNotes = 0;
  for (const h of highlights) {
    const m = noteMarks(h);
    const knownText = !m.text || marks.has(m.text) || there.passage(h);
    const lines = m.note.filter((x) => !marks.has(x.mark) && !there.noteLine(h, x.line));
    if (m.text) marks.add(m.text);
    m.note.forEach((x) => marks.add(x.mark));
    if (m.text && !knownText) { fresh.push(h); newHighlights++; }
    // a note written since, about a passage that is here already: the passage
    // is quoted again above it, or nobody could tell what the note is about
    else if (lines.length) { fresh.push({ ...h, note: lines.map((x) => x.line).join("\n"), again: !!m.text }); newNotes++; }
  }
  // `entries`: what the note's own count goes up by (a passage quoted again is not a new one)
  const entries = fresh.filter((h) => !h.again);
  if (!fresh.length) return { text: "", newHighlights, newNotes, entries };

  const added = [`## ${opts.labels.newHighlights} · ${opts.date}`, "", ...passageLines(fresh, opts, "###")].join("\n").trimEnd();
  const kept = recount(note.text.replace(MARKS, "").trimEnd(), entries, opts);
  const text = `${kept}\n\n${added}\n\n${marksComment(book.id, marks)}\n`;
  return { text: note.crlf ? text.replace(/\n/g, "\r\n") : text, newHighlights, newNotes, entries };
}

/* The books index.md lists. Each has a note in the vault, chosen or not. */
function listedBooks(index) {
  const ids = new Set();
  for (const line of index.text.split("\n")) {
    const cells = line.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
    const link = /^\[\[(?:[^|]*\|)?(.+)\]\]$/.exec(cells[1] || "");
    if (link) ids.add(bookId(link[1], cells[2] || ""));
  }
  return ids;
}

/* index.md, as far as it is still the table the export wrote. */
function updateIndex(index, changed, created, opts) {
  const lines = index.text.split("\n");
  let last = -1, total = 0;
  lines.forEach((line, i) => {
    const link = /^\s*\|\s*\[\[(.+?)(?:\\\||\]\])/.exec(line);
    if (!link) return;
    last = i;
    const hit = changed.find((c) => stemOf(c.name).toLowerCase() === link[1].trim().toLowerCase());
    if (!hit) return;
    const cells = line.split(/(?<!\\)\|/);
    if (cells.length < 5 || !/^\s*\d+\s*$/.test(cells[3])) return;
    cells[3] = cells[3].replace(/\d+/, (n) => Number(n) + hit.entries.length);
    cells[4] = ` ${widen(cells[4], hit.entries)} `;
    lines[i] = cells.join("|");
  });
  if (last < 0) return "";
  lines.splice(last + 1, 0, ...created.map(indexRow));
  for (const c of changed) total += c.entries.length;
  for (const c of created) total += c.highlights.length;
  const text = lines.join("\n").replace(/^\*\*(\d+)\*\*( .+ · )(\d+) · \d{4}-\d{2}-\d{2}$/m,
    (_, n, words, books) => `**${Number(n) + total}**${words}${Number(books) + created.length} · ${opts.date}`);
  return index.crlf ? text.replace(/\n/g, "\r\n") : text;
}

/**
 * Add to a reader's notes what they have marked since.
 * @param {Array<{name: string, bytes: Uint8Array}>} files — the notes, as they are in the vault
 * @param {Array<{book: object, highlights: Array}>} entries — what the library has
 * @param {object} [options] — as for exportHighlights()
 * @returns {{
 *   notes: Array<{name: string, title: string, newHighlights: number, newNotes: number}>,
 *   others: number, hasIndex: boolean, notChosen: number, missing: Array<{book: object, highlights: Array}>,
 *   files: (withMissing: boolean) => Array<{name: string, text: string}>}}
 *   `others` counts files that are no note of a book in `entries`, `missing`
 *   lists the books that have no note, `notChosen` counts those
 *   that index.md says have one that was not picked, and `files()` gives what has
 *   to be saved: notes that changed, and with `withMissing` new ones too.
 */
export function updateNotes(files, entries, options) {
  const opts = withDefaults(options);
  const read = files.map(readNote);
  const index = read.find((n) => n && !n.book && /^index\.md$/i.test(n.file.name) && /^\s*\|\s*\[\[/m.test(n.text)) || null;
  const candidates = read.filter((n) => n && n !== index);
  const matched = matchNotes(candidates, entries);

  const notes = [];
  for (const [n, e] of matched) notes.push({ name: n.file.name, title: e.book.title, ...updateNote(n, e, opts) });
  notes.sort((a, b) => b.newHighlights - a.newHighlights || b.newNotes - a.newNotes);
  const found = new Set(matched.values());
  // A listed book has a note already, though it was not chosen. Making a new
  // one would hand the reader a file that replaces what they wrote in the old.
  const listed = index ? listedBooks(index) : new Set();
  const without = entries.filter((e) => !found.has(e));
  const missing = without.filter((e) => !listed.has(e.book.id));
  const changed = notes.filter((n) => n.text);

  return {
    notes, missing, hasIndex: !!index, notChosen: without.length - missing.length,
    others: files.length - matched.size - (index ? 1 : 0),
    files(withMissing) {
      const used = new Set(["index", ...files.map((f) => stemOf(f.name).toLowerCase())]);
      const created = withMissing ? missing.map((e) => ({ ...e, stem: fileStem(e.book.title, used) })) : [];
      const out = changed.map(({ name, text }) => ({ name, text }));
      for (const c of created) out.push({ name: `${c.stem}.md`, text: bookNote(c.book, c.highlights, opts) });
      if (index && out.length) {
        const text = updateIndex(index, changed, created, opts);
        if (text) out.push({ name: index.file.name, text });
      }
      return out;
    },
  };
}
