/* Markwell web — the sample library.

   Someone who lands here without their file at hand should still see, in one
   click, what their own highlights will look like. The sample is public-domain
   writing only, quoted from the works themselves (no "quotes" that circulate
   under a famous name without a source), and every interface language opens
   on its own literature before anyone else's.

   Nothing here is stored: the sample lives in memory and disappears when the
   reader leaves it. Dates are laid out backwards from today so the overview,
   the yearly chart and "on this day" all have something true to show. */

const BOOKS = {
  walden: {
    title: "Walden", author: "Henry David Thoreau", source: "kindle",
    items: [
      ["The mass of men lead lives of quiet desperation.", "Economy"],
      ["I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.", "Where I Lived, and What I Lived For", "en:woods"],
      ["Our life is frittered away by detail.", "Where I Lived, and What I Lived For"],
      ["How many a man has dated a new era in his life from the reading of a book!", "Reading", "en:era"],
      ["Books are the treasured wealth of the world and the fit inheritance of generations and nations.", "Reading"],
      ["Things do not change; we change.", "Conclusion"],
      ["Rather than love, than money, than fame, give me truth.", "Conclusion"],
    ],
  },
  pride: {
    title: "Pride and Prejudice", author: "Jane Austen", source: "kindle",
    items: [
      ["It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.", "Chapter 1"],
      ["I could easily forgive his pride, if he had not mortified mine.", "Chapter 5"],
      ["I declare after all there is no enjoyment like reading! How much sooner one tires of any thing than of a book!", "Chapter 11", "en:reading"],
      ["You must allow me to tell you how ardently I admire and love you.", "Chapter 34"],
    ],
  },
  bacon: {
    title: "Essays", author: "Francis Bacon", source: "kobo",
    items: [
      ["Read not to contradict and confute; nor to believe and take for granted; nor to find talk and discourse; but to weigh and consider.", "Of Studies"],
      ["Some books are to be tasted, others to be swallowed, and some few to be chewed and digested.", "Of Studies", "en:tasted"],
      ["Reading maketh a full man; conference a ready man; and writing an exact man.", "Of Studies"],
    ],
  },
  meditations: {
    title: "Meditations", author: "Marcus Aurelius", source: "kobo",
    items: [
      ["Such as are thy habitual thoughts, such also will be the character of thy mind; for the soul is dyed by the thoughts.", "Book V"],
      ["Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.", "Book VII"],
      ["No longer talk at all about the kind of man that a good man ought to be, but be such.", "Book X", "en:besuch"],
    ],
  },
  daodejing: {
    title: "道德經", author: "老子", source: "kobo",
    items: [
      ["上善若水。水善利萬物而不爭。", "第八章"],
      ["知人者智，自知者明。勝人者有力，自勝者強。", "第三十三章", "zh:zisheng"],
      ["千里之行，始於足下。", "第六十四章"],
      ["天下莫柔弱於水，而攻堅強者莫之能勝。", "第七十八章"],
    ],
  },
  lunyu: {
    title: "論語", author: "孔子", source: "kobo",
    items: [
      ["溫故而知新，可以為師矣。", "為政"],
      ["學而不思則罔，思而不學則殆。", "為政", "zh:xuesi"],
      ["知之為知之，不知為不知，是知也。", "為政"],
      ["三人行，必有我師焉。", "述而"],
    ],
  },
  taoyuanming: {
    title: "五柳先生傳", author: "陶淵明", source: "manual",
    items: [
      ["好讀書，不求甚解；每有會意，便欣然忘食。", "", "zh:wuliu"],
    ],
  },
  sushi: {
    title: "蘇軾詩選", author: "蘇軾", source: "kindle",
    items: [
      ["舊書不厭百回讀，熟讀深思子自知。", "送安惇秀才失解西歸"],
      ["腹有詩書氣自華。", "和董傳留別"],
    ],
  },
  kusamakura: {
    title: "草枕", author: "夏目漱石", source: "kindle",
    items: [
      ["山路を登りながら、こう考えた。", "一"],
      ["智に働けば角が立つ。情に棹させば流される。意地を通せば窮屈だ。とかくに人の世は住みにくい。", "一", "ja:sumi"],
    ],
  },
  tsurezure: {
    title: "徒然草", author: "兼好法師", source: "kobo",
    items: [
      ["つれづれなるままに、日暮らし、硯にむかひて、心にうつりゆくよしなし事を、そこはかとなく書きつくれば、あやしうこそものぐるほしけれ。", "序段"],
      ["ひとり、燈のもとに文をひろげて、見ぬ世の人を友とするぞ、こよなう慰むわざなる。", "第十三段", "ja:tomo"],
    ],
  },
  ginga: {
    title: "銀河鉄道の夜", author: "宮沢賢治", source: "kindle",
    items: [
      ["けれどもほんとうのさいわいは一体何だろう。", "九、ジョバンニの切符", "ja:saiwai"],
      ["ほんとうにみんなの幸のためならば僕のからだなんか百ぺん灼いてもかまわない。", "九、ジョバンニの切符"],
    ],
  },
  shuju: {
    title: "侏儒の言葉", author: "芥川龍之介", source: "kindle",
    items: [
      ["人生は一箱のマッチに似ている。重大に扱うのは莫迦莫迦しい。重大に扱わなければ危険である。", "人生"],
    ],
  },
  yundongju: {
    title: "하늘과 바람과 별과 시", author: "윤동주", source: "manual",
    items: [
      ["죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를, 잎새에 이는 바람에도 나는 괴로워했다.", "서시", "ko:seosi"],
      ["별을 노래하는 마음으로 모든 죽어 가는 것을 사랑해야지", "서시"],
      ["오늘 밤에도 별이 바람에 스치운다.", "서시"],
      ["별 하나에 추억과 별 하나에 사랑과 별 하나에 쓸쓸함과", "별 헤는 밤"],
    ],
  },
  sowol: {
    title: "진달래꽃", author: "김소월", source: "manual",
    items: [
      ["나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리우리다", "진달래꽃", "ko:jindallae"],
      ["산에는 꽃 피네 꽃이 피네 갈 봄 여름 없이 꽃이 피네", "산유화"],
      ["엄마야 누나야 강변 살자", "엄마야 누나야"],
    ],
  },
  manhae: {
    title: "님의 침묵", author: "한용운", source: "manual",
    items: [
      ["님은 갔습니다. 아아, 사랑하는 나의 님은 갔습니다.", "님의 침묵"],
      ["우리는 만날 때에 떠날 것을 염려하는 것과 같이 떠날 때에 다시 만날 것을 믿습니다.", "님의 침묵", "ko:nim"],
    ],
  },
  faust: {
    title: "Faust. Der Tragödie erster Teil", author: "Johann Wolfgang von Goethe", source: "tolino",
    items: [
      ["Es irrt der Mensch, solang er strebt.", "Prolog im Himmel"],
      ["Was du ererbt von deinen Vätern hast, erwirb es, um es zu besitzen.", "Nacht", "de:ererbt"],
      ["Zwei Seelen wohnen, ach! in meiner Brust.", "Vor dem Tor"],
      ["Grau, teurer Freund, ist alle Theorie, und grün des Lebens goldner Baum.", "Studierzimmer"],
    ],
  },
  rilke: {
    title: "Briefe an einen jungen Dichter", author: "Rainer Maria Rilke", source: "kindle",
    items: [
      ["Niemand kann Ihnen raten und helfen, niemand. Es gibt nur ein einziges Mittel. Gehen Sie in sich.", "Paris, am 17. Februar 1903"],
      ["Geduld zu haben gegen alles Ungelöste in Ihrem Herzen und zu versuchen, die Fragen selbst liebzuhaben", "Worpswede, am 16. Juli 1903", "de:fragen"],
    ],
  },
  kafka: {
    title: "Briefe 1902–1924", author: "Franz Kafka", source: "tolino",
    items: [
      ["Ich glaube, man sollte überhaupt nur solche Bücher lesen, die einen beißen und stechen.", "An Oskar Pollak, 27. Januar 1904"],
      ["Ein Buch muß die Axt sein für das gefrorene Meer in uns.", "An Oskar Pollak, 27. Januar 1904", "de:axt"],
    ],
  },
  montaigne: {
    title: "Essais", author: "Michel de Montaigne", source: "kobo",
    items: [
      ["Savoir par cœur n’est pas savoir : c’est tenir ce qu’on a donné en garde à sa mémoire.", "Livre I, chapitre 26", "fr:coeur"],
      ["Je ne fais rien sans gaieté.", "Livre II, chapitre 10"],
      ["Que sais-je ?", "Livre II, chapitre 12"],
    ],
  },
  proust: {
    title: "Sur la lecture", author: "Marcel Proust", source: "kindle",
    items: [
      ["Il n’y a peut-être pas de jours de notre enfance que nous ayons si pleinement vécus que ceux que nous avons cru laisser sans les vivre, ceux que nous avons passés avec un livre préféré.", "", "fr:enfance"],
      ["La lecture est au seuil de la vie spirituelle ; elle peut nous y introduire : elle ne la constitue pas.", ""],
    ],
  },
  descartes: {
    title: "Discours de la méthode", author: "René Descartes", source: "kobo",
    items: [
      ["Le bon sens est la chose du monde la mieux partagée.", "Première partie"],
      ["La lecture de tous les bons livres est comme une conversation avec les plus honnêtes gens des siècles passés.", "Première partie", "fr:conversation"],
    ],
  },
  multatuli: {
    title: "Max Havelaar", author: "Multatuli", source: "kobo",
    items: [
      ["Ik ben makelaar in koffie, en woon op de Lauriergracht, No. 37.", "Eerste hoofdstuk", "nl:makelaar"],
    ],
  },
  ideen: {
    title: "Ideën", author: "Multatuli", source: "kobo",
    items: [
      ["Misschien is niets geheel waar, en zelfs dát niet.", "Idee 1", "nl:waar"],
      ["Van de maan af gezien zijn we allen even groot.", ""],
    ],
  },
  gorter: {
    title: "Mei", author: "Herman Gorter", source: "kindle",
    items: [
      ["Een nieuwe lente en een nieuw geluid", "Eerste zang", "nl:lente"],
    ],
  },
  gezelle: {
    title: "Gedichten", author: "Guido Gezelle", source: "manual",
    items: [
      ["Als de ziele luistert spreekt het al een taal dat leeft", "Als de ziele luistert"],
    ],
  },
};

