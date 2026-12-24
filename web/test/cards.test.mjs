/* Card layout tests. No canvas here: the wrapping functions take a measure
   callback, so a simple model (full-width glyph = 1 em, everything else = ½)
   is enough to pin the line-breaking rules for each script. */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  cardProfile, attribution, openingMark, wrapText, breakUnits, verticalCells,
  CARD_SIZES, CARD_THEMES, fontStack,
} from "../src/app/lib/cards.js";
import { isCjkChar } from "../src/app/lib/util.js";

const em = (s) => Array.from(s).reduce((w, c) => w + (isCjkChar(c) ? 1 : 0.5), 0);
const measure = (size) => (s) => em(s) * size;

test("profile: the quote decides the script; the interface breaks ties", () => {
  assert.equal(cardProfile("The mass of men lead lives of quiet desperation.", "en").script, "latin");
  assert.equal(cardProfile("Ein Buch muß die Axt sein.", "de").lang, "de");
  assert.equal(cardProfile("智に働けば角が立つ。", "en").script, "ja");
  assert.equal(cardProfile("千里之行，始於足下。", "zh-TW").lang, "zh-Hant");
  assert.equal(cardProfile("千里之行，始于足下。这是", "en").lang, "zh-Hans");
  assert.equal(cardProfile("一期一会", "ja").script, "ja");             // kanji only, Japanese interface
  assert.equal(cardProfile("나 보기가 역겨워 가실 때에는", "en").script, "ko");
  assert.equal(cardProfile("나 보기가", "ko").verticalOk, false);
  assert.equal(cardProfile("草枕", "ja").verticalOk, true);
  assert.match(fontStack(cardProfile("草枕", "ja"), "serif"), /Mincho/);
  assert.match(fontStack(cardProfile("道德經", "zh-TW"), "sans"), /PingFang TC/);
});

test("attribution and opening mark follow the script's convention", () => {
  const text = (runs) => runs.map((r) => r.text).join("");
  const en = attribution(cardProfile("Call me Ishmael.", "en"), "Moby-Dick", "Herman Melville");
  assert.equal(text(en), "— Herman Melville, Moby-Dick");
  assert.equal(en[en.length - 1].italic, true);
  assert.equal(text(attribution(cardProfile("とかくに人の世は住みにくい。", "ja"), "草枕", "夏目漱石")), "夏目漱石『草枕』");
  assert.equal(text(attribution(cardProfile("千里之行，始於足下。", "zh-TW"), "道德經", "老子")), "—— 老子《道德經》");
  assert.equal(text(attribution(cardProfile("말없이 고이 보내 드리우리다", "ko"), "진달래꽃", "김소월")), "김소월, 『진달래꽃』");
  assert.equal(text(attribution(cardProfile("Only a title.", "en"), "Walden", "")), "— Walden");
  assert.deepEqual(attribution(cardProfile("x", "en"), "", ""), []);
  assert.equal(openingMark(cardProfile("Hallo", "de")), "„");
  assert.equal(openingMark(cardProfile("Bonjour", "fr")), "«");
  assert.equal(openingMark(cardProfile("Hello", "en")), "“");
  assert.equal(openingMark(cardProfile("こんにちは", "ja")), "「");
  assert.equal(openingMark(cardProfile("안녕", "ko")), "“");
});

test("Latin: lines are balanced, never a stranded last word", () => {
  const p = cardProfile("x", "en");
  const text = "I went to the woods because I wished to live deliberately, to front only the essential facts of life.";
  const lines = wrapText(text, measure(10), 300, p);
  assert.equal(lines.join(" "), text);
  const widths = lines.map((l) => em(l) * 10);
  assert.ok(Math.max(...widths) <= 300);
  // the last line is not a stub
  assert.ok(widths[widths.length - 1] >= Math.max(...widths) * 0.55, JSON.stringify(lines));
  // a word longer than the line is cut rather than overflowing
  const long = wrapText("Donaudampfschifffahrtsgesellschaftskapitän", measure(10), 60, p);
  assert.ok(long.length > 1 && long.every((l) => em(l) * 10 <= 60));
  // an explicit line break is honoured
  assert.deepEqual(wrapText("Simplify,\nsimplify.", measure(10), 300, p), ["Simplify,", "simplify."]);
});

