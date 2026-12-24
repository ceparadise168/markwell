/* Markwell web — Review. Five of the reader's own lines a day, one at a
   time. The five are the same all day (so the habit has an end), and
   "five more" is always one tap away for the days there is time. */

import { html, raw, $, ICON } from "../ui.js";
import { t } from "../i18n.js";
import { app, sortedBooks } from "../state.js";
import { reviewPool, pickSeeded, flatten } from "../lib/library.js";
import { today } from "../lib/util.js";
import { highlightItem, wireHighlights } from "../components.js";

const DECK = 5;

function poolFor(scope) {
  if (scope === "favs") return flatten(app.library, (h) => h.fav && !!h.text);
  const pool = reviewPool(app.library, scope === "all" ? undefined : scope);
  return pool.length ? pool : flatten(app.library, (h, b) => !!h.text && (scope === "all" || b.id === scope));
}

function dealDeck(state) {
  const pool = poolFor(state.scope);
  const key = `${today()}|${state.scope}|${state.round}`;
  state.deck = pickSeeded(pool, key, DECK).map((p) => ({ bid: p.book.id, hid: p.h.id }));
  state.index = 0;
  state.poolSize = pool.length;
}

function deckHtml(state) {
  if (!state.deck.length) {
    return html`<p class="empty">${state.scope === "favs" ? t("review.no_favs") : t("review.empty")}</p>`;
  }
  if (state.index >= state.deck.length) {
    return html`
      <div class="deck-done">
        <p class="deck-done-mark" aria-hidden="true">${ICON.check}</p>
        <h2>${t("review.done_title")}</h2>
        <p class="muted">${t("review.done_body")}</p>
        <div class="btn-row">
          <button class="btn" type="button" data-act="again">${ICON.back}<span>${t("review.again")}</span></button>
          ${state.poolSize > DECK ? html`<button class="btn btn-primary" type="button" data-act="more">${ICON.shuffle}<span>${t("review.more")}</span></button>` : ""}
        </div>
      </div>`;
  }
  const ref = state.deck[state.index];
  const book = app.library.books.find((b) => b.id === ref.bid);
  const h = book && book.highlights.find((x) => x.id === ref.hid);
  if (!h) { state.index++; return deckHtml(state); }
  return html`
    <p class="deck-progress" aria-live="polite">
      ${state.deck.map((_, i) => html`<span class="dot${i === state.index ? " is-on" : i < state.index ? " is-past" : ""}"></span>`)}
      <span class="visually-hidden">${t("review.progress", { n: state.index + 1, total: state.deck.length })}</span>
    </p>
    ${highlightItem(h, book, { withBook: true, big: true, removable: false })}
    <div class="btn-row deck-nav">
      <button class="btn" type="button" data-act="prev"${raw(state.index === 0 ? " disabled" : "")}>${ICON.back}<span>${t("review.prev")}</span></button>
      <button class="btn btn-primary" type="button" data-act="next"><span>${state.index === state.deck.length - 1 ? t("review.finish") : t("review.next")}</span></button>
    </div>`;
}

export function reviewView() {
  if (!app.view.review) app.view.review = { scope: "all", round: 0, deck: [], index: 0, day: "" };
  const state = app.view.review;
  if (state.scope !== "all" && state.scope !== "favs" && !app.library.books.some((b) => b.id === state.scope)) state.scope = "all";
  if (state.day !== today() || !state.deck.length) { state.day = today(); state.round = 0; dealDeck(state); }

  const books = sortedBooks("title");
  return {
    title: t("nav.review"),
    body: html`
      <section class="page page-narrow review">
        <header class="page-head">
          <h1>${t("review.title")}</h1>
          <p class="page-sub">${t("review.sub")}</p>
        </header>
        <div class="toolbar">
          <label class="grow"><span class="visually-hidden">${t("review.scope")}</span>
            <select class="select" data-role="scope">
              <option value="all"${raw(state.scope === "all" ? " selected" : "")}>${t("review.scope_all")}</option>
              <option value="favs"${raw(state.scope === "favs" ? " selected" : "")}>${t("review.scope_favs")}</option>
              <optgroup label="${t("review.scope_book")}">
                ${books.map((b) => html`<option value="${b.id}"${raw(state.scope === b.id ? " selected" : "")}>${b.title}</option>`)}
              </optgroup>
            </select></label>
          <button class="btn" type="button" data-act="shuffle">${ICON.shuffle}<span>${t("review.shuffle")}</span></button>
        </div>
        <div class="deck" data-role="deck">${deckHtml(state)}</div>
        <p class="kbd-hint" aria-hidden="true">${t("review.keys")}</p>
      </section>`,
    mount(root) {
      const deck = $('[data-role="deck"]', root);
      const paint = () => { deck.innerHTML = deckHtml(state).toString(); };
      const step = (by) => {
        state.index = Math.max(0, Math.min(state.deck.length, state.index + by));
        paint();
      };
      const redeal = () => { state.round++; dealDeck(state); paint(); };

      root.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === "next") { step(1); const n = $('[data-act="next"], [data-act="more"], [data-act="again"]', deck); if (n) n.focus(); }
        else if (act === "prev") step(-1);
        else if (act === "again") { state.index = 0; paint(); }
        else if (act === "more" || act === "shuffle") redeal();
      });
      $('[data-role="scope"]', root).addEventListener("change", (e) => {
        state.scope = e.target.value; state.round = 0; dealDeck(state); paint();
      });
      wireHighlights(deck);
      const onKey = (e) => {
        if (!root.isConnected) { document.removeEventListener("keydown", onKey); return; }
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.body.classList.contains("modal-open")) return;
        if (e.key === "ArrowRight") step(1);
        else if (e.key === "ArrowLeft") step(-1);
      };
      document.addEventListener("keydown", onKey);
    },
  };
}
