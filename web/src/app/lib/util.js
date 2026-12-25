/* Markwell web — small pure helpers shared by importers, exporters and views.
   Everything in lib/ runs unchanged in the browser and in Node (the tests
   import these modules directly), so nothing here may touch the DOM. */

/** Collapse every run of whitespace to one space and trim. */
export function clean(s) {
  return s ? String(s).replace(/\s+/g, " ").trim() : "";
}

/** Like clean(), but keeps paragraph breaks (a reader's note may have them). */
export function cleanKeepBreaks(s) {
  if (!s) return "";
  return String(s)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[^\S\n]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** A matching key: NFKC, lower-cased, letters and digits only. Two spellings of
    the same title ("Walden " / "WALDEN") collapse to one key. */
export function matchKey(s) {
  return String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

/** A title's key: as loose as matchKey(), except for the two signs that name
    another book. "C How to Program", "C++ How to Program" and "C# How to
    Program" are three books by one author, not one book spelled three ways. */
export function titleKey(s) {
  return String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, "");
}

/** The key of a passage: what two copies of the same text share, whichever
    device or export each came from. Only what differs between such copies is
    folded — the composition and width of a character (NFKC), invisible
    hyphenation hints, curly against straight quotes, the kind of dash, the
    amount of white space.

    Everything a reader can see stays, letter case included. Unlike a title, a
    passage is not matched loosely: within one book "a < b" and "a > b", or
    "Weg" and "weg", are two things somebody marked, and both must survive. */
export function textKey(s) {
  return String(s || "")
    .normalize("NFKC")
    .replace(/[\u00AD\u200B\u2060\uFEFF]/g, "")
    .replace(/[\u2018\u2019\u201A\u201B\u02BC]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** cyrb53 — a small, fast, well-distributed 53-bit string hash. Not
    cryptographic; it only has to give re-imports the same id every time. */
export function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Local calendar date of a timestamp as YYYY-MM-DD ("" when unknown). */
export function isoDate(ts) {
  if (!ts && ts !== 0) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Today's local date as YYYY-MM-DD. `now` is injectable for tests. */
export function today(now = new Date()) {
  return isoDate(now.getTime());
}

/** "Austen, Jane" → "Jane Austen"; "Kahneman, Daniel;Tversky, Amos" →
    "Daniel Kahneman, Amos Tversky". Anything that isn't a plain
    "Family, Given" pair is left exactly as the device wrote it. */
export function prettyAuthor(raw) {
  const s = clean(raw);
  if (!s) return "";
  const parts = s.split(/\s*;\s*/).filter(Boolean);
  const flipped = parts.map((p) => {
    const m = /^([^,]+),\s*([^,]+)$/.exec(p);
    if (!m) return p;
    const family = m[1].trim(), given = m[2].trim();
    // Only flip name-like halves; "Smith, Jr." or a long subtitle stays put.
    if (/^(jr|sr|ii|iii|iv|phd|md)\.?$/i.test(given)) return p;
    if (family.split(" ").length > 3 || given.split(" ").length > 3) return p;
    return `${given} ${family}`;
  });
  return flipped.join(", ");
}

/** Split "Title (Author)" on the LAST balanced parenthesised group, the way
    Kindle and tolino write a book line. Nested parentheses inside the author
    ("Horstman, (Mark)") and parentheses inside the title ("The (Big) Book")
    both survive. Returns {title, author}. */
export function splitTitleAuthor(line) {
  const s = clean(line);
  if (!s.endsWith(")")) return { title: s, author: "" };
  let depth = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    const c = s[i];
    if (c === ")") depth++;
    else if (c === "(") {
      depth--;
      if (depth === 0) {
        const title = s.slice(0, i).trim();
        const author = s.slice(i + 1, -1).trim();
        if (!title) return { title: s, author: "" };
        return { title, author };
      }
    }
  }
  return { title: s, author: "" };
}

/** Length of the shared prefix of two strings. */
export function commonPrefix(a, b) {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a.charCodeAt(i) === b.charCodeAt(i)) i++;
  return i;
}

/** Decode bytes to text. Kindle writes UTF-8 with a BOM; very old devices and
    some tools hand over UTF-16, which a BOM reveals. Every stray U+FEFF is
    dropped (Kindle repeats it in front of each title line). */
export function decodeText(bytes) {
  let enc = "utf-8";
  if (bytes.length >= 2) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) enc = "utf-16le";
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) enc = "utf-16be";
  }
  return new TextDecoder(enc).decode(bytes).replace(/\uFEFF/g, "");
}

/** True for strings that are mostly CJK (Han / kana / hangul) — typography
    and counting differ for them. */
const CJK_CHAR = /[\u2E80-\u303F\u3040-\u30FF\u31C0-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/;
export function isCjkChar(c) { return CJK_CHAR.test(c); }
export function mostlyCjk(s) {
  const chars = Array.from(String(s || "").replace(/\s+/g, ""));
  if (!chars.length) return false;
  let n = 0;
  for (const c of chars) if (CJK_CHAR.test(c)) n++;
  return n / chars.length > 0.3;
}

/** Guess the main script of a text: "ja" when kana is present, "ko" for
    hangul, "zh" for Han without kana, else "latin". Used to pick fonts,
    quote marks and line-breaking rules for a quote regardless of UI language. */
export function scriptOf(s) {
  const str = String(s || "");
  if (/[\u3040-\u30FF]/.test(str)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(str)) return "ko";
  if (/[\u4E00-\u9FFF]/.test(str)) return "zh";
  return "latin";
}

/** A filesystem- and link-safe file stem from a book title; `used` keeps the
    stems unique across one export. Mirrors the desktop app's rules
    (markwell/render/markdown.py) so both produce the same names. */
const WIN_RESERVED = new Set(["CON", "PRN", "AUX", "NUL",
  ...Array.from({ length: 9 }, (_, i) => `COM${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `LPT${i + 1}`)]);

export function fileStem(title, used) {
  let name = String(title || "");
  for (const sep of ["：", ":"]) {
    if (name.includes(sep)) { name = name.split(sep)[0]; break; }
  }
  name = name.replace(/[/\\:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim();
  name = name.replace(/^[. ]+|[. ]+$/g, "");
  if (Array.from(name).length > 60) name = Array.from(name).slice(0, 60).join("").trim();
  if (!name) name = "book";
  if (WIN_RESERVED.has(name.split(".")[0].toUpperCase())) name += "_";
  let out = name, i = 2;
  while (used.has(out.toLowerCase())) out = `${name} ${i++}`;
  used.add(out.toLowerCase());
  return out;
}
