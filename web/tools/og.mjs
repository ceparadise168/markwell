/* Markwell web — share-preview images (Open Graph), one per language:
   site/img/og/<prefix>.png, 1200 × 630.

   A development tool, not part of the build. It needs Playwright, and what it
   makes is committed, so run it only when a home-page headline or the look of
   the cards changes:

       node build.mjs                  (the tool draws from the built site)
       node tools/og.mjs               every language
       node tools/og.mjs ja ko         just these

   The picture is laid out with the site's own stylesheet and the quote card in
   it is drawn by the real card engine, so the preview cannot drift from the
   product. Fonts are the machine's own. The site's font stacks already name
   the Noto Serif and Noto Sans families, so to draw Chinese, Japanese and
   Korean well on a machine without good CJK fonts, point MARKWELL_OG_FONTS at
   a CSS file of @font-face rules for them:

       MARKWELL_OG_FONTS=/path/to/fonts.css node tools/og.mjs */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SITE_LOCALES } from "../src/app/site-map.js";
import { sampleQuotes } from "../src/app/sample.js";
import { cardDefaults } from "../src/app/lib/card-defaults.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(HERE, "..", "..", "site");
const OUT = path.join(SITE, "img", "og");
const ORIGIN = "http://markwell.invalid";       // never resolved: every request is answered from site/
const TYPES = { ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".html": "text/html", ".wasm": "application/wasm" };
const LOGO = '<svg viewBox="0 0 32 32" width="46" height="46" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M9 8h3l4 7 4-7h3v16h-3V14l-4 7-4-7v10H9z" fill="#fff"/></svg>';
const SOURCE_NAMES = { kindle: "Kindle", kobo: "Kobo", tolino: "tolino" };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function playwright() {
  try {
    return createRequire(import.meta.url)("playwright");
  } catch (_) {
    console.error("This tool needs Playwright (npm install --no-save playwright, then npx playwright install chromium).");
    process.exit(1);
  }
}

/* A page served over http may not read file: URLs, so the font files named in
   the CSS are handed out by the same route that serves the site. */
function loadFonts(cssFile) {
  const files = new Map();
  if (!cssFile) return { css: "", files };
  const dir = path.dirname(path.resolve(cssFile));
  const css = fs.readFileSync(cssFile, "utf8").replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (whole, _q, ref) => {
    if (/^(https?:|data:)/.test(ref)) return whole;
    const file = ref.startsWith("file:") ? fileURLToPath(ref) : path.resolve(dir, ref);
    const served = `/__fonts/${files.size}${path.extname(file)}`;
    files.set(served, file);
    return `url(${served})`;
  });
  return { css, files };
}

function pageHtml(loc, content, fontsCss) {
  const home = content.pages.home;
  const quote = sampleQuotes(loc.code)[0];
  const card = { ...cardDefaults(loc.code), text: quote.text, title: quote.title, author: quote.author, size: "square", watermark: false, locale: loc.code };
  const sources = content.order.map((id) => SOURCE_NAMES[id]).filter(Boolean).join(" · ");
  return `<!doctype html>
<html lang="${loc.code}">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="/assets/base.css">
<link rel="stylesheet" href="/assets/site.css">
<style>${fontsCss}</style>
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--bg); color-scheme: light; }
  .og { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 60px 72px 0; display: grid; grid-template-columns: minmax(0, 1fr) 420px; column-gap: 60px; }
  .og::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 10px; background: var(--accent); }
  .og-brand { display: flex; align-items: center; gap: 14px; color: var(--accent); font-family: var(--font-read); font-weight: 650; font-size: 34px; line-height: 1; }
  .og-brand span { color: var(--ink); }
  .og h1 { font-size: 62px; line-height: 1.13; margin: 40px 0 24px; text-wrap: balance; hyphens: manual; }
  :lang(zh-TW) .og h1, :lang(ja) .og h1, :lang(ko) .og h1 { font-size: 56px; line-height: 1.32; }
  .og-sub { margin: 0; font-size: 25px; line-height: 1.45; color: var(--ink-soft); text-wrap: balance; }
  .og-foot { position: absolute; left: 72px; bottom: 50px; margin: 0; font-size: 23px; color: var(--ink-faint); }
  .og-foot strong { color: var(--accent-ink); font-weight: 650; margin-inline-end: 14px; }
  .og-card { align-self: center; margin-bottom: 60px; width: 420px; height: 420px; border-radius: 10px; box-shadow: var(--shadow-lg); transform: rotate(2.4deg); background: #faf8f3; }
</style>
</head>
<body>
<div class="og">
  <div>
    <div class="og-brand">${LOGO}<span>Markwell</span></div>
    <h1>${esc(home.h1)}</h1>
    <p class="og-sub">${esc(content.ui.cta.privacy)}</p>
  </div>
  <canvas class="og-card" width="1080" height="1080"></canvas>
  <p class="og-foot"><strong>markwell.page</strong>${esc(sources)}</p>
</div>
<script type="module">
  import { drawCard } from "/app/lib/cards.js";
  const card = ${JSON.stringify(card)};
  const canvas = document.querySelector("canvas");
  const h1 = document.querySelector("h1");
  // a long headline steps down in size until it sits in three lines
  const lines = () => Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight));
  for (let size = parseFloat(getComputedStyle(h1).fontSize); lines() > 3 && size > 40; size -= 2) h1.style.fontSize = size + "px";
  drawCard(canvas, card);              // asks for the fonts
  await document.fonts.ready;
  drawCard(canvas, card);              // draws with them
  await document.fonts.ready;
  window.__done = true;
</script>
</body>
</html>`;
}

async function main() {
  const want = process.argv.slice(2);
  const locales = SITE_LOCALES.filter((l) => !want.length || want.includes(l.code));
  if (!fs.existsSync(path.join(SITE, "assets", "base.css"))) { console.error("Build the site first: node build.mjs"); process.exit(1); }
  const fonts = loadFonts(process.env.MARKWELL_OG_FONTS);

  const { chromium } = playwright();
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: "light" });
  fs.mkdirSync(OUT, { recursive: true });

  for (const loc of locales) {
    const file = path.join(HERE, "..", "src", "site", "content", `${loc.code}.mjs`);
    if (!fs.existsSync(file)) { console.warn(`  (no content for ${loc.code}; skipped)`); continue; }
    const content = (await import(pathToFileURL(file).href)).default;
    const html = pageHtml(loc, content, fonts.css);
    const page = await context.newPage();
    await page.route(`${ORIGIN}/**`, (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === "/og.html") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
      if (fonts.files.has(url.pathname)) return route.fulfill({ contentType: "font/ttf", body: fs.readFileSync(fonts.files.get(url.pathname)) });
      const target = path.join(SITE, decodeURIComponent(url.pathname));
      if (!target.startsWith(SITE) || !fs.existsSync(target) || !fs.statSync(target).isFile()) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ contentType: TYPES[path.extname(target)] || "application/octet-stream", body: fs.readFileSync(target) });
    });
    await page.goto(`${ORIGIN}/og.html`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 30000 });
    const name = `${loc.prefix || "en"}.png`;
    await page.screenshot({ path: path.join(OUT, name), clip: { x: 0, y: 0, width: 1200, height: 630 } });
    await page.close();
    console.log(`  img/og/${name}`);
  }
  await browser.close();
}

await main();
