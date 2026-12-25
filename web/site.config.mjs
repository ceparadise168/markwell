/* Markwell site — the settings an owner changes; everything else is content
   (src/site/content/) or structure (src/app/site-map.js).

   After editing, run `node build.mjs` in web/ and commit the regenerated
   site/ folder. */

export default {
  /* Shown as "Updated" on guides and written to sitemap.xml. Bump it when
     the content of the pages changes, not on every build. */
  updated: "2026-12-24",

  /* Cloudflare Web Analytics (cookieless). Loaded on content pages only —
     the app at /app/ never loads anything from a third party. */
  analytics: { cloudflareToken: "e09aab7cf0844786b4474b12fbdbb3b8" },

  /* ---- Advertising (Google AdSense) -------------------------------------
     Nothing ad-related is emitted while `client` is empty: no script, no
     slots, no ads.txt, and every page keeps its strict Content-Security-Policy.

     To turn ads on:
       1. Get the site approved in AdSense and paste the publisher id below
          ("ca-pub-" followed by 16 digits).
       2. In AdSense → Privacy & messaging, publish the European regulations
          message (Google's certified consent platform; required for visitors
          in the EEA, the UK and Switzerland) and the US state regulations
          message. They are delivered by the ad script; no code change here.
       3. Either leave `slots` empty and switch on Auto ads in AdSense, or
          create display units and paste their ids so ads appear only in the
          reserved places: `top` after a guide's opening section (never
          above the answer), `middle` halfway down, `end` after the article.
     Ads appear on the pages listed in `pages`. The home pages and the app
     are never included, because that is where a reader's file is opened:
     a page that carries ads only links to the app and never reads a file.
     About and Privacy (the legal notices) stay free of ads too. */
  ads: {
    client: "",
    slots: { top: "", middle: "", end: "" },
    pages: ["kindle", "kobo", "tolino", "notion", "obsidian", "anki", "notes", "readwise", "cards", "desktop"],
  },

  /* Search engine ownership tags (the content="" value of the meta tag each
     console gives you). Optional when the domain is verified through DNS. */
  verification: { google: "", bing: "" },

  /* Who makes and runs the site — credited in the footer, shown on About and
     Privacy, and required by law for the German pages (Impressum, § 5 DDG)
     once `address` is filled in. */
  operator: {
    name: "Eric Tu",
    url: "https://github.com/ceparadise168",   // where the name links to
    address: "",          // full postal address, lines separated by "\n"
    email: "hi@markwell.page",   // a contact address that may be published
    representative: "",   // the person responsible for the content
  },

  support: { kofi: "https://ko-fi.com/erictu" },

  downloads: {
    mac: "https://github.com/ceparadise168/markwell/releases/latest/download/Markwell-macOS.dmg",
    windows: "https://github.com/ceparadise168/markwell/releases/latest/download/Markwell-Windows.zip",
    releases: "https://github.com/ceparadise168/markwell/releases/latest",
  },
};
