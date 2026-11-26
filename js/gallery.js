/* Screenshot galleries: view filter (admin/user), fullscreen lightbox with
   previous/next, counter, thumbnails, keyboard (←/→/Home/End/Esc) and swipe. */
(function () {
  "use strict";
  var galleries = document.querySelectorAll("[data-gallery]");
  if (!galleries.length) return;

  /* View filter ----------------------------------------------------------- */
  galleries.forEach(function (g) {
    var buttons = g.querySelectorAll("[data-filter]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var view = btn.getAttribute("data-filter");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        g.querySelectorAll("[data-view]").forEach(function (li) {
          li.hidden = view !== "all" && li.getAttribute("data-view") !== view;
        });
      });
    });
  });

  /* Lightbox -------------------------------------------------------------- */
  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Screenshot viewer");
  dialog.innerHTML =
    '<div class="lightbox__top">' +
      '<p class="lightbox__counter mono" aria-live="polite"></p>' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close viewer">' +
        '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      "</button>" +
    "</div>" +
    '<figure class="lightbox__stage">' +
      '<img class="lightbox__img" alt="" width="1600" height="1000">' +
      '<figcaption class="lightbox__caption"></figcaption>' +
    "</figure>" +
    '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous screenshot">' +
      '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' +
    "</button>" +
    '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next screenshot">' +
      '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>' +
    "</button>" +
    '<ul class="lightbox__thumbs" role="list" aria-label="All screenshots"></ul>';
  document.body.appendChild(dialog);

  var img = dialog.querySelector(".lightbox__img");
  var caption = dialog.querySelector(".lightbox__caption");
  var counter = dialog.querySelector(".lightbox__counter");
  var thumbs = dialog.querySelector(".lightbox__thumbs");
  var items = [];
  var index = 0;
  var opener = null;

  function visibleItems(gallery) {
    return Array.prototype.slice.call(gallery.querySelectorAll("[data-full]"))
      .filter(function (b) { return !b.closest("[hidden]"); });
  }

  function show(i) {
    index = (i + items.length) % items.length;
    var b = items[index];
    var thumbImg = b.querySelector("img");
    dialog.classList.add("is-switching");
    img.onload = function () { dialog.classList.remove("is-switching"); };
    img.src = b.getAttribute("data-full");
    img.width = Number(b.getAttribute("data-w")) || 1600;
    img.height = Number(b.getAttribute("data-h")) || 1000;
    img.alt = thumbImg ? thumbImg.alt : "";
    caption.textContent = b.getAttribute("data-caption") || "";
    counter.textContent = (index + 1) + " / " + items.length;
    thumbs.querySelectorAll("button").forEach(function (t, k) {
      t.setAttribute("aria-current", k === index ? "true" : "false");
      if (k === index && t.scrollIntoView) t.scrollIntoView({ block: "nearest", inline: "center" });
    });
    var single = items.length < 2;
    dialog.querySelector(".lightbox__prev").hidden = single;
    dialog.querySelector(".lightbox__next").hidden = single;
    // Preload neighbours
    [index + 1, index - 1].forEach(function (n) {
      var nb = items[(n + items.length) % items.length];
      if (nb) { var p = new Image(); p.src = nb.getAttribute("data-full"); }
    });
  }

  function buildThumbs() {
    thumbs.innerHTML = "";
    items.forEach(function (b, k) {
      var li = document.createElement("li");
      var t = document.createElement("button");
      t.type = "button";
      t.className = "lightbox__thumb";
      t.setAttribute("aria-label", "Show screenshot " + (k + 1) + ": " + (b.getAttribute("data-caption") || ""));
      var ti = document.createElement("img");
      ti.src = b.querySelector("img").getAttribute("src");
      ti.alt = "";
      ti.width = 96; ti.height = 60;
      t.appendChild(ti);
      t.addEventListener("click", function () { show(k); });
      li.appendChild(t);
      thumbs.appendChild(li);
    });
    thumbs.hidden = items.length < 2;
  }

  function open(gallery, button) {
    items = visibleItems(gallery);
    opener = button;
    buildThumbs();
    show(items.indexOf(button));
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.classList.add("has-lightbox");
    dialog.querySelector(".lightbox__close").focus();
  }

  function close() {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  }

  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("has-lightbox");
    img.removeAttribute("src");
    if (opener) opener.focus();
  });

  galleries.forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("[data-full]");
      if (b) open(g, b);
    });
  });

  dialog.querySelector(".lightbox__close").addEventListener("click", close);
  dialog.querySelector(".lightbox__prev").addEventListener("click", function () { show(index - 1); });
  dialog.querySelector(".lightbox__next").addEventListener("click", function () { show(index + 1); });
  // Click on the backdrop (outside the image) closes.
  dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });

  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); }
    else if (e.key === "End") { e.preventDefault(); show(items.length - 1); }
    else if (e.key === "Escape" && typeof dialog.showModal !== "function") close();
  });

  // Swipe on touch screens
  var startX = null, startY = null;
  var stage = dialog.querySelector(".lightbox__stage");
  stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { startX = e.clientX; startY = e.clientY; } });
  stage.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    startX = startY = null;
  });
  stage.addEventListener("pointercancel", function () { startX = startY = null; });
})();
