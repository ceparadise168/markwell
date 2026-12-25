/* Markwell web — the library: every book, one search box over everything,
   and a book's highlights in the order they were read. */

import { html, raw, $, $$, ICON, toast, copyText, confirmDialog, debounce } from "../ui.js";
import { t, tn, num } from "../i18n.js";
import { app, findBook, removeBook, navigate, sortedBooks, saveSettingsNow } from "../state.js";
import { search, flatten, foldForSearch, readable, yearRange } from "../lib/library.js";
import { bookAsMarkdown } from "../lib/exporters.js";
import { highlightItem, wireHighlights, bookTile, sourceName } from "../components.js";

const PAGE = 60;   // highlights shown at once in a flat list

function exportLabels() {
  return {
    note: t("hl.note"), page: t("export.label_page"), location: t("export.label_location"),
    highlights: t("export.label_highlights"),
  };
}

function results() {
  const v = app.view;
  const q = (v.q || "").trim();
  const filter = v.filter || "all";

  if (!q && filter === "all") {
    const books = sortedBooks(app.settings.sort);
    return html`<div class="books">${books.map(bookTile)}</div>`;
  }

  let hits, total;
  const keep = (h) => (filter === "favs" ? h.fav : filter === "notes" ? !!h.note : true);
  if (q) {
    const found = search(app.library, q, { limit: 2000 });
    hits = found.hits.filter((x) => keep(x.h));
    total = hits.length;
  } else {
    hits = flatten(app.library, keep);
    hits.sort((a, b) => (b.h.ts || 0) - (a.h.ts || 0));
    total = hits.length;
  }
  if (!total) {
    return html`<p class="empty">${q ? t("library.no_results", { q }) : filter === "favs" ? t("library.no_favs") : t("library.no_notes")}</p>`;
  }
  const shown = hits.slice(0, v.limit || PAGE);
  const words = q ? foldForSearch(q).split(/\s+/).filter(Boolean) : null;
  return html`
    <p class="result-count">${tn("count.highlights", total)}</p>
    <div class="hl-list">${shown.map(({ h, book }) => highlightItem(h, book, { withBook: true, words }))}</div>
    ${total > shown.length ? html`<p class="more"><button class="btn" type="button" data-act="more">${t("library.show_more")}</button></p>` : ""}`;
}

export function libraryView(param) {
  const v = app.view;
  // #/library/favs, /notes and /all are one-shot links (from Today's tiles):
  // they set the filter, then the address returns to plain #/library.
  if (param === "favs" || param === "notes" || param === "all") {
    v.filter = param; v.q = ""; v.limit = PAGE;
    history.replaceState(null, "", "#/library");
  }
  if (!v.filter) v.filter = "all";
  const chip = (id, label) => html`<button type="button" class="chip" data-filter="${id}" aria-pressed="${String(v.filter === id)}">${label}</button>`;
  const sorts = [["recent", "library.sort_recent"], ["count", "library.sort_count"], ["title", "library.sort_title"]];

  return {
    title: t("nav.library"),
    body: html`
      <section class="page">
        <header class="page-head">
          <h1>${t("nav.library")}</h1>
          <p class="page-sub">${tn("count.books", app.library.books.length)}</p>
        </header>
        <div class="toolbar">
          <label class="search">
            ${ICON.search}
            <span class="visually-hidden">${t("library.search")}</span>
            <input class="input" type="search" data-role="q" placeholder="${t("library.search")}" autocomplete="off" spellcheck="false">
          </label>
          <label class="sort"><span class="visually-hidden">${t("library.sort")}</span>
            <select class="select" data-role="sort">
              ${sorts.map(([id, key]) => html`<option value="${id}"${raw(app.settings.sort === id ? " selected" : "")}>${t(key)}</option>`)}
            </select></label>
        </div>
        <div class="chips" role="group" aria-label="${t("library.filter")}">
          ${chip("all", t("library.all"))}${chip("favs", t("library.favs"))}${chip("notes", t("library.with_notes"))}
        </div>
        <div data-role="results" aria-live="polite">${results()}</div>
      </section>`,
    mount(root) {
      const out = $('[data-role="results"]', root);
      const input = $('[data-role="q"]', root);
      input.value = v.q || "";
      const refresh = () => { out.innerHTML = results().toString(); };
      input.addEventListener("input", debounce(() => { v.q = input.value; v.limit = PAGE; refresh(); }, 120));
      $('[data-role="sort"]', root).addEventListener("change", (e) => {
        app.settings.sort = e.target.value; saveSettingsNow(); refresh();
      });
      $$("[data-filter]", root).forEach((b) => b.addEventListener("click", () => {
        v.filter = b.dataset.filter; v.limit = PAGE;
        $$("[data-filter]", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        refresh();
      }));
      out.addEventListener("click", (e) => {
        if (e.target.closest('[data-act="more"]')) { v.limit = (v.limit || PAGE) + PAGE; refresh(); }
      });
      wireHighlights(out, { onChange: (what) => { if (what === "delete" || v.filter === "favs") refresh(); } });
      // "/" jumps to search, as it does in most reading and notes apps
      root.addEventListener("keydown", (e) => {
        if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); input.focus(); }
      });
    },
  };
}

