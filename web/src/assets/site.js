/* Markwell site — the small amount of scripting the content pages need.

   Everything here is an enhancement: with scripts off, every page still
   reads, and the links to the app still work. Nothing is fetched from any
   other site. */

import { putInbox } from "../app/store.js";
import { toast, copyText } from "../app/ui.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- drop a file here, read it in the app ----------
   A File object can't follow a visitor across a page load, so its bytes are
   parked in this browser's own database and the app collects them a moment
   later. They never leave the device. */

async function handOver(fileList, appUrl) {
  const files = [];
  for (const f of Array.from(fileList || [])) files.push({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
  if (!files.length) return;
  try { await putInbox(files); } catch (_) { /* private window: the app will ask for the file again */ }
  location.href = appUrl;
}

const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files");

function wireDropzones() {
  const zones = $$("[data-dropzone]");
  if (!zones.length) return wireDropLink();
  const appUrl = zones[0].dataset.app;
  for (const zone of zones) {
    const input = $("[data-file]", zone);
    $("[data-pick]", zone).addEventListener("click", () => input.click());
    input.addEventListener("change", () => handOver(input.files, zone.dataset.app));
  }
  // A file may be dropped anywhere on the page, not only on the dashed box.
  let depth = 0;
  const mark = (on) => zones.forEach((z) => z.classList.toggle("is-over", on));
  window.addEventListener("dragenter", (e) => { if (hasFiles(e)) { depth++; mark(true); } });
  window.addEventListener("dragleave", (e) => { if (hasFiles(e)) { depth = Math.max(0, depth - 1); if (!depth) mark(false); } });
  window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0; mark(false);
    handOver(e.dataTransfer.files, appUrl);
  });
}

/* A page that carries advertising never opens a file. If one is dropped on
   it anyway, the file is left alone and the reader is taken to the app,
   instead of the browser replacing the page with the file's raw text. */
function wireDropLink() {
  const box = $("[data-droplink]");
  if (!box) return;
  window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    location.href = box.dataset.app;
  });
}

/* ---------- a returning reader goes straight to their library ---------- */

function greetReturning() {
  let has = false;
  try { has = localStorage.getItem("markwell.has") === "1"; } catch (_) { /* storage off */ }
  if (!has) return;
  $$("[data-app-link]").forEach((a) => { if (a.dataset.returning) a.textContent = a.dataset.returning; });
}

/* ---------- the quote card in the hero is drawn by the real engine ---------- */

async function drawDemoCards() {
  const canvases = $$("canvas[data-card]");
  if (!canvases.length) return;
  const { drawCard } = await import("../app/lib/cards.js");
  const paint = () => canvases.forEach((c) => {
    try { drawCard(c, JSON.parse(c.dataset.card)); } catch (_) { /* leave the plain card */ }
  });
  paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
}

/* ---------- "this page exists in your language" ----------
   Never a redirect: a visitor may well want the page they asked for. Just a
   quiet offer, in the language it is offering, shown once. */

const OFFER = { en: "Read this page in English", "zh-TW": "閱讀繁體中文版", ja: "このページを日本語で読む", ko: "한국어로 보기" };

const CLOSE = { en: "Close", "zh-TW": "關閉", ja: "閉じる", ko: "닫기" };

function match(tag, codes) {
  const t = String(tag || "").toLowerCase();
  const exact = codes.find((c) => c.toLowerCase() === t);
  if (exact) return exact;
  if (t.startsWith("zh")) return codes.includes("zh-TW") ? "zh-TW" : "";
  return codes.find((c) => c.toLowerCase() === t.split("-")[0]) || "";
}

function offerLanguage() {
  const box = $("#lang-hint");
  const links = $$("[data-lang-link]");
  if (!box || !links.length) return;
  try { if (sessionStorage.getItem("markwell.langhint")) return; } catch (_) { return; }
  const here = document.documentElement.lang;
  const all = [here, ...links.map((a) => a.dataset.langLink)];
  const wanted = (navigator.languages || [navigator.language]).map((l) => match(l, all)).filter(Boolean);
  if (!wanted.length || wanted.includes(here)) return;       // they read this language too
  const link = links.find((a) => a.dataset.langLink === wanted[0]);
  if (!link) return;
  const a = document.createElement("a");
  a.href = link.getAttribute("href");
  a.lang = wanted[0];
  a.textContent = OFFER[wanted[0]] || link.textContent;
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", CLOSE[wanted[0]] || "×");
  close.lang = wanted[0];
  close.textContent = "×";
  const dismiss = () => { box.hidden = true; try { sessionStorage.setItem("markwell.langhint", "1"); } catch (_) { /* fine */ } };
  close.addEventListener("click", dismiss);
  a.addEventListener("click", dismiss);
  box.append(a, close);
  box.hidden = false;
}

/* ---------- sharing ---------- */

function wireShare() {
  for (const row of $$("[data-share]")) {
    const native = $("[data-share-native]", row);
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener("click", () => {
        navigator.share({ title: native.dataset.title, url: location.href }).catch(() => { /* dismissed */ });
      });
    }
    const copy = $("[data-copy-link]", row);
    if (copy) copy.addEventListener("click", async () => { if (await copyText(location.href)) toast(copy.dataset.done); });
  }
}

/* ---------- copying the contact address ---------- */

function wireCopyText() {
  for (const button of $$("[data-copy-text]")) {
    button.hidden = false;
    button.addEventListener("click", async () => { if (await copyText(button.dataset.copyText)) toast(button.dataset.done); });
  }
}

wireDropzones();
greetReturning();
drawDemoCards();
offerLanguage();
wireShare();
wireCopyText();