test("Chinese: a short quote is set one clause per line", () => {
  const p = cardProfile("千里之行，始於足下。", "zh-TW");
  assert.deepEqual(wrapText("千里之行，始於足下。", measure(10), 200, p), ["千里之行，", "始於足下。"]);
  assert.deepEqual(
    wrapText("知人者智，自知者明。勝人者有力，自勝者強。", measure(10), 200, p),
    ["知人者智，", "自知者明。", "勝人者有力，", "自勝者強。"]);
  // closing quote marks stay with the clause they close
  assert.deepEqual(wrapText("子曰：「學而不思則罔，思而不學則殆。」", measure(10), 200, p),
    ["子曰：「學而不思則罔，", "思而不學則殆。」"]);
});

test("Japanese: kinsoku holds for long passages; phrases stay whole in short ones", () => {
  const p = cardProfile("智に働けば角が立つ。", "ja");
  assert.deepEqual(wrapText("智に働けば角が立つ。情に棹させば流される。意地を通せば窮屈だ。", measure(10), 200, p),
    ["智に働けば角が立つ。", "情に棹させば流される。", "意地を通せば窮屈だ。"]);

  const long = "山路を登りながら、こう考えた。智に働けば角が立つ。情に棹させば流される。意地を通せば窮屈だ。とかくに人の世は住みにくい。住みにくさが高じると、安い所へ引き越したくなる。どこへ越しても住みにくいと悟った時、詩が生れて、画が出来る。";
  const lines = wrapText(long, measure(10), 150, p, { em: 10 });
  assert.equal(lines.join(""), long);
  for (const l of lines) {
    assert.ok(!"。、」』）".includes(l[0]), `line starts with closing punctuation: ${l}`);
    assert.ok(!"「『（".includes(l[l.length - 1]), `line ends with an opening bracket: ${l}`);
    assert.ok(em(l) * 10 <= 150 + 11, `line too wide: ${l}`);
  }

  if (typeof Intl.Segmenter === "function") {
    // a particle is never torn from its noun
    const units = breakUnits("とかくに人の世は住みにくい", p).map((u) => u.text);
    for (const u of units) assert.ok(!/^[をはがのにへとも]$/.test(u), `bare particle: ${units.join("|")}`);
  }
});

test("Korean breaks between words only", () => {
  const p = cardProfile("나 보기가 역겨워", "ko");
  const text = "나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리우리다";
  const lines = wrapText(text, measure(10), 80, p);
  assert.equal(lines.join(" "), text);
  const words = new Set(text.split(" "));
  for (const l of lines) for (const w of l.split(" ")) assert.ok(words.has(w), `word was split: ${w}`);
});

test("vertical cells: brackets turn, punctuation moves, short numbers stand upright", () => {
  const ja = cardProfile("縦書き", "ja");
  const kinds = (s, p = ja) => verticalCells(s, em, p).map((c) => `${c.text}:${c.kind}`);
  assert.deepEqual(kinds("「山」、。"), ["「:rotate", "山:upright", "」:rotate", "、:corner", "。:corner"]);
  assert.deepEqual(kinds("第12章ー"), ["第:upright", "12:tcy", "章:upright", "ー:rotate"]);
  assert.deepEqual(kinds("ちょっと"), ["ち:upright", "ょ:small", "っ:small", "と:upright"]);
  assert.deepEqual(kinds("Kindleで"), ["Kindle:sideways", "で:upright"]);
  // Traditional Chinese faces centre 、。 — they are not moved
  const tw = cardProfile("直書", "zh-TW");
  assert.deepEqual(kinds("行，下。", tw), ["行:upright", "，:upright", "下:upright", "。:upright"]);
  const side = verticalCells("Kindle", em, ja)[0];
  assert.equal(side.cells, 3);                               // six half-width letters = three cells
});

test("sizes and themes are well-formed", () => {
  for (const [w, h] of Object.values(CARD_SIZES)) assert.ok(w >= 1080 && h >= 900);
  for (const [id, t] of Object.entries(CARD_THEMES)) {
    assert.ok(t.ink && t.soft && t.accent, id);
    assert.ok(t.bg || t.gradient, id);
  }
});
