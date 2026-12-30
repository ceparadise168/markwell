# Markwell on the web

The sources of [markwell.page](https://markwell.page): the in-browser
highlights app at `/app/` and the site around it, in four languages
(English, 繁體中文, 日本語, 한국어).

Everything here is plain JavaScript, HTML and CSS. There is nothing to
install: Node 22 or newer builds and tests it.

```bash
cd web
node build.mjs            # write the whole site into ../site
node --test "test/*.test.mjs"
node dev.mjs              # preview ../site at http://localhost:4173
node build.mjs --check    # fail if ../site is not what the sources produce
```

`../site` is generated, and committed on purpose. Cloudflare serves the
folder exactly as it is on `main`, with no build step of its own, so a
reviewer sees the HTML that will go live and CI (`--check`) refuses a change
to `web/` that was pushed without its output. Never edit `../site` by hand,
apart from the hand-kept files listed in `build.mjs` (`img/`, `favicon.svg`,
`wrangler.jsonc`, `DEPLOY.md`, `.assetsignore`).

## What is where

| Path | What it is |
| --- | --- |
| `site.config.mjs` | The settings an owner changes: analytics, advertising, who runs the site, download links |
| `src/app/` | The app: import, library, search, daily review, quote cards, export. Runs entirely in the browser |
| `src/app/lib/importers/` | One reader per source: Kindle (`My Clippings.txt`, e-mailed notebook, app notebook), Kobo (`KoboReader.sqlite`), tolino (`notes.txt`), CSV |
| `src/app/lib/cards.js` | The quote-card typesetter (line breaking per script, vertical CJK, quote marks per language) |
| `src/app/lib/note-update.js` | Adds new highlights to Obsidian notes a reader already has, and leaves what they wrote alone. Works with the marks the export writes at the foot of each note |
| `src/app/lib/tabs.js` | One stored library for every open tab of the app: a tab makes its changes on what is stored, and never writes its own copy over it |
| `src/app/locales/` | The app's dictionary, one file per language |
| `src/app/site-map.js` | Which languages exist and where each page lives in each of them |
| `src/site/content/` | The site's pages, one file per language. Written for that language's readers, not translated line by line |
| `src/site/templates.mjs`, `md.mjs` | Page templates and the small Markdown dialect the content uses |
| `src/assets/` | Styles and the little scripting the content pages need |
| `test/` | Importers, library logic, two tabs sharing a library, the app's pages, cards, dictionaries, and the built site as a whole |
| `tools/` | Development tools that need a browser (Playwright): share images |

## Rules that keep the promise

Markwell tells readers their highlights never leave their device. These
rules are what make that true, and the tests in `test/site.test.mjs` hold
the built site to them.

- **No dependencies, no bundler.** The one vendored library is
  [sql.js](https://github.com/sql-js/sql.js) 1.17.0 (`src/app/vendor/`,
  MIT), which reads Kobo's SQLite file. Its two files are byte-for-byte the
  ones in the npm package's `dist/` folder.
- **The app loads nothing from another origin.** No analytics, no ads, no
  fonts. Its Content-Security-Policy is `default-src 'none'` plus its own
  files.
- **A reader's file is never uploaded.** There is no server to upload it
  to. Importers work on bytes in memory; the library lives in IndexedDB.
- **A page that carries ads never opens a highlights file.** Its "have the
  file already?" box links to the app instead, and a file dropped on it is
  left unread. The home pages and the app never carry ads. (The one file
  such a page does read is the photo a reader may choose as a card's
  background on the card maker: it is drawn in the browser and goes
  nowhere.)
- **Every string exists in all four languages.** `test/locales.test.mjs`
  checks the dictionaries key by key, and the build stops when a language
  lacks a page or an interface string.

## Advertising, analytics, ownership

All of it is switched in `site.config.mjs`; the comments there are the
manual. In short:

- **`ads.client` holds the AdSense publisher id.** If it is emptied,
  nothing ad-related is emitted: no script, no ad places, no `ads.txt`, and
  every page keeps a strict Content-Security-Policy.
- With an id, the ad script is loaded only on the guide pages listed in
  `ads.pages`. `/ads.txt` names the account, and so does a
  `google-adsense-account` meta tag on every content page, which lets the
  home page prove ownership to AdSense without carrying any ad code.
- With unit ids in `ads.slots`, ads appear in three reserved places: after
  the opening section, halfway down, and after the article. Each place is
  labelled, reserves its height so the page does not jump, and folds away
  when it stays empty. Without unit ids, placement is left to Auto ads.
- Consent is handled by Google's own certified platform (AdSense → Privacy
  & messaging), delivered by the ad script. The "Privacy and cookie
  settings" link in the footer reopens it for visitors who were asked.
- The privacy page of each language has two versions of its advertising
  section (`adsOff`, `adsOn`), and the build picks the one that is true.
- `operator` is who makes and runs the site: credited in every footer and
  printed, with a contact address, on the About and Privacy pages. The
  feedback page (`{{contact}}`) opens a mail to that address; every subject
  starts with `[Markwell]`, whatever the language, so one mail filter
  catches them all.

After changing the config, run `node build.mjs` and commit `../site` too.

## Writing and changing pages

Pages are Markdown-ish strings in `src/site/content/<language>.mjs`. Links
are written by intent, not by address: `[text](page:kindle)` is that
language's Kindle guide, `[text](app:)` the app, `[text](repo:)` the source
code. Slots such as `{{cta}}`, `{{ad}}`, `{{faq}}`, `{{operator}}`, `{{contact}}` and
`{{downloads}}` are filled by the templates.

Bump `updated` in `site.config.mjs` when the content of the pages changes;
it is the date shown on guides and written to the sitemap.

## Adding a language

A language is a market, not a translation. Before writing, find out which
e-readers and bookshops people there use, how they quote and credit a book,
where they share, and how formal the tone should be. Find out, too, what
that market's law asks a site that carries advertising to publish about
whoever runs it: several European countries expect a full postal address,
and `operator` holds a name and an e-mail address only.

1. `src/app/site-map.js`: add it to `SITE_LOCALES`, and give pages a slug
   in that language where readers there search in their own words.
2. `src/app/locales/<code>.js` and the `LOCALES` list in `src/app/i18n.js`:
   the app's dictionary. Plural forms follow `Intl.PluralRules`.
3. `src/site/content/<code>.mjs`: the pages, the order of e-readers
   (`order`), and the share buttons (`share`).
4. `src/app/sample.js` (a sample library of public-domain books readers
   there know), `src/app/lib/card-defaults.js` (how a quote card looks by
   default) and, for a new script, the font stacks and line breaking in
   `src/app/lib/cards.js`.
5. `src/assets/site.js`: the one-line "read this page in your language"
   offer.
6. If Kindle devices have that interface language, teach
   `src/app/lib/importers/kindle-clippings.js` its wording, with a fixture.
7. `node build.mjs && node tools/og.mjs <code>` draws the share image.

The tests and the build will list whatever is still missing.

## Share images

`../site/img/og/<language>.png` (1200 × 630) are drawn by `tools/og.mjs`
from the built site, with the real card engine, and committed. Redraw them
when a home-page headline or the look of the cards changes:

```bash
node build.mjs
MARKWELL_OG_FONTS=/path/to/fonts.css node tools/og.mjs      # all languages
```

The tool needs Playwright, and good CJK fonts. `MARKWELL_OG_FONTS` points
at a CSS file of `@font-face` rules for the Noto Serif and Noto Sans
families when the machine has none installed.
