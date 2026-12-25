/* Markwell web — where a reader's library is kept: in this browser, and
   nowhere else.

   * The library (books, highlights, vocabulary) is one record in IndexedDB.
     A few megabytes of text is well within what a single structured-clone
     write handles, and one record means a save can never be half-done.
   * Beside it sits its revision, a new one with every write. The app may be
     open in several tabs, and the revision is how a tab knows that another
     has written since it last read (lib/tabs.js has the whole of that).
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

/* One transaction. `work(store)` makes the requests, and may return a
   function that reads their results once the transaction has completed. */
async function idb(mode, work) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const result = work(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(result ? result() : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("aborted"));
  });
}

function asLibrary(stored) {
  if (!stored || !Array.isArray(stored.books)) return emptyLibrary();
  if (!Array.isArray(stored.vocab)) stored.vocab = [];
  stored.version = LIBRARY_VERSION;
  return stored;
}

/* Tabs tell each other when one has stored something, so that the others can
   read it. The channel is opened only when the app listens or has something
   to tell: the landing pages load this file too, and neither listen nor
   tell. A browser without BroadcastChannel goes without; its tabs catch up
   when they come back into view, and at the latest when they write. */
let channel;
function tabs() {
  if (channel === undefined) {
    try { channel = new BroadcastChannel("markwell"); } catch (_) { channel = null; }
  }
  return channel;
}

function tellOtherTabs() {
  const c = tabs();
  if (c) c.postMessage("stored");
}

/** Call `fn` whenever another tab has stored or cleared the library. */
export function onStoredElsewhere(fn) {
  const c = tabs();
  if (c) c.onmessage = () => fn();
}

/**
 * The stored library and its revision. `library` is null when the revision
 * is still `known`: there is nothing to read again.
 * @returns {Promise<{rev: string, library: object|null}|null>} null when the
 *   browser will not say (private mode, a blocked database)
 */
export async function loadLibrary(known) {
  try {
    return await idb("readonly", (s) => {
      const out = { rev: "", library: null };
      const rev = s.get("rev");
      rev.onsuccess = () => {
        out.rev = rev.result || "";
        if (out.rev === known) return;
        const library = s.get("library");
        library.onsuccess = () => { out.library = asLibrary(library.result); };
      };
      return () => out;
    });
  } catch (_) {
    return null;
  }
}

/**
 * Store a library, in one transaction with the check that keeps two tabs
 * from writing over each other: `pick(theirs)` returns the library to store,
 * and is handed the stored one if that is not revision `rev` (another tab
 * has written since), or null if it is.
 * @returns {Promise<{ok: boolean, rev?: string}>} `ok` is false when the browser refused
 */
export async function saveLibrary(rev, pick) {
  const next = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  let has;
  try {
    await idb("readwrite", (s) => {
      const put = (library) => {
        s.put(library, "library");
        s.put(next, "rev");
        has = holds(library);
      };
      const seen = s.get("rev");
      seen.onsuccess = () => {
        if ((seen.result || "") === rev) { put(pick(null)); return; }
        const theirs = s.get("library");
        theirs.onsuccess = () => put(pick(asLibrary(theirs.result)));
      };
    });
  } catch (_) {
    return { ok: false };
  }
  // the landing pages greet a returning reader by this
  try { localStorage.setItem("markwell.has", has.books || has.words ? "1" : ""); } catch (_) { /* optional hint */ }
  tellOtherTabs();
  return { ok: true, rev: next };
}

export async function clearEverything() {
  try {
    await idb("readwrite", (s) => { s.clear(); });
    tellOtherTabs();
  } catch (_) { /* nothing stored */ }
  try { localStorage.removeItem("markwell.has"); } catch (_) { /* nothing stored */ }
}

/* Files handed over from a landing page's drop zone. */
export async function putInbox(files) {
  await idb("readwrite", (s) => { s.put(files, "inbox"); });
}

export async function takeInbox() {
  try {
    // read and removed in one transaction: two tabs starting at once cannot both take the files
    const files = await idb("readwrite", (s) => {
      const parked = s.get("inbox");
      s.delete("inbox");
      return () => parked.result;
    });
    if (files && files.length) return files;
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
