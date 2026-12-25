/* Markwell web — DOM helpers shared by every view.

   The one rule that matters: highlights, notes, titles and file names are
   text somebody else wrote. They reach the page only through `html`, which
   escapes every interpolated value. The single way around it is `raw()`,
   used for markup this app itself produced (icons, nested html results). */

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ESC[c]);
}

class Raw { constructor(s) { this.s = String(s); } toString() { return this.s; } }

/** Mark a string as markup that is already safe. */
export function raw(s) { return new Raw(s == null ? "" : s); }

/** Tagged template: escapes everything interpolated, except raw() and
    nested html results; arrays are joined; null / false / undefined vanish. */
export function html(strings, ...values) {
  let out = "";
  strings.forEach((s, i) => {
    out += s;
    if (i < values.length) out += render(values[i]);
  });
  return new Raw(out);
}

function render(v) {
  if (v == null || v === false || v === true) return "";
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(render).join("");
  return esc(v);
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- icons (24px stroke set, drawn to match the desktop app) ---------- */

const icon = (d, extra = "") =>
  raw(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"${extra}>${d}</svg>`);

export const ICON = {
  home: icon('<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/>'),
  library: icon('<path d="M5 4h5v16H5zM14 4h5v16h-5z"/><path d="M7.5 8h0M16.5 8h0"/>'),
  review: icon('<path d="M11.5 3.5C11.9 7.2 14.3 9.6 18 10c-3.7.4-6.1 2.8-6.5 6.5C11.1 12.8 8.7 10.4 5 10c3.7-.4 6.1-2.8 6.5-6.5z"/><path d="M18 14.5c.2 1.9 1.3 3 3.2 3.2-1.9.2-3 1.3-3.2 3.2-.2-1.9-1.3-3-3.2-3.2 1.9-.2 3-1.3 3.2-3.2z"/>'),
  card: icon('<rect x="3.5" y="5" width="17" height="14" rx="2.2"/><path d="M7.5 10h9M7.5 14h5.5"/>'),
  export: icon('<path d="M12 15V4m0 0 4 4m-4-4-4 4"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>'),
  import: icon('<path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>'),
  // a dictionary: on a phone this stands alone in the top bar, so it must not pass for a menu
  vocab: icon('<path d="M4.5 19.5v-14a2 2 0 0 1 2-2h13v14h-13a2 2 0 1 0 0 4h13"/><path d="m9 13.5 3-7 3 7M10.2 11h3.6"/>'),
  settings: icon('<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
  search: icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  copy: icon('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
  heart: icon('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  share: icon('<path d="M12 15V4m0 0 3.5 3.5M12 4 8.5 7.5"/><path d="M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1"/>'),
  down: icon('<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14"/>'),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  shuffle: icon('<path d="M4 7h3.5c5 0 5 10 10 10H20M4 17h3.5c1.6 0 2.7-1 3.6-2.3M20 7h-2.5c-1.6 0-2.7 1-3.6 2.3"/><path d="m17.5 4.5 2.5 2.5-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>'),
  book: icon('<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>'),
  shield: icon('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'),
  trash: icon('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>'),
  sun: icon('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
  moon: icon('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  info: icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h0"/>'),
  more: icon('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'),
  image: icon('<rect x="3.5" y="5" width="17" height="14" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4 3.5 3 2.5-2 3.5 3"/>'),
  file: icon('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5v4h4"/>'),
  external: icon('<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 18V8a1.5 1.5 0 0 1 1.5-1.5H10"/>'),
};

export const LOGO = raw('<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M9 8h3l4 7 4-7h3v16h-3V14l-4 7-4-7v10H9z" fill="#fff"/></svg>');

/* ---------- toast ---------- */

let toastTimer = 0;
export function toast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => { el.hidden = true; }, 250);
  }, 2600);
}

/* ---------- saving files, clipboard, sharing ---------- */

export function saveFile({ filename, mime, text, bytes, blob }) {
  const data = blob || new Blob([bytes || text], { type: (mime || "application/octet-stream") + (text != null ? ";charset=utf-8" : "") });
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    // Older browsers and non-secure contexts: the selection trick still works.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_e) { ok = false; }
    ta.remove();
    return ok;
  }
}

/** Can this browser hand an image file to the system share sheet? */
export function canShareFiles() {
  if (!navigator.share || !navigator.canShare) return false;
  try { return navigator.canShare({ files: [new File([""], "card.png", { type: "image/png" })] }); }
  catch (_) { return false; }
}

export function canCopyImages() {
  return !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
}

/* ---------- dialogs ---------- */

let dialogDepth = 0;
let dialogsClosed = () => {};
/** `fn` is called each time the last open dialog has closed. */
export function onDialogsClosed(fn) { dialogsClosed = fn; }

/**
 * Open a modal dialog. `content` is an html`` result; `onMount(root, close)`
 * wires it up. Focus is trapped inside, Escape and the backdrop close it, and
 * focus returns to whatever opened it.
 */
export function openDialog({ label, content, onMount, onClose, wide = false }) {
  const opener = document.activeElement;
  const wrap = document.createElement("div");
  wrap.className = "modal";
  wrap.innerHTML = `<div class="dialog${wide ? " dialog-wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${content}</div>`;
  document.body.appendChild(wrap);
  dialogDepth++;
  document.body.classList.add("modal-open");

  const focusables = () => $$('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])', wrap)
    .filter((el) => !el.disabled && el.offsetParent !== null);

  function close() {
    wrap.removeEventListener("keydown", onKey, true);
    wrap.remove();
    dialogDepth = Math.max(0, dialogDepth - 1);
    if (!dialogDepth) document.body.classList.remove("modal-open");
    if (onClose) onClose();
    if (opener && opener.isConnected && opener.focus) opener.focus();
    if (!dialogDepth) dialogsClosed();
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== "Tab") return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  wrap.addEventListener("keydown", onKey, true);
  // mousedown, not click: a text selection dragged out of the dialog must not close it
  wrap.addEventListener("mousedown", (e) => { if (e.target === wrap) close(); });
  if (onMount) onMount(wrap, close);
  const auto = $("[autofocus]", wrap) || focusables()[0];
  if (auto) auto.focus();
  return close;
}

/** A yes/no question. Resolves true only on the confirming button. */
export function confirmDialog({ title, body, confirm, cancel, danger = false }) {
  return new Promise((resolve) => {
    let answer = false;
    openDialog({
      label: title,
      content: html`
        <h2 class="dialog-title">${title}</h2>
        <p class="dialog-body">${body}</p>
        <div class="btn-row dialog-actions">
          <button class="btn" data-act="cancel" type="button" autofocus>${cancel}</button>
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-act="ok" type="button">${confirm}</button>
        </div>`,
      onMount(root, close) {
        $('[data-act="cancel"]', root).onclick = close;
        $('[data-act="ok"]', root).onclick = () => { answer = true; close(); };
      },
      onClose() { resolve(answer); },
    });
  });
}

/* ---------- small things ---------- */

/** The page's Content-Security-Policy forbids style="" attributes, so markup
    carries per-element values as data-css and this applies them through the
    CSSOM (which the policy allows). Call it after writing such markup. */
export function applyCss(root = document) {
  $$("[data-css]", root).forEach((el) => { el.style.cssText = el.dataset.css; });
}

export function debounce(fn, ms) {
  let timer = 0;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

/** Read File objects fully into memory. */
export async function readFileBytes(fileList) {
  const out = [];
  for (const f of Array.from(fileList)) {
    out.push({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
  }
  return out;
}

/** Wrap every match of the search words in <mark>, on escaped text. */
export function markMatches(text, words) {
  const src = String(text == null ? "" : text);
  const list = (words || []).filter((w) => w.length > 0).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!list.length) return raw(esc(src));
  let re;
  try { re = new RegExp(list.join("|"), "gi"); } catch (_) { return raw(esc(src)); }
  // Match on the raw text and escape each piece separately, so a search for
  // "amp" can never land inside an "&amp;" entity.
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    if (!m[0]) { re.lastIndex++; continue; }
    out += esc(src.slice(last, m.index)) + "<mark>" + esc(m[0]) + "</mark>";
    last = m.index + m[0].length;
  }
  return raw(out + esc(src.slice(last)));
}
