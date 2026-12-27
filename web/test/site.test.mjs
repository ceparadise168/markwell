/* The generated site, checked as a whole: what a search engine, an ad
   network and a careful reader would each look for. Two copies are built
   into temporary folders, one with advertising off and one with a made-up
   AdSense id, so the ad switch is tested without touching site.config.mjs. */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { build, scratchSite } from "../build.mjs";
import siteConfig from "../site.config.mjs";
import { ORIGIN, SITE_LOCALES, PAGES, pagePath, hasPage } from "../src/app/site-map.js";

const CLIENT = "ca-pub-0000000000000000";
const SLOTS = { top: "1000000001", middle: "1000000002", end: "1000000003" };
const off = { ...siteConfig, ads: { ...siteConfig.ads, client: "", slots: { top: "", middle: "", end: "" } } };
const on = { ...siteConfig, ads: { ...siteConfig.ads, client: CLIENT, slots: SLOTS } };
const auto = { ...siteConfig, ads: { ...siteConfig.ads, client: CLIENT, slots: { top: "", middle: "", end: "" } } };

const AD_NETWORK = /adsbygoogle|googlesyndication|doubleclick|googlefc/;
const ACCOUNT_TAG = `<meta name="google-adsense-account" content="${CLIENT}">`;
const dirs = {};

before(async () => {
  for (const [name, config] of Object.entries({ off, on, auto })) {
    dirs[name] = scratchSite();
    await build(dirs[name], config);
  }
});

after(() => {
  for (const dir of Object.values(dirs)) fs.rmSync(dir, { recursive: true, force: true });
});

