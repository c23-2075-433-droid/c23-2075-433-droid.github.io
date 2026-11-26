/* Theme toggle. The initial theme is set by a small inline script in <head>
   (before CSS loads) so the wrong theme never flashes. */
(function () {
  "use strict";
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function stored() {
    try { var t = localStorage.getItem("theme"); return t === "light" || t === "dark" ? t : null; }
    catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var next = theme === "dark" ? "light" : "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", "Switch to " + next + " theme");
    });
  }

  apply(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-theme-toggle]");
    if (!btn) return;
    var theme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(theme);
    try { localStorage.setItem("theme", theme); } catch (e) { /* storage unavailable: theme still applies for this page */ }
  });

  // Follow the system setting until the visitor makes an explicit choice.
  if (media) {
    var onChange = function (e) { if (!stored()) apply(e.matches ? "dark" : "light"); };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  // Enable colour transitions only after the first paint.
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { root.classList.add("theme-ready"); });
  });
})();
