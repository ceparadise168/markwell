/* Markwell web — Export. What was brought in can always leave again, in the
   shape the next tool wants; and the whole library can be saved to a file
   and restored from it. */

import { html, raw, $, $$, ICON, toast, saveFile, copyText } from "../ui.js";
import { t, tn, num, locale } from "../i18n.js";
import { app, rerender, saveSettingsNow, sortedBooks } from "../state.js";
import { readable, foldForSearch } from "../lib/library.js";
import { exportHighlights, FORMAT_IDS } from "../lib/exporters.js";
import { fileStem } from "../lib/util.js";
import { pagePath } from "../site-map.js";
import { downloadBackup } from "./home.js";

const FORMAT_NAMES = {
  obsidian: "Obsidian", markdown: "Markdown", notion: "Notion", csv: "CSV",
  anki: "Anki", readwise: "Readwise", json: "JSON", text: "",
};
const GUIDES = { obsidian: "obsidian", notion: "notion", anki: "anki", readwise: "readwise" };
const HAS_OPTIONS = new Set(["obsidian", "markdown", "text"]);
const COPYABLE = new Set(["markdown", "text"]);

function labels() {
  return {
    note: t("hl.note"), page: t("export.label_page"), location: t("export.label_location"),
    highlights: t("export.label_highlights"), libraryTitle: t("export.label_library"),
    exportedWith: t("export.label_credit"), colBook: t("export.col_book"), colAuthor: t("export.col_author"),
    colHighlights: t("export.col_highlights"), colYears: t("export.col_years"),
  };
}

function entriesFor(scope, chosen) {
  const out = [];
  for (const book of app.library.books) {
    if (scope === "books" && !chosen.has(book.id)) continue;
    const highlights = readable(book).filter((h) => scope !== "favs" || h.fav);
    if (highlights.length) out.push({ book, highlights });
  }
  return out;
}

function build(format, entries) {
  const o = app.settings.export;
  const name = entries.length === 1 ? `markwell-${fileStem(entries[0].book.title, new Set())}` : "markwell-highlights";
  return exportHighlights(format, entries, {
    labels: labels(), frontmatter: o.frontmatter, meta: o.meta, style: o.style, name,
    vocab: format === "json" ? app.library.vocab : undefined,
  });
}

