/* Two tabs, one library — run with `node --test "test/*.test.mjs"` in web/.

   The app may be open in several tabs of one browser, and they all read and
   write the same stored library. These tests stand two tab copies
   (lib/tabs.js) on one store, and check that neither can undo what the
   other has stored, whichever of them writes when.

   The store is a stand-in that has the one property of the browser's that
   matters here: its transactions run one at a time and in order, between
   tabs too. */

import { test } from "node:test";
import assert from "node:assert/strict";

import { tabCopy } from "../src/app/lib/tabs.js";
import {
  emptyLibrary, mergeBooks, addManualQuote, markFav, dropHighlight, dropBook, totals,
} from "../src/app/lib/library.js";

function browserStore() {
  let record = null, rev = "", count = 0;
  let line = Promise.resolve();
  const transaction = (work) => {
    const done = line.then(work);
    line = done.catch(() => {});
    return done;
  };
  const stored = () => (record ? structuredClone(record) : emptyLibrary());
  const store = {
    writes: 0,
    refusing: false,       // the browser stores nothing (a private window, a full disk)
    blind: false,          // nor can it be read
    whileWriting: null,    // called once: a library has been handed over, and the write is not done yet
    read: (known) => transaction(() => (store.blind ? null : { rev, library: rev === known ? null : stored() })),
    write: (was, pick) => transaction(() => {
      if (store.refusing) return { ok: false };
      record = structuredClone(pick(was === rev ? null : stored()));
      rev = `r${++count}`;
      store.writes++;
      const during = store.whileWriting;
      store.whileWriting = null;
      if (during) during();
      return { ok: true, rev };
    }),
    clear: () => transaction(() => { record = null; rev = ""; }),
    /** A library with no revision beside it, as a build of the app from before revisions left it. */
    leave(library) { record = structuredClone(library); },
    /** Keeps the store busy until the function it returns is called. */
    hold() {
      let release;
      const busy = new Promise((r) => { release = r; });
      transaction(() => busy);
      return release;
    },
    stored,
  };
  return store;
}

async function open(store, replaced) {
  const tab = tabCopy(store, { fresh: emptyLibrary, replaced });
  await tab.refresh();
  return tab;
}

const WALDEN = { title: "Walden", author: "Henry David Thoreau", highlights: [
  { text: "I went to the woods because I wished to live deliberately." },
  { text: "Simplify, simplify." },
] };
const TAO = { title: "道德經", author: "老子", highlights: [{ text: "千里之行，始於足下。" }] };
const MEDITATIONS = { title: "Meditations", author: "Marcus Aurelius", highlights: [{ text: "The obstacle on the path becomes the way." }] };

const importing = (...books) => (library) => { mergeBooks(library, books, "kindle"); };
const quoting = (text) => (library) => { addManualQuote(library, { text, title: "Notebook" }); };
const titles = (library) => library.books.map((b) => b.title).sort();
const lines = (library) => totals(library).highlights;
const book = (library, title) => library.books.find((b) => b.title === title);

test("two tabs: what one imports is still there after the other makes a change", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);

  await second.change(importing(WALDEN, TAO));
  assert.deepEqual(titles(first.library), []);              // nobody has told the first tab

  // Once, a tab wrote back the whole of its own copy, and the one quote
  // typed here was all that was left of the library.
  await first.change(quoting("A line typed by hand."));
  assert.deepEqual(titles(store.stored()), ["Notebook", "Walden", "道德經"]);
  assert.deepEqual(titles(first.library), ["Notebook", "Walden", "道德經"]);   // and the tab has caught up

  // The second tab hears of it, or comes back into view.
  assert.equal(await second.refresh(), true);
  assert.deepEqual(titles(second.library), ["Notebook", "Walden", "道德經"]);
  assert.equal(await second.refresh(), false);              // nothing new to read the second time
});

test("two tabs: a favourite, a deletion and an import, each made without knowing of the others", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);
  await first.change(importing(WALDEN, TAO));
  await second.refresh();
  const walden = book(first.library, "Walden"), tao = book(first.library, "道德經");

  await first.change((library) => markFav(library, walden.id, walden.highlights[1].id, true));
  await second.change((library) => dropBook(library, tao.id));
  await first.change(importing(MEDITATIONS));

  const stored = store.stored();
  assert.deepEqual(titles(stored), ["Meditations", "Walden"]);
  assert.equal(totals(stored).favs, 1);
  assert.deepEqual(first.library, stored);
});

test("two tabs: what one deleted does not come back from the other", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);
  await first.change(importing(WALDEN, TAO));
  await second.refresh();
  const walden = book(first.library, "Walden"), tao = book(first.library, "道德經");
  const [deliberately, simplify] = walden.highlights;

  // One highlight. The first tab still shows it, and the reader marks it there.
  await second.change((library) => dropHighlight(library, walden.id, simplify.id));
  await first.change((library) => markFav(library, walden.id, simplify.id, true));
  assert.equal(lines(store.stored()), 2);
  assert.equal(totals(store.stored()).favs, 0);
  assert.equal(lines(first.library), 2);

  // A book: the first tab deletes it, the second still has it and marks a line in it.
  await first.change((library) => dropBook(library, walden.id));
  await second.change((library) => markFav(library, walden.id, deliberately.id, true));
  assert.deepEqual(titles(store.stored()), ["道德經"]);
  assert.deepEqual(titles(second.library), ["道德經"]);

  // Everything. The one quote added afterwards is all there is: not the
  // library the other tab still had on its page.
  await second.forget();
  assert.deepEqual(titles(first.library), ["道德經"]);
  await first.change((library) => markFav(library, tao.id, tao.highlights[0].id, true));
  await first.change(quoting("Begin again."));
  assert.deepEqual(titles(store.stored()), ["Notebook"]);
  assert.deepEqual(titles(first.library), ["Notebook"]);
  assert.deepEqual(titles(second.library), []);
});

