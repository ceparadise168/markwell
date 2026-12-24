/* Markwell web — quote cards. A line becomes an image worth posting.

   Everything is drawn on a <canvas> from fonts already on the reader's
   device: nothing is fetched, nothing leaves the page. The layout work is
   kept apart from the drawing (all wrapping functions take a `measure`
   callback), so it is tested under Node without a canvas.

   What "set properly" means depends on the script, so the card follows the
   quote, not the menu language:

   * Latin — word wrap, then lines are BALANCED (the longest line is made as
     short as it can be without adding a line), so a three-line quote never
     ends on a stranded word.
   * Chinese and Japanese — a short quote is set one clause per line, the way
     a calligrapher or a book designer would break it (千里之行，／始於足下。).
     Longer passages wrap by character with kinsoku: closing punctuation never
     starts a line, opening brackets never end one.
   * Japanese phrases are kept whole using Intl.Segmenter: a line may not
     start with a particle (を・は・が) torn from its noun.
   * Korean breaks only between words (어절), never inside one.
   * Vertical writing (縦書き / 直書) for Chinese and Japanese: columns run
     right to left, brackets and dashes turn with the line, 、 and 。 sit in
     the upper right of their cell, and one- or two-digit numbers stand
     upright (縦中横).

   The attribution follows the script as well: — Jane Austen, Pride and
   Prejudice · 夏目漱石『草枕』 · —— 老子《道德經》 · 김소월, 『진달래꽃』. */

import { scriptOf, isCjkChar } from "./util.js";

/* ---------- sizes, themes, fonts ---------- */

export const CARD_SIZES = {
  square: [1080, 1080],     // feeds, 1:1
  portrait: [1080, 1350],   // feeds, 4:5 — the tallest a feed shows uncropped
  story: [1080, 1920],      // stories, reels covers, phone wallpapers, 9:16
  wide: [1600, 900],        // 16:9 — posts on X, slides, link previews
};

export const CARD_THEMES = {
  paper: { bg: "#faf8f3", ink: "#221f1b", soft: "#57514a", faint: "#6f685e", accent: "#2e7d6b", frame: "#e8e1d5" },
  ink: { bg: "#15130f", ink: "#ece6dc", soft: "#b7afa3", faint: "#9a9286", accent: "#8ad6c4", frame: "#322c24" },
  marker: { bg: "#fffdf7", ink: "#1b1a17", soft: "#4a463f", faint: "#6b665d", accent: "#1b1a17", sweep: "rgba(255, 214, 64, .62)" },
  forest: { gradient: ["#205a4d", "#162420"], glow: "rgba(46, 125, 107, .55)", ink: "#faf8f3", soft: "#e4f0ec", faint: "#a9dccf", accent: "#8ad6c4" },
  dawn: { gradient: ["#f7e3d4", "#eec4bd"], ink: "#3a2723", soft: "#5e443e", faint: "#7a5d56", accent: "#a2473b" },
  mono: { bg: "#ffffff", ink: "#111111", soft: "#3d3d3d", faint: "#6a6a6a", accent: "#111111" },
  photo: { bg: "#111111", ink: "#ffffff", soft: "#f0f0f0", faint: "#dddddd", accent: "#ffffff", scrim: "rgba(0, 0, 0, .46)" },
};

export const CARD_THEME_IDS = Object.keys(CARD_THEMES);
export const CARD_SIZE_IDS = Object.keys(CARD_SIZES);

/* System font stacks only. For CJK the CJK face comes FIRST: a Latin face in
   front would supply its own narrow "…" and "—", which sit wrong in a
   full-width line. */
