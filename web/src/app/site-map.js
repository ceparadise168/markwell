/* Markwell web — the one map of the site: which languages exist, and where
   each page lives in each of them.

   Read by the generator (web/build.mjs) to write every page, hreflang link
   and the sitemap, and by the app in the browser to link back to the right
   guide in the reader's own language. Keep it free of Node and DOM APIs.

   English and the CJK languages share English slugs: people there type and
   share Latin URLs, and a percent-encoded path is unreadable when pasted.
   German, French and Dutch get slugs in their own words — in those markets
   the slug is read (and searched) as language. */

export const ORIGIN = "https://markwell.page";
export const REPO = "https://github.com/ceparadise168/markwell";
export const WISEMELD = "https://wisemeld.com/";

export const SITE_LOCALES = [
  { code: "en", prefix: "", name: "English", og: "en_US" },
  { code: "zh-TW", prefix: "zh-tw", name: "繁體中文", og: "zh_TW" },
  { code: "ja", prefix: "ja", name: "日本語", og: "ja_JP" },
  { code: "ko", prefix: "ko", name: "한국어", og: "ko_KR" },
  { code: "de", prefix: "de", name: "Deutsch", og: "de_DE" },
  { code: "fr", prefix: "fr", name: "Français", og: "fr_FR" },
  { code: "nl", prefix: "nl", name: "Nederlands", og: "nl_NL" },
];

/* page id → slug per locale. A locale not listed uses the English slug;
   `only` restricts a page to the markets where the device is actually sold. */
export const PAGES = {
  home: { slug: { en: "" } },
  kindle: { slug: { en: "kindle-highlights-export", de: "kindle-markierungen-exportieren", fr: "exporter-surlignements-kindle", nl: "kindle-markeringen-exporteren" } },
  kobo: { slug: { en: "kobo-highlights-export", de: "kobo-markierungen-exportieren", fr: "exporter-annotations-kobo", nl: "kobo-aantekeningen-exporteren" } },
  tolino: { only: ["de", "nl"], slug: { en: "tolino-notes-export", de: "tolino-notizen-exportieren", nl: "tolino-notities-exporteren" } },
  cards: { slug: { en: "quote-card-maker", de: "zitat-bild-erstellen", fr: "creer-image-citation", nl: "quote-afbeelding-maken" } },
  notion: { slug: { en: "kindle-highlights-to-notion", de: "kindle-markierungen-in-notion", fr: "surlignements-kindle-vers-notion", nl: "kindle-markeringen-naar-notion" } },
  obsidian: { slug: { en: "kindle-highlights-to-obsidian", de: "kindle-markierungen-in-obsidian", fr: "surlignements-kindle-vers-obsidian", nl: "kindle-markeringen-naar-obsidian" } },
  anki: { slug: { en: "kindle-highlights-to-anki", de: "kindle-markierungen-in-anki", fr: "surlignements-kindle-vers-anki", nl: "kindle-markeringen-naar-anki" } },
  notes: { slug: { en: "commonplace-book", "zh-TW": "reading-notes", ja: "reading-notes", ko: "reading-notes", de: "zettelkasten-lesenotizen", fr: "fiches-de-lecture", nl: "leesnotities" } },
  readwise: { slug: { en: "readwise-alternative", fr: "alternative-readwise", nl: "readwise-alternatief" } },
  desktop: { slug: { en: "desktop" } },
  about: { slug: { en: "about", de: "ueber-uns", fr: "a-propos", nl: "over" } },
  privacy: { slug: { en: "privacy", de: "datenschutz", fr: "confidentialite" } },
};

export function siteLocale(code) {
  return SITE_LOCALES.find((l) => l.code === code) || SITE_LOCALES[0];
}

export function hasPage(locale, page) {
  const p = PAGES[page];
  return !!p && (!p.only || p.only.includes(locale));
}

/** Site-relative path of a page in a locale, always with a trailing slash. */
export function pagePath(locale, page) {
  const p = PAGES[page];
  if (!p || !hasPage(locale, page)) return pagePath(locale, "home");
  const prefix = siteLocale(locale).prefix;
  const slug = p.slug[locale] ?? p.slug.en;
  return "/" + [prefix, slug].filter(Boolean).join("/") + (prefix || slug ? "/" : "");
}

/** The app, opened in a given interface language. */
export function appPath(locale, route = "") {
  return `/app/?lang=${encodeURIComponent(locale)}${route ? "#" + route : ""}`;
}

/** A link to WiseMeld that says where on Markwell it was clicked. */
export function wisemeldUrl(placement, locale) {
  const q = new URLSearchParams({ utm_source: "markwell", utm_medium: "referral", utm_campaign: placement });
  if (locale) q.set("utm_content", locale);
  return WISEMELD + "?" + q.toString();
}
