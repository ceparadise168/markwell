/* Markwell web — where a quote card starts, before the reader has chosen
   anything. One brand, one palette everywhere; what differs by language is
   the way a quotation is conventionally set:

   * Japanese and Traditional Chinese books are set vertically, so a card
     opens that way too — it looks like the page the line came from. (A line
     in Latin script is still set horizontally; see cards.js.)
   * Korean quote images are, by long habit, centred on a soft ground.
   * German and French mark a quotation with their own opening marks („ and «),
     which make a better ornament there than a printer's flower.

   These are defaults only. The first change a reader makes is remembered
   and replaces them. */

const BASE = { theme: "paper", size: "square", face: "serif", align: "left", vertical: false, ornament: "fleuron", watermark: true };

const BY_LOCALE = {
  ja: { vertical: true },
  "zh-TW": { vertical: true },
  ko: { theme: "dawn", align: "center" },
  de: { ornament: "quote" },
  fr: { ornament: "quote" },
};

export function cardDefaults(locale) {
  return { ...BASE, ...(BY_LOCALE[locale] || {}) };
}
