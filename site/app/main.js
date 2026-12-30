/* Markwell web — the app shell: start-up, routing, and the one import path
   that every file (dropped, picked, or handed over from a landing page)
   goes through. */

import { html, raw, $, $$, ICON, LOGO, toast, openDialog, onDialogsClosed, readFileBytes } from "./ui.js";
import { LOCALES, detectLocale, loadLocale, locale, t, tn, num } from "./i18n.js";
import { takeInbox, persist, loadSettings, onStoredElsewhere } from "./store.js";
import { emptyLibrary, mergeBooks, mergeVocab } from "./lib/library.js";
import { holds, pageFor } from "./lib/pages.js";
import { readFiles } from "./lib/importers/index.js";
import {
  app, onRender, onChangedElsewhere, rerender, navigate, update, refresh, showSample, hideSample,
  saveSettingsNow, applyTheme,
} from "./state.js";
import { sourceName } from "./components.js";
import { sampleBooks } from "./sample.js";
import { pagePath } from "./site-map.js";
import { homeView } from "./views/home.js";
import { welcomeView, importView } from "./views/import.js";
import { libraryView, bookView } from "./views/library.js";
import { reviewView } from "./views/review.js";
import { cardsView } from "./views/cards.js";
import { exportView, addToNotes } from "./views/export.js";
import { settingsView, vocabView } from "./views/settings.js";

const ROUTES = {
  home: homeView, library: libraryView, book: bookView, review: reviewView,
  cards: cardsView, export: exportView, import: importView, settings: settingsView, vocab: vocabView,
};

function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const name = ROUTES[parts[0]] ? parts[0] : "home";
  return { name, param: parts[1] || "" };
}

/* Highlights, words looked up on a Kindle, or both: see lib/pages.js. */
function hasLibrary() { const has = holds(app.library); return has.books || has.words; }

/* ---------- the SQLite engine, fetched only when a database is dropped ---------- */

let sqlEngine = null;
function loadSqlEngine() {
  if (!sqlEngine) {
    sqlEngine = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = new URL("./vendor/sql-wasm.js", import.meta.url).href;
      s.onload = () => window.initSqlJs({ locateFile: (f) => new URL("./vendor/" + f, import.meta.url).href }).then(resolve, reject);
      s.onerror = () => reject(Object.assign(new Error("engine"), { code: "sqlite_unavailable" }));
      document.head.appendChild(s);
    });
    sqlEngine.catch(() => { sqlEngine = null; });   // offline now is not offline forever
  }
  return sqlEngine;
}

async function openSqlite(bytes) {
  let SQL;
  try { SQL = await loadSqlEngine(); }
  catch (_) { throw Object.assign(new Error("engine"), { code: "sqlite_unavailable" }); }
  const db = new SQL.Database(bytes);
  return { db, close: () => db.close() };
}

/* ---------- importing ---------- */

function busy(on, message) {
  const veil = $("#busy");
  if (!veil) return;
  veil.hidden = !on;
  if (message) $("#busy-text").textContent = message;
}

/**
 * Read files into the library and say what happened.
 * @param {FileList|File[]|Array<{name: string, bytes: Uint8Array}>} input
 */
export async function importFiles(input) {
  const list = Array.from(input || []);
  if (!list.length) return;
  // Notes from the reader's vault hold nothing to import; what they want is what is new.
  if (app.library.books.length && list.every((f) => /\.(md|markdown)$/i.test(f.name))) { addToNotes(list); return; }
  busy(true, t("import.reading"));
  let results;
  try {
    // Parked files arrive as {name, bytes}; picked or dropped ones are File
    // objects. (File has a bytes() method of its own in newer browsers, so
    // test for the array, not for the property.)
    const files = list[0].bytes instanceof Uint8Array ? list : await readFileBytes(list);
    // let the veil paint before a large file blocks the thread
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    results = await readFiles(files, { openSqlite });
  } catch (_) {
    busy(false);
    toast(t("import.failed"));
    return;
  }

  const good = results.filter((r) => !r.error && (r.books.length || r.vocab.length));
  // Merging can run more than once (see lib/tabs.js). The numbers below are
  // from the last time, which is the one made on the library that was stored.
  let merged = [];
  if (good.length) {
    if (app.sample) hideSample();             // real highlights replace the sample
    await update((library) => {
      merged = results.map((r) => r.error ? null : {
        books: r.books.length ? mergeBooks(library, r.books, r.source) : null,
        words: r.vocab.length ? mergeVocab(library, r.vocab) : 0,
      });
    });
    persist();
  }

  const report = {
    files: [], newHighlights: 0, known: 0, newNotes: 0, newBooks: 0, vocab: 0, vocabKnown: 0, books: 0,
    notes: 0, merged: 0, limited: 0, bookmarks: 0,
  };
  results.forEach((r, i) => {
    const entry = { name: r.name, kind: r.kind, source: r.source, error: r.error, hint: r.hint, highlights: 0, vocab: 0 };
    const did = merged[i];
    if (did && did.books) {
      const m = did.books;
      report.newHighlights += m.newHighlights;
      report.known += m.total - m.newHighlights;
      report.notes += m.newWithNote;
      report.newNotes += m.newNotes;
      report.newBooks += m.newBooks;
      report.books += r.books.length;
      entry.highlights = m.total;
    }
    if (did && r.vocab.length) {
      report.vocab += did.words;
      report.vocabKnown += r.vocab.length - did.words;
      entry.vocab = r.vocab.length;
    }
    if (!r.error && r.stats) {
      report.merged += r.stats.merged || 0;
      report.limited += r.stats.limited || 0;
      report.bookmarks += r.stats.bookmarks || 0;
    }
    report.files.push(entry);
  });
  busy(false);
  if (good.length) rerender();       // the highlights are already on the page behind the report
  showImportReport(report);
}

