/* Markwell web — read a date the way a device wrote it.

   A Kindle stamps every clipping in the language of its menus:
     Added on Monday, March 4, 2024 10:15:32 AM          (English, US)
     Added on Monday, 4 March 2024 10:15:32              (English, UK)
     Hinzugefügt am Montag, 4. März 2024 10:15:32        (German)
     Ajouté le lundi 4 mars 2024 10:15:32                (French)
     Añadido el lunes, 4 de marzo de 2024 10:15:32       (Spanish)
     作成日: 2024年3月4日月曜日 10:15:32                   (Japanese)
     添加于 2024年3月4日星期一 上午10:15:32                (Chinese)
   Most parsers hard-code English and silently lose every date on a German or
   Japanese device. This one does not look for sentences at all: it finds the
   clock time, the four-digit year, a month (by name in any language the
   runtime knows, or by number) and the day — whatever words surround them.

   Month names are not typed in by hand. They are asked from Intl for a list
   of locales, in every form a date can use (nominative "März", genitive
   "марта", abbreviated "Mär"), so the table is exactly as good as the
   platform's own CLDR data. */

const MONTH_LOCALES = [
  "en", "de", "fr", "es", "it", "pt", "nl", "sv", "da", "nb", "fi", "pl", "cs",
  "sk", "hu", "ro", "tr", "ru", "uk", "el", "ca", "hr", "sl", "lt", "lv", "et",
  "id", "vi",
];

let monthTable = null;   // [[name, monthNumber], …] longest names first

function buildMonthTable() {
  const seen = new Map();
  const add = (name, m) => {
    const key = name.normalize("NFKC").toLowerCase().replace(/\.$/, "").trim();
    // A bare number is not a name (some locales format short months as "1").
    if (key.length < 3 || /^\d+$/.test(key)) return;
    if (!seen.has(key)) seen.set(key, m);
  };
  for (const loc of MONTH_LOCALES) {
    let long, short, withDay;
    try {
      long = new Intl.DateTimeFormat(loc, { month: "long", timeZone: "UTC" });
      short = new Intl.DateTimeFormat(loc, { month: "short", timeZone: "UTC" });
      withDay = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", timeZone: "UTC" });
    } catch (_) { continue; }
    for (let m = 0; m < 12; m++) {
      const d = new Date(Date.UTC(2021, m, 15));
      add(long.format(d), m + 1);
      add(short.format(d), m + 1);
      // the form used next to a day number (genitive in Slavic languages)
      const part = withDay.formatToParts(d).find((p) => p.type === "month");
      if (part) add(part.value, m + 1);
    }
  }
  monthTable = Array.from(seen.entries()).sort((a, b) => b[0].length - a[0].length);
}

function findMonthByName(lower) {
  if (!monthTable) buildMonthTable();
  for (const [name, m] of monthTable) {
    let from = 0;
    for (;;) {
      const i = lower.indexOf(name, from);
      if (i < 0) break;
      // must stand alone: "mar" may not match inside "martes"
      const before = i === 0 ? "" : lower[i - 1];
      const after = lower[i + name.length] || "";
      if (!/\p{L}/u.test(before) && !/\p{L}/u.test(after)) return { m, index: i, length: name.length };
      from = i + 1;
    }
  }
  return null;
}

const PM = /(?:\bp\.?\s?m\b\.?|下午|午後|오후|晚上)/i;
const AM = /(?:\ba\.?\s?m\b\.?|上午|午前|오전|凌晨|早上)/i;

/**
 * Parse a loosely formatted, localized date-time string.
 * @param {string} input
 * @param {{order?: "dmy"|"mdy"}} [opts] — how to read an all-numeric 04/03/2024
 * @returns {{y:number,m:number,d:number,hh:number,mm:number,ss:number,hasTime:boolean}|null}
 */
export function parseLooseDate(input, opts = {}) {
  if (!input) return null;
  let s = String(input).normalize("NFKC");

  // 1 — clock time (and its AM/PM marker), then cut it out of the string
  let hh = 0, mm = 0, ss = 0, hasTime = false;
  const tm = /(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?!\d)/.exec(
    // a "4.3.2024" date is not a time: mask dotted dates before looking
    s.replace(/\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}/g, (x) => " ".repeat(x.length)));
  if (tm && Number(tm[1]) < 24 && Number(tm[2]) < 60) {
    hh = Number(tm[1]); mm = Number(tm[2]); ss = tm[3] ? Number(tm[3]) : 0;
    hasTime = true;
    if (PM.test(s) && hh < 12) hh += 12;
    else if (AM.test(s) && hh === 12) hh = 0;
    s = s.slice(0, tm.index) + " " + s.slice(tm.index + tm[0].length);
  }

  let y = 0, m = 0, d = 0;

  // 2 — East Asian year/month/day
  const cjk = /(\d{4})\s*[年년]\s*(\d{1,2})\s*[月월]\s*(\d{1,2})\s*[日일]?/.exec(s);
  if (cjk) { y = +cjk[1]; m = +cjk[2]; d = +cjk[3]; }

  // 3 — ISO
  if (!y) {
    const iso = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (iso) { y = +iso[1]; m = +iso[2]; d = +iso[3]; }
  }

  // 4 — a month written as a word
  if (!y) {
    const lower = s.toLowerCase();
    const mon = findMonthByName(lower);
    if (mon) {
      m = mon.m;
      const rest = lower.slice(0, mon.index) + " " + lower.slice(mon.index + mon.length);
      const nums = (rest.match(/\d+/g) || []).map(Number);
      const yi = nums.findIndex((n) => n >= 1000 && n <= 2999);
      if (yi >= 0) y = nums.splice(yi, 1)[0];
      const di = nums.findIndex((n) => n >= 1 && n <= 31);
      if (di >= 0) d = nums.splice(di, 1)[0];
      // "3 December 12" — a two-digit year after the day (very old firmware)
      if (!y && nums.length) { const n = nums[0]; if (n < 100) y = 2000 + n; }
    }
  }

  // 5 — all-numeric with separators: 04.03.2024, 3/4/2024
  if (!y) {
    const num = /(\d{1,2})\s?[./]\s?(\d{1,2})\s?[./]\s?(\d{2,4})/.exec(s);
    if (num) {
      const a = +num[1], b = +num[2];
      y = +num[3]; if (y < 100) y += 2000;
      if (opts.order === "mdy" && a <= 12) { m = a; d = b; }
      else if (opts.order === "mdy") { m = b; d = a; }      // 20/08 cannot be m/d
      else if (b > 12 && a <= 12) { m = a; d = b; }          // 08/20 cannot be d/m
      else { d = a; m = b; }
    }
  }

  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d, hh, mm, ss, hasTime };
}

/** Parsed parts → {date: "YYYY-MM-DD", ts: epoch ms in local time}. */
export function toStamp(parts) {
  if (!parts) return { date: "", ts: 0 };
  const p = (n) => String(n).padStart(2, "0");
  const dt = new Date(parts.y, parts.m - 1, parts.d, parts.hh, parts.mm, parts.ss);
  return { date: `${parts.y}-${p(parts.m)}-${p(parts.d)}`, ts: dt.getTime() };
}

/** One call: a device-written date string → {date, ts} ("" / 0 if unreadable). */
export function readDate(input, opts) {
  return toStamp(parseLooseDate(input, opts));
}
