/* Markwell web — where will the browser hyphenate?

   German and Dutch pages let long compounds hyphenate (see base.css). The
   browser's dictionaries are good with native words and unreliable with
   loanwords and product names, so after writing or editing German or Dutch
   text, list every long word and read where Chromium would split it:

       node build.mjs
       node tools/hyphenation.mjs nl
       node tools/hyphenation.mjs de

   A development tool, not part of the build; it needs Playwright. A word that
   splits badly ("opens·ourceprogramma") is best rephrased. */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SITE_LOCALES } from "../src/app/site-map.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(HERE, "..", "..", "site");
const LIMITS = "14 5 5";                    // keep in step with base.css
const MIN = Number(LIMITS.split(" ")[0]);

const code = process.argv[2];
const loc = SITE_LOCALES.find((l) => l.code === code);
if (!loc || !loc.prefix) { console.error("usage: node tools/hyphenation.mjs <de|nl>"); process.exit(1); }

/* every word the reader can see: the built pages (minus code and markup) and the app's dictionary */
const words = new Set();
const collect = (text) => {
  for (const run of text.match(/[\p{L}][\p{L}\-’]+/gu) || []) for (const part of run.split("-")) if (part.length >= MIN) words.add(part);
};
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.name.endsWith(".html")) {
      collect(fs.readFileSync(file, "utf8")
        .replace(/<(script|style|code|head)\b[\s\S]*?<\/\1>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#?\w+;/g, " "));
    }
  }
};
walk(path.join(SITE, loc.prefix));
const dict = (await import(pathToFileURL(path.join(HERE, "..", "src", "app", "locales", `${code}.js`)).href)).default;
Object.values(dict).forEach(collect);

let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch (_) {
  console.error("This tool needs Playwright (npm install --no-save playwright, then npx playwright install chromium).");
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<!doctype html><html lang="${code}"><meta charset="utf-8"><style>
  body { font: 16px/1.4 monospace; }
  div { hyphens: auto; hyphenate-limit-chars: ${LIMITS}; overflow-wrap: normal; }
</style><body></body></html>`);

/* Squeeze each word through every width and note where a line ever ends. */
const shown = await page.evaluate((list) => list.map((word) => {
  const div = document.body.appendChild(document.createElement("div"));
  div.textContent = word;
  const node = div.firstChild;
  const range = document.createRange();
  const breaks = new Set();
  for (let width = 30; width <= 600; width += 3) {
    div.style.width = width + "px";
    let previous = null;
    for (let i = 0; i < word.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const rects = range.getClientRects();
      const rect = rects[rects.length - 1];
      if (!rect) continue;
      if (previous !== null && rect.bottom > previous + 4) breaks.add(i);
      previous = rect.bottom;
    }
  }
  div.remove();
  let out = "", last = 0;
  for (const i of [...breaks].sort((a, b) => a - b)) { out += word.slice(last, i) + "·"; last = i; }
  return out + word.slice(last);
}), [...words].sort((a, b) => a.localeCompare(b, code)));
await browser.close();

console.log(`${shown.length} words of ${MIN}+ letters in ${code}; "·" marks where Chromium may hyphenate:\n`);
console.log(shown.join("\n"));
