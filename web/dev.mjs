#!/usr/bin/env node
/* Markwell — a local preview server for ../site.

       node build.mjs && node dev.mjs [port]

   It serves the built folder the way the host does: directory indexes, the
   404 page, and the response headers from site/_headers — so the security
   headers you test against locally are the ones production sends. */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..", "site");
const PORT = Number(process.argv[2] || process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".wasm": "application/wasm",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8", ".ico": "image/x-icon",
};

function headerRules() {
  const file = path.join(ROOT, "_headers");
  if (!fs.existsSync(file)) return [];
  const rules = [];
  let current = null;
  for (const raw of fs.readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      const pattern = raw.trim();
      const re = new RegExp("^" + pattern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
      current = { re, headers: [] };
      rules.push(current);
    } else if (current) {
      const at = raw.indexOf(":");
      if (at > 0) current.headers.push([raw.slice(0, at).trim(), raw.slice(at + 1).trim()]);
    }
  }
  return rules;
}

function resolve(urlPath) {
  const clean = path.posix.normalize(decodeURIComponent(urlPath));
  if (clean.includes("..")) return null;
  let file = path.join(ROOT, clean);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const rules = headerRules();
  for (const rule of rules) if (rule.re.test(url.pathname)) for (const [k, v] of rule.headers) res.setHeader(k, v);
  if (["_headers", "wrangler.jsonc", "DEPLOY.md", ".assetsignore"].includes(url.pathname.slice(1))) { res.writeHead(404); res.end(); return; }

  let file = resolve(url.pathname);
  let status = 200;
  if (!file) { file = path.join(ROOT, "404.html"); status = 404; }
  if (!fs.existsSync(file)) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(status, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Markwell preview: http://localhost:${PORT}/`));