/* A reader's own marginal note for a few lines, in the interface language. */
const NOTES = {
  en: {
    "en:woods": "The reason I started keeping highlights at all.",
    "en:era": "For me that book was this one.",
    "en:reading": "Said by Miss Bingley, who is only pretending to read. Still true.",
    "en:tasted": "Most of what I read is for tasting. Mark the ones worth chewing.",
    "en:besuch": "The whole book in one line.",
  },
  "zh-TW": {
    "zh:zisheng": "自勝者強——最難的是勝過自己。",
    "zh:xuesi": "讀完不想，等於沒讀。",
    "zh:wuliu": "讀書最好的狀態，大概就是這樣。",
    "en:era": "對我來說，就是這一本。",
  },
  ja: {
    "ja:sumi": "何度読んでも身につまされる。",
    "ja:tomo": "読書とは、会ったことのない人と友になること。",
    "ja:saiwai": "答えは出ないまま、ずっと持ち歩いている問い。",
    "en:era": "自分にとっては、この本がそうだった。",
  },
  ko: {
    "ko:seosi": "소리 내어 읽을 때마다 마음이 맑아진다.",
    "ko:jindallae": "교과서에서 배울 때는 몰랐던 슬픔이 이제야 보인다.",
    "ko:nim": "헤어짐을 이렇게 말할 수 있다니.",
    "en:era": "내게는 이 책이 그런 책이었다.",
  },
  de: {
    "de:ererbt": "Gilt auch für Bücher: gelesen ist noch nicht angeeignet.",
    "de:fragen": "Seit Jahren mein Lieblingssatz aus diesen Briefen.",
    "de:axt": "Der Maßstab, an dem ich jedes Buch messe.",
    "en:era": "Bei mir war es genau dieses.",
  },
  fr: {
    "fr:coeur": "Souligner ne suffit pas, il faut y revenir.",
    "fr:enfance": "La plus belle première phrase sur la lecture.",
    "fr:conversation": "Voilà pourquoi je garde mes passages préférés.",
    "en:era": "Pour moi, ce fut ce livre-ci.",
  },
  nl: {
    "nl:makelaar": "De beroemdste openingszin van onze literatuur.",
    "nl:waar": "Hier kom ik steeds weer op terug.",
    "nl:lente": "Elke lente moet ik aan deze regel denken.",
    "en:era": "Voor mij was dat dit boek.",
  },
};

