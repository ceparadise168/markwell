/* Markwell web — the one map of the site: which languages exist, and where
   each page lives in each of them.

   Read by the generator (web/build.mjs) to write every page, hreflang link
   and the sitemap, and by the app in the browser to link back to the right
   guide in the reader's own language. Keep it free of Node and DOM APIs.

   English and the CJK languages share English slugs: people there type and
   share Latin URLs, and a percent-encoded path is unreadable when pasted. */

export const ORIGIN = "https://markwell.page";
export const REPO = "https://github.com/ceparadise168/markwell";

export const SITE_LOCALES = [
  { code: "en", prefix: "", name: "English", og: "en_US" },
  { code: "zh-TW", prefix: "zh-tw", name: "繁體中文", og: "zh_TW" },
  { code: "ja", prefix: "ja", name: "日本語", og: "ja_JP" },
  { code: "ko", prefix: "ko", name: "한국어", og: "ko_KR" },
];

/* page id → slug per locale. A locale not listed uses the English slug;
   `only: [codes]` restricts a page to the locales it makes sense in. */
export const PAGES = {
  home: { slug: { en: "" } },
  kindle: { slug: { en: "kindle-highlights-export" } },
  kobo: { slug: { en: "kobo-highlights-export" } },
  cards: { slug: { en: "quote-card-maker" } },
  notion: { slug: { en: "kindle-highlights-to-notion" } },
  obsidian: { slug: { en: "kindle-highlights-to-obsidian" } },
  anki: { slug: { en: "kindle-highlights-to-anki" } },
  notes: { slug: { en: "commonplace-book", "zh-TW": "reading-notes", ja: "reading-notes", ko: "reading-notes" } },
  readwise: { slug: { en: "readwise-alternative" } },
  desktop: { slug: { en: "desktop" } },
  about: { slug: { en: "about" } },
  feedback: { slug: { en: "feedback" } },
  privacy: { slug: { en: "privacy" } },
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