export function exportView() {
  const v = app.view;
  if (!v.exportScope) v.exportScope = "all";
  if (!v.exportBooks) v.exportBooks = [];
  const o = app.settings.export;
  if (!FORMAT_IDS.includes(o.format)) o.format = "obsidian";
  const chosen = new Set(v.exportBooks.filter((id) => app.library.books.some((b) => b.id === id)));

  const all = entriesFor("all", chosen);
  const favs = entriesFor("favs", chosen);
  const count = (entries) => entries.reduce((n, e) => n + e.highlights.length, 0);
  const entries = v.exportScope === "favs" ? favs : v.exportScope === "books" ? entriesFor("books", chosen) : all;
  const total = count(entries);
  const formatName = (id) => FORMAT_NAMES[id] || t("fmt.text.name");

  const scope = (id, title, detail, disabled = false) => html`
    <label class="choice${disabled ? " is-disabled" : ""}">
      <input type="radio" name="scope" value="${id}"${raw(v.exportScope === id ? " checked" : "")}${raw(disabled ? " disabled" : "")}>
      <span class="choice-title">${title}</span><span class="choice-detail">${detail}</span>
    </label>`;

  const format = (id) => html`
    <label class="choice choice-format">
      <input type="radio" name="format" value="${id}"${raw(o.format === id ? " checked" : "")}>
      <span class="choice-title">${formatName(id)}</span>
      <span class="choice-detail">${t(`fmt.${id}.desc`)}</span>
    </label>`;

  return {
    title: t("nav.export"),
    body: html`
      <section class="page page-narrow export">
        <header class="page-head">
          <h1>${t("export.title")}</h1>
          <p class="page-sub">${t("export.sub")}</p>
        </header>

        <h2 class="section-title"><span class="step">1</span>${t("export.what")}</h2>
        <div class="choices" role="radiogroup" aria-label="${t("export.what")}">
          ${scope("all", t("export.scope_all"), `${tn("count.highlights", count(all))} · ${tn("count.books", all.length)}`)}
          ${scope("favs", t("export.scope_favs"), tn("count.highlights", count(favs)), !favs.length)}
          ${scope("books", t("export.scope_books"), chosen.size ? tn("count.books", chosen.size) : t("export.scope_books_hint"))}
        </div>
        ${v.exportScope === "books" ? html`
          <div class="booklist">
            <input class="input" type="search" data-role="book-filter" placeholder="${t("export.find_book")}" aria-label="${t("export.find_book")}" autocomplete="off">
            <ul class="booklist-items">
              ${sortedBooks("title").map((b) => html`
                <li data-key="${foldForSearch(b.title + " " + b.author)}"><label class="check">
                  <input type="checkbox" data-book="${b.id}"${raw(chosen.has(b.id) ? " checked" : "")}>
                  <span>${b.title}${b.author ? html` <small>${b.author}</small>` : ""}</span>
                  <small class="booklist-n">${num(readable(b).length)}</small></label></li>`)}
            </ul>
          </div>` : ""}

        <h2 class="section-title"><span class="step">2</span>${t("export.where")}</h2>
        <div class="choices choices-grid" role="radiogroup" aria-label="${t("export.where")}">${FORMAT_IDS.map(format)}</div>

        ${HAS_OPTIONS.has(o.format) ? html`
          <div class="options">
            ${o.format === "obsidian" ? html`<label class="check"><input type="checkbox" data-opt="frontmatter"${raw(o.frontmatter ? " checked" : "")}><span>${t("export.opt_frontmatter")}</span></label>` : ""}
            <label class="check"><input type="checkbox" data-opt="meta"${raw(o.meta ? " checked" : "")}><span>${t("export.opt_meta")}</span></label>
            ${o.format !== "text" ? html`<label class="check"><input type="checkbox" data-opt="bullet"${raw(o.style === "bullet" ? " checked" : "")}><span>${t("export.opt_bullets")}</span></label>` : ""}
          </div>` : ""}

        <div class="export-go">
          <div class="btn-row">
            <button class="btn btn-primary btn-large" type="button" data-act="download"${raw(total ? "" : " disabled")}>${ICON.down}<span>${t("export.download", { format: formatName(o.format) })}</span></button>
            ${COPYABLE.has(o.format) ? html`<button class="btn btn-large" type="button" data-act="copy"${raw(total ? "" : " disabled")}>${ICON.copy}<span>${t("export.copy")}</span></button>` : ""}
          </div>
          <p class="muted">${total ? t("export.summary", { highlights: tn("count.highlights", total), books: tn("count.books", entries.length) }) : t("export.nothing")}</p>
          <p class="then">${t(`fmt.${o.format}.then`)}${GUIDES[o.format] ? html` <a href="${pagePath(locale(), GUIDES[o.format])}" target="_blank" rel="noopener">${t("export.guide")}</a>` : ""}</p>
        </div>

        <h2 class="section-title">${t("backup.heading")}</h2>
        <p class="muted">${t("backup.explain")}</p>
        <div class="btn-row">
          <button class="btn" type="button" data-act="backup"${raw(app.sample ? " disabled" : "")}>${ICON.down}<span>${t("backup.download")}</span></button>
          <button class="btn" type="button" data-act="pick-file">${ICON.import}<span>${t("backup.restore")}</span></button>
          <input type="file" data-role="file-input" class="visually-hidden" tabindex="-1" aria-hidden="true" accept=".json,application/json">
        </div>
        ${app.settings.lastBackup ? html`<p class="muted">${t("backup.last", { date: app.settings.lastBackup })}</p>` : ""}
      </section>`,
    mount(root) {
      root.addEventListener("change", (e) => {
        const el = e.target;
        if (el.name === "scope") { v.exportScope = el.value; rerender(); }
        else if (el.name === "format") { o.format = el.value; saveSettingsNow(); rerender(); }
        else if (el.dataset.opt) {
          if (el.dataset.opt === "bullet") o.style = el.checked ? "bullet" : "quote";
          else o[el.dataset.opt] = el.checked;
          saveSettingsNow();
        } else if (el.dataset.book) {
          const set = new Set(v.exportBooks);
          if (el.checked) set.add(el.dataset.book); else set.delete(el.dataset.book);
          v.exportBooks = Array.from(set);
          // repaint, but leave the reader where they were in the list
          const list = $(".booklist-items", root);
          const top = list ? list.scrollTop : 0;
          const filter = $('[data-role="book-filter"]', root).value;
          rerender();
          const again = $(".booklist-items");
          if (again) again.scrollTop = top;
          const input = $('[data-role="book-filter"]');
          if (input && filter) { input.value = filter; input.dispatchEvent(new Event("input")); }
        }
      });
      const filter = $('[data-role="book-filter"]', root);
      if (filter) filter.addEventListener("input", () => {
        const words = foldForSearch(filter.value).split(/\s+/).filter(Boolean);
        $$(".booklist-items li", root).forEach((li) => { li.hidden = !words.every((w) => li.dataset.key.includes(w)); });
      });
      root.addEventListener("click", async (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        if (btn.dataset.act === "download") {
          const file = build(o.format, entries);
          saveFile(file);
          toast(t("export.done", { file: file.filename }));
        } else if (btn.dataset.act === "copy") {
          const file = build(o.format, entries);
          toast((await copyText(file.text)) ? t("export.copied") : t("common.copy_failed"));
        } else if (btn.dataset.act === "backup") {
          downloadBackup();
          rerender();
        }
      });
    },
  };
}