function showImportReport(report) {
  const anything = report.newHighlights + report.known + report.vocab + report.vocabKnown > 0;
  // When the news is about looked-up words, the report leads there, not to the books.
  const aboutWords = !report.newHighlights && !report.newNotes && (report.vocab > 0 || (!report.known && report.vocabKnown > 0));
  const failed = report.files.filter((f) => f.error);
  const headline = report.newHighlights
    ? t("report.added", { highlights: tn("count.highlights", report.newHighlights), books: tn("count.books", report.books) })
    // a note written since the last import, on a highlight that was here already, is news too
    : report.newNotes ? t("report.notes_only", { notes: tn("count.notes", report.newNotes) })
    : report.vocab ? t("report.vocab_only", { words: tn("count.words", report.vocab) })
    : report.known ? t("report.nothing_new", { highlights: tn("count.highlights", report.known) })
    // ("{highlights}" is a counted phrase in every language, so the words fit the same sentence)
    : report.vocabKnown ? t("report.nothing_new", { highlights: tn("count.words", report.vocabKnown) })
    : t("report.nothing_found");

  // The counts of highlights and notes say what this import did, not what the
  // file holds: a file that has grown since last month is mostly things that
  // were here already. (Merged, cut off, bookmarks: how the file was read.)
  const untouched = report.known - report.newNotes;      // "left as they are"
  // Every fact below is about highlights. Under a headline about words it
  // would be read as a fact about the words, so there it is left out.
  const facts = aboutWords ? [] : [
    report.newHighlights && untouched > 0 ? t("report.known", { n: num(untouched) }) : "",
    report.newBooks && report.newBooks !== report.books ? t("report.new_books", { n: num(report.newBooks) }) : "",
    report.notes && report.newHighlights ? t("report.notes", { n: num(report.notes) }) : "",
    report.newNotes && report.newHighlights ? t("report.new_notes", { n: num(report.newNotes) }) : "",
    report.merged ? t("report.merged", { n: num(report.merged) }) : "",
    report.limited ? t("report.limited", { n: num(report.limited) }) : "",
    report.bookmarks ? t("report.bookmarks", { n: num(report.bookmarks) }) : "",
    report.vocab && (report.newHighlights || report.newNotes) ? t("report.vocab", { n: num(report.vocab) }) : "",
  ].filter(Boolean);

  const fileLine = (f) => {
    if (f.error) return html`<li class="report-file is-error"><strong>${f.name}</strong><span>${t("error." + f.error)}</span></li>`;
    const what = [sourceName(f.source), f.highlights ? tn("count.highlights", f.highlights) : "", f.vocab ? tn("count.words", f.vocab) : ""]
      .filter(Boolean).join(" · ");
    return html`<li class="report-file"><strong>${f.name}</strong><span>${what}${f.hint ? " — " + t("hint." + f.hint) : ""}</span></li>`;
  };

  openDialog({
    label: t("report.title"),
    content: html`
      <div class="report">
        <p class="report-mark ${anything ? "" : "is-empty"}" aria-hidden="true">${anything ? ICON.check : ICON.info}</p>
        <h2 class="dialog-title report-headline">${headline}</h2>
        ${facts.length ? html`<ul class="report-facts">${facts.map((f) => html`<li>${f}</li>`)}</ul>` : ""}
        ${report.files.length > 1 || failed.length ? html`<ul class="report-files">${report.files.map(fileLine)}</ul>` : ""}
        ${!anything && !failed.length ? html`<p class="dialog-body">${t("report.nothing_help")}</p>` : ""}
        ${!anything || failed.length ? html`<p class="report-tell"><a href="${pagePath(locale(), "feedback")}" target="_blank" rel="noopener">${t("report.tell_us")}</a></p>` : ""}
        <div class="btn-row dialog-actions">
          ${aboutWords ? html`
            <button class="btn btn-primary" type="button" data-go="/vocab" autofocus>${t("nav.vocab")}</button>`
          : anything ? html`
            <button class="btn" type="button" data-go="/library">${t("report.open_library")}</button>
            <button class="btn btn-primary" type="button" data-go="/" autofocus>${t("report.see_today")}</button>`
          : html`
            <a class="btn" href="${pagePath(locale(), "kindle")}" target="_blank" rel="noopener">${t("report.find_file")}</a>
            <button class="btn btn-primary" type="button" data-go="" autofocus>${t("common.ok")}</button>`}
        </div>
      </div>`,
    onMount(root, close) {
      $$("[data-go]", root).forEach((b) => { b.onclick = () => { close(); if (b.dataset.go) navigate(b.dataset.go); else rerender(); }; });
    },
    onClose() { rerender(); },
  });
}