const ORDER = {
  en: ["walden", "pride", "bacon", "meditations", "daodejing", "kusamakura"],
  "zh-TW": ["lunyu", "daodejing", "sushi", "taoyuanming", "walden", "kusamakura"],
  ja: ["kusamakura", "tsurezure", "ginga", "shuju", "walden", "lunyu"],
  ko: ["yundongju", "sowol", "manhae", "walden", "pride", "lunyu"],
  de: ["faust", "kafka", "rilke", "walden", "bacon", "daodejing"],
  fr: ["montaigne", "proust", "descartes", "walden", "pride", "daodejing"],
  nl: ["multatuli", "ideen", "gorter", "gezelle", "walden", "bacon"],
};

function iso(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Build the sample for a locale, as importer-shaped books.
 * @param {string} locale
 * @param {Date} [now] — injectable for tests
 */
export function sampleBooks(locale, now = new Date()) {
  const ids = ORDER[locale] || ORDER.en;
  const notes = NOTES[locale] || NOTES.en;
  const books = [];
  let n = 0;
  ids.forEach((id, bi) => {
    const b = BOOKS[id];
    const highlights = b.items.map(([text, chapter, key], i) => {
      // Walk backwards from today: recent books first, ~3 weeks between
      // books, a few days between highlights, spread over about four years.
      const d = new Date(now);
      d.setDate(d.getDate() - (bi * 210 + (b.items.length - i) * 4 + 9));
      d.setHours(21, (n * 7) % 60, 0, 0);
      n++;
      return {
        text, note: (key && notes[key]) || "", date: iso(d), ts: d.getTime(),
        loc: i + 1, locEnd: i + 1, page: "", chapter: chapter || "", chapterIndex: 0,
        color: "", limited: false, source: b.source,
      };
    });
    books.push({ title: b.title, author: b.author, highlights });
  });
  // One line was marked on this very day, three years ago — so the sample
  // can show what "on this day" feels like.
  const anniversary = books[0].highlights[Math.min(1, books[0].highlights.length - 1)];
  const then = new Date(now);
  then.setFullYear(then.getFullYear() - 3);
  then.setHours(22, 10, 0, 0);
  anniversary.date = iso(then);
  anniversary.ts = then.getTime();
  return books;
}

/** A few lines for the card maker to open with, in the locale's own canon. */
export function sampleQuotes(locale) {
  const ids = ORDER[locale] || ORDER.en;
  const out = [];
  for (const id of ids.slice(0, 4)) {
    const b = BOOKS[id];
    const pick = b.items.find(([, , key]) => key) || b.items[0];
    out.push({ text: pick[0], title: b.title, author: b.author });
  }
  return out;
}

export const SAMPLE_LOCALES = Object.keys(ORDER);