const FONTS = {
  latin: {
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Noto Serif", serif',
    sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  ja: {
    serif: '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif CJK JP", "Noto Serif JP", "Source Han Serif JP", "MS PMincho", serif',
    sans: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, Meiryo, "Noto Sans CJK JP", "Noto Sans JP", sans-serif',
  },
  "zh-Hant": {
    serif: '"Songti TC", "Noto Serif CJK TC", "Noto Serif TC", "Source Han Serif TC", PMingLiU, MingLiU, serif',
    sans: '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans TC", "Heiti TC", sans-serif',
  },
  "zh-Hans": {
    serif: '"Songti SC", "Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC", SimSun, serif',
    sans: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Heiti SC", sans-serif',
  },
  ko: {
    serif: 'AppleMyungjo, "Nanum Myeongjo", "Noto Serif CJK KR", "Noto Serif KR", Batang, serif',
    sans: '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", "Noto Sans KR", sans-serif',
  },
};

/* A handful of very common characters that exist only in Simplified Chinese.
   One of them in a quote is enough to choose Simplified faces and
   punctuation placement; without any, Han text is set as Traditional. */
const SIMPLIFIED_ONLY = /[这们为来时个国会说对学经过还发现实问题书读亲爱让给见长门间东车马鸟鱼龙无与万岁华业专两严丽乐云产亿从众优伤传体价仅们关兴兰写军农冲决况净减刚创别则剧动务区医华单卖卫历厅县参双变叶号后听员响唤团园图场坏块处备复够头夺奋妈妇孙宁实审宝对寻导层岁岛币师带帮广庆库应开张强归当录彻总怀态恶悬惊愿战户护报担拥择挥损据换摇摆敌数断旧显晓暂术权条极构标样树桥梦检楼欢气汉汤沟没泪洁浅济浓涛润湿满灭灯灵点烂热爱爷状犹独狮猎环现电画疗痴盖盘监确礼离种积称穷窍竞笔简类粮纪纯纲纳纵线练组细终绍经结绕绘给络统继绩续维绿缓编缘网罗职联肃胜脉脏腾舰节药获虑补装观视览觉规触认讨让训议讯记许论设访证评识词译试诗话该详语误请诸谁调谈谢谦讲识谱贝贡财责贤败货质贵贺资赏赛赞趋跃践车轨转轮软轻载辉边达迁运还进远违连迟适选递遗邮郑释钟钢钱铁银错锁镇长闪闭问闲间闻阅队阳阴阶际陆陈险随隐难雾静顶项顺须顾顿预领颇频题颜额风飞饭饮馆驱验骄鸡麦黄齐齿龄]/;

/**
 * Decide how a quote should be set.
 * @param {string} text
 * @param {string} uiLocale — the interface language, used only to break ties
 * @returns {{script: "latin"|"ja"|"zh"|"ko", lang: string, fontKey: string, verticalOk: boolean}}
 */
export function cardProfile(text, uiLocale = "en") {
  const script = scriptOf(text);
  const ui = String(uiLocale || "en");
  if (script === "ja") return { script, lang: "ja", fontKey: "ja", verticalOk: true };
  if (script === "ko") return { script, lang: "ko", fontKey: "ko", verticalOk: false };
  if (script === "zh") {
    // kanji with no kana in a Japanese interface is far likelier Japanese
    if (ui.startsWith("ja")) return { script: "ja", lang: "ja", fontKey: "ja", verticalOk: true };
    const hans = SIMPLIFIED_ONLY.test(text);
    return { script, lang: hans ? "zh-Hans" : "zh-Hant", fontKey: hans ? "zh-Hans" : "zh-Hant", verticalOk: true };
  }
  const lang = /^(de|fr|es|it|nl|pt)/.test(ui) ? ui.slice(0, 2) : "en";
  return { script: "latin", lang, fontKey: "latin", verticalOk: false };
}

export function fontStack(profile, face) {
  return FONTS[profile.fontKey][face === "sans" ? "sans" : "serif"];
}

/** The decorative opening mark, in the convention of the quote's language. */
export function openingMark(profile) {
  if (profile.script === "ja" || profile.lang === "zh-Hant") return "「";
  if (profile.lang === "de") return "„";
  if (profile.lang === "fr") return "«";
  return "“";
}

/**
 * The credit line, as runs: [{text, italic?, bold?}].
 * Latin: — Author, Title (title in italics).  Japanese: 著者『書名』.
 * Chinese: —— 作者《書名》.  Korean: 저자, 『책 제목』.
 */
export function attribution(profile, title, author) {
  const t = String(title || "").trim(), a = String(author || "").trim();
  if (!t && !a) return [];
  if (profile.script === "ja") {
    return [a && { text: a }, t && { text: `『${t}』` }].filter(Boolean);
  }
  if (profile.script === "zh") {
    const open = profile.lang === "zh-Hans" ? "——" : "——";
    return [{ text: open + " " }, a && { text: a }, t && { text: `《${t}》` }].filter(Boolean);
  }
  if (profile.script === "ko") {
    return [a && { text: a }, a && t && { text: ", " }, t && { text: `『${t}』` }].filter(Boolean);
  }
  return [{ text: "— " }, a && { text: a }, a && t && { text: ", " }, t && { text: t, italic: true }].filter(Boolean);
}

/* ---------- breaking text into lines ---------- */

const NO_START = "。．，、！？：；…‥）」』】〉》〕］｝ゝゞ々ー’”!?,.:;)]}％%";
const NO_END = "（「『【〈《〔［｛‘“([{";
const CLAUSE_END = "，。；！？、：,;!?";
const HIRAGANA_ONLY = /^[\u3040-\u309F\u30FCー]+$/;
const PUNCT_ONLY = /^[\p{P}\p{S}]+$/u;

let segmenters = null;
function segmenterFor(lang) {
  if (typeof Intl === "undefined" || !Intl.Segmenter) return null;
  if (!segmenters) segmenters = new Map();
  if (!segmenters.has(lang)) {
    try { segmenters.set(lang, new Intl.Segmenter(lang, { granularity: "word" })); }
    catch (_) { segmenters.set(lang, null); }
  }
  return segmenters.get(lang);
}

/**
 * Cut one paragraph into unbreakable units. Each unit is {text, space} where
 * `space` says whether a space precedes it when it does not start a line.
 */
export function breakUnits(paragraph, profile, { phrases = true } = {}) {
  const units = [];
  const push = (text, space) => { if (text) units.push({ text, space }); };

  if (profile.script === "latin" || profile.script === "ko") {
    // words; a CJK run inside Latin text still breaks per character
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      let run = "", first = true;
      for (const c of Array.from(word)) {
        if (profile.script === "latin" && isCjkChar(c)) {
          if (run) { push(run, first); first = false; run = ""; }
          push(c, first); first = false;
        } else run += c;
      }
      if (run) push(run, first);
    }
    return units;
  }

  // Chinese / Japanese
  const seg = phrases ? segmenterFor(profile.script === "ja" ? "ja" : "zh") : null;
  let pieces;
  if (seg) {
    pieces = Array.from(seg.segment(paragraph), (s) => s.segment);
  } else {
    pieces = [];
    let latin = "";
    for (const c of Array.from(paragraph)) {
      if (isCjkChar(c) || /\s/.test(c)) { if (latin) { pieces.push(latin); latin = ""; } pieces.push(c); }
      else latin += c;
    }
    if (latin) pieces.push(latin);
  }

  let spaceBefore = false, afterPunct = true;
  for (const piece of pieces) {
    if (/^\s+$/.test(piece)) { spaceBefore = units.length > 0; continue; }
    const last = units[units.length - 1];
    const closer = NO_START.includes(piece[0]);
    const prevOpens = last && NO_END.includes(last.text[last.text.length - 1]);
    // glue: closing punctuation to what it closes; text to an opening bracket;
    // in Japanese, a run of hiragana (particle, inflection) to the word before
    const glueKana = profile.script === "ja" && seg && last && !afterPunct && HIRAGANA_ONLY.test(piece) && !spaceBefore;
    if (last && (closer || prevOpens || glueKana)) {
      last.text += piece;
    } else {
      // a Latin word inside CJK text keeps its space
      push(piece, spaceBefore && !isCjkChar(piece[0]) && last && !isCjkChar(last.text[last.text.length - 1]));
    }
    spaceBefore = false;
    afterPunct = PUNCT_ONLY.test(piece) && CLAUSE_END.includes(piece[piece.length - 1]);
  }
  return units;
}