/* ---------- the sample library ---------- */

function sampleLibrary(code) {
  const library = emptyLibrary();
  mergeBooks(library, sampleBooks(code), "");
  // a few favourites, so the sample shows what a tended library looks like
  library.books.slice(0, 3).forEach((b) => { if (b.highlights[0]) b.highlights[0].fav = true; });
  return library;
}

export function openSample() {
  showSample(sampleLibrary(locale()));
  navigate("/");
}

export async function closeSample() {
  await refresh();        // the reader's own library, as it is stored now
  hideSample();
  navigate("/");
}

export async function setLanguage(code) {
  await loadLocale(code);
  app.settings.locale = code;
  saveSettingsNow();
  // an explicit choice outranks the ?lang= the page was opened with
  const url = new URL(location.href);
  if (url.searchParams.has("lang")) { url.searchParams.delete("lang"); history.replaceState(null, "", url); }
  if (app.sample) showSample(sampleLibrary(code));
  rerender();
  const again = $('[data-role="lang"]');
  if (again) again.focus();
}

/* ---------- shell ---------- */

const NAV = [
  ["home", "/", "home", "nav.today"],
  ["library", "/library", "library", "nav.library"],
  ["review", "/review", "review", "nav.review"],
  ["cards", "/cards", "card", "nav.cards"],
  ["export", "/export", "export", "nav.export"],
];

function languageSelect(id) {
  return html`
    <label class="lang-pick" for="${id}"><span class="visually-hidden">${t("settings.language")}</span>
      <select id="${id}" class="select select-quiet" data-role="lang">
        ${LOCALES.map((l) => html`<option value="${l.code}" lang="${l.code}"${raw(l.code === locale() ? " selected" : "")}>${l.name}</option>`)}
      </select>
    </label>`;
}

/* `current` is the section on screen. The navigation offers only what has
   something in it: the book sections once there is a highlight, the
   vocabulary once there is a looked-up word. */
function shell(current, view) {
  const { books, words } = holds(app.library);
  const empty = !books && !words;
  const here = (id) => raw(current === id ? ' aria-current="page"' : "");
  const link = ([id, path, icon, key]) => html`
    <a href="#${path}" class="nav-link"${here(id)}>${ICON[icon]}<span>${t(key)}</span></a>`;
  const vocab = words
    ? html`<a href="#/vocab" class="nav-link"${here("vocab")}>${ICON.vocab}<span>${t("nav.vocab")}</span></a>` : "";

  return html`
    <a class="skip-link" href="#main">${t("common.skip")}</a>
    <div class="shell${empty ? " shell-empty" : ""}">
      <header class="side">
        <a class="brand" href="#/" aria-label="Markwell">${LOGO}<span class="brand-name">Markwell</span></a>
        ${empty ? "" : html`
          <nav class="nav" aria-label="${t("nav.label")}">${books ? NAV.map(link) : ""}${vocab}</nav>
          <a class="btn btn-primary side-add" href="#/import" aria-label="${t("nav.add")}">${ICON.plus}<span>${t("nav.add")}</span></a>`}
        <div class="side-foot">
          ${empty ? languageSelect("lang-top") : ""}
          ${words ? html`
            <a class="side-link side-words" href="#/vocab" aria-label="${t("nav.vocab")}"${here("vocab")}>${ICON.vocab}<span>${t("nav.vocab")}</span></a>` : ""}
          <a class="side-link" href="#/settings" aria-label="${t("nav.settings")}"${here("settings")}>${ICON.settings}<span>${t("nav.settings")}</span></a>
          <p class="side-private">${ICON.shield}<span>${t("privacy.badge")}</span></p>
        </div>
      </header>
      <main id="main" class="main" tabindex="-1">
        ${app.sample ? html`
          <div class="banner" role="status">
            <p>${t("sample.banner")}</p>
            <div class="btn-row">
              <a class="btn btn-small btn-primary" href="#/import">${t("sample.use_mine")}</a>
              <button class="btn btn-small" type="button" data-act="close-sample">${t("sample.close")}</button>
            </div>
          </div>` : ""}
        ${view.body}
      </main>
    </div>
    ${books ? html`<nav class="tabs" aria-label="${t("nav.label")}">${NAV.map(link)}</nav>` : ""}
    <div id="drop-veil" class="drop-veil" hidden><p>${ICON.import}<span>${t("import.drop_anywhere")}</span></p></div>
    <div id="busy" class="busy" hidden role="status"><p><span class="spinner" aria-hidden="true"></span><span id="busy-text"></span></p></div>`;
}

