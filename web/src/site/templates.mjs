/* Markwell site — page templates. Pure functions from (content, config) to
   HTML strings; build.mjs decides which pages exist and writes the files. */

import { ORIGIN, REPO, SITE_LOCALES, PAGES, pagePath, hasPage, appPath, siteLocale } from "../app/site-map.js";
import { esc, render as md, inline, readingMinutes } from "./md.mjs";

export const VERSION = "1.0.0";

/* ---------- small pieces ---------- */

const LOGO = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M9 8h3l4 7 4-7h3v16h-3V14l-4 7-4-7v10H9z" fill="#fff"/></svg>';
const ICON_DROP = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>';
const ICON_SHIELD = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>';

const abs = (p) => ORIGIN + p;
const attrJson = (o) => esc(JSON.stringify(o));

/** Resolver for link targets used in content: page:<id>, app:, app:<route>, https://… */
export function linker(locale) {
  return (target) => {
    if (target.startsWith("page:")) {
      const id = target.slice(5);
      if (!PAGES[id] || !hasPage(locale, id)) return null;
      return { href: pagePath(locale, id) };
    }
    if (target === "app:") return { href: appPath(locale) };
    if (target === "app:sample") return { href: `/app/?lang=${locale}&sample=1` };
    if (target.startsWith("app:")) return { href: appPath(locale, target.slice(4)) };
    if (target === "repo:") return { href: REPO, external: true };
    if (/^https:\/\//.test(target)) return { href: target, external: true };
    if (/^mailto:/.test(target)) return { href: target };
    if (target.startsWith("#")) return { href: target };
    return null;
  };
}

function adSlot(ctx, position) {
  const { config, ui, pageId } = ctx;
  if (!config.ads.client || !config.ads.pages.includes(pageId)) return "";
  const slot = config.ads.slots[position];
  if (!slot) return "";       // no unit id for this place: leave placement to Auto ads
  return `<aside class="ad" aria-label="${esc(ui.ad)}"><p class="ad-label">${esc(ui.ad)}</p>` +
    `<ins class="adsbygoogle" data-ad-client="${esc(config.ads.client)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>`;
}

/** The first ad sits after the opening section: never above the answer a
    reader came for, and never right under the card maker or the download
    buttons, where a tap could land on it by accident. */
function withFirstAd(html, ad) {
  if (!ad) return html;
  let seen = 0;
  return html.replace(/<h2 id="/g, (tag) => (++seen === 2 ? `${ad}\n${tag}` : tag));
}

export function adsOn(ctx) {
  return !!ctx.config.ads.client && ctx.config.ads.pages.includes(ctx.pageId);
}

/** The Content-Security-Policy for a page, or "" where ads make one impractical. */
export function cspFor(kind, ctx) {
  const analytics = ctx.config.analytics.cloudflareToken;
  if (kind === "app") {
    return "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob:; " +
      "connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'";
  }
  if (adsOn(ctx)) return "";  // ad networks load code from too many origins to pin down
  return `default-src 'none'; script-src 'self'${analytics ? " https://static.cloudflareinsights.com" : ""}; style-src 'self'; ` +
    `img-src 'self' data: blob:; connect-src 'self'${analytics ? " https://cloudflareinsights.com" : ""}; ` +
    "manifest-src 'self'; base-uri 'none'; form-action 'none'";
}

function head(ctx, { title, description, type = "website", jsonld = [], scripts = [] }) {
  const { locale, pageId, config, alternates } = ctx;
  const loc = siteLocale(locale);
  const url = abs(pagePath(locale, pageId));
  const csp = cspFor("content", ctx);
  const image = abs(`/img/og/${loc.prefix || "en"}.png`);
  const ads = adsOn(ctx);
  return `<!doctype html>
<html lang="${loc.code}">
<head>
<meta charset="utf-8">
${csp ? `<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">\n` : ""}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`).join("\n")}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Markwell">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${loc.og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#faf8f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15130f" media="(prefers-color-scheme: dark)">
${config.ads.client ? `<meta name="google-adsense-account" content="${esc(config.ads.client)}">\n` : ""}${config.verification.google ? `<meta name="google-site-verification" content="${esc(config.verification.google)}">\n` : ""}${config.verification.bing ? `<meta name="msvalidate.01" content="${esc(config.verification.bing)}">\n` : ""}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/base.css">
<link rel="stylesheet" href="/assets/site.css">
<script type="module" src="/assets/site.js"></script>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join("\n")}
${config.analytics.cloudflareToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${attrJson({ token: config.analytics.cloudflareToken })}"></script>\n` : ""}${ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(config.ads.client)}" crossorigin="anonymous"></script>\n<script defer src="/assets/ads.js"></script>\n` : ""}${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>`;
}

function header(ctx) {
  const { locale, ui, order, pageId } = ctx;
  const item = (id, label) => (hasPage(locale, id)
    ? `<a href="${pagePath(locale, id)}"${pageId === id ? ' aria-current="page"' : ""}>${esc(label)}</a>` : "");
  return `<a class="skip-link" href="#main">${esc(ui.skip)}</a>
<header class="site-head">
  <div class="site-head-in">
    <a class="brand" href="${pagePath(locale, "home")}" aria-label="Markwell">${LOGO}<span class="brand-name">Markwell</span></a>
    <nav class="site-nav" aria-label="${esc(ui.navLabel)}">
      ${order.map((id) => item(id, ui.nav[id])).join("")}${item("cards", ui.nav.cards)}${item("notes", ui.nav.notes)}
    </nav>
    <a class="btn btn-primary btn-small site-cta" href="${appPath(locale)}" data-app-link data-returning="${esc(ui.cta.returning)}">${esc(ui.nav.app)}</a>
  </div>
</header>`;
}

function footer(ctx) {
  const { locale, ui, config, pageId, order } = ctx;
  const link = (id, label) => (hasPage(locale, id) ? `<li><a href="${pagePath(locale, id)}">${esc(label)}</a></li>` : "");
  const langs = (ctx.locales || SITE_LOCALES).map((l) => {
    const target = hasPage(l.code, pageId) ? pageId : "home";
    return l.code === locale
      ? `<li><span aria-current="true" lang="${l.code}">${esc(l.name)}</span></li>`
      : `<li><a href="${pagePath(l.code, target)}" hreflang="${l.code}" lang="${l.code}" data-lang-link="${l.code}">${esc(l.name)}</a></li>`;
  }).join("");
  const op = config.operator;
  return `<footer class="site-foot">
  <div class="site-foot-in">
    <div class="foot-brand">
      <a class="brand" href="${pagePath(locale, "home")}">${LOGO}<span class="brand-name">Markwell</span></a>
      <p class="foot-tagline">${esc(ui.tagline)}</p>
      <p class="foot-made">${esc(ui.foot.made).replace("{name}", `<a href="${esc(op.url)}" target="_blank" rel="noopener">${esc(op.name)}</a>`)}</p>
    </div>
    <nav class="foot-col" aria-label="${esc(ui.foot.tools)}"><h2>${esc(ui.foot.tools)}</h2><ul>
      <li><a href="${appPath(locale)}">${esc(ui.foot.app)}</a></li>
      ${link("cards", ui.nav.cardsLong || ui.nav.cards)}${link("desktop", ui.foot.desktop)}
    </ul></nav>
    <nav class="foot-col" aria-label="${esc(ui.foot.guides)}"><h2>${esc(ui.foot.guides)}</h2><ul>
      ${order.map((id) => link(id, ui.foot[id] || ui.nav[id])).join("")}
      ${link("notion", "Notion")}${link("obsidian", "Obsidian")}${link("anki", "Anki")}
      ${link("readwise", ui.foot.readwise)}${link("notes", ui.nav.notes)}
    </ul></nav>
    <nav class="foot-col" aria-label="${esc(ui.foot.about)}"><h2>${esc(ui.foot.about)}</h2><ul>
      ${link("about", ui.foot.aboutLink)}${link("feedback", ui.feedback.nav)}${link("privacy", ui.foot.privacy)}
      <li><a href="${REPO}" target="_blank" rel="noopener">${esc(ui.foot.source)}</a></li>
      ${config.support.kofi ? `<li><a href="${esc(config.support.kofi)}" target="_blank" rel="noopener">${esc(ui.foot.support)}</a></li>` : ""}
      ${adsOn(ctx) ? `<li><button class="linklike" type="button" data-consent hidden>${esc(ui.consent)}</button></li>` : ""}
    </ul></nav>
  </div>
  <nav class="foot-langs" aria-label="${esc(ui.foot.languages)}"><ul>${langs}</ul></nav>
  <p class="foot-legal">© 2026 ${esc(op.name)} · ${esc(ui.foot.rights)}</p>
</footer>
<div id="toast" role="status" aria-live="polite" hidden></div>
<aside id="lang-hint" class="lang-hint" aria-label="${esc(ui.foot.languages)}" hidden></aside>`;
}

/** The drop zone that hands files to the app (see assets/site.js). */
const FILE_NAMES = "My Clippings.txt · KoboReader.sqlite · notes.txt · .html · .csv";

/** Where a reader hands over their file. A page that carries advertising never
    opens a file itself: it sends the reader to the app, where no ad code runs. */
function dropBox(ctx, { compact = false } = {}) {
  const { locale, ui } = ctx;
  if (adsOn(ctx)) {
    return `<div class="dropzone dropzone-compact dropzone-link" data-droplink data-app="${appPath(locale)}">
  <p class="dropzone-hint">${FILE_NAMES}</p>
  <div class="btn-row dropzone-actions">
    <a class="btn btn-primary btn-large" href="${appPath(locale)}" data-app-link data-returning="${esc(ui.cta.returning)}">${esc(ui.cta.open)}</a>
    <a class="btn btn-large" href="/app/?lang=${locale}&amp;sample=1">${esc(ui.cta.sample)}</a>
  </div>
</div>
<p class="privacy-note">${ICON_SHIELD}<span>${esc(ui.cta.privacy)}</span></p>`;
  }
  return `<div class="dropzone${compact ? " dropzone-compact" : ""}" data-dropzone data-app="${appPath(locale)}">
  <span class="dropzone-icon" aria-hidden="true">${ICON_DROP}</span>
  <p class="dropzone-title">${esc(ui.cta.drop)}</p>
  <p class="dropzone-hint">${FILE_NAMES}</p>
  <div class="btn-row dropzone-actions">
    <button class="btn btn-primary btn-large" type="button" data-pick>${esc(ui.cta.choose)}</button>
    <a class="btn btn-large" href="/app/?lang=${locale}&amp;sample=1">${esc(ui.cta.sample)}</a>
  </div>
  <input type="file" multiple class="visually-hidden" tabindex="-1" aria-hidden="true" data-file>
  <noscript><p><a href="${appPath(locale)}">${esc(ui.cta.open)}</a></p></noscript>
</div>
<p class="privacy-note">${ICON_SHIELD}<span>${esc(ui.cta.privacy)}</span></p>`;
}

function ctaBox(ctx) {
  const { ui } = ctx;
  return `<section class="cta-box" aria-label="${esc(ui.cta.title)}">
  <h2 class="cta-title">${esc(ui.cta.title)}</h2>
  <p>${esc(adsOn(ctx) ? ui.cta.bodyOpen : ui.cta.body)}</p>
  ${dropBox(ctx, { compact: true })}
</section>`;
}

function faqHtml(ctx, faq, link) {
  if (!faq || !faq.length) return "";
  return `<section class="faq"><h2 id="faq">${esc(ctx.ui.faq)}</h2>
${faq.map(([q, a]) => `<details><summary>${inline(q, link)}</summary><div class="faq-a">${md(a, { link }).html}</div></details>`).join("\n")}
</section>`;
}

function faqLd(faq, link) {
  const strip = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({
      "@type": "Question", name: strip(inline(q, link)),
      acceptedAnswer: { "@type": "Answer", text: strip(md(a, { link }).html) },
    })),
  };
}

/** The person behind the site, as structured data: its author and its publisher. */
const maker = (config) => ({ "@type": "Person", name: config.operator.name, url: config.operator.url });

function related(ctx, ids) {
  const { locale, ui, pages } = ctx;
  const items = (ids || []).filter((id) => hasPage(locale, id) && pages[id]).slice(0, 4);
  if (!items.length) return "";
  return `<nav class="related" aria-label="${esc(ui.related)}"><h2>${esc(ui.related)}</h2><ul>
${items.map((id) => `<li><a href="${pagePath(locale, id)}"><span class="related-title">${esc(pages[id].h1)}</span><span class="related-desc">${esc(pages[id].description)}</span></a></li>`).join("\n")}
</ul></nav>`;
}

/* Sharing is plain links, so no network's script ever runs here. Which
   networks are offered follows where readers of that language actually
   pass links around (LINE in Taiwan and Japan, BAND in Korea …); on a
   phone the system share sheet covers everything else, KakaoTalk included. */
const SHARE = {
  x: ["X", (u, t) => `https://x.com/intent/post?url=${u}&text=${t}`],
  facebook: ["Facebook", (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`],
  whatsapp: ["WhatsApp", (u, t) => `https://wa.me/?text=${t}%20${u}`],
  line: ["LINE", (u) => `https://social-plugins.line.me/lineit/share?url=${u}`],
  threads: ["Threads", (u, t) => `https://www.threads.net/intent/post?text=${t}%20${u}`],
  hatena: ["はてなブックマーク", (u, t) => `https://b.hatena.ne.jp/add?mode=confirm&url=${u}&title=${t}`],
  band: ["BAND", (u, t) => `https://band.us/plugin/share?body=${t}%0A${u}&route=markwell.page`],
  email: [null, (u, t) => `mailto:?subject=${t}&body=${u}`],
};

function shareRow(ctx, title) {
  const { ui, share, locale, pageId } = ctx;
  const u = encodeURIComponent(abs(pagePath(locale, pageId)));
  const t = encodeURIComponent(title);
  const links = (share || []).filter((id) => SHARE[id]).map((id) => {
    const [name, make] = SHARE[id];
    const href = make(u, t);
    const ext = href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"';
    return `<a class="chip" href="${esc(href)}"${ext}>${esc(name || ui.share.email)}</a>`;
  }).join("");
  return `<div class="share" data-share>
  <span class="share-label">${esc(ui.share.label)}</span>
  <button class="chip" type="button" data-share-native data-title="${esc(title)}" hidden>${esc(ui.share.native)}</button>
  ${links}
  <button class="chip" type="button" data-copy-link data-done="${esc(ui.share.copied)}">${esc(ui.share.copy)}</button>
</div>`;
}

/* The "updated" date, written out by hand rather than with Intl, so the
   committed pages do not change with the locale data of whichever Node
   version happens to build them. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function longDate(locale, iso) {
  const [y, m, d] = iso.split("-").map(Number);
  switch (locale) {
    case "zh-TW": case "ja": return `${y}年${m}月${d}日`;
    case "ko": return `${y}년 ${m}월 ${d}일`;
    default: return `${MONTHS[m - 1]} ${d}, ${y}`;
  }
}

/* ---------- pages ---------- */

export function renderHome(ctx) {
  const { locale, ui, pages, config, order, demo } = ctx;
  const p = pages.home;
  const link = linker(locale);
  const jsonld = [{
    "@context": "https://schema.org", "@type": "WebApplication", name: "Markwell", url: abs(pagePath(locale, "home")),
    applicationCategory: "UtilitiesApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript",
    inLanguage: siteLocale(locale).code, description: p.description, isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: maker(config),
  }, faqLd(p.faq, link)];

  const feature = (f) => `<li class="feature"><h3>${esc(f.title)}</h3><p>${inline(f.body, link)}</p></li>`;
  const source = (id) => {
    const s = p.sources.items[id];
    if (!s) return "";
    const guide = hasPage(locale, id) ? `<a class="more-link" href="${pagePath(locale, id)}">${esc(s.link)} →</a>` : "";
    return `<li class="source-card"><h3>${esc(s.title)}</h3><p>${inline(s.body, link)}</p>${guide}</li>`;
  };

  return `${head(ctx, { title: p.title, description: p.description, jsonld })}
<body class="home">
${header(ctx)}
<main id="main">
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">${esc(p.eyebrow)}</p>
      <h1>${inline(p.h1, link)}</h1>
      <p class="lede">${inline(p.lede, link)}</p>
      ${dropBox(ctx)}
    </div>
    <div class="hero-demo" aria-hidden="true">
      <div class="demo-today">
        <p class="eyebrow">${esc(p.demo.eyebrow)}</p>
        <blockquote class="demo-quote">${esc(demo.text)}</blockquote>
        <p class="demo-meta"><strong>${esc(demo.title)}</strong> ${esc(demo.author)}<span>${esc(p.demo.when)}</span></p>
      </div>
      <canvas class="demo-card" width="1080" height="1080" data-card="${attrJson({ ...ctx.demoCard, locale })}"></canvas>
    </div>
  </section>

  <section class="band">
    <div class="band-in">
      <h2 class="band-title">${esc(p.featuresTitle)}</h2>
      <ul class="features">${p.features.map(feature).join("")}</ul>
    </div>
  </section>

  <section class="band band-alt">
    <div class="band-in">
      <h2 class="band-title">${esc(p.sources.title)}</h2>
      <p class="band-lede">${inline(p.sources.lede, link)}</p>
      <ul class="source-cards">${[...order, "other"].map(source).join("")}</ul>
    </div>
  </section>

  <section class="band">
    <div class="band-in">
      <h2 class="band-title">${esc(p.personasTitle)}</h2>
      <ul class="features features-4">${p.personas.map(feature).join("")}</ul>
    </div>
  </section>

  <section class="band band-alt">
    <div class="band-in band-narrow">
      <h2 class="band-title">${esc(p.privacy.title)}</h2>
      ${md(p.privacy.body, { link }).html}
    </div>
  </section>

  <section class="band">
    <div class="band-in band-narrow">
      ${faqHtml(ctx, p.faq, link)}
    </div>
  </section>

  <section class="band closing">
    <div class="band-in band-narrow">
      <h2 class="band-title">${esc(p.closing.title)}</h2>
      <p class="band-lede">${inline(p.closing.body, link)}</p>
      <p class="btn-row closing-actions">
        <a class="btn btn-primary btn-large" href="${appPath(locale)}" data-app-link data-returning="${esc(ui.cta.returning)}">${esc(ui.nav.app)}</a>
        <a class="btn btn-large" href="/app/?lang=${locale}&amp;sample=1">${esc(ui.cta.sample)}</a>
      </p>
      <p class="muted">${inline(p.closing.desktop, link)}</p>
      ${feedbackNote(ctx)}
      ${shareRow(ctx, p.title)}
    </div>
  </section>
</main>
${footer(ctx)}
</body>
</html>
`;
}

export function renderArticle(ctx) {
  const { locale, ui, pages, config, pageId } = ctx;
  const p = pages[pageId];
  const link = linker(locale);
  const url = abs(pagePath(locale, pageId));
  const isTool = p.kind === "cards";
  const plain = p.kind === "plain";       // about, feedback, privacy: no call to action, no ads in the text
  const slots = {
    cta: plain ? "" : ctaBox(ctx),
    ad: adSlot(ctx, "middle"),
    faq: faqHtml(ctx, p.faq, link),
    operator: operatorHtml(ctx),
    contact: contactHtml(ctx),
    downloads: downloadsHtml(ctx),
    screenshot: screenshotHtml(ctx, p),
    // the privacy page describes advertising as it is actually configured
    ads: p.adsOn ? md(config.ads.client ? p.adsOn : p.adsOff, { link }).html : "",
  };
  const body = md(p.body, { link, slots });
  const toc = body.headings.length >= 4 && !plain
    ? `<nav class="toc" aria-label="${esc(ui.toc)}"><h2>${esc(ui.toc)}</h2><ol>${body.headings.map((h) => `<li><a href="#${esc(h.id)}">${inline(h.text)}</a></li>`).join("")}</ol></nav>` : "";

  const jsonld = [{
    "@context": "https://schema.org", "@type": plain ? "WebPage" : "Article",
    headline: p.h1, description: p.description, inLanguage: siteLocale(locale).code,
    mainEntityOfPage: url, dateModified: config.updated, datePublished: p.published || config.updated,
    author: maker(config), publisher: maker(config), image: abs(`/img/og/${siteLocale(locale).prefix || "en"}.png`),
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Markwell", item: abs(pagePath(locale, "home")) },
      { "@type": "ListItem", position: 2, name: p.crumb || p.h1, item: url },
    ],
  }];
  if (p.faq && p.faq.length) jsonld.push(faqLd(p.faq, link));

  const date = longDate(locale, config.updated);
  const minutes = readingMinutes(p.body);

  return `${head(ctx, { title: p.title, description: p.description, type: "article", jsonld, scripts: isTool ? ["/assets/cards-page.js"] : [] })}
<body class="${isTool ? "tool-page" : "article-page"}">
${header(ctx)}
<main id="main">
  <article class="article${isTool ? " article-wide" : ""}">
    <p class="crumbs"><a href="${pagePath(locale, "home")}">Markwell</a><span aria-hidden="true"> › </span><span>${esc(p.crumb || p.h1)}</span></p>
    <h1>${inline(p.h1, link)}</h1>
    <p class="lede">${inline(p.lede, link)}</p>
    ${plain || isTool ? "" : `<p class="byline">${esc(ui.updated)} <time datetime="${config.updated}">${esc(date)}</time> · ${esc(ui.minutes.replace("{n}", minutes))}</p>`}
    ${isTool ? `<div class="tool" data-card-editor data-locale="${locale}"><noscript><p>${esc(ui.needsJs)}</p></noscript></div>` : ""}
    ${toc}
    <div class="prose">
${withFirstAd(body.html, adSlot(ctx, "top"))}
    </div>
    ${p.faq && !/\{\{faq\}\}/.test(p.body) ? slots.faq : ""}
    ${plain ? "" : feedbackNote(ctx)}
    ${plain ? "" : shareRow(ctx, p.title)}
    ${adSlot(ctx, "end")}
    ${related(ctx, p.related)}
  </article>
</main>
${footer(ctx)}
</body>
</html>
`;
}

function operatorHtml(ctx) {
  const op = ctx.config.operator;
  const lines = [
    `<strong>${esc(op.name)}</strong>`,
    op.email && `<a href="mailto:${esc(op.email)}">${esc(op.email)}</a>`,
    `<a href="${esc(op.url)}" target="_blank" rel="noopener">${esc(op.url.replace(/^https:\/\/|\/$/g, ""))}</a>`,
  ].filter(Boolean);
  return `<address class="operator">${lines.join("<br>")}</address>`;
}

/** The two ways to write in, on the feedback page. There is no form, because
    there is no server to receive one: each button opens the reader's own mail
    program with a few questions filled in. Many computers have none set up,
    so the address is also there to read and to copy. */
function contactHtml(ctx) {
  const { config, ui } = ctx;
  const f = ui.feedback;
  const { email } = config.operator;
  // "[Markwell]" stays the same in every language, so one mail filter catches them all
  const mailto = ({ subject, body }) =>
    `mailto:${email}?subject=${encodeURIComponent(`[Markwell] ${subject}`)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  return `<div class="contact-box">
  <p class="btn-row">
    <a class="btn btn-primary" href="${esc(mailto(f.wish))}">${esc(f.wish.button)}</a>
    <a class="btn" href="${esc(mailto(f.report))}">${esc(f.report.button)}</a>
  </p>
  <p class="contact-direct"><span>${esc(f.direct)}</span> <strong>${esc(email)}</strong>
    <button class="chip" type="button" data-copy-text="${esc(email)}" data-done="${esc(f.copied)}" hidden>${esc(f.copy)}</button></p>
</div>`;
}

/** One line at the end of a guide and of the home page, leading to the feedback page. */
function feedbackNote(ctx) {
  const f = ctx.ui.feedback;
  return `<p class="feedback-note">${esc(f.ask)} <a href="${pagePath(ctx.locale, "feedback")}">${esc(f.askLink)}</a></p>`;
}

/** The desktop app as it looks. The pictures are kept by hand in site/img/desktop/. */
function screenshotHtml(ctx, p) {
  if (!p.shotAlt) return "";
  const file = ctx.locale === "zh-TW" ? "library.zh-tw.webp" : "library.webp";
  return `<figure class="shot"><img src="/img/desktop/${file}" width="1280" height="860" alt="${esc(p.shotAlt)}" loading="lazy" decoding="async"></figure>`;
}

function downloadsHtml(ctx) {
  const d = ctx.config.downloads, ui = ctx.ui;
  return `<p class="btn-row downloads">
  <a class="btn btn-primary" href="${esc(d.mac)}">${esc(ui.download.mac)}</a>
  <a class="btn" href="${esc(d.windows)}">${esc(ui.download.windows)}</a>
  <a class="btn btn-quiet" href="${esc(d.releases)}" target="_blank" rel="noopener">${esc(ui.download.all)}</a>
</p>`;
}

export function renderNotFound(ctx) {
  const { ui } = ctx;
  const langs = (ctx.locales || SITE_LOCALES).map((l) => `<li><a href="${pagePath(l.code, "home")}" lang="${l.code}" hreflang="${l.code}">${esc(l.name)}</a></li>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${esc(cspFor("content", { ...ctx, pageId: "home" }))}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ui.notFound.title)} · Markwell</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/base.css">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body class="notfound">
<main id="main" class="notfound-main">
  <a class="brand" href="/">${LOGO}<span class="brand-name">Markwell</span></a>
  <p class="notfound-mark" aria-hidden="true">❊</p>
  <h1>${esc(ui.notFound.title)}</h1>
  <p class="lede">${esc(ui.notFound.body)}</p>
  <p class="btn-row"><a class="btn btn-primary" href="/">${esc(ui.notFound.home)}</a><a class="btn" href="/app/">${esc(ui.nav.app)}</a></p>
  <nav class="foot-langs" aria-label="Languages"><ul>${langs}</ul></nav>
</main>
</body>
</html>
`;
}

/** The app's single page. Everything visible is rendered by /app/main.js. */
export function renderApp(ctx) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${esc(cspFor("app", ctx))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Markwell</title>
<meta name="description" content="Your Kindle, Kobo and tolino highlights: search, review, share and export. Runs in your browser; nothing is uploaded.">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#faf8f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15130f" media="(prefers-color-scheme: dark)">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/app/manifest.webmanifest">
<link rel="stylesheet" href="/assets/base.css">
<link rel="stylesheet" href="/app/app.css">
<script src="/app/boot.js"></script>
<link rel="modulepreload" href="/app/ui.js">
<link rel="modulepreload" href="/app/i18n.js">
<link rel="modulepreload" href="/app/store.js">
<link rel="modulepreload" href="/app/state.js">
<link rel="modulepreload" href="/app/components.js">
<link rel="modulepreload" href="/app/lib/library.js">
<link rel="modulepreload" href="/app/lib/cards.js">
<script type="module" src="/app/main.js"></script>
</head>
<body>
<div id="app"></div>
<div id="toast" role="status" aria-live="polite" hidden></div>
<noscript>
  <h1>Markwell</h1>
  <p>Markwell reads your highlights file inside your browser, so it needs JavaScript to work. Nothing is uploaded.</p>
  <p><a href="/">Back to markwell.page</a></p>
</noscript>
</body>
</html>
`;
}