/* Greedy fill. A unit wider than the line is cut by character. */
function fill(units, measure, maxWidth) {
  const lines = [];
  let line = "";
  const flush = () => { if (line) { lines.push(line); line = ""; } };
  for (const u of units) {
    const joined = line ? line + (u.space ? " " : "") + u.text : u.text;
    if (line && measure(joined) > maxWidth) flush();
    if (!line && measure(u.text) > maxWidth) {
      for (const ch of Array.from(u.text)) {
        if (line && measure(line + ch) > maxWidth) flush();
        line += ch;
      }
      continue;
    }
    line = line ? line + (u.space ? " " : "") + u.text : u.text;
  }
  flush();
  return lines;
}

/* Kinsoku repair for lines that were cut by character (hanging punctuation:
   a closer that would start a line is pulled back up, within ~1 em). */
function kinsoku(lines, measure, maxWidth, em) {
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1];
    if (!prev || !lines[i]) continue;
    const opener = prev[prev.length - 1];
    if (NO_END.includes(opener) && measure(opener + lines[i]) <= maxWidth) {
      lines[i] = opener + lines[i];
      lines[i - 1] = prev.slice(0, -1);
    }
    let pulled = 0;
    while (lines[i] && pulled < 2 && NO_START.includes(lines[i][0]) &&
           measure(lines[i - 1] + lines[i][0]) <= maxWidth + em * 1.1) {
      lines[i - 1] += lines[i][0];
      lines[i] = lines[i].slice(1);
      pulled++;
    }
    if (pulled && !lines[i]) { lines.splice(i, 1); i--; }
  }
  return lines.filter(Boolean);
}

