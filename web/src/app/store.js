/* Markwell web — where a reader's library is kept: in this browser, and
   nowhere else.

   * The library (books, highlights, vocabulary) is one record in IndexedDB.
     A few megabytes of text is well within what a single structured-clone
     write handles, and one record means a save can never be half-done.
   * Preferences (language, theme, card defaults) are small and synchronous,
     so they live in localStorage.
   * The "inbox" holds files dropped on a landing page until the app, one
     navigation later, picks them up — File objects cannot cross a page load
     any other way.

   Browsers may evict site data under storage pressure unless the site asks
   to be persistent. persist() makes that request once the reader has data
   worth keeping; the app also nudges toward a downloaded backup, because a
   promise the browser might break is not a backup. */

import { emptyLibrary, LIBRARY_VERSION } from "./lib/library.js";
import { holds } from "./lib/pages.js";

const DB_NAME = "markwell";
const STORE = "kv";
const SETTINGS_KEY = "markwell.settings";

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    let req;
    try { req = indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("blocked"));
  });
  return dbPromise;
}

async function idb(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("aborted"));
  });
}

export async function loadLibrary() {
  try {
    const lib = await idb("readonly", (s) => s.get("library"));
    if (lib && Array.isArray(lib.books)) {
      if (!Array.isArray(lib.vocab)) lib.vocab = [];
      lib.version = LIBRARY_VERSION;
      return lib;
    }
  } catch (_) { /* private mode or a blocked database: start empty, in memory */ }
  return emptyLibrary();
}

/** @returns {Promise<boolean>} false when the browser refused to store it */
export async function saveLibrary(library) {
  try {
    await idb("readwrite", (s) => s.put(library, "library"));
    const has = holds(library);       // the landing pages greet a returning reader by this
    try { localStorage.setItem("markwell.has", has.books || has.words ? "1" : ""); } catch (_) { /* optional hint */ }
    return true;
  } catch (_) {
    return false;
  }
}

export async function clearEverything() {
  try { await idb("readwrite", (s) => s.clear()); } catch (_) { /* nothing stored */ }
  try { localStorage.removeItem("markwell.has"); } catch (_) { /* nothing stored */ }
}

/* Files handed over from a landing page's drop zone. */
export async function putInbox(files) {
  await idb("readwrite", (s) => s.put(files, "inbox"));
}

export async function takeInbox() {
  try {
    const files = await idb("readonly", (s) => s.get("inbox"));
    if (files && files.length) {
      await idb("readwrite", (s) => s.delete("inbox"));
      return files;
    }
  } catch (_) { /* no inbox */ }
  return [];
}

/** Ask the browser not to evict this site's data. Resolves to the outcome. */
export async function persist() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch (_) { /* unsupported */ }
  return false;
}

export function loadSettings() {
  const defaults = {
    locale: "", theme: "auto", lastBackup: "", sort: "recent",
    card: {},     // only what the reader has changed; see lib/card-defaults.js
    export: { format: "obsidian", frontmatter: true, meta: true, style: "quote" },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      ...defaults, ...saved,
      card: { ...(saved.card || {}) },
      export: { ...defaults.export, ...(saved.export || {}) },
    };
  } catch (_) {
    return defaults;
  }
}

export function saveSettings(settings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) { /* storage disabled */ }
}
