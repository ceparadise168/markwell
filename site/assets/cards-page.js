/* Markwell site — the public quote-card maker: the app's own card editor,
   mounted on a page anyone can use without importing anything. */

import { loadLocale, t } from "../app/i18n.js";
import { mountCardEditor } from "../app/card-editor.js";
import { sampleQuotes } from "../app/sample.js";
import { cardDefaults } from "../app/lib/card-defaults.js";

const root = document.querySelector("[data-card-editor]");
if (root) {
  const code = root.dataset.locale || "en";
  const KEY = "markwell.card";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) { /* storage off: defaults */ }
  await loadLocale(code);
  const samples = sampleQuotes(code);
  root.textContent = "";
  mountCardEditor(root, {
    t, locale: code, initial: samples[0], samples,
    prefs: { ...cardDefaults(code), ...saved },
    onPrefs(prefs) { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (_) { /* not remembered */ } },
  });
}
