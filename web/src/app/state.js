/* Markwell web — the app's one piece of shared state, and the few actions
   that change it. Views read `app` and call these; nothing else writes to
   the library, so every change is saved in exactly one place. */

import { saveLibrary, saveSettings } from "./store.js";
import { emptyLibrary } from "./lib/library.js";
import { toast } from "./ui.js";
import { t } from "./i18n.js";

export const app = {
  library: emptyLibrary(),
  settings: null,
  sample: false,        // the sample library is showing; it is never saved
  storageOk: true,      // false once the browser has refused a save
  view: {},             // per-view memory that should survive a re-render (search text, filters)
};

let renderFn = () => {};
export function onRender(fn) { renderFn = fn; }
export function rerender() { renderFn(); }

export function navigate(route) {
  const target = "#" + route;
  if (location.hash === target) rerender();
  else location.hash = target;
}

let saving = Promise.resolve();
/** Persist the library (unless it is the sample). Saves are serialized so a
    slow write can never land after a newer one. */
export function commit() {
  if (app.sample) return saving;
  saving = saving.then(() => saveLibrary(app.library)).then((ok) => {
    if (!ok && app.storageOk) { app.storageOk = false; toast(t("storage.failed")); }
    if (ok) app.storageOk = true;
  });
  return saving;
}

export function saveSettingsNow() { saveSettings(app.settings); }

/** "auto" follows the system; an explicit choice is pinned on <html>. */
export function applyTheme() {
  const mode = app.settings && app.settings.theme;
  if (mode === "light" || mode === "dark") document.documentElement.dataset.theme = mode;
  else delete document.documentElement.dataset.theme;
}

export function findBook(id) {
  return app.library.books.find((b) => b.id === id) || null;
}

export function findHighlight(bookId, hid) {
  const book = findBook(bookId);
  const h = book && book.highlights.find((x) => x.id === hid);
  return h ? { book, h } : null;
}

export function toggleFav(bookId, hid) {
  const found = findHighlight(bookId, hid);
  if (!found) return false;
  found.h.fav = !found.h.fav;
  commit();
  return found.h.fav;
}

export function removeHighlight(bookId, hid) {
  const book = findBook(bookId);
  if (!book) return;
  book.highlights = book.highlights.filter((h) => h.id !== hid);
  if (!book.highlights.length) app.library.books = app.library.books.filter((b) => b.id !== bookId);
  commit();
}

export function removeBook(bookId) {
  app.library.books = app.library.books.filter((b) => b.id !== bookId);
  commit();
}

/** Books ordered the way the reader asked for. */
export function sortedBooks(order) {
  const books = app.library.books.slice();
  const last = (b) => b.highlights.reduce((m, h) => Math.max(m, h.ts || 0), 0);
  if (order === "count") books.sort((a, b) => b.highlights.length - a.highlights.length);
  else if (order === "title") books.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base", numeric: true }));
  else books.sort((a, b) => last(b) - last(a));
  return books;
}
