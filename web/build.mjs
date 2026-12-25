#!/usr/bin/env node
/* Markwell — site generator.

   Reads web/src (the app, the shared assets, the content in each language)
   and writes the complete static site into ../site, which is what Cloudflare
   serves. No dependencies: Node 22+ is all it needs.

       node build.mjs            build
       node build.mjs --check    build into a temporary folder and fail if
                                 ../site differs (used by CI, so a change to
                                 web/ can't be merged without its output)

   The output is committed on purpose. Cloudflare deploys the folder as it is
   on `main`, with no build step of its own to go wrong, and a reviewer sees
   the exact HTML that will be served. */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import siteConfig from "./site.config.mjs";
import { ORIGIN, SITE_LOCALES, PAGES, pagePath, hasPage } from "./src/app/site-map.js";
import { renderHome, renderArticle, renderNotFound, renderApp } from "./src/site/templates.mjs";
import { sampleQuotes } from "./src/app/sample.js";
import { cardDefaults } from "./src/app/lib/card-defaults.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, "src");
const SITE = path.resolve(here, "..", "site");
const CHECK = process.argv.includes("--check");

/* Files in site/ that are kept by hand and never generated or removed. */
const KEEP = new Set(["img", "favicon.svg", "wrangler.jsonc", "DEPLOY.md", ".assetsignore"]);

/* ---------- file helpers ---------- */

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}