/* One clause per line, for short Chinese / Japanese quotes. Returns null when
   the text is not that kind of quote (one clause, or a long passage). */
function clauseLines(paragraph, measure, maxWidth) {
  const chars = Array.from(paragraph);
  if (chars.length > 72) return null;
  const clauses = [];
  let cur = "";
  for (let i = 0; i < chars.length; i++) {
    cur += chars[i];
    const next = chars[i + 1] || "";
    // a clause ends after its punctuation and any closers that follow it
    if (CLAUSE_END.includes(chars[i]) && !NO_START.includes(next)) { clauses.push(cur.trim()); cur = ""; }
  }
  if (cur.trim()) clauses.push(cur.trim());
  if (clauses.length < 2 || clauses.length > 8) return null;
  if (clauses.some((c) => measure(c) > maxWidth)) return null;
  // very short neighbours share a line: 「知人者智，」+「自知者明。」 stays two
  // lines, but 「啊，」 does not get a line to itself
  const merged = [];
  for (const c of clauses) {
    const last = merged[merged.length - 1];
    if (last && (Array.from(last).length <= 3 || Array.from(c).length <= 3) && measure(last + c) <= maxWidth) {
      merged[merged.length - 1] = last + c;
    } else merged.push(c);
  }
  return merged.length >= 2 ? merged : null;
}

/* Make the lines of a short paragraph as even as possible without adding
   one: shrink the measure until the line count would grow. */
function balance(units, measure, maxWidth, lines) {
  if (lines.length < 2 || lines.length > 6) return lines;
  let lo = Math.max(...units.map((u) => measure(u.text))), hi = maxWidth, best = lines;
  for (let i = 0; i < 12 && hi - lo > 1; i++) {
    const mid = (lo + hi) / 2;
    const tryLines = fill(units, measure, mid);
    if (tryLines.length <= lines.length) { best = tryLines; hi = mid; } else lo = mid;
  }
  return best;
}

/**
 * Break text into lines no wider than maxWidth.
 * @param {string} text — "\n" forces a break
 * @param {(s: string) => number} measure — width of a string at the current size
 * @param {number} maxWidth
 * @param {object} profile — from cardProfile()
 * @param {{em?: number}} [opts] — em = current font size, for hanging punctuation
 * @returns {string[]}
 */
export function wrapText(text, measure, maxWidth, profile, opts = {}) {
  const out = [];
  const cjk = profile.script === "ja" || profile.script === "zh";
  for (const para of String(text || "").replace(/\r\n?/g, "\n").split("\n")) {
    const p = para.trim();
    if (!p) { if (out.length) out.push(""); continue; }
    if (cjk) {
      const byClause = clauseLines(p, measure, maxWidth);
      if (byClause) { out.push(...byClause); continue; }
      const short = Array.from(p).length <= 90;
      const units = breakUnits(p, profile, { phrases: short });
      let lines = fill(units, measure, maxWidth);
      lines = kinsoku(lines, measure, maxWidth, opts.em || 0);
      out.push(...(short ? balance(units, measure, maxWidth, lines) : lines));
    } else {
      const units = breakUnits(p, profile);
      const lines = fill(units, measure, maxWidth);
      out.push(...balance(units, measure, maxWidth, lines));
    }
  }
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}

/* ---------- vertical writing ---------- */

