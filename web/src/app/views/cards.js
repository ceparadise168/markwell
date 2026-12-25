/* Markwell web — quote cards as a page of their own: start from one of the
   reader's lines (or from nothing, typing freely) and leave with an image. */

import { html, $, ICON } from "../ui.js";
import { t, locale } from "../i18n.js";
import { app, saveSettingsNow } from "../state.js";
import { flatten, reviewPool, dailyPicks } from "../lib/library.js";
import { today } from "../lib/util.js";
import { mountCardEditor } from "../card-editor.js";
import { sampleQuotes } from "../sample.js";
import { cardDefaults } from "../lib/card-defaults.js";

export function cardsView() {
  const lib = app.library;
  const favs = flatten(lib, (h) => h.fav && !!h.text);
  const pool = favs.length ? favs : reviewPool(lib);
  const first = pool.length ? (favs[0] || dailyPicks(lib, today(), 1)[0]) : null;
  const samples = pool.length ? null : sampleQuotes(locale());
  const initial = first
    ? { text: first.h.text, title: first.book.title, author: first.book.author, note: first.h.note }
    : samples[0];

  return {
    title: t("nav.cards"),
    steady: true,       // a card is being made here: the page is not drawn again behind the reader's back
    body: html`
      <section class="page">
        <header class="page-head">
          <h1>${t("cards.title")}</h1>
          <p class="page-sub">${t("cards.sub")}</p>
        </header>
        ${pool.length > 1 ? html`
          <div class="btn-row">
            <button class="btn" type="button" data-act="pick">${ICON.shuffle}<span>${favs.length > 1 ? t("cards.pick_fav") : t("cards.pick")}</span></button>
          </div>` : ""}
        <div data-role="editor"></div>
      </section>`,
    mount(root) {
      const editor = mountCardEditor($('[data-role="editor"]', root), {
        t, locale: locale(), initial, samples,
        prefs: { ...cardDefaults(locale()), ...app.settings.card },
        onPrefs(p) { app.settings.card = { ...app.settings.card, ...p }; saveSettingsNow(); },
      });
      const pick = $('[data-act="pick"]', root);
      let last = first;
      if (pick) pick.onclick = () => {
        const others = pool.filter((p) => p !== last);
        last = others[Math.floor(Math.random() * others.length)] || last;
        editor.set({ text: last.h.text, title: last.book.title, author: last.book.author, note: last.h.note, showNote: false });
      };
    },
  };
}
