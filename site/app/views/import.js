/* Markwell web — bringing highlights in: the first-run welcome, and the
   "add more" page a returning reader uses. Both are the same drop zone and
   the same "where is my file?" help; only the framing differs. */

import { html, raw, $, ICON, toast } from "../ui.js";
import { t, locale } from "../i18n.js";
import { app, update, hideSample, navigate, rerender } from "../state.js";
import { addManualQuote } from "../lib/library.js";
import { privacyNote } from "../components.js";
import { pagePath, hasPage } from "../site-map.js";

/* Which devices to explain first depends on what people there actually own:
   Kobo leads in Taiwan and the Netherlands, tolino matters only in the
   German-speaking countries and the Low Countries. */
const SOURCE_ORDER = {
  en: ["kindle", "kindleapp", "kobo", "other"],
  "zh-TW": ["kobo", "kindle", "kindleapp", "other"],
  ja: ["kindle", "kindleapp", "kobo", "other"],
  ko: ["kindle", "kindleapp", "kobo", "other"],
  de: ["kindle", "tolino", "kobo", "kindleapp", "other"],
  fr: ["kindle", "kobo", "kindleapp", "other"],
  nl: ["kobo", "kindle", "tolino", "kindleapp", "other"],
};
const GUIDE = { kindle: "kindle", kindleapp: "kindle", kobo: "kobo", tolino: "tolino" };
const FILE = { kindle: "My Clippings.txt", kindleapp: ".csv · .html", kobo: "KoboReader.sqlite", tolino: "notes.txt", other: ".csv · .json" };

function sourceHelp() {
  const order = SOURCE_ORDER[locale()] || SOURCE_ORDER.en;
  return html`
    <div class="sources">
      ${order.map((id, i) => html`
        <details class="source"${raw(i === 0 ? " open" : "")}>
          <summary><span class="source-name">${t(`src.${id}.title`)}</span><code class="source-file">${FILE[id]}</code></summary>
          <div class="source-body">
            ${id === "other" ? html`<p>${t("src.other.body")}</p>` : html`
              <ol class="steps">
                <li>${t(`src.${id}.s1`)}</li>
                <li>${t(`src.${id}.s2`)}</li>
                <li>${t(`src.${id}.s3`)}</li>
              </ol>
              <p class="source-note">${t(`src.${id}.note`)}</p>
              ${GUIDE[id] && hasPage(locale(), GUIDE[id]) ? html`
                <p><a href="${pagePath(locale(), GUIDE[id])}" target="_blank" rel="noopener">${t("src.full_guide")}</a></p>` : ""}`}
          </div>
        </details>`)}
    </div>`;
}

function dropzone() {
  return html`
    <div class="dropzone" data-role="dropzone">
      <span class="dropzone-icon" aria-hidden="true">${ICON.import}</span>
      <p class="dropzone-title">${t("import.drop_here")}</p>
      <p class="dropzone-hint">My Clippings.txt · KoboReader.sqlite · notes.txt · .html · .csv · .json</p>
      <button class="btn btn-primary btn-large" type="button" data-act="pick-file">${t("import.choose")}</button>
      <input type="file" multiple data-role="file-input" class="visually-hidden" tabindex="-1" aria-hidden="true">
    </div>`;
}

function manualForm() {
  return html`
    <form class="manual" data-role="manual" novalidate>
      <label class="field"><span class="field-label">${t("manual.quote")}</span>
        <textarea class="input" name="text" rows="3" required></textarea></label>
      <div class="field-row">
        <label class="field"><span class="field-label">${t("manual.title")}</span><input class="input" name="title" type="text" autocomplete="off"></label>
        <label class="field"><span class="field-label">${t("manual.author")}</span><input class="input" name="author" type="text" autocomplete="off"></label>
      </div>
      <label class="field"><span class="field-label">${t("manual.note")}</span><input class="input" name="note" type="text" autocomplete="off"></label>
      <div class="btn-row"><button class="btn" type="submit">${ICON.plus}<span>${t("manual.add")}</span></button></div>
    </form>`;
}

function wireManual(root, { goHome }) {
  const form = $('[data-role="manual"]', root);
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!String(data.text || "").trim()) { form.elements.text.focus(); return; }
    if (app.sample) hideSample();              // a quote of the reader's own replaces the sample
    await update((library) => { addManualQuote(library, data); });
    toast(t("manual.added"));
    if (goHome) navigate("/"); else { form.reset(); form.elements.text.focus(); rerender(); }
  });
}

/** First run: nothing in the library yet. */
export function welcomeView() {
  return {
    title: "",
    body: html`
      <section class="welcome">
        <h1 class="welcome-title">${t("welcome.title")}</h1>
        <p class="lede">${t("welcome.lede")}</p>
        ${dropzone()}
        ${privacyNote()}
        <p class="welcome-alt">
          <button class="btn btn-quiet" type="button" data-act="open-sample">${ICON.book}<span>${t("welcome.sample")}</span></button>
          <a class="btn btn-quiet" href="#/cards">${ICON.card}<span>${t("welcome.cards")}</span></a>
        </p>
        <h2 class="section-title">${t("welcome.where")}</h2>
        ${sourceHelp()}
        <h2 class="section-title">${t("manual.heading")}</h2>
        <p class="muted">${t("manual.lede")}</p>
        ${manualForm()}
      </section>`,
    mount(root) { wireManual(root, { goHome: true }); },
  };
}

/** A library exists; this is where more is added to it. */
export function importView() {
  return {
    title: t("import.title"),
    body: html`
      <section class="page page-narrow">
        <h1>${t("import.title")}</h1>
        <p class="lede">${t("import.lede")}</p>
        ${dropzone()}
        ${privacyNote()}
        <h2 class="section-title">${t("welcome.where")}</h2>
        ${sourceHelp()}
        <h2 class="section-title">${t("manual.heading")}</h2>
        <p class="muted">${t("manual.lede")}</p>
        ${manualForm()}
      </section>`,
    mount(root) { wireManual(root, { goHome: false }); },
  };
}
