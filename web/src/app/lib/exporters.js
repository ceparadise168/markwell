/* Markwell web — exports. Every function here is pure: it takes books and
   returns {filename, mime, text | bytes}. Saving the result is the caller's
   job (views/export.js), so each format is testable under Node.

   What a reader brings in must be able to leave again, in the shape the next
   tool wants:
     obsidian  one Markdown note per book, zipped — Obsidian, Logseq, any folder of notes
     markdown  everything in one Markdown file
     notion    a CSV whose first column becomes the Notion page title
     csv       one row per highlight, for Excel / Numbers / Google Sheets
     anki      tab-separated cards with Anki's own file headers
     readwise  the column layout Readwise's bulk importer expects
     json      the documented markwell/1 schema — also this app's backup format
     text      plain text, for e-mail or printing

   Highlights and notes are always written verbatim. Only the labels around
   them ("Note", "page") are localized, and they are passed in by the caller. */

import { toCsv } from "./csv.js";
import { makeZip } from "./zip.js";
import { fileStem, hash, textKey, today } from "./util.js";
import { yearRange } from "./library.js";

export const FORMAT_IDS = ["obsidian", "markdown", "notion", "csv", "anki", "readwise", "json", "text"];

export const DEFAULT_LABELS = {
  note: "Note", page: "p.", location: "loc.", highlights: "highlights", by: "by",
  libraryTitle: "My highlights", exportedWith: "Exported with Markwell",
  newHighlights: "New highlights",
  colBook: "Book", colAuthor: "Author", colHighlights: "Highlights", colYears: "Years",
  vocabTitle: "Vocabulary",
};

const SITE = "https://markwell.page";

