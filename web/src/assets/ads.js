/* Markwell site — advertising glue. This file is only published, and only
   loaded, when an AdSense publisher id is set in web/site.config.mjs, and
   only on the guide pages listed there. The app never loads it.

   It does two things: asks AdSense to fill each reserved slot, and shows
   the "Privacy and cookie settings" link once Google's consent platform is
   ready, so a visitor can change their choice at any time. */
(function () {
  var units = document.querySelectorAll("ins.adsbygoogle");
  for (var i = 0; i < units.length; i++) {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked: the page reads fine without */ }
  }
  var button = document.querySelector("[data-consent]");
  if (!button) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({ CONSENT_API_READY: function () { button.hidden = false; } });
  button.addEventListener("click", function () {
    window.googlefc.callbackQueue.push(window.googlefc.showRevocationMessage);
  });
})();