test("two tabs: the same file imported in both is in the library once", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);
  await first.change(importing(WALDEN, TAO));
  await second.change(importing(WALDEN, TAO));
  assert.equal(lines(store.stored()), 3);
  assert.deepEqual(second.library, store.stored());
});

test("one tab: changes made faster than the store takes them all arrive", async () => {
  const store = browserStore();
  const tab = await open(store);

  const release = store.hold();
  const made = [tab.change(importing(WALDEN)), tab.change(quoting("One.")), tab.change(quoting("Two."))];
  assert.equal(lines(tab.library), 4);                      // the page has them at once
  assert.equal(lines(store.stored()), 0);
  release();
  assert.deepEqual(await Promise.all(made), [true, true, true]);
  assert.equal(lines(store.stored()), 4);
  assert.equal(store.writes, 1);                            // the first write took the others along

  // A change made while a write is on its way is not in that write. The
  // next one stores it.
  let late;
  store.whileWriting = () => { late = tab.change(quoting("Four.")); };
  await tab.change(quoting("Three."));
  assert.equal(lines(store.stored()), 5);
  assert.equal(await late, true);
  assert.equal(lines(store.stored()), 6);
  assert.deepEqual(tab.library, store.stored());
});

test("two tabs: a change made while this tab is catching up is kept", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);
  await second.change(importing(WALDEN));

  // The first tab's write finds the second's import, and takes the stored
  // library for its own. A quote typed at that moment was made on the copy
  // being dropped, and has to turn up in the new one.
  let late;
  store.whileWriting = () => { late = first.change(quoting("Typed while the first was on its way.")); };
  await first.change(quoting("Typed first."));
  assert.equal(lines(first.library), 4);
  assert.equal(lines(store.stored()), 3);
  await late;
  assert.equal(lines(store.stored()), 4);
  assert.deepEqual(first.library, store.stored());
});

test("a store that refuses: the change stays in the tab, and goes along with the next one", async () => {
  const store = browserStore();
  const first = await open(store), second = await open(store);

  store.refusing = true;
  assert.equal(await first.change(importing(WALDEN)), false);
  assert.equal(lines(first.library), 2);                    // still on the page
  assert.equal(lines(store.stored()), 0);
  store.refusing = false;

  // Catching up with another tab does not lose it either.
  await second.change(importing(TAO));
  assert.equal(await first.refresh(), true);
  assert.deepEqual(titles(first.library), ["Walden", "道德經"]);
  assert.deepEqual(titles(store.stored()), ["道德經"]);

  assert.equal(await first.change(quoting("One.")), true);
  assert.deepEqual(titles(store.stored()), ["Notebook", "Walden", "道德經"]);
});

test("a tab that could not read the store at the start does not write over it", async () => {
  const store = browserStore();
  const lastWeek = await open(store);
  await lastWeek.change(importing(WALDEN, TAO));

  store.blind = true;
  const tab = await open(store);
  assert.deepEqual(titles(tab.library), []);                // it starts with nothing to show
  store.blind = false;
  await tab.change(quoting("One."));
  assert.deepEqual(titles(store.stored()), ["Notebook", "Walden", "道德經"]);
  assert.deepEqual(titles(tab.library), ["Notebook", "Walden", "道德經"]);
});

test("forget: the store is emptied, and what was not stored yet goes with it", async () => {
  const store = browserStore();
  const tab = await open(store), other = await open(store);
  await tab.change(importing(TAO));
  store.refusing = true;
  await tab.change(importing(WALDEN));                      // on the page, not in the store
  store.refusing = false;

  await tab.forget();
  assert.deepEqual(titles(tab.library), []);
  assert.deepEqual(titles(store.stored()), []);

  // Walden is not waiting to come back, either: not when this tab catches
  // up with another, and not when it next writes.
  await other.change(importing(MEDITATIONS));
  await tab.refresh();
  assert.deepEqual(titles(tab.library), ["Meditations"]);
  await tab.change(quoting("After."));
  assert.deepEqual(titles(store.stored()), ["Meditations", "Notebook"]);
});

test("the first reading takes what is stored, with or without a revision beside it", async () => {
  const store = browserStore();
  const left = emptyLibrary();
  mergeBooks(left, [WALDEN, TAO], "kindle");
  store.leave(left);

  const tab = await open(store);
  assert.deepEqual(titles(tab.library), ["Walden", "道德經"]);
  await tab.change(quoting("One."));
  assert.deepEqual(titles(store.stored()), ["Notebook", "Walden", "道德經"]);
});

test("a tab is told when the stored library has taken the place of its copy, and only then", async () => {
  const store = browserStore();
  const told = [];
  const tab = await open(store, (library) => told.push(library));
  const other = await open(store);
  assert.equal(told.length, 1);                             // the first reading

  const before = tab.library;
  await tab.change(importing(WALDEN));                      // nobody else has written: the copy stays
  assert.equal(tab.library, before);
  assert.equal(told.length, 1);

  await other.change(importing(TAO));                       // the other tab catches up, then writes
  await tab.refresh();
  assert.equal(told.length, 2);
  assert.equal(told[1], tab.library);
  assert.notEqual(tab.library, before);
  await tab.refresh();
  assert.equal(told.length, 2);

  await other.change(importing(MEDITATIONS));
  await tab.change(quoting("One."));                        // finds the other's import while writing
  assert.equal(told.length, 3);
  assert.equal(told[2], tab.library);
  assert.deepEqual(titles(tab.library), ["Meditations", "Notebook", "Walden", "道德經"]);
});
