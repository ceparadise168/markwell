/* Markwell site — advertising glue. This file is only published, and only
   loaded, when an AdSense publisher id is set in web/site.config.mjs, and
   only on the guide pages listed there. The app never loads it.

   It asks AdSense to fill each reserved place, folds the places away when
   an ad blocker stopped the ad script, and shows the "Privacy and cookie
   settings" link to visitors who were asked for their consent (the EEA,
   the UK and Switzerland), so they can change their choice at any time.
   Elsewhere the link would do nothing, so it stays hidden. The consent part
   follows Google's Privacy & Messaging JavaScript API:
   https://developers.google.com/funding-choices/fc-api-docs */
(function () {
  var units = document.querySelectorAll("ins.adsbygoogle");
  for (var i = 0; i < units.length; i++) {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked: the page reads fine without */ }
  }

  // An ad blocker leaves the reserved places empty: fold them away. A place
  // is only folded when the ad script shows no sign of life AND nothing has
  // touched that place, so a slow ad is never hidden by mistake.
  window.addEventListener("load", function () {
    var q = window.adsbygoogle;
    if (q && (q.loaded === true || q.push !== Array.prototype.push)) return;
    for (var i = 0; i < units.length; i++) {
      var ins = units[i];
      if (ins.hasAttribute("data-adsbygoogle-status") || ins.childElementCount) continue;
      if (ins.parentNode) ins.parentNode.classList.add("ad-empty");
    }
  });

  var button = document.querySelector("[data-consent]");
  if (!button) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({
    CONSENT_API_READY: function () {
      if (typeof window.__tcfapi !== "function") return;
      window.__tcfapi("addEventListener", 2, function (data, ok) {
        if (ok && data && data.gdprApplies) button.hidden = false;
      });
    },
  });
  button.addEventListener("click", function () {
    var fc = window.googlefc;
    if (fc && typeof fc.showRevocationMessage === "function") fc.showRevocationMessage();
  });
})();
