/* Markwell web — Settings, and the small Vocabulary page (words looked up
   on a Kindle, if the reader has imported its vocab.db). */

import { html, raw, $, $$, ICON, toast, saveFile, confirmDialog } from "../ui.js";
import { LOCALES, locale, t, tn, num } from "../i18n.js";
import { app, navigate, rerender, saveSettingsNow, applyTheme } from "../state.js";
import { clearEverything, persist } from "../store.js";
import { emptyLibrary, totals } from "../lib/library.js";
import { exportVocab } from "../lib/exporters.js";
import { pagePath, wisemeldUrl, REPO } from "../site-map.js";
import { downloadBackup } from "./home.js";

export const VERSION = "1.0.0";

export function settingsView() {
  const sums = totals(app.library);
  // The sample is nobody's data. A reader's own library may be highlights,
  // looked-up words, or both, and either is theirs to keep or to delete.
  const hasBooks = sums.books > 0 && !app.sample;
  const hasWords = sums.vocab > 0 && !app.sample;
  const has = hasBooks || hasWords;
  const themeChip = (id) => html`
    <button type="button" class="chip" data-theme-set="${id}" aria-pressed="${String(app.settings.theme === id)}">${t("settings.theme_" + id)}</button>`;
  const lc = locale();

  return {
    title: t("nav.settings"),
    body: html`
      <section class="page page-narrow settings">
        <header class="page-head"><h1>${t("nav.settings")}</h1></header>

        <section class="panel">
          <h2 class="panel-title">${t("settings.language")}</h2>
          <select class="select" data-role="lang" aria-label="${t("settings.language")}">
            ${LOCALES.map((l) => html`<option value="${l.code}" lang="${l.code}"${raw(l.code === lc ? " selected" : "")}>${l.name}</option>`)}
          </select>
        </section>

        <section class="panel">
          <h2 class="panel-title">${t("settings.theme")}</h2>
          <div class="chips" role="group" aria-label="${t("settings.theme")}">${["auto", "light", "dark"].map(themeChip)}</div>
        </section>

        <section class="panel">
          <h2 class="panel-title">${t("settings.data")}</h2>
          <p>${t("settings.data_body")}</p>
          ${hasBooks ? html`<p class="muted">${t("settings.data_count", { highlights: tn("count.highlights", sums.highlights), books: tn("count.books", sums.books) })}</p>` : ""}
          ${hasWords ? html`<p class="muted"><a href="#/vocab">${tn("count.words", sums.vocab)}</a> · ${t("vocab.sub")}</p>` : ""}
          <p class="muted" data-role="persist-state"></p>
          <div class="btn-row">
            ${has ? html`<button class="btn" type="button" data-act="backup">${ICON.down}<span>${t("backup.download")}</span></button>` : ""}
            <button class="btn" type="button" data-act="persist" hidden>${ICON.shield}<span>${t("settings.persist_ask")}</span></button>
            ${has ? html`<button class="btn btn-danger-quiet" type="button" data-act="wipe">${ICON.trash}<span>${t("settings.wipe")}</span></button>` : ""}
          </div>
        </section>

        <section class="panel">
          <h2 class="panel-title">${t("settings.about")}</h2>
          <p>${t("settings.about_body")}</p>
          <ul class="links">
            <li><a href="${pagePath(lc, "home")}">${t("settings.link_site")}</a></li>
            <li><a href="${pagePath(lc, "privacy")}">${t("settings.link_privacy")}</a></li>
            <li><a href="${pagePath(lc, "desktop")}">${t("settings.link_desktop")}</a></li>
            <li><a href="${REPO}" target="_blank" rel="noopener">${t("settings.link_source")}</a></li>
          </ul>
          <p class="made-by">${t("settings.made_by")} <a href="${wisemeldUrl("app_settings", lc)}" target="_blank" rel="noopener">WiseMeld</a></p>
          <p class="muted">Markwell ${VERSION}</p>
        </section>
      </section>`,
    mount(root) {
      $$("[data-theme-set]", root).forEach((b) => { b.onclick = () => {
        app.settings.theme = b.dataset.themeSet; saveSettingsNow(); applyTheme(); rerender();
      }; });

      const state = $('[data-role="persist-state"]', root);
      const ask = $('[data-act="persist"]', root);
      const showPersist = async () => {
        if (!navigator.storage || !navigator.storage.persisted) return;
        const kept = await navigator.storage.persisted();
        if (!root.isConnected) return;
        state.textContent = kept ? t("settings.persist_on") : t("settings.persist_off");
        ask.hidden = kept || !has;
      };
      showPersist();
      ask.onclick = async () => { const ok = await persist(); if (!ok) toast(t("settings.persist_denied")); showPersist(); };

      const backup = $('[data-act="backup"]', root);
      if (backup) backup.onclick = () => downloadBackup();
      const wipe = $('[data-act="wipe"]', root);
      if (wipe) wipe.onclick = async () => {
        const ok = await confirmDialog({
          title: t("settings.wipe_title"), body: t("settings.wipe_body"),
          confirm: t("settings.wipe_confirm"), cancel: t("common.cancel"), danger: true,
        });
        if (!ok) return;
        await clearEverything();
        app.library = emptyLibrary();
        app.view = {};
        toast(t("settings.wiped"));
        navigate("/");
      };
    },
  };
}

export function vocabView() {
  const vocab = app.library.vocab || [];
  if (!vocab.length) return { title: t("nav.vocab"), body: html`<section class="page"><h1>${t("nav.vocab")}</h1><p class="empty">${t("vocab.empty")}</p></section>` };
  const shown = vocab.slice(0, 300);
  return {
    title: t("nav.vocab"),
    body: html`
      <section class="page page-narrow">
        <header class="page-head">
          <h1>${t("nav.vocab")}</h1>
          <p class="page-sub">${tn("count.words", vocab.length)} · ${t("vocab.sub")}</p>
        </header>
        <div class="btn-row">
          <button class="btn btn-primary" type="button" data-vocab="anki">${ICON.down}<span>${t("vocab.anki")}</span></button>
          <button class="btn" type="button" data-vocab="csv">${ICON.down}<span>CSV</span></button>
        </div>
        <ul class="vocab">
          ${shown.map((w) => html`
            <li><p class="vocab-word"><strong>${w.word}</strong>${w.stem && w.stem !== w.word ? html` <span class="muted">${w.stem}</span>` : ""}</p>
              ${w.usage ? html`<p class="vocab-usage">${w.usage}</p>` : ""}
              ${w.book ? html`<p class="hl-meta">${w.book}</p>` : ""}</li>`)}
        </ul>
        ${vocab.length > shown.length ? html`<p class="muted">${t("vocab.more", { n: num(vocab.length - shown.length) })}</p>` : ""}
      </section>`,
    mount(root) {
      $$("[data-vocab]", root).forEach((b) => { b.onclick = () => {
        const file = exportVocab(b.dataset.vocab, vocab);
        saveFile(file);
        toast(t("export.done", { file: file.filename }));
      }; });
    },
  };
}