function write(outDir, rel, data) {
  const file = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

function copyTree(from, outDir, toRel, skip = () => false) {
  for (const rel of walk(from)) {
    if (skip(rel)) continue;
    write(outDir, path.posix.join(toRel, rel), fs.readFileSync(path.join(from, rel)));
  }
}

function clean(outDir) {
  if (path.basename(outDir) !== "site" && !outDir.startsWith(os.tmpdir())) {
    throw new Error(`refusing to clean unexpected folder: ${outDir}`);
  }
  if (!fs.existsSync(outDir)) return;
  for (const name of fs.readdirSync(outDir)) {
    if (KEEP.has(name)) continue;
    fs.rmSync(path.join(outDir, name), { recursive: true, force: true });
  }
}

/* ---------- content ---------- */

async function loadContent() {
  const content = {};
  for (const loc of SITE_LOCALES) {
    const file = path.join(SRC, "site", "content", `${loc.code}.mjs`);
    if (!fs.existsSync(file)) { console.warn(`  (no content yet for ${loc.code}; skipped)`); continue; }
    content[loc.code] = (await import(file)).default;
  }
  if (!content.en) throw new Error("English content is required");
  return content;
}

/** Every locale must offer exactly the pages the site map says it has. */
function checkParity(content) {
  const problems = [];
  for (const [code, c] of Object.entries(content)) {
    for (const id of Object.keys(PAGES)) {
      const want = hasPage(code, id);
      const got = !!c.pages[id];
      if (want && !got) problems.push(`${code}: page "${id}" is missing`);
      if (!want && got) problems.push(`${code}: page "${id}" is not offered in this locale`);
    }
    for (const id of Object.keys(c.pages)) if (!PAGES[id]) problems.push(`${code}: unknown page "${id}"`);
    const missingUi = diffKeys(content.en.ui, c.ui);
    if (missingUi.length) problems.push(`${code}: ui strings missing: ${missingUi.join(", ")}`);
    for (const [id, p] of Object.entries(c.pages)) {
      for (const field of ["title", "description", "h1", "lede"]) if (!p[field]) problems.push(`${code}/${id}: no ${field}`);
      if (id !== "home" && !p.body) problems.push(`${code}/${id}: no body`);
    }
  }
  if (problems.length) throw new Error("Content problems:\n  " + problems.join("\n  "));
}

function diffKeys(ref, other, prefix = "") {
  const missing = [];
  for (const [k, v] of Object.entries(ref)) {
    if (!(k in (other || {}))) { missing.push(prefix + k); continue; }
    if (v && typeof v === "object" && !Array.isArray(v)) missing.push(...diffKeys(v, other[k], `${prefix}${k}.`));
  }
  return missing;
}

/* ---------- build ---------- */

/** Writes the whole site into `outDir`. `config` can be overridden, which is how the tests build an ads-on copy. */
export async function build(outDir, config = siteConfig) {
  if (config.ads.client && !/^ca-pub-\d{16}$/.test(config.ads.client)) {
    throw new Error(`ads.client is not an AdSense publisher id ("ca-pub-" and 16 digits): ${config.ads.client}`);
  }
  clean(outDir);
  const content = await loadContent();
  checkParity(content);
  const built = SITE_LOCALES.filter((l) => content[l.code]);
  const pagesWritten = [];

  // 1. the app and the shared assets, as they are
  copyTree(path.join(SRC, "app"), outDir, "app");
  copyTree(path.join(SRC, "assets"), outDir, "assets", (rel) => rel === "ads.js" && !config.ads.client);
  write(outDir, "app/index.html", renderApp({ config, pageId: "app" }));
  write(outDir, "app/manifest.webmanifest", JSON.stringify({
    name: "Markwell", short_name: "Markwell", description: "Your e-reader highlights: search, review, share, export.",
    start_url: "/app/", scope: "/app/", display: "standalone", background_color: "#faf8f3", theme_color: "#faf8f3",
    icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  }, null, 2) + "\n");

  // 2. every page in every language
  for (const loc of built) {
    const c = content[loc.code];
    for (const pageId of Object.keys(c.pages)) {
      const alternates = built.filter((l) => hasPage(l.code, pageId) && content[l.code].pages[pageId])
        .map((l) => ({ hreflang: l.code, href: ORIGIN + pagePath(l.code, pageId) }));
      alternates.push({ hreflang: "x-default", href: ORIGIN + pagePath(hasPage("en", pageId) ? "en" : loc.code, pageId) });
      const quote = sampleQuotes(loc.code)[0];
      const ctx = {
        locale: loc.code, pageId, config, alternates, locales: built, ui: c.ui, pages: c.pages, order: c.order, share: c.share,
        demo: quote,
        demoCard: { ...cardDefaults(loc.code), text: quote.text, title: quote.title, author: quote.author, size: "square", watermark: false },
      };
      const html = pageId === "home" ? renderHome(ctx) : renderArticle(ctx);
      const rel = pagePath(loc.code, pageId).replace(/^\//, "") + "index.html";
      write(outDir, rel, html);
      pagesWritten.push({ locale: loc.code, pageId, url: ORIGIN + pagePath(loc.code, pageId), alternates });
    }
  }

  // 3. the files crawlers and the host read
  write(outDir, "404.html", renderNotFound({ config, ui: content.en.ui, locales: built }));
  write(outDir, "sitemap.xml", sitemap(pagesWritten, config));
  write(outDir, "robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  write(outDir, "_headers", headersFile());
  if (config.ads.client) {
    write(outDir, "ads.txt", `google.com, ${config.ads.client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
  }

  const broken = checkLinks(outDir);
  if (broken.length) throw new Error("Broken internal links:\n  " + broken.join("\n  "));
  // every page names its language's share-preview image, which is drawn by tools/og.mjs and kept by hand
  const noImage = built.map((l) => `img/og/${l.prefix || "en"}.png`).filter((rel) => !fs.existsSync(path.join(outDir, rel)));
  if (noImage.length) throw new Error("Share-preview images are missing (run `node tools/og.mjs`):\n  " + noImage.join("\n  "));
  return { pages: pagesWritten.length, locales: built.map((l) => l.code) };
}

function sitemap(pages, config) {
  const urls = pages.map((p) => `  <url>
    <loc>${p.url}</loc>
    <lastmod>${config.updated}</lastmod>
${p.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>`).join("\n")}
  </url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

/* Content-Security-Policy is set per page in a <meta> tag (pages differ:
   the app allows WebAssembly, ad pages can't be pinned down), so the host
   only adds the headers that are the same everywhere. */
function headersFile() {
  return `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

/app/*
  Cross-Origin-Opener-Policy: same-origin
`;
}

/** Every href/src that points into this site must lead to a file that exists. */
function checkLinks(outDir) {
  const files = new Set(walk(outDir));
  const broken = [];
  for (const rel of files) {
    if (!rel.endsWith(".html")) continue;
    const html = fs.readFileSync(path.join(outDir, rel), "utf8");
    for (const m of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      let target = decodeURI(m[1]).replace(/^\//, "");
      if (target === "" || target.endsWith("/")) target += "index.html";
      if (!files.has(target)) broken.push(`${rel} → ${m[1]}`);
    }
  }
  return Array.from(new Set(broken));
}

/* ---------- entry ---------- */

function sameTree(a, b) {
  const fa = walk(a).filter((f) => !KEEP.has(f.split("/")[0]));
  const fb = walk(b).filter((f) => !KEEP.has(f.split("/")[0]));
  const diffs = [];
  for (const f of new Set([...fa, ...fb])) {
    const pa = path.join(a, f), pb = path.join(b, f);
    if (!fs.existsSync(pa)) diffs.push(`missing in site/: ${f}`);
    else if (!fs.existsSync(pb)) diffs.push(`stale in site/: ${f}`);
    else if (!fs.readFileSync(pa).equals(fs.readFileSync(pb))) diffs.push(`differs: ${f}`);
  }
  return diffs;
}

/** A fresh temporary folder holding the hand-kept files (images, favicon), which the link checker expects. */
export function scratchSite() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "markwell-site-"));
  for (const name of KEEP) {
    const from = path.join(SITE, name);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(tmp, name), { recursive: true });
  }
  return tmp;
}

const runAsScript = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (!runAsScript) {
  // imported (by the tests): nothing runs on its own
} else if (CHECK) {
  const tmp = scratchSite();
  await build(tmp);
  const diffs = sameTree(SITE, tmp);
  fs.rmSync(tmp, { recursive: true, force: true });
  if (diffs.length) {
    console.error("site/ is out of date. Run `node build.mjs` in web/ and commit the result.\n  " + diffs.slice(0, 40).join("\n  "));
    process.exit(1);
  }
  console.log("site/ is up to date.");
} else {
  const result = await build(SITE);
  console.log(`Built ${result.pages} pages in ${result.locales.length} languages (${result.locales.join(", ")}) → ${path.relative(process.cwd(), SITE) || "."}`);
  console.log(siteConfig.ads.client
    ? `Ads are on for ${siteConfig.ads.client}, on these pages: ${siteConfig.ads.pages.join(", ")}.`
    : "Ads are off (no AdSense publisher id in site.config.mjs).");
}
