/* Markwell web — the quote-card editor.

   One component, mounted in two places: inside the app (opened from any
   highlight) and on the public "quote card maker" page, where it works on
   whatever the visitor types. It owns nothing but its own DOM: text and
   preferences come in through `opts`, and every change of preference is
   handed back through `onPrefs` so the host decides where to keep it.

   The preview canvas is drawn at the real export size and scaled down by
   CSS, so what is seen is exactly what is saved. The quote, title and author
   never enter the DOM as markup — they exist only as form values and as
   pixels on the canvas. */

import { html, raw, $, $$, ICON, toast, saveFile, canShareFiles, canCopyImages, debounce, applyCss } from "./ui.js";
import {
  drawCard, canvasBlob, cardProfile, openingMark, CARD_THEME_IDS, CARD_SIZE_IDS, CARD_THEMES, CARD_SIZES,
} from "./lib/cards.js";

const SWATCH = (id) => {
  const T = CARD_THEMES[id];
  const bg = T.gradient ? `linear-gradient(135deg, ${T.gradient[0]}, ${T.gradient[1]})` : T.bg;
  return { bg, ink: T.ink };
};

/**
 * @param {HTMLElement} root
 * @param {{
 *   t: (key: string, params?: object) => string,
 *   locale: string,
 *   initial?: {text?: string, title?: string, author?: string, note?: string},
 *   prefs?: object, onPrefs?: (prefs: object) => void,
 *   samples?: Array<{text, title, author}>,
 *   lockText?: boolean,
 * }} opts
 */