export function bookView(id) {
  const book = findBook(id);
  if (!book) {
    return { title: t("nav.library"), body: html`<section class="page"><p class="empty">${t("book.missing")}</p><p><a href="#/library">${t("book.back")}</a></p></section>` };
  }
  const items = readable(book);
  const limited = book.highlights.length - items.length;
  const sources = (book.sources || []).map(sourceName).filter(Boolean).join(" · ");
  const notes = items.filter((h) => h.note).length;
  const meta = [tn("count.highlights", items.filter((h) => h.text).length), notes ? tn("count.notes", notes) : "", yearRange(book), sources]
    .filter(Boolean).join(" · ");

  let chapter = null;
  const rows = items.map((h) => {
    const head = h.chapter && h.chapter !== chapter ? html`<h2 class="chapter">${h.chapter}</h2>` : "";
    if (h.chapter) chapter = h.chapter;
    return html`${head}${highlightItem(h, book)}`;
  });

  return {
    title: book.title,
    body: html`
      <section class="page">
        <p class="crumb"><a href="#/library">${ICON.back}<span>${t("book.back")}</span></a></p>
        <header class="book-head">
          <h1>${book.title}</h1>
          ${book.author ? html`<p class="book-head-author">${book.author}</p>` : ""}
          <p class="page-sub">${meta}</p>
          <div class="btn-row">
            <button class="btn" type="button" data-act="copy-md">${ICON.copy}<span>${t("book.copy_md")}</span></button>
            <button class="btn" type="button" data-act="export">${ICON.export}<span>${t("book.export")}</span></button>
            <button class="btn btn-quiet" type="button" data-act="delete-book">${ICON.trash}<span>${t("book.delete")}</span></button>
          </div>
        </header>
        <div class="hl-list">${rows}</div>
        ${limited ? html`<p class="limited-note">${ICON.info}<span>${tn("book.limited", limited)}</span></p>` : ""}
      </section>`,
    mount(root) {
      wireHighlights(root);
      $('[data-act="copy-md"]', root).onclick = async () => {
        const md = bookAsMarkdown(book, items, { labels: exportLabels() });
        toast((await copyText(md)) ? t("book.copied_md", { n: num(items.length) }) : t("common.copy_failed"));
      };
      $('[data-act="export"]', root).onclick = () => {
        app.view.exportScope = "books";
        app.view.exportBooks = [book.id];
        navigate("/export");
      };
      $('[data-act="delete-book"]', root).onclick = async () => {
        const ok = await confirmDialog({
          title: t("book.delete_title", { title: book.title }), body: t("book.delete_body"),
          confirm: t("book.delete_confirm"), cancel: t("common.cancel"), danger: true,
        });
        if (!ok) return;
        removeBook(book.id);
        navigate("/library");
      };
    },
  };
}
