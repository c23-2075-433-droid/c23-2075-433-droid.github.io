/* Experience timeline: expandable months and a progress line that follows scrolling. */
(function () {
  "use strict";
  var timeline = document.querySelector("[data-timeline]");
  if (!timeline) return;

  var items = Array.prototype.slice.call(timeline.querySelectorAll("[data-timeline-item]"));

  timeline.addEventListener("click", function (e) {
    var btn = e.target.closest(".timeline__toggle");
    if (!btn) return;
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    var open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    if (panel) panel.hidden = open;
    update();
  });

  function update() {
    var vh = window.innerHeight;
    var line = vh * 0.55;
    var rect = timeline.getBoundingClientRect();
    var progress = rect.height ? (line - rect.top) / rect.height : 0;
    progress = Math.max(0, Math.min(1, progress));
    timeline.style.setProperty("--progress", progress.toFixed(3));

    var activeIndex = -1;
    items.forEach(function (item, i) { if (item.getBoundingClientRect().top <= line) activeIndex = i; });
    items.forEach(function (item, i) {
      item.classList.toggle("is-active", i === activeIndex);
      item.classList.toggle("is-past", i < activeIndex);
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
