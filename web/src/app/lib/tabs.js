/* Markwell web — one library, however many tabs.

   Every tab of the app in a browser reads and writes the same stored
   library. A tab that kept a copy and wrote the whole of it back would undo
   whatever another tab had stored in the meantime: open two tabs, import in
   one, mark a favourite in the other, and the import is gone.

   So the stored library is the one that counts. A tab's copy is that library
   as of some revision, with the tab's own changes on top:

   * A change is a function of the library. It is made on the tab's copy at
     once, so the page can show it, and kept until the store has taken it.
   * Writing checks the revision inside the same transaction. If no other
     tab has written since, the tab's copy is stored. If one has, the changes
     are made again on what that tab stored; the result is stored, and
     becomes this tab's copy.
   * refresh() does the reading half on its own: at the start, when another
     tab says it has stored something, when this tab comes back into view.

   A change therefore has to find what it changes by id, and do no harm if
   that is gone or if it is made a second time. The merges in library.js
   already work that way.

   The store is handed in (store.js has the real one), so this runs, and is
   tested, without a browser. */

/**
 * @param {object} store
 *   `read(known)` resolves to `{rev, library}`: the stored revision, and the
 *   stored library, or null in its place if the revision is still `known`.
 *   It resolves to null if the store cannot be read.
 *   `write(rev, pick)` stores, in one transaction, the library that
 *   `pick(theirs)` returns. `theirs` is the stored library if its revision is
 *   not `rev`, and null if it is. Resolves to `{ok, rev}`.
 *   `clear()` removes everything.
 * @param {{fresh: () => object, replaced?: (library: object) => void}} options
 *   `fresh` makes an empty library. `replaced` is told when the stored
 *   library has taken the place of this tab's copy.
 */
export function tabCopy(store, { fresh, replaced = () => {} }) {
  let library = fresh();
  let rev = null;            // the stored revision `library` stands on; null until one has been read
  let pending = [];          // changes made here that the store has not taken yet
  let queue = Promise.resolve();

  /* One read or write at a time, in the order they were asked for. */
  function next(job) {
    const done = queue.then(job);
    queue = done.catch(() => {});
    return done;
  }

  async function write() {
    if (!pending.length) return true;        // an earlier write took these along
    let taken = 0, theirs = null;
    const result = await store.write(rev, (stored) => {
      taken = pending.length;                // every change made so far is in what gets stored
      if (!stored) return library;
      for (const change of pending) change(stored);
      theirs = stored;
      return stored;
    });
    if (!result.ok) return false;            // still pending: the next write takes them along
    const since = pending.slice(taken);      // made while this one was being stored
    rev = result.rev;
    pending = since;
    if (theirs) {
      for (const change of since) change(theirs);
      library = theirs;
      replaced(library);
    }
    return true;
  }

  return {
    /** The library as this tab knows it. A different object after `replaced`. */
    get library() { return library; },

    /**
     * Make a change: in this tab's copy at once, in the store as soon as it
     * takes it. Resolves to false if the store refused; the change then
     * stays in this tab, and goes along with the next one.
     */
    change(fn) {
      fn(library);
      pending.push(fn);
      return next(write);
    },

    /** Take in what is stored, if this tab does not have it yet. Resolves to true if it did not. */
    refresh() {
      return next(async () => {
        const stored = await store.read(rev);
        if (!stored || !stored.library) return false;
        for (const change of pending) change(stored.library);
        library = stored.library;
        rev = stored.rev;
        replaced(library);
        return true;
      });
    },

    /** Empty the store, and this tab's copy with it. */
    forget() {
      return next(async () => {
        await store.clear();
        library = fresh();
        rev = "";
        pending = [];
      });
    },
  };
}
