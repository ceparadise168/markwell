/* App pages, rendered without a browser — run with `node --test "test/*.test.mjs"` in web/.

   A view builds its markup from the library and nothing else, so it can be
   rendered to a string here. The one thing it asks of a browser on the way
   is somewhere to write down the page's language; the stand-in below is
   that place. (Which page a route leads to is tested in library.test.mjs.) */

import { test } from "node:test";
import assert from "node:assert/strict";

import { app, showSample, hideSample, toggleFav, removeHighlight } from "../src/app/state.js";
import { loadLocale } from "../src/app/i18n.js";
import { settingsView, vocabView } from "../src/app/views/settings.js";
import { emptyLibrary, mergeBooks, mergeVocab } from "../src/app/lib/library.js";

globalThis.document = { documentElement: {} };
await loadLocale("en");
app.settings = { theme: "auto" };

const WORD = { word: "deliberately", stem: "deliberate", lang: "en", usage: "I wished to live deliberately.", book: "Walden" };
const BOOK = { title: "Walden", author: "Henry David Thoreau", highlights: [{ text: "Simplify, simplify." }] };

function library({ books = false, words = false, sample = false } = {}) {
  app.library = emptyLibrary();
  app.sample = sample;
  if (books) mergeBooks(app.library, [BOOK], "kindle");
  if (words) mergeVocab(app.library, [WORD]);
}

function settings() {
  const body = settingsView().body.toString();
  return { body, backup: body.includes('data-act="backup"'), wipe: body.includes('data-act="wipe"') };
}

test("settings: whatever the library holds can be backed up and deleted", () => {
  library();
  assert.deepEqual([settings().backup, settings().wipe], [false, false]);        // nothing yet, nothing to keep

  // Words looked up on a Kindle and not one highlight: they are still the
  // reader's data. (Once, "has a library" meant "has a book", and these
  // words were saved with no way to see, keep or delete them.)
  library({ words: true });
  let page = settings();
  assert.deepEqual([page.backup, page.wipe], [true, true]);
  assert.match(page.body, /<a href="#\/vocab">1 word<\/a> · looked up on your Kindle/);
  assert.doesNotMatch(page.body, /In this library|0 highlights|0 books/);        // no line about books that are not there

  library({ books: true });
  page = settings();
  assert.deepEqual([page.backup, page.wipe], [true, true]);
  assert.match(page.body, /In this library: 1 highlight from 1 book\./);
  assert.doesNotMatch(page.body, /#\/vocab/);

  library({ books: true, words: true });
  page = settings();
  assert.match(page.body, /In this library: 1 highlight from 1 book\./);
  assert.match(page.body, /<a href="#\/vocab">1 word<\/a>/);

  library({ books: true, sample: true });                                        // the sample is nobody's data
  assert.deepEqual([settings().backup, settings().wipe], [false, false]);
});

test("vocabulary: each word with the sentence it was met in, ready for flashcards", () => {
  library({ words: true });
  mergeVocab(app.library, [{ word: "<b>x</b>", stem: "", lang: "en", usage: "a < b & c", book: "Walden" }]);
  const body = vocabView().body.toString();
  assert.match(body, /2 words · looked up on your Kindle/);
  assert.match(body, /<strong>deliberately<\/strong> <span class="muted">deliberate<\/span>/);
  assert.match(body, /I wished to live deliberately\./);
  assert.match(body, /data-vocab="anki"/);
  assert.match(body, /data-vocab="csv"/);
  // a word is text, whatever file it came from
  assert.match(body, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(body, /a &lt; b &amp; c/);
  assert.doesNotMatch(body, /<b>x<\/b>/);

  library();
  assert.match(vocabView().body.toString(), /No vocabulary yet/);
});

test("the sample: what is done to it is done to nobody's library", () => {
  hideSample();                                  // the reader's own library is on show, with nothing in it
  const own = app.library;

  const sample = emptyLibrary();
  mergeBooks(sample, [BOOK], "");
  showSample(sample);
  const book = sample.books[0], line = book.highlights[0];
  assert.equal(toggleFav(book.id, line.id), true);
  assert.equal(line.fav, true);
  removeHighlight(book.id, line.id);
  assert.equal(app.library, sample);
  assert.equal(sample.books.length, 0);

  // Closing it puts the reader's own back on show, untouched: the sample is
  // a library of its own beside the reader's, and nothing done to it is saved.
  hideSample();
  assert.equal(app.sample, false);
  assert.equal(app.library, own);
  assert.equal(own.books.length, 0);
});