let lastRouteKey = "";
let onPage = null;        // the view on the page
let stale = false;        // the library has changed since the page was drawn (see showChanges)

function render() {
  const route = parseRoute();
  const changed = location.hash !== lastRouteKey;
  if (changed) app.view.homePick = null;      // "another line" lasts for one visit
  const name = pageFor(route.name, app.library);     // "" is the first-run welcome
  const view = (name && ROUTES[name](route.param)) || welcomeView();
  onPage = view;
  stale = false;
  const root = $("#app");
  const scroll = window.scrollY;
  root.innerHTML = shell(name === "book" ? "library" : name, view).toString();
  document.title = view.title ? `${view.title} · Markwell` : "Markwell";
  if (view.mount) view.mount($("#main"));

  if (changed || location.hash !== lastRouteKey) {
    lastRouteKey = location.hash;
    window.scrollTo(0, 0);
    const h = $("#main h1");
    if (h && document.activeElement !== document.body) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  } else {
    window.scrollTo(0, scroll);
  }
}

/* The library has changed without the reader doing anything here: another
   tab stored something, and this one has taken it in. Draw the page again,
   unless that would take something from the reader: an import under way, a
   dialog open (what it asks about is on the page behind it), a card being
   made, words typed into a field. The library is the current one either
   way. The page is drawn from it by the next thing the reader does here, by
   the import when it ends, or once the dialog has closed. */
function showChanges() {
  stale = true;
  const veil = $("#busy");
  if (veil && !veil.hidden) return;
  if (document.body.classList.contains("modal-open")) return;
  if (onPage && onPage.steady) return;
  if ($$("#main input, #main textarea").some((el) => el.value !== el.defaultValue)) return;
  render();
}

/* ---------- wiring that outlives any one view ---------- */

function wireGlobal() {
  const root = $("#app");
  root.addEventListener("change", (e) => {
    if (e.target.dataset && e.target.dataset.role === "lang") setLanguage(e.target.value);
    if (e.target.dataset && e.target.dataset.role === "file-input") {
      const files = Array.from(e.target.files || []);
      e.target.value = "";
      importFiles(files);
    }
  });
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    if (btn.dataset.act === "close-sample") closeSample();
    else if (btn.dataset.act === "open-sample") openSample();
    else if (btn.dataset.act === "pick-file") { const input = $('[data-role="file-input"]'); if (input) input.click(); }
  });

  // Files may be dropped anywhere, on any view.
  let depth = 0;
  const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files");
  const veil = () => $("#drop-veil");
  window.addEventListener("dragenter", (e) => { if (!hasFiles(e)) return; depth++; if (veil()) veil().hidden = false; });
  window.addEventListener("dragleave", (e) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth && veil()) veil().hidden = true; });
  window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener("drop", (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth = 0;
    if (veil()) veil().hidden = true;
    importFiles(e.dataTransfer.files);
  });

  window.addEventListener("hashchange", render);

  // The app may be open in other tabs, and they share one library. Take in
  // what another has stored when it says so, and whenever this tab comes
  // back into view: it may have been asleep, or the browser may be one that
  // carries no word between tabs.
  onChangedElsewhere(showChanges);
  // (after whatever the dialog was asked has been done: a confirmed delete draws its own part of the page)
  onDialogsClosed(() => setTimeout(() => { if (stale) showChanges(); }, 0));
  onStoredElsewhere(refresh);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
}

async function start() {
  app.settings = loadSettings();
  applyTheme();
  await loadLocale(detectLocale(app.settings.locale));
  await refresh();
  onRender(render);
  wireGlobal();
  render();

  // Files dropped on a landing page were parked for us; pick them up.
  const inbox = await takeInbox();
  if (inbox.length) importFiles(inbox);
  else if (new URLSearchParams(location.search).get("sample") === "1" && !hasLibrary()) openSample();
}

start();