const ROTATE = "（）「」『』【】〈〉《》〔〕［］｛｝()[]{}—―–−‐-…‥～〜ー=＝<>＜＞:：;；→←";
const SMALL_KANA = "ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ";
const CORNER_PUNCT = "、。，．";

/**
 * Cut a vertical column into drawable cells.
 * @returns {Array<{text: string, kind: "upright"|"rotate"|"corner"|"small"|"tcy"|"sideways", cells: number}>}
 *   cells = how many character heights the item takes along the column
 */
export function verticalCells(column, measureEm, profile) {
  const cells = [];
  const chars = Array.from(column);
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    if (/\s/.test(c)) { cells.push({ text: "", kind: "upright", cells: 0.5 }); i++; continue; }
    if (/[0-9A-Za-z\u00C0-\u024F]/.test(c)) {
      let run = c; i++;
      while (i < chars.length && /[0-9A-Za-z\u00C0-\u024F.,'’&%-]/.test(chars[i])) run += chars[i++];
      if (/^\d{1,2}$/.test(run)) cells.push({ text: run, kind: "tcy", cells: 1 });       // 縦中横
      else cells.push({ text: run, kind: "sideways", cells: Math.max(1, measureEm(run)) });
      continue;
    }
    if (ROTATE.includes(c)) cells.push({ text: c, kind: "rotate", cells: 1 });
    // Traditional Chinese faces centre 、。 in the cell; Japanese and
    // Simplified faces keep them low-left, so they move to the upper right.
    else if (CORNER_PUNCT.includes(c) && profile.lang !== "zh-Hant") cells.push({ text: c, kind: "corner", cells: 1 });
    else if (SMALL_KANA.includes(c)) cells.push({ text: c, kind: "small", cells: 1 });
    else cells.push({ text: c, kind: "upright", cells: 1 });
    i++;
  }
  return cells;
}

/* ---------- drawing ---------- */

const LINE_HEIGHT = { latin: 1.42, ko: 1.62, ja: 1.72, zh: 1.72 };
const MIN_SIZE = 20;

function fontOf(profile, face, size, { italic = false, weight = 400 } = {}) {
  return `${italic ? "italic " : ""}${weight} ${size}px ${fontStack(profile, face)}`;
}

/* A short line deserves large type; a paragraph needs a calm text size.
   CJK characters carry roughly twice the content of a Latin letter. */
function presence(text) {
  let weight = 0;
  for (const ch of text) weight += /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 2.2 : 1;
  return weight <= 70 ? 1.42 : weight <= 130 ? 1.22 : weight <= 220 ? 1.08 : 1;
}

function metrics(W, H, vertical, text = "") {
  const base = Math.min(W, H);
  const tall = H / W;
  return {
    pad: Math.round(base * (tall > 1.5 ? 0.105 : 0.095)),
    frame: Math.round(base * 0.024),
    maxSize: Math.round(base * (vertical ? 0.062 : tall < 0.8 ? 0.058 : 0.064) * presence(text)),
    orn: Math.round(base * 0.04),
    credit: Math.round(base * 0.028),
    note: Math.round(base * 0.025),
    wm: Math.round(base * 0.0165),
  };
}

function paintBackground(ctx, W, H, T, M, image) {
  if (image) {
    // cover-fit the reader's own picture, then a scrim so text stays legible
    const scale = Math.max(W / image.width, H / image.height);
    const w = image.width * scale, h = image.height * scale;
    ctx.drawImage(image, (W - w) / 2, (H - h) / 2, w, h);
    ctx.fillStyle = T.scrim || "rgba(0,0,0,.46)";
    ctx.fillRect(0, 0, W, H);
    return;
  }
  if (T.gradient) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, T.gradient[0]); g.addColorStop(1, T.gradient[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (T.glow) {
      const glow = ctx.createRadialGradient(W / 2, H * 0.16, 0, W / 2, H * 0.16, Math.max(W, H) * 0.7);
      glow.addColorStop(0, T.glow); glow.addColorStop(1, "rgba(46, 125, 107, 0)");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    }
    return;
  }
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  if (T.frame) {
    ctx.strokeStyle = T.frame; ctx.lineWidth = 2;
    ctx.strokeRect(M.frame, M.frame, W - 2 * M.frame, H - 2 * M.frame);
  }
}

function ellipsize(ctx, s, maxWidth) {
  if (ctx.measureText(s).width <= maxWidth) return s;
  const chars = Array.from(s);
  while (chars.length && ctx.measureText(chars.join("") + "…").width > maxWidth) chars.pop();
  return chars.join("").replace(/[\s,、，]+$/, "") + "…";
}

/* Draw runs ([{text, italic}]) on one baseline; returns the width drawn. */
function drawRuns(ctx, runs, x, y, profile, face, size, maxWidth, align) {
  const fonts = runs.map((r) => fontOf(profile, face, size, { italic: !!r.italic && profile.script === "latin" }));
  let widths = runs.map((r, i) => { ctx.font = fonts[i]; return ctx.measureText(r.text).width; });
  let total = widths.reduce((a, b) => a + b, 0);
  const texts = runs.map((r) => r.text);
  if (total > maxWidth) {
    // trim the last run (the title) to fit
    const lastI = runs.length - 1;
    ctx.font = fonts[lastI];
    texts[lastI] = ellipsize(ctx, texts[lastI], Math.max(size * 3, maxWidth - (total - widths[lastI])));
    widths[lastI] = ctx.measureText(texts[lastI]).width;
    total = widths.reduce((a, b) => a + b, 0);
  }
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  ctx.textAlign = "left";
  runs.forEach((r, i) => { ctx.font = fonts[i]; ctx.fillText(texts[i], cx, y); cx += widths[i]; });
  return total;
}

function drawWatermark(ctx, W, H, M, T, text) {
  if (!text) return;
  ctx.save();
  ctx.font = `500 ${M.wm}px ${FONTS.latin.sans}`;
  ctx.fillStyle = T.ink; ctx.globalAlpha = 0.42;
  ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
  ctx.fillText(text, W - M.frame - M.wm * 0.9, H - M.frame - M.wm * 0.9);
  ctx.restore();
}

/**
 * Render one card.
 * @param {HTMLCanvasElement|OffscreenCanvas} canvas
 * @param {object} o — {text, title, author, note, showNote, noteLabel, theme, size, face,
 *                      align, vertical, ornament, watermark, locale, image}
 * @returns {{truncated: boolean, fontSize: number, lines: number, vertical: boolean}}
 */
export function drawCard(canvas, o) {
  const [W, H] = CARD_SIZES[o.size] || CARD_SIZES.square;
  const themeId = o.image ? "photo" : (CARD_THEMES[o.theme] ? o.theme : "paper");
  const T = CARD_THEMES[themeId];
  const text = String(o.text || "").trim();
  const profile = cardProfile(text, o.locale);
  const vertical = !!o.vertical && profile.verticalOk;
  const M = metrics(W, H, vertical, text);
  const face = o.face === "sans" ? "sans" : "serif";

  canvas.width = W; canvas.height = H;       // also resets all context state
  const ctx = canvas.getContext("2d");
  paintBackground(ctx, W, H, T, M, o.image);
  ctx.textBaseline = "alphabetic";

  const credit = attribution(profile, o.title, o.author);
  const result = vertical
    ? drawVertical(ctx, { W, H, M, T, profile, face, text, credit, themeId })
    : drawHorizontal(ctx, { W, H, M, T, profile, face, text, credit, themeId, o });
  const mark = typeof o.watermark === "string" ? o.watermark : (o.watermark === false ? "" : "markwell.page");
  drawWatermark(ctx, W, H, M, T, mark);
  return { ...result, vertical };
}

function drawHorizontal(ctx, { W, H, M, T, profile, face, text, credit, themeId, o }) {
  const center = o.align === "center";
  const pad = M.pad, boxW = W - pad * 2;
  const lh = LINE_HEIGHT[profile.script] || 1.5;

  // bottom: the credit line
  const creditH = credit.length ? M.credit * 1.3 : 0;
  const creditBase = H - pad;
  const bottom = creditBase - creditH - (credit.length ? M.credit * 1.2 : 0);

  // optional: the reader's own note, capped at three lines
  const note = o.showNote && o.note ? String(o.note) : "";
  let noteLines = [];
  const noteLH = M.note * 1.5;
  if (note) {
    ctx.font = fontOf(profile, "sans", M.note);
    noteLines = wrapText(note.replace(/\n+/g, " "), (s) => ctx.measureText(s).width, boxW, cardProfile(note, o.locale));
    if (noteLines.length > 3) { noteLines = noteLines.slice(0, 3); noteLines[2] = ellipsize(ctx, noteLines[2] + "…", boxW); }
  }
  const noteH = note ? M.note * 1.1 + M.note * 1.5 + noteLines.length * noteLH : 0;

  // top: the ornament
  const ornament = o.ornament === "none" ? "" : o.ornament === "quote" ? openingMark(profile) : "❊";
  const ornSize = ornament === "❊" ? M.orn : M.orn * 2.1;
  const ornH = ornament ? (ornament === "❊" ? M.orn * 1.9 : M.orn * 1.75) : 0;

  const top = pad * 0.92;
  const avail = bottom - top - ornH - noteH;

  // the quote: the largest size whose lines fit the space that is left
  const measureAt = (size) => { ctx.font = fontOf(profile, face, size); return (s) => ctx.measureText(s).width; };
  let lo = MIN_SIZE, hi = M.maxSize, best = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const lines = wrapText(text, measureAt(mid), boxW, profile, { em: mid });
    if (lines.length * mid * lh <= avail) { best = { size: mid, lines }; lo = mid + 1; } else hi = mid - 1;
  }
  let truncated = false;
  if (!best) {
    const lines = wrapText(text, measureAt(MIN_SIZE), boxW, profile, { em: MIN_SIZE });
    const keep = Math.max(1, Math.floor(avail / (MIN_SIZE * lh)));
    const kept = lines.slice(0, keep);
    kept[kept.length - 1] = ellipsize(ctx, kept[kept.length - 1] + "…", boxW);
    best = { size: MIN_SIZE, lines: kept };
    truncated = true;
  }
  const { size, lines } = best;
  const lineH = size * lh;
  const blockH = lines.length * lineH;
  let y = top + Math.max(0, (avail - blockH) / 2);
  const x = center ? W / 2 : pad;

  if (ornament) {
    ctx.fillStyle = T.accent;
    ctx.font = fontOf(profile, "serif", ornSize);
    ctx.textAlign = center ? "center" : "left";
    ctx.fillText(ornament, x, y + (ornament === "❊" ? M.orn : M.orn * 1.55));
    y += ornH;
  }

  ctx.font = fontOf(profile, face, size);
  ctx.textAlign = center ? "center" : "left";
  lines.forEach((ln, i) => {
    if (!ln) return;
    const base = y + i * lineH + (lineH - size) / 2 + size * 0.8;
    if (T.sweep) {
      // the highlighter: a band across the lower half of the line
      const w = ctx.measureText(ln).width;
      const sx = center ? x - w / 2 : x;
      ctx.fillStyle = T.sweep;
      ctx.fillRect(sx - size * 0.12, base - size * 0.42, w + size * 0.24, size * 0.56);
    }
    ctx.fillStyle = T.ink;
    ctx.fillText(ln, x, base);
  });
  y += blockH;

  if (note) {
    y += M.note * 1.1;
    ctx.textAlign = center ? "center" : "left";
    ctx.fillStyle = T.accent;
    ctx.font = fontOf(profile, "sans", Math.round(M.note * 0.82), { weight: 600 });
    ctx.fillText(o.noteLabel || "", x, y + M.note * 0.9);
    y += M.note * 1.5;
    ctx.fillStyle = T.soft;
    ctx.font = fontOf(profile, "sans", M.note);
    noteLines.forEach((ln, i) => ctx.fillText(ln, x, y + i * noteLH + M.note));
  }

  if (credit.length) {
    ctx.fillStyle = T.soft;
    drawRuns(ctx, credit, center ? W / 2 : pad, creditBase, profile, face, M.credit, boxW, center ? "center" : "left");
  }
  return { truncated, fontSize: size, lines: lines.length };
}

