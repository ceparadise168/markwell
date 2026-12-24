/* Markwell web — runs before first paint, so a reader who pinned the dark
   (or light) theme never sees a flash of the other one. Kept as its own tiny
   classic script because the page's Content-Security-Policy allows no inline
   code at all. */
(function () {
  try {
    var s = JSON.parse(localStorage.getItem("markwell.settings") || "{}");
    if (s.theme === "light" || s.theme === "dark") document.documentElement.dataset.theme = s.theme;
  } catch (e) { /* storage unavailable: follow the system */ }
})();
