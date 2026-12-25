/* Markwell site — the settings an owner changes; everything else is content
   (src/site/content/) or structure (src/app/site-map.js).

   After editing, run `node build.mjs` in web/ and commit the regenerated
   site/ folder. */

export default {
  /* Shown as "Updated" on guides and written to sitemap.xml. Bump it when
     the content of the pages changes, not on every build. */
  updated: "2026-12-25",

  /* Cloudflare Web Analytics (cookieless). Loaded on content pages only —
     the app at /app/ never loads anything from a third party. */
  analytics: { cloudflareToken: "e09aab7cf0844786b4474b12fbdbb3b8" },

  /* ---- Advertising (Google AdSense) -------------------------------------
     `client` is the publisher id ("ca-pub-" followed by 16 digits). While it
     is empty nothing ad-related is emitted: no script, no slots, no ads.txt,
     and every page keeps its strict Content-Security-Policy.

     With an id, the site is ready for AdSense: the ad script is on the pages
     listed in `pages`, /ads.txt names the account, and every content page
     carries the "google-adsense-account" meta tag, so the home page proves
     ownership without loading any ad code. What is left happens in AdSense:
       1. Sites → add the domain, verify it (meta tag or ads.txt), and ask
          for the review. No ad is served before the site is approved.
       2. Privacy & messaging → publish the European regulations message
          (Google's certified consent platform; required for visitors in the
          EEA, the UK and Switzerland) and the US state regulations message.
          They are delivered by the ad script; no code change here.
       3. Either leave `slots` empty and switch on Auto ads in AdSense, or
          create display units and paste their ids so ads appear only in the
          reserved places: `top` after a guide's opening section (never
          above the answer), `middle` halfway down, `end` after the article.
     The home pages and the app are never in `pages`, because that is where a
     reader's file is opened: a page that carries ads only links to the app
     and never reads a highlights file. About and Privacy stay free of ads
     too. */
  ads: {
    client: "ca-pub-3030905927579703",
    slots: { top: "", middle: "", end: "" },
    pages: ["kindle", "kobo", "notion", "obsidian", "anki", "notes", "readwise", "cards", "desktop"],
  },

  /* Search engine ownership tags (the content="" value of the meta tag each
     console gives you). Optional when the domain is verified through DNS. */
  verification: { google: "", bing: "" },

  /* Who makes and runs the site — credited in the footer and shown, with
     the contact address, on About and Privacy. */
  operator: {
    name: "Eric Tu",
    url: "https://github.com/ceparadise168",   // where the name links to
    email: "hi@markwell.page",                 // a contact address that may be published
  },

  support: { kofi: "https://ko-fi.com/erictu" },

  downloads: {
    mac: "https://github.com/ceparadise168/markwell/releases/latest/download/Markwell-macOS.dmg",
    windows: "https://github.com/ceparadise168/markwell/releases/latest/download/Markwell-Windows.zip",
    releases: "https://github.com/ceparadise168/markwell/releases/latest",
  },
};