function drawVertical(ctx, { W, H, M, T, profile, face, text, credit }) {
  const pad = M.pad;
  const boxW = W - pad * 2, boxH = H - pad * 2;
  const pitch = 1.04;        // cell height, in em
  const gap = 1.78;          // column pitch, in em
  const creditSize = M.credit;
  const creditText = credit.map((r) => r.text).join("").replace(/^—+\s*/, "");
  const creditCols = creditText ? 1 : 0;
  // room on the left for the credit column and a breath before it
  const reserve = creditCols ? creditSize * 2.9 : 0;

  const layoutAt = (size) => {
    ctx.font = fontOf(profile, face, size);
    const em = (s) => ctx.measureText(s).width / size;
    // along a column the "width" of a string is its cell count
    const measure = (s) => verticalCells(s, em, profile).reduce((n, c) => n + c.cells, 0) * pitch * size;
    const columns = wrapText(text, measure, boxH, profile, { em: size });
    return { size, columns, em, width: columns.length * gap * size };
  };

  let lo = MIN_SIZE, hi = M.maxSize, best = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const L = layoutAt(mid);
    if (L.width <= boxW - reserve) { best = L; lo = mid + 1; } else hi = mid - 1;
  }
  let truncated = false;
  if (!best) {
    best = layoutAt(MIN_SIZE);
    const keep = Math.max(1, Math.floor((boxW - reserve) / (gap * MIN_SIZE)));
    if (best.columns.length > keep) {
      best.columns = best.columns.slice(0, keep);
      best.columns[keep - 1] = Array.from(best.columns[keep - 1]).slice(0, -1).join("") + "…";
      best.width = best.columns.length * gap * MIN_SIZE;
      truncated = true;
    }
  }
  const { size, columns, em } = best;

  // the block of columns is centred in the space right of the credit column
  const areaLeft = pad + reserve, areaW = boxW - reserve;
  const firstX = areaLeft + (areaW + best.width) / 2 - (gap * size) / 2;
  const tallest = Math.max(...columns.map((c) => verticalCells(c, em, profile).reduce((n, x) => n + x.cells, 0)));
  const topY = pad + Math.max(0, (boxH - tallest * pitch * size) / 2) * 0.5;

  columns.forEach((col, ci) => {
    const cx = firstX - ci * gap * size;
    const cells = verticalCells(col, em, profile);
    if (T.sweep) {
      const len = cells.reduce((n, c) => n + c.cells, 0) * pitch * size;
      ctx.fillStyle = T.sweep;
      ctx.fillRect(cx - size * 0.62, topY - size * 0.1, size * 0.6, len + size * 0.1);
    }
    drawColumn(ctx, cells, cx, topY, size, pitch, T.ink, fontOf(profile, face, size));
  });

  if (creditText) {
    const cells = verticalCells(creditText, (s) => { ctx.font = fontOf(profile, face, creditSize); return ctx.measureText(s).width / creditSize; }, profile);
    const len = cells.reduce((n, c) => n + c.cells, 0) * pitch * creditSize;
    // bottom-aligned, as an author's name is set at the foot of a column
    const startY = Math.max(pad, H - pad - len);
    drawColumn(ctx, cells, pad + creditSize * 0.9, startY, creditSize, pitch, T.soft, fontOf(profile, face, creditSize));
  }
  return { truncated, fontSize: size, lines: columns.length };
}

