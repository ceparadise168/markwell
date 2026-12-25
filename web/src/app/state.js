/* Markwell web — the app's one piece of shared state, and the few actions
   that change it. Views read `app` and call these; nothing else writes to
   the library, so every change is saved in exactly one place. */

import { loadLibrary, saveLibrary, clearEverything, saveSettings } from "./store.js";
import { emptyLibrary, markFav, dropHighlight, dropBook } from "./lib/library.js";
import { tabCopy } from "./lib/tabs.js";
import { toast } from "./ui.js";
import { t } from "./i18n.js";

let renderFn = () => {};
export function onRender(fn) { renderFn = fn; }
export function rerender() { renderFn(); }

let elsewhereFn = () => {};
/** `fn` is called when the library on show has changed without the reader doing anything in this tab. */
export function onChangedElsewhere(fn) { elsewhereFn = fn; }

/* The reader's own library: this tab's copy of the stored one, which other
   tabs of the app read and write too (lib/tabs.js). */
const own = tabCopy({ read: loadLibrary, write: saveLibrary, clear: clearEverything }, {
  fresh: emptyLibrary,
  replaced(library) {
    if (app.sample) return;       // it is on show again when the sample is closed
    app.library = library;
    elsewhereFn();
  },
});

export const app = {
  library: own.library, // the library on show: the reader's own, or the sample
  settings: null,
  sample: false,        // the sample library is showing; it is never saved
  storageOk: true,      // false once the browser has refused a save
  view: {},             // per-view memory that should survive a re-render (search text, filters)
};

export function navigate(route) {
  const target = "#" + route;
  if (location.hash === target) rerender();
  else location.hash = target;
}

/**
 * Change the library: `change(library)` is made at once, so the page can show
 * it, and stored as soon as the store takes it. It may be made again, on
 * what another tab has stored in the meantime, so it has to find what it
 * changes by id and do no harm the second time (see lib/tabs.js).
 * @returns {Promise<void>} settled once the change is stored, or the store has refused
 */
export function update(change) {
  if (app.sample) { change(app.library); return Promise.resolve(); }
  return own.change(change).then((ok) => {
    if (!ok && app.storageOk) toast(t("storage.failed"));
    app.storageOk = ok;
  });
}

/** Take in what is stored: at the start, and whenever another tab may have stored something since. */
export function refresh() { return own.refresh(); }

/** Delete the library, here and in the store. */
export async function forgetLibrary() {
  await own.forget();
  app.sample = false;
  app.library = own.library;
  app.view = {};
}

/** Put a sample library on show. The reader's own stays as it is behind it. */
export function showSample(library) {
  app.library = library;
  app.sample = true;
}

export function hideSample() {
  app.sample = false;
  app.library = own.library;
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
  const fav = !found.h.fav;
  update((library) => markFav(library, bookId, hid, fav));
  return fav;
}

export function removeHighlight(bookId, hid) {
  update((library) => dropHighlight(library, bookId, hid));
}

export function removeBook(bookId) {
  update((library) => dropBook(library, bookId));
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
