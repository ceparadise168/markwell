/* Markwell web — interface language.

   One dictionary per locale in locales/<code>.js (flat keys, {param}
   placeholders). English is the canonical source and the fallback; a test
   holds every other locale to exact key parity with it.

   Plurals use the platform's own rules (Intl.PluralRules), so a key is
   written once per category the language has — `count.books_one` and
   `count.books_other` in English, only `_other` in Chinese, Japanese and
   Korean. Dates and numbers go through Intl with the active locale, never
   through hand-built strings. */

export const LOCALES = [
  { code: "en", name: "English" },
  { code: "zh-TW", name: "繁體中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
  { code: "nl", name: "Nederlands" },
];

const CODES = LOCALES.map((l) => l.code);
let dict = {}, fallback = {}, active = "en", plural = null;

/** Map any BCP-47 tag to a supported locale, or "" if none fits. */
export function matchLocale(tag) {
  const t = String(tag || "").toLowerCase();
  if (!t) return "";
  const exact = CODES.find((c) => c.toLowerCase() === t);
  if (exact) return exact;
  // Chinese: only Traditional is offered. zh-Hant, zh-TW, zh-HK and zh-MO
  // read it natively; Simplified readers are better served by it than by a
  // language they may not read at all, so every zh-* lands here.
  if (t.startsWith("zh")) return "zh-TW";
  const base = t.split("-")[0];
  return CODES.find((c) => c.toLowerCase() === base) || "";
}

/** The locale to start in: explicit choice → ?lang= → browser languages → English. */
export function detectLocale(saved) {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  const candidates = [fromUrl, saved, ...(navigator.languages || [navigator.language])];
  for (const c of candidates) {
    const m = matchLocale(c);
    if (m) return m;
  }
  return "en";
}

export async function loadLocale(code) {
  const want = CODES.includes(code) ? code : "en";
  if (!Object.keys(fallback).length) fallback = (await import("./locales/en.js")).default;
  let chosen = want;
  if (want === "en") dict = fallback;
  else {
    try { dict = (await import(`./locales/${want}.js`)).default; }
    catch (_) { dict = fallback; chosen = "en"; }   // offline, or a locale not shipped yet
  }
  active = chosen;
  try { plural = new Intl.PluralRules(chosen); } catch (_) { plural = null; }
  document.documentElement.lang = chosen;
  return chosen;
}

export function locale() { return active; }

function fill(template, params) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (all, k) => (k in params ? String(params[k]) : all));
}

/** Translate. A missing key shows itself (a visible bug beats a blank button). */
export function t(key, params) {
  const s = dict[key] ?? fallback[key];
  return s === undefined ? key : fill(s, params);
}

/** Plural-aware: tn("count.books", 3) → "3 books". {n} is the formatted number. */
export function tn(key, n, params) {
  const cat = plural ? plural.select(n) : (n === 1 ? "one" : "other");
  const s = dict[`${key}_${cat}`] ?? dict[`${key}_other`] ?? fallback[`${key}_${cat}`] ?? fallback[`${key}_other`];
  return s === undefined ? key : fill(s, { n: num(n), ...params });
}

export function num(n) {
  try { return new Intl.NumberFormat(active).format(n); } catch (_) { return String(n); }
}

/** "2024-05-02" → a long date in the reader's language. */
export function longDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  try {
    return new Intl.DateTimeFormat(active, { dateStyle: "long" }).format(new Date(+m[1], +m[2] - 1, +m[3]));
  } catch (_) { return iso; }
}

export function monthName(index, style = "long") {
  try { return new Intl.DateTimeFormat(active, { month: style }).format(new Date(2021, index, 15)); }
  catch (_) { return String(index + 1); }
}

/** A list in the language's own style: "A, B and C" / "A、B、C". */
export function list(items) {
  try { return new Intl.ListFormat(active, { style: "long", type: "conjunction" }).format(items); }
  catch (_) { return items.join(", "); }
}