function yamlString(s) {
  return '"' + String(s || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}

/* A line that begins with Markdown syntax would be re-interpreted by the
   reader's notes app (a highlight starting "# " becomes a heading, "1. " a
   list). A backslash before the first character keeps it literal text. */
function mdLiteral(line) {
  return line.replace(/^(\s*)([#>+\-*]|\d+[.)])(\s)/, "$1\\$2$3");
}

/* ---------- what a note already holds ----------

   A note in Obsidian belongs to the reader the moment it is there: they write
   in it, trim a passage, delete one that no longer speaks to them. So that a
   later update (lib/note-update.js) can tell "new" from "was here, and the
   reader changed it", a note ends in a comment that no reading view shows:
   the book it belongs to, and a short mark for every passage and every line
   of a note that Markwell has ever written into it. */

export function noteMarks(h) {
  const lines = String(h.note || "").split("\n").filter((l) => textKey(l));
  return {
    text: textKey(h.text) ? h.id.slice(-6) : "",
    note: lines.map((line) => ({ line, mark: hash(h.id + "|" + textKey(line)).slice(-6) })),
  };
}

export function marksComment(bookId, marks) {
  return `<!-- markwell ${bookId}: ${Array.from(marks).join(" ")} -->`;
}

function marksOf(highlights) {
  const marks = new Set();
  for (const h of highlights) {
    const m = noteMarks(h);
    if (m.text) marks.add(m.text);
    for (const n of m.note) marks.add(n.mark);
  }
  return marks;
}

/** A book's own note, as the Obsidian export writes it. */
export function bookNote(book, highlights, opts) {
  return bookMarkdown(book, highlights, opts) + "\n" + marksComment(book.id, marksOf(highlights)) + "\n";
}

function positionBits(h, L) {
  const bits = [];
  if (h.page) bits.push(`${L.page} ${h.page}`);
  else if (h.loc != null && (h.source === "kindle")) bits.push(`${L.location} ${h.loc}`);
  if (h.date) bits.push(h.date);
  return bits;
}

/** The passages themselves, under a heading for every chapter that has a name. */
export function passageLines(highlights, opts, heading = "##") {
  const L = opts.labels;
  const out = [];
  let chapter = null;
  for (const h of highlights) {
    if (h.chapter && h.chapter !== chapter) { chapter = h.chapter; out.push(`${heading} ${chapter}`, ""); }
    const bits = opts.meta ? positionBits(h, L) : [];
    if (opts.style === "bullet") {
      const tail = bits.length ? ` (${bits.join(", ")})` : "";
      if (h.text) out.push(`- ${h.text}${tail}`);
      if (h.note) {
        const lines = h.note.split("\n");
        const pad = h.text ? "  " : "";
        out.push(`${pad}- **${L.note}:** ${lines[0]}`, ...lines.slice(1).map((l) => `${pad}  ${l}`));
      }
    } else {
      if (h.text) out.push(`> ${mdLiteral(h.text)}`, "");
      if (h.note) out.push(`**${L.note}:** ${h.note.split("\n").join("  \n")}`, "");
      if (bits.length) out.push(`<small>${bits.join(" · ")}</small>`, "");
    }
  }
  return out;
}

function bookMarkdown(book, highlights, opts) {
  const L = opts.labels;
  const out = [];
  if (opts.frontmatter) {
    out.push("---",
      `title: ${yamlString(book.title)}`,
      `author: ${yamlString(book.author)}`,
      `highlights: ${highlights.length}`,
      `source: ${yamlString((book.sources || []).join(", "))}`,
      `exported: ${opts.date}`,
      "tags:", "  - highlights",
      "---", "");
  }
  out.push(`# ${book.title}`, "");
  const sub = [book.author && `*${book.author}*`, `${highlights.length} ${L.highlights}`, yearRange({ highlights })]
    .filter(Boolean).join(" · ");
  out.push(sub, "");
  out.push(...passageLines(highlights, opts));
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/** A book's line in index.md. */
export function indexRow({ stem, book, highlights }) {
  const cell = (s) => String(s || "").replace(/\|/g, "\\|");
  return `| [[${stem}\\|${cell(book.title)}]] | ${cell(book.author)} | ${highlights.length} | ${yearRange({ highlights })} |`;
}

function indexMarkdown(entries, opts) {
  const L = opts.labels;
  const total = entries.reduce((n, e) => n + e.highlights.length, 0);
  const rows = entries.map(indexRow);
  return [
    `# ${L.libraryTitle}`, "",
    `**${total}** ${L.highlights} · ${entries.length} · ${opts.date}`, "",
    `| ${L.colBook} | ${L.colAuthor} | ${L.colHighlights} | ${L.colYears} |`,
    "|---|---|--:|---|",
    ...rows, "",
    `<small>${L.exportedWith} — ${SITE}</small>`, "",
  ].join("\n");
}

export function withDefaults(opts = {}) {
  return {
    labels: { ...DEFAULT_LABELS, ...(opts.labels || {}) },
    frontmatter: opts.frontmatter !== false,
    meta: opts.meta !== false,
    style: opts.style === "bullet" ? "bullet" : "quote",
    date: opts.date || today(),
    name: opts.name || "markwell-highlights",
    version: opts.version || "web",
    credit: opts.credit !== false,
  };
}

/**
 * @param {string} format — one of FORMAT_IDS
 * @param {Array<{book: object, highlights: Array}>} entries — what to export
 * @param {object} [options]
 * @returns {{filename: string, mime: string, text?: string, bytes?: Uint8Array, files?: number}}
 */
export function exportHighlights(format, entries, options) {
  const opts = withDefaults(options);
  const L = opts.labels;
  const rowsOf = (fn) => entries.flatMap((e) => e.highlights.map((h) => fn(h, e.book)));
  const source = (b) => (b.author ? `${b.title} — ${b.author}` : b.title);

  switch (format) {
    case "obsidian": {
      const used = new Set(["index"]);
      const files = [], listed = [];
      for (const e of entries) {
        const stem = fileStem(e.book.title, used);
        files.push({ name: `${stem}.md`, text: bookNote(e.book, e.highlights, opts) });
        listed.push({ ...e, stem });
      }
      listed.sort((a, b) => b.highlights.length - a.highlights.length);
      files.push({ name: "index.md", text: indexMarkdown(listed, opts) });
      return { filename: `${opts.name}.zip`, mime: "application/zip", bytes: makeZip(files), files: files.length };
    }
    case "markdown": {
      const body = entries.map((e) => bookMarkdown(e.book, e.highlights, { ...opts, frontmatter: false })).join("\n---\n\n");
      const credit = opts.credit ? `\n---\n\n<small>${L.exportedWith} — ${SITE}</small>\n` : "";
      return { filename: `${opts.name}.md`, mime: "text/markdown", text: body + credit };
    }
    case "notion": {
      const rows = [["Highlight", "Book", "Author", "Note", "Date", "Page", "Location", "Chapter", "Favorite", "Source"],
        ...rowsOf((h, b) => [h.text || h.note, b.title, b.author, h.text ? h.note : "", h.date, h.page,
          h.source === "kindle" && h.loc != null ? h.loc : "", h.chapter, h.fav ? "Yes" : "", h.source])];
      return { filename: `${opts.name}-notion.csv`, mime: "text/csv", text: toCsv(rows) };
    }
    case "csv": {
      // Header names are stable machine-facing identifiers (same as the
      // desktop app's highlights.csv, plus columns it does not have).
      const rows = [["title", "author", "text", "note", "date", "page", "location", "chapter", "favorite", "source"],
        ...rowsOf((h, b) => [b.title, b.author, h.text, h.note, h.date, h.page,
          h.source === "kindle" && h.loc != null ? h.loc : "", h.chapter, h.fav ? "1" : "", h.source])];
      return { filename: `${opts.name}.csv`, mime: "text/csv", text: toCsv(rows) };
    }
    case "readwise": {
      const rows = [["Highlight", "Title", "Author", "URL", "Note", "Location", "Date"],
        ...rowsOf((h, b) => [h.text || h.note, b.title, b.author, "", h.text ? h.note : "",
          h.source === "kindle" && h.loc != null ? h.loc : (h.page || ""), h.ts ? new Date(h.ts).toISOString() : h.date])];
      return { filename: `${opts.name}-readwise.csv`, mime: "text/csv", text: toCsv(rows) };
    }
    case "anki": {
      // Anki ≥ 2.1.55 reads these headers and preselects everything, which
      // turns the import into two clicks. HTML is on so the source line can
      // sit under the note; all reader text is escaped.
      const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\t/g, " ").replace(/\r?\n/g, "<br>");
      const tag = (s) => String(s || "").normalize("NFKC").replace(/[\s\u3000"']+/g, "_").replace(/_+/g, "_").slice(0, 60);
      const lines = ["#separator:tab", "#html:true", "#tags column:3"];
      for (const e of entries) {
        for (const h of e.highlights) {
          if (!h.text) continue;
          const back = [h.note && esc(h.note), `<small>${esc(source(e.book))}</small>`].filter(Boolean).join("<br><br>");
          lines.push([esc(h.text), back, `markwell ${tag(e.book.title)}`].join("\t"));
        }
      }
      return { filename: `${opts.name}-anki.txt`, mime: "text/plain", text: lines.join("\n") + "\n" };
    }
    case "json": {
      const doc = {
        schema: "markwell/1",
        generator: `markwell-web/${opts.version}`,
        generated: opts.date,
        source: "markwell.page",
        books: entries.map((e) => ({
          title: e.book.title, author: e.book.author, volume_id: e.book.id,
          sources: e.book.sources || [],
          highlights: e.highlights.map((h) => ({
            text: h.text, note: h.note || null, date: h.date, chapter_index: h.chapterIndex || 0,
            chapter: h.chapter || "", page: h.page || "", loc: h.loc, locEnd: h.locEnd,
            ts: h.ts || 0, color: h.color || "", source: h.source || "", fav: !!h.fav,
          })),
        })),
      };
      if (options && options.vocab && options.vocab.length) doc.vocab = options.vocab;
      return { filename: `${opts.name}.json`, mime: "application/json", text: JSON.stringify(doc, null, 2) + "\n" };
    }
    case "text": {
      const blocks = [];
      for (const e of entries) {
        const rule = "=".repeat(Math.min(60, Math.max(8, Array.from(e.book.title).length + 4)));
        blocks.push(`${e.book.title}${e.book.author ? `\n${e.book.author}` : ""}\n${rule}\n`);
        for (const h of e.highlights) {
          const bits = opts.meta ? positionBits(h, L) : [];
          blocks.push([h.text, h.note && `${L.note}: ${h.note}`, bits.length && `(${bits.join(", ")})`]
            .filter(Boolean).join("\n") + "\n");
        }
      }
      if (opts.credit) blocks.push(`— ${L.exportedWith} · ${SITE}\n`);
      return { filename: `${opts.name}.txt`, mime: "text/plain", text: blocks.join("\n") };
    }
    default:
      throw new Error(`unknown export format: ${format}`);
  }
}

/** One book as Markdown, for "copy this book" — no front matter, no file. */
export function bookAsMarkdown(book, highlights, options) {
  return bookMarkdown(book, highlights, { ...withDefaults(options), frontmatter: false });
}

/**
 * Vocabulary Builder words as flashcards or as a sheet.
 * @param {"anki"|"csv"} format
 */
export function exportVocab(format, vocab, options = {}) {
  const name = options.name || "markwell-vocabulary";
  if (format === "csv") {
    const rows = [["word", "stem", "language", "sentence", "book", "author", "date", "mastered"],
      ...vocab.map((v) => [v.word, v.stem, v.lang, v.usage, v.book, v.author, v.date, v.mastered ? "1" : ""])];
    return { filename: `${name}.csv`, mime: "text/csv", text: toCsv(rows) };
  }
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\s+/g, " ");
  const lines = ["#separator:tab", "#html:true", "#tags column:3"];
  for (const v of vocab) {
    // Front: the sentence with the word blanked — recall in context beats a
    // bare word. Back: the word, its dictionary form, and where it was met.
    let sentence = esc(v.usage);
    const word = esc(v.word);
    const at = sentence.toLowerCase().indexOf(word.toLowerCase());
    const front = at >= 0
      ? sentence.slice(0, at) + "<b>[ … ]</b>" + sentence.slice(at + word.length)
      : sentence || word;
    const full = at >= 0 ? sentence.slice(0, at) + `<b>${sentence.slice(at, at + word.length)}</b>` + sentence.slice(at + word.length) : sentence;
    const back = [`<b>${word}</b>${v.stem && v.stem !== v.word ? ` (${esc(v.stem)})` : ""}`, full,
      v.book && `<small>${esc(v.book)}</small>`].filter(Boolean).join("<br><br>");
    lines.push([front, back, `markwell kindle-vocab${v.lang ? " lang-" + v.lang : ""}`].join("\t"));
  }
  return { filename: `${name}-anki.txt`, mime: "text/plain", text: lines.join("\n") + "\n" };
}
