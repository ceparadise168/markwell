/* Markwell web — the pieces more than one view is built from: a highlight
   with its actions, a book tile, the card dialog. */

import { html, raw, ICON, toast, copyText, openDialog, confirmDialog, markMatches, $ } from "./ui.js";
import { t, tn, longDate, locale } from "./i18n.js";
import { app, findHighlight, toggleFav, removeHighlight, rerender, saveSettingsNow } from "./state.js";
import { cardProfile, attribution } from "./lib/cards.js";
import { yearRange } from "./lib/library.js";
import { mountCardEditor } from "./card-editor.js";
import { cardDefaults } from "./lib/card-defaults.js";

const SOURCE_NAMES = { kindle: "Kindle", kobo: "Kobo", tolino: "tolino", apple: "Apple Books", csv: "CSV", markwell: "Markwell", manual: "" };

export function sourceName(id) {
  return id === "manual" ? t("source.manual") : (SOURCE_NAMES[id] ?? id);
}

/** A quote and its credit as plain text, in the convention of its script. */
export function quoteAsText(h, book) {
  const profile = cardProfile(h.text || h.note, locale());
  const credit = attribution(profile, book.title, book.author).map((r) => r.text).join("");
  const corner = profile.script === "ja" || profile.lang === "zh-Hant";
  const [open, close] = corner ? ["「", "」"]
    : profile.lang === "de" ? ["„", "“"]
    : profile.lang === "fr" ? ["«\u00a0", "\u00a0»"]
    : ["“", "”"];
  // A passage that is already one quotation (a line of dialogue) is left as it is.
  const quoted = /^[「『“„«"‘'《]/.test(h.text || "") && /[」』”“»"’'》]$/.test(h.text || "");
  const body = h.text ? (quoted ? h.text : open + h.text + close) : h.note;
  return credit ? `${body}\n${credit}` : body;
}

/* A passage in another script than the interface is tagged with its own
   language, so the browser picks that language's glyph shapes and line
   breaking (a Japanese line inside an English page, say). */
function langAttr(text) {
  const p = cardProfile(text, locale());
  return p.script === "latin" ? "" : raw(` lang="${p.lang}"`);
}

function where(h) {
  const bits = [];
  if (h.page) bits.push(t("hl.page", { n: h.page }));
  else if (h.loc != null && h.source === "kindle") bits.push(t("hl.location", { n: h.loc }));
  if (h.date) bits.push(longDate(h.date));
  return bits.join(" · ");
}

/**
 * One highlight. `withBook` adds the title (for lists that mix books);
 * `words` marks search matches; `big` sets it as a showpiece.
 */
export function highlightItem(h, book, { withBook = false, words = null, big = false, removable = true } = {}) {
  const meta = where(h);
  return html`
    <article class="hl${big ? " hl-big" : ""}${h.fav ? " is-fav" : ""}" data-bid="${book.id}" data-hid="${h.id}">
      ${h.text ? html`<blockquote class="hl-text"${langAttr(h.text)}>${words ? markMatches(h.text, words) : h.text}</blockquote>` : ""}
      ${h.note ? html`<p class="hl-note"><span class="hl-note-label">${t("hl.note")}</span>${words ? markMatches(h.note, words) : h.note}</p>` : ""}
      <footer class="hl-foot">
        <p class="hl-meta">
          ${withBook ? html`<a class="hl-book" href="#/book/${book.id}">${book.title}</a>${book.author ? html`<span class="hl-author">${book.author}</span>` : ""}` : ""}
          ${meta ? html`<span class="hl-where">${meta}</span>` : ""}
        </p>
        <div class="hl-actions">
          <button class="icon-btn" type="button" data-h-act="fav" aria-pressed="${String(!!h.fav)}" aria-label="${t("hl.fav")}" title="${t("hl.fav")}">${ICON.heart}</button>
          <button class="icon-btn" type="button" data-h-act="copy" aria-label="${t("hl.copy")}" title="${t("hl.copy")}">${ICON.copy}</button>
          ${h.text ? html`<button class="icon-btn" type="button" data-h-act="card" aria-label="${t("hl.card")}" title="${t("hl.card")}">${ICON.card}</button>` : ""}
          ${removable ? html`<button class="icon-btn" type="button" data-h-act="delete" aria-label="${t("hl.delete")}" title="${t("hl.delete")}">${ICON.trash}</button>` : ""}
        </div>
      </footer>
    </article>`;
}

/** Open the card editor on one line. */
export function openCardDialog({ text, title, author, note }) {
  openDialog({
    label: t("card.dialog_title"),
    wide: true,
    content: html`
      <div class="dialog-head">
        <h2 class="dialog-title">${t("card.dialog_title")}</h2>
        <button class="icon-btn" type="button" data-act="close" aria-label="${t("common.close")}">${ICON.close}</button>
      </div>
      <div data-role="editor"></div>`,
    onMount(root, close) {
      $('[data-act="close"]', root).onclick = close;
      mountCardEditor($('[data-role="editor"]', root), {
        t, locale: locale(),
        initial: { text, title, author, note },
        prefs: { ...cardDefaults(locale()), ...app.settings.card },
        onPrefs(p) { app.settings.card = { ...app.settings.card, ...p }; saveSettingsNow(); },
      });
    },
  });
}

/** One delegated listener handles the actions of every highlight inside `root`. */
export function wireHighlights(root, { onChange } = {}) {
  root.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-h-act]");
    if (!btn) return;
    const item = btn.closest(".hl");
    const found = item && findHighlight(item.dataset.bid, item.dataset.hid);
    if (!found) return;
    const { book, h } = found;
    const act = btn.dataset.hAct;
    if (act === "fav") {
      const on = toggleFav(book.id, h.id);
      btn.setAttribute("aria-pressed", String(on));
      item.classList.toggle("is-fav", on);
      if (onChange) onChange("fav");
    } else if (act === "copy") {
      toast((await copyText(quoteAsText(h, book))) ? t("hl.copied") : t("common.copy_failed"));
    } else if (act === "card") {
      openCardDialog({ text: h.text, title: book.title, author: book.author, note: h.note });
    } else if (act === "delete") {
      const ok = await confirmDialog({
        title: t("hl.delete_title"), body: t("hl.delete_body"),
        confirm: t("hl.delete_confirm"), cancel: t("common.cancel"), danger: true,
      });
      if (!ok) return;
      removeHighlight(book.id, h.id);
      if (onChange) onChange("delete"); else rerender();
    }
  });
}

export function bookTile(book) {
  const n = book.highlights.filter((h) => !h.limited).length;
  const years = yearRange(book);
  const src = (book.sources || []).map(sourceName).filter(Boolean).join(" · ");
  return html`
    <a class="book" href="#/book/${book.id}">
      <span class="book-title">${book.title}</span>
      ${book.author ? html`<span class="book-author">${book.author}</span>` : ""}
      <span class="book-meta">${tn("count.highlights", n)}${years ? " · " + years : ""}${src ? html`<span class="book-src">${src}</span>` : ""}</span>
    </a>`;
}

/** The privacy line, shown wherever a file is about to be chosen. */
export function privacyNote() {
  return html`<p class="privacy-note">${ICON.shield}<span>${t("privacy.note")}</span></p>`;
}

export { raw };
