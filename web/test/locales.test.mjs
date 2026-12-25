/* Every interface language is held to the English dictionary, key for key.
   A language only writes the plural forms it has (Intl.PluralRules decides),
   and every {placeholder} of the English string must survive translation. */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALES } from "../src/app/i18n.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "app", "locales");
const en = (await import(path.join(dir, "en.js"))).default;
const PLURAL = /_(zero|one|two|few|many|other)$/;
const placeholders = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(" ");

test("there is a dictionary for every language the app offers", () => {
  for (const { code } of LOCALES) assert.ok(fs.existsSync(path.join(dir, `${code}.js`)), `${code}.js is missing`);
});

for (const { code } of LOCALES.filter((l) => l.code !== "en")) {
  const file = path.join(dir, `${code}.js`);
  if (!fs.existsSync(file)) continue;
  const dict = (await import(file)).default;
  const categories = new Intl.PluralRules(code).resolvedOptions().pluralCategories;

  test(`${code}: has every key English has`, () => {
    const missing = Object.keys(en).filter((key) => {
      const m = PLURAL.exec(key);
      if (m && !categories.includes(m[1])) return false;       // a form this language doesn't have
      return !(key in dict);
    });
    assert.deepEqual(missing, []);
  });

  test(`${code}: has no keys English lacks`, () => {
    const extra = Object.keys(dict).filter((key) => {
      if (key in en) return false;
      const m = PLURAL.exec(key);                                // an extra plural form is fine if the language has it
      return !(m && categories.includes(m[1]) && `${key.replace(PLURAL, "")}_other` in en);
    });
    assert.deepEqual(extra, []);
  });

  test(`${code}: keeps the placeholders`, () => {
    const wrong = [];
    for (const [key, value] of Object.entries(dict)) {
      const ref = en[key] ?? en[key.replace(PLURAL, "_other")];
      if (ref !== undefined && placeholders(ref) !== placeholders(value)) wrong.push(key);
    }
    assert.deepEqual(wrong, []);
  });

  test(`${code}: leaves nothing empty or untranslated by accident`, () => {
    const empty = Object.entries(dict).filter(([, v]) => typeof v !== "string" || !v.trim()).map(([k]) => k);
    assert.deepEqual(empty, []);
  });
}