/** Every page the site map promises, with where its file is. */
const pages = [];
for (const loc of SITE_LOCALES) {
  for (const id of Object.keys(PAGES)) {
    if (!hasPage(loc.code, id)) continue;
    const url = pagePath(loc.code, id);
    pages.push({ locale: loc.code, id, url: ORIGIN + url, rel: url.replace(/^\//, "") + "index.html" });
  }
}
const read = (which, rel) => fs.readFileSync(path.join(dirs[which], rel), "utf8");
const exists = (which, rel) => fs.existsSync(path.join(dirs[which], rel));
const csp = (html) => (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1] || "";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const carriesAds = (config, id) => config.ads.pages.includes(id);

test("every page the site map lists is built, in each of the four languages", () => {
  assert.deepEqual(SITE_LOCALES.map((l) => l.code), ["en", "zh-TW", "ja", "ko"]);
  for (const p of pages) assert.ok(exists("off", p.rel), `${p.rel} is missing`);
  assert.ok(pages.length >= 48, `only ${pages.length} pages`);
});

test("with no publisher id, nothing on the site touches an ad network", () => {
  for (const rel of [...pages.map((p) => p.rel), "app/index.html", "404.html"]) {
    assert.doesNotMatch(read("off", rel), AD_NETWORK, rel);
    assert.doesNotMatch(read("off", rel), /google-adsense-account/, rel);
  }
  assert.equal(exists("off", "ads.txt"), false);
  assert.equal(exists("off", "assets/ads.js"), false);
});

test("with no publisher id, every page pins down what it may load", () => {
  for (const p of pages) {
    const policy = csp(read("off", p.rel));
    assert.match(policy, /default-src 'none'/, p.rel);
    const hosts = policy.match(/https:\/\/[^\s;]+/g) || [];
    for (const host of hosts) assert.match(host, /^https:\/\/(static\.)?cloudflareinsights\.com$/, `${p.rel} allows ${host}`);
  }
});

test("the app loads nothing from anywhere else, with ads on or off", () => {
  for (const which of ["off", "on", "auto"]) {
    const html = read(which, "app/index.html");
    const policy = csp(html);
    assert.match(policy, /default-src 'none'/);
    assert.doesNotMatch(policy, /https?:/, "the app's policy names another origin");
    assert.doesNotMatch(html, /(?:src|href)="https?:/, "the app shell points at another origin");
    assert.doesNotMatch(html, AD_NETWORK);
    assert.doesNotMatch(html, /google-adsense-account/);
    assert.doesNotMatch(html, /cloudflareinsights/);
  }
});

test("the app's first view counts as painted the moment it is drawn", () => {
  // A root that waits at opacity 0 and fades in is passed over by the
  // browser's paint timing: first contentful paint came late, or never.
  assert.doesNotMatch(read("off", "app/app.css"), /#app\s*\{[^}]*opacity\s*:\s*0/, "the app's root starts out transparent");
});

test("with a publisher id, ads appear on the guide pages and nowhere else", () => {
  for (const p of pages) {
    const html = read("on", p.rel);
    const units = html.match(/<ins class="adsbygoogle"[^>]*>/g) || [];
    if (carriesAds(on, p.id)) {
      assert.ok(html.includes(`pagead/js/adsbygoogle.js?client=${CLIENT}`), `${p.rel}: no ad script`);
      assert.ok(html.includes('src="/assets/ads.js"'), `${p.rel}: no ads.js`);
      assert.ok(units.length >= 2 && units.length <= 3, `${p.rel}: ${units.length} ad units`);
      for (const unit of units) {
        assert.ok(unit.includes(`data-ad-client="${CLIENT}"`), p.rel);
        const slot = (unit.match(/data-ad-slot="(\d+)"/) || [])[1];
        assert.ok(Object.values(SLOTS).includes(slot), `${p.rel}: unknown slot ${slot}`);
      }
      assert.equal(new Set(units).size, units.length, `${p.rel}: the same unit twice`);
      assert.match(html, /<button[^>]*data-consent[^>]*hidden/, `${p.rel}: no way back to the consent choices`);
      assert.match(html, /class="ad-label"/, `${p.rel}: ads are not labelled`);
    } else {
      assert.doesNotMatch(html, AD_NETWORK, p.rel);
      assert.match(csp(html), /default-src 'none'/, p.rel);
    }
  }
  for (const rel of ["404.html"]) assert.doesNotMatch(read("on", rel), AD_NETWORK, rel);
  assert.equal(read("on", "ads.txt"), "google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n");
  assert.ok(exists("on", "assets/ads.js"));
});

test("with a publisher id, every content page names the account, so ownership can be shown without ad code", () => {
  for (const which of ["on", "auto"]) {
    for (const p of pages) {
      const html = read(which, p.rel);
      assert.equal(html.split(ACCOUNT_TAG).length - 1, 1, `${p.rel}: the account tag is not there exactly once`);
      assert.ok(html.indexOf(ACCOUNT_TAG) < html.indexOf("</head>"), `${p.rel}: the account tag is outside the head`);
    }
    // the home page proves ownership and still loads nothing from an ad network
    assert.doesNotMatch(read(which, "index.html"), AD_NETWORK);
  }
});

test("a publisher id that is not one stops the build", async () => {
  for (const client of ["pub-3030905927579703", "ca-pub-123", "ca-pub-30309059275797030", " ca-pub-3030905927579703"]) {
    const dir = scratchSite();
    try {
      await assert.rejects(build(dir, { ...siteConfig, ads: { ...siteConfig.ads, client } }), /not an AdSense publisher id/, client);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("the site is configured with a well-formed publisher id, or with none", () => {
  assert.match(siteConfig.ads.client, /^(ca-pub-\d{16})?$/);
  for (const id of siteConfig.ads.pages) assert.ok(PAGES[id], `ads.pages lists "${id}", which is not a page`);
});

test("the first ad comes after the opening section, and ads are never back to back", () => {
  for (const p of pages.filter((x) => carriesAds(on, x.id))) {
    const html = read("on", p.rel);
    const prose = html.indexOf('<div class="prose">');
    const firstHeading = html.indexOf("<h2 id=", prose);
    const firstAd = html.indexOf('<aside class="ad"');
    assert.ok(prose > 0 && firstHeading > prose && firstAd > firstHeading, `${p.rel}: an ad above the opening section`);
    const between = html.split('<aside class="ad"').slice(1, -1);   // from one ad to the next
    for (const part of between) {
      assert.ok((part.match(/<(p|li)[ >]/g) || []).length >= 5, `${p.rel}: two ads with almost nothing between them`);
    }
  }
});

test("home, about, feedback and privacy never carry ads", () => {
  for (const id of ["home", "about", "feedback", "privacy"]) assert.equal(carriesAds(siteConfig, id), false, id);
  assert.equal(carriesAds(siteConfig, "app"), false);
});

test("a page that carries ads never opens a reader's highlights file", () => {
  for (const p of pages) {
    const html = read("on", p.rel);
    if (carriesAds(on, p.id)) {
      assert.doesNotMatch(html, /data-dropzone|data-pick|data-file/, `${p.rel} still has a file picker`);
      if (/class="cta-box"/.test(html)) assert.match(html, /data-droplink/, p.rel);
    } else if (p.id === "home") {
      assert.match(html, /data-dropzone/, p.rel);
    }
    // with ads off, the same guide pages take the file directly
    if (carriesAds(on, p.id) && /class="cta-box"/.test(read("off", p.rel))) assert.match(read("off", p.rel), /data-dropzone/, p.rel);
  }
});

test("with a publisher id but no unit ids, placement is left to Auto ads", () => {
  for (const p of pages) {
    const html = read("auto", p.rel);
    assert.doesNotMatch(html, /<ins class="adsbygoogle"/, p.rel);
    assert.equal(html.includes("adsbygoogle.js?client="), carriesAds(auto, p.id), p.rel);
  }
});

test("the privacy page says what is true for the build it is in", () => {
  for (const p of pages.filter((x) => x.id === "privacy")) {
    assert.doesNotMatch(read("off", p.rel), /adssettings\.google\.com/, p.rel);
    assert.match(read("on", p.rel), /adssettings\.google\.com/, p.rel);
    assert.match(read("on", p.rel), /policies\.google\.com\/technologies\/partner-sites/, p.rel);
    // the host's own security cookie is named in every language, with ads or without
    for (const which of ["off", "on", "auto"]) assert.match(read(which, p.rel), /cf_clearance/, p.rel);
  }
});

test("visits are counted on every page of the website and never in the app, as the privacy page says", () => {
  // The privacy page tells readers exactly this, in each language. If the
  // counter ever moves, that sentence has to move with it.
  const counter = "static.cloudflareinsights.com/beacon.min.js";
  const counted = Boolean(siteConfig.analytics.cloudflareToken);
  for (const which of ["off", "on", "auto"]) {
    for (const p of pages) assert.equal(read(which, p.rel).includes(counter), counted, `${which}: ${p.rel}`);
    assert.equal(read(which, "app/index.html").includes(counter), false, `${which}: the app`);
  }
});

test("every page says who makes Markwell, and links out without a tracking tag", () => {
  const { name, url, email } = siteConfig.operator;
  for (const p of pages) {
    const html = read("off", p.rel);
    const credit = (html.match(/<p class="foot-made">[\s\S]*?<\/p>/) || [""])[0];
    assert.ok(credit.includes(`<a href="${url}" target="_blank" rel="noopener">${name}</a>`), `${p.rel}: the footer does not credit ${name}`);
    assert.ok(html.includes(`© 2026 ${name} ·`), `${p.rel}: no copyright line`);
    if (p.id === "about" || p.id === "privacy") {
      const card = (html.match(/<address class="operator">[\s\S]*?<\/address>/) || [""])[0];
      assert.ok(card.includes(`<strong>${name}</strong>`), `${p.rel}: does not say who is responsible`);
      assert.ok(card.includes(`mailto:${email}`), `${p.rel}: no way to write to them`);
    }
    // A reader who follows a link away from here is not announced to the other site.
    for (const m of html.matchAll(/href="(https?:\/\/[^"]*)"/g)) {
      const target = new URL(decode(m[1]));
      if (target.origin === ORIGIN) continue;
      for (const key of target.searchParams.keys()) assert.doesNotMatch(key, /^utm_/, `${p.rel}: ${m[1]}`);
    }
  }
});

test("a reader can send feedback or a wish, from every page and in their own language", () => {
  const { email } = siteConfig.operator;
  const subjects = new Set();
  for (const p of pages) {
    const html = read("on", p.rel);
    const to = pagePath(p.locale, "feedback");
    const foot = html.slice(html.indexOf('<footer class="site-foot">'));
    assert.ok(foot.includes(`href="${to}"`), `${p.rel}: the footer does not lead to the feedback page`);
    const asks = !["about", "feedback", "privacy"].includes(p.id);
    assert.equal(html.includes('class="feedback-note"'), asks, p.rel);
    if (p.id !== "feedback") continue;
    const box = (html.match(/<div class="contact-box">[\s\S]*?<\/div>/) || [""])[0];
    const mails = Array.from(box.matchAll(/href="(mailto:[^"]*)"/g), (m) => new URL(decode(m[1])));
    assert.equal(mails.length, 2, `${p.rel}: not a wish and a report`);
    for (const mail of mails) {
      assert.equal(mail.pathname, email, p.rel);
      const subject = mail.searchParams.get("subject");
      assert.match(subject, /^\[Markwell\] \S/, p.rel);
      assert.match(mail.searchParams.get("body"), /\S\r\n/, `${p.rel}: no questions to answer`);
      subjects.add(subject);
    }
    // for readers whose browser has no mail program to open
    assert.ok(box.includes(`<strong>${email}</strong>`), `${p.rel}: the address cannot be read`);
    assert.ok(box.includes(`data-copy-text="${email}"`), `${p.rel}: the address cannot be copied`);
  }
  assert.equal(subjects.size, 2 * SITE_LOCALES.length);
});

test("structured data parses and describes the page it is on", () => {
  for (const p of pages) {
    const html = read("off", p.rel);
    const blocks = (html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || [])
      .map((b) => JSON.parse(b.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "")));
    assert.ok(blocks.length >= 1, `${p.rel}: no structured data`);
    for (const b of blocks) assert.equal(b["@context"], "https://schema.org", p.rel);
    const types = blocks.map((b) => b["@type"]);
    if (p.id === "home") {
      const app = blocks.find((b) => b["@type"] === "WebApplication");
      assert.ok(app, `${p.rel}: no WebApplication`);
      assert.equal(app.url, p.url);
      assert.equal(app.offers.price, "0");
    } else {
      const main = blocks.find((b) => b["@type"] === "Article" || b["@type"] === "WebPage");
      assert.ok(main, `${p.rel}: no Article or WebPage`);
      assert.equal(main.mainEntityOfPage, p.url);
      assert.ok(main.headline && main.description && main.dateModified, p.rel);
      assert.equal(main.inLanguage, p.locale);
      const crumbs = blocks.find((b) => b["@type"] === "BreadcrumbList");
      assert.equal(crumbs.itemListElement.at(-1).item, p.url);
    }
    const faq = blocks.find((b) => b["@type"] === "FAQPage");
    if (faq) {
      assert.ok(faq.mainEntity.length >= 2, `${p.rel}: a FAQ with ${faq.mainEntity.length} question`);
      for (const q of faq.mainEntity) {
        assert.ok(q.name && q.acceptedAnswer.text, p.rel);
        assert.ok(html.includes("<summary>"), `${p.rel}: FAQ data without a visible FAQ`);
      }
    }
    assert.ok(types.length === new Set(types).size, `${p.rel}: the same type twice`);
    // whoever a block names as author or publisher is the person in site.config.mjs
    for (const who of blocks.flatMap((b) => [b.author, b.publisher]).filter(Boolean)) {
      assert.deepEqual(who, { "@type": "Person", name: siteConfig.operator.name, url: siteConfig.operator.url }, p.rel);
    }
    assert.ok(blocks.some((b) => b.publisher), `${p.rel}: structured data names no publisher`);
  }
});

test("each page names itself, its language and its translations, and they agree", () => {
  const byUrl = new Map(pages.map((p) => [p.url, p]));
  const alternates = new Map();
  for (const p of pages) {
    const html = read("off", p.rel);
    assert.match(html, new RegExp(`<html lang="${p.locale}"`), p.rel);
    assert.equal((html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1], p.url, p.rel);
    assert.equal((html.match(/<meta property="og:url" content="([^"]*)"/) || [])[1], p.url, p.rel);
    const alts = new Map(Array.from(html.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g), (m) => [m[1], m[2]]));
    assert.equal(alts.get(p.locale), p.url, `${p.rel}: does not list itself`);
    assert.ok(alts.has("x-default"), `${p.rel}: no x-default`);
    alternates.set(p.url, alts);
    const image = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1] || "";
    assert.ok(image.startsWith(ORIGIN + "/img/og/"), p.rel);
    assert.ok(exists("off", image.slice(ORIGIN.length + 1)), `${p.rel}: ${image} does not exist`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p.rel}: not exactly one h1`);
  }
  for (const [url, alts] of alternates) {
    for (const [lang, href] of alts) {
      if (lang === "x-default") { assert.ok(byUrl.has(href), `${url}: x-default leads nowhere`); continue; }
      const other = byUrl.get(href);
      assert.ok(other, `${url}: ${lang} leads to ${href}, which is not a page`);
      assert.equal(other.locale, lang, `${url}: ${href} is not in ${lang}`);
      assert.equal(alternates.get(href).get(byUrl.get(url).locale), url, `${href} does not link back to ${url}`);
    }
  }
});

test("titles and descriptions are present and never repeated", () => {
  const seen = { title: new Map(), description: new Map() };
  for (const p of pages) {
    const html = read("off", p.rel);
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
    assert.ok(title.length >= 8, `${p.rel}: title "${title}"`);
    assert.ok(description.length >= 30, `${p.rel}: description "${description}"`);
    for (const [kind, value] of [["title", title], ["description", description]]) {
      assert.equal(seen[kind].get(value), undefined, `${p.rel} and ${seen[kind].get(value)} share a ${kind}`);
      seen[kind].set(value, p.rel);
    }
  }
});

test("the sitemap lists every page once, and robots.txt points to it", () => {
  const xml = read("off", "sitemap.xml");
  const locs = Array.from(xml.matchAll(/<loc>([^<]*)<\/loc>/g), (m) => m[1]);
  assert.deepEqual([...locs].sort(), pages.map((p) => p.url).sort());
  assert.match(read("off", "robots.txt"), new RegExp(`Sitemap: ${ORIGIN}/sitemap.xml`));
  assert.doesNotMatch(xml, /\/app\/|404/);
});