export function mountCardEditor(root, opts) {
  const t = opts.t;
  const state = {
    text: (opts.initial && opts.initial.text) || "",
    title: (opts.initial && opts.initial.title) || "",
    author: (opts.initial && opts.initial.author) || "",
    note: (opts.initial && opts.initial.note) || "",
    showNote: false,            // a note is private marginalia: opt in, every time
    image: null,
    theme: "paper", size: "square", face: "serif", align: "left",
    vertical: false, ornament: "fleuron", watermark: true,
    ...(opts.prefs || {}),
  };
  if (!CARD_THEMES[state.theme] || state.theme === "photo") state.theme = "paper";
  if (!CARD_SIZES[state.size]) state.size = "square";

  const chip = (group, id, label, extra = "") => html`
    <button type="button" class="chip" data-set="${group}" data-value="${id}" aria-pressed="${String(state[group] === id)}"${raw(extra)}>${label}</button>`;

  const themeChips = CARD_THEME_IDS.filter((id) => id !== "photo").map((id) => {
    const s = SWATCH(id);
    return html`<button type="button" class="swatch" data-set="theme" data-value="${id}"
      aria-pressed="${String(state.theme === id)}" title="${t("card.theme_" + id)}" aria-label="${t("card.theme_" + id)}"
      data-css="--sw-bg:${s.bg};--sw-ink:${s.ink}"><span aria-hidden="true">Aa</span></button>`;
  });

  root.innerHTML = html`
    <div class="ce">
      <div class="ce-stage">
        <div class="ce-canvas-wrap" data-size="${state.size}"><canvas class="ce-canvas"></canvas></div>
        <p class="ce-hint" data-role="trim" hidden>${t("card.too_long")}</p>
      </div>
      <div class="ce-controls">
        <label class="field">
          <span class="field-label">${t("card.quote_label")}</span>
          <textarea class="input ce-text" rows="4" data-field="text" placeholder="${t("card.quote_placeholder")}"
            ${opts.lockText ? raw("readonly") : ""}></textarea>
        </label>
        <div class="field-row">
          <label class="field"><span class="field-label">${t("card.title_label")}</span>
            <input class="input" type="text" data-field="title" autocomplete="off"></label>
          <label class="field"><span class="field-label">${t("card.author_label")}</span>
            <input class="input" type="text" data-field="author" autocomplete="off"></label>
        </div>
        ${opts.samples && opts.samples.length ? html`
          <div class="ce-samples"><span class="field-label">${t("card.try_line")}</span>
            ${opts.samples.map((s, i) => html`<button type="button" class="chip chip-ghost" data-sample="${i}">${s.author || s.title}</button>`)}
          </div>` : ""}

        <div class="field">
          <span class="field-label" id="ce-style-l">${t("card.style_label")}</span>
          <div class="swatches" role="group" aria-labelledby="ce-style-l">
            ${themeChips}
            <button type="button" class="swatch swatch-photo" data-act="photo" aria-pressed="false"
              title="${t("card.photo")}" aria-label="${t("card.photo")}">${ICON.image}</button>
            <input type="file" accept="image/*" data-role="photo-input" hidden>
          </div>
        </div>
        <div class="field">
          <span class="field-label" id="ce-size-l">${t("card.size_label")}</span>
          <div class="chips" role="group" aria-labelledby="ce-size-l">
            ${CARD_SIZE_IDS.map((id) => chip("size", id, t("card.size_" + id)))}
          </div>
        </div>
        <div class="field">
          <span class="field-label" id="ce-type-l">${t("card.type_label")}</span>
          <div class="chips" role="group" aria-labelledby="ce-type-l">
            ${chip("face", "serif", t("card.face_serif"))}
            ${chip("face", "sans", t("card.face_sans"))}
            <span class="chip-gap" aria-hidden="true"></span>
            ${chip("align", "left", t("card.align_left"))}
            ${chip("align", "center", t("card.align_center"))}
            <span class="chip-gap" aria-hidden="true"></span>
            <button type="button" class="chip" data-toggle="vertical" aria-pressed="${String(!!state.vertical)}" hidden>${t("card.vertical")}</button>
          </div>
        </div>
        <div class="field">
          <span class="field-label" id="ce-orn-l">${t("card.ornament_label")}</span>
          <div class="chips" role="group" aria-labelledby="ce-orn-l">
            ${chip("ornament", "fleuron", "❊", ` aria-label="${t("card.ornament_fleuron")}"`)}
            <button type="button" class="chip" data-set="ornament" data-value="quote" data-role="quote-orn"
              aria-pressed="${String(state.ornament === "quote")}" aria-label="${t("card.ornament_quote")}">“</button>
            ${chip("ornament", "none", t("card.ornament_none"))}
          </div>
        </div>
        <div class="ce-toggles">
          <label class="check" data-role="note-toggle" hidden><input type="checkbox" data-check="showNote"><span>${t("card.show_note")}</span></label>
          <label class="check"><input type="checkbox" data-check="watermark"><span>${t("card.watermark")}</span></label>
        </div>
        <div class="btn-row ce-actions">
          <button class="btn btn-primary" type="button" data-act="download">${ICON.down}<span>${t("card.download")}</span></button>
          ${canCopyImages() ? html`<button class="btn" type="button" data-act="copy">${ICON.copy}<span>${t("card.copy")}</span></button>` : ""}
          ${canShareFiles() ? html`<button class="btn" type="button" data-act="share">${ICON.share}<span>${t("card.share")}</span></button>` : ""}
        </div>
      </div>
    </div>`.toString();

  applyCss(root);
  const canvas = $(".ce-canvas", root);
  const wrap = $(".ce-canvas-wrap", root);
  const fields = { text: $('[data-field="text"]', root), title: $('[data-field="title"]', root), author: $('[data-field="author"]', root) };
  fields.text.value = state.text;
  fields.title.value = state.title;
  fields.author.value = state.author;
  $('[data-check="watermark"]', root).checked = !!state.watermark;

  function cardOptions() {
    return {
      text: state.text, title: state.title, author: state.author,
      note: state.note, showNote: state.showNote, noteLabel: t("card.note_label"),
      theme: state.theme, size: state.size, face: state.face, align: state.align,
      vertical: state.vertical, ornament: state.ornament, watermark: state.watermark,
      locale: opts.locale, image: state.image,
    };
  }

  function draw() {
    const profile = cardProfile(state.text, opts.locale);
    // controls that only make sense for some scripts appear only then
    const vBtn = $('[data-toggle="vertical"]', root);
    vBtn.hidden = !profile.verticalOk;
    vBtn.setAttribute("aria-pressed", String(!!state.vertical));
    $('[data-role="quote-orn"]', root).textContent = openingMark(profile);
    $('[data-role="note-toggle"]', root).hidden = !state.note;
    const verticalNow = state.vertical && profile.verticalOk;
    $$('[data-set="align"], [data-set="ornament"]', root).forEach((b) => { b.disabled = verticalNow; });
    wrap.dataset.size = state.size;
    const fit = drawCard(canvas, cardOptions());
    $('[data-role="trim"]', root).hidden = !fit.truncated;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", state.text + (state.title ? " — " + state.title : ""));
  }
  const redraw = debounce(draw, 60);

  function prefsChanged() {
    if (!opts.onPrefs) return;
    const { theme, size, face, align, vertical, ornament, watermark } = state;
    opts.onPrefs({ theme, size, face, align, vertical, ornament, watermark });
  }

  function syncPressed() {
    $$("[data-set]", root).forEach((b) => b.setAttribute("aria-pressed", String(!state.image && state[b.dataset.set] === b.dataset.value || (b.dataset.set !== "theme" && state[b.dataset.set] === b.dataset.value))));
    $('[data-act="photo"]', root).setAttribute("aria-pressed", String(!!state.image));
  }

  function filename() {
    const words = state.text.normalize("NFKC").replace(/[^\p{L}\p{N}\s]/gu, "").trim().split(/\s+/).slice(0, 4).join("-").toLowerCase();
    const stem = Array.from(words).slice(0, 32).join("") || "quote";
    return `markwell-${stem}-${state.size}.png`;
  }

  // One offscreen canvas for every export: the visible one is never touched,
  // so a save can not flicker the preview.
  let exportCanvas = null;
  function renderBlob() {
    if (!exportCanvas) exportCanvas = document.createElement("canvas");
    drawCard(exportCanvas, cardOptions());
    return canvasBlob(exportCanvas);
  }

  root.addEventListener("input", (e) => {
    const f = e.target.dataset && e.target.dataset.field;
    if (f) { state[f] = e.target.value; redraw(); }
  });
  root.addEventListener("change", (e) => {
    const c = e.target.dataset && e.target.dataset.check;
    if (c) { state[c] = e.target.checked; if (c === "watermark") prefsChanged(); draw(); return; }
    if (e.target.dataset && e.target.dataset.role === "photo-input") {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); state.image = img; syncPressed(); draw(); };
      img.onerror = () => { URL.revokeObjectURL(url); toast(t("card.photo_failed")); };
      img.src = url;
      e.target.value = "";
    }
  });
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !root.contains(btn)) return;
    if (btn.dataset.set) {
      state[btn.dataset.set] = btn.dataset.value;
      if (btn.dataset.set === "theme") state.image = null;
      syncPressed(); prefsChanged(); draw();
    } else if (btn.dataset.toggle) {
      state[btn.dataset.toggle] = !state[btn.dataset.toggle];
      prefsChanged(); draw();
    } else if (btn.dataset.sample !== undefined) {
      const s = opts.samples[Number(btn.dataset.sample)];
      state.text = s.text; state.title = s.title; state.author = s.author; state.note = "";
      fields.text.value = s.text; fields.title.value = s.title; fields.author.value = s.author;
      draw();
    } else if (btn.dataset.act === "photo") {
      if (state.image) { state.image = null; syncPressed(); draw(); }
      else $('[data-role="photo-input"]', root).click();
    } else if (btn.dataset.act === "download") {
      renderBlob().then((blob) => { saveFile({ filename: filename(), blob }); toast(t("card.downloaded")); })
        .catch(() => toast(t("card.download_failed")));
    } else if (btn.dataset.act === "copy") {
      // Safari only accepts a ClipboardItem built inside the gesture with a
      // promise; some Chromium versions only a realised Blob. Try both.
      const pending = renderBlob();
      let first;
      try { first = navigator.clipboard.write([new ClipboardItem({ "image/png": pending })]); }
      catch (_) { first = Promise.reject(new Error("promise form unsupported")); }
      first.catch(() => pending.then((b) => navigator.clipboard.write([new ClipboardItem({ "image/png": b })])))
        .then(() => toast(t("card.copied")))
        .catch(() => toast(t("card.copy_failed")));
    } else if (btn.dataset.act === "share") {
      renderBlob().then((blob) => navigator.share({
        files: [new File([blob], filename(), { type: "image/png" })],
        title: state.title || "Markwell",
      })).catch((err) => { if (!err || err.name !== "AbortError") toast(t("card.share_failed")); });
    }
  });

  syncPressed();
  draw();
  // CJK faces can activate late; draw again once the font set has settled so
  // the first paint is never stuck on a fallback face.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (root.isConnected) draw(); });

  return {
    set(next) {
      Object.assign(state, next);
      fields.text.value = state.text; fields.title.value = state.title; fields.author.value = state.author;
      $('[data-check="showNote"]', root).checked = !!state.showNote;
      draw();
    },
    redraw: draw,
  };
}