function drawColumn(ctx, cells, cx, topY, size, pitch, color, font) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let y = topY;
  for (const cell of cells) {
    const h = cell.cells * pitch * size;
    const cy = y + h / 2;
    if (!cell.text) { y += h; continue; }
    if (cell.kind === "upright") {
      ctx.fillText(cell.text, cx, cy);
    } else if (cell.kind === "corner") {
      ctx.fillText(cell.text, cx + size * 0.62, cy - size * 0.58);
    } else if (cell.kind === "small") {
      ctx.fillText(cell.text, cx + size * 0.1, cy - size * 0.1);
    } else if (cell.kind === "tcy") {
      const w = ctx.measureText(cell.text).width;
      ctx.save();
      ctx.translate(cx, cy);
      if (w > size) ctx.scale(size / w, 1);
      ctx.fillText(cell.text, 0, 0);
      ctx.restore();
    } else {
      // "rotate" (brackets, dashes, the long-vowel mark) and "sideways" (Latin runs)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 2);
      if (cell.text === "ー") ctx.scale(1, -1);
      ctx.fillText(cell.text, 0, 0);
      ctx.restore();
    }
    y += h;
  }
  ctx.restore();
}

/** Canvas → PNG blob. */
export function canvasBlob(canvas) {
  if (canvas.convertToBlob) return canvas.convertToBlob({ type: "image/png" });
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png");
  });
}
