/* Markwell web — which page a reader lands on, given what they have brought.

   A library is highlights, words looked up on a Kindle, both, or nothing yet.
   The words may well come first: a reader's vocab.db is a file like any
   other. So "has a library" cannot mean "has a book", or those words would be
   saved and then never shown again. Two rules follow:

     * whatever the library holds can be reached, backed up and deleted;
     * no link leads to a page with nothing on it. */

// Pages that make sense before any highlight has been added.
const OPEN_WHEN_EMPTY = new Set(["cards", "settings", "import"]);

/** What a library holds. */
export function holds(library) {
  return { books: library.books.length > 0, words: (library.vocab || []).length > 0 };
}

/**
 * The page a route shows.
 * @param {string} route — a route name from main.js (home, library, book, …)
 * @returns {string} the route itself; "vocab" when looked-up words are all
 *   there is and the route needs highlights; "" for the first-run welcome.
 */
export function pageFor(route, library) {
  const { books, words } = holds(library);
  if (!books && !words) return OPEN_WHEN_EMPTY.has(route) && route !== "import" ? route : "";
  if (!books && !OPEN_WHEN_EMPTY.has(route)) return "vocab";
  return route;
}
