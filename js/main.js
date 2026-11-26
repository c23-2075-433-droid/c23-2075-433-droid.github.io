/* Site-wide behaviour: mobile menu, active navigation, scroll reveals, copy email. */
(function () {
  "use strict";

  var mqDesktop = window.matchMedia("(min-width: 56.25em)");

  /* Mobile menu ---------------------------------------------------------- */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("site-nav");

  function setMenu(open, returnFocus) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      nav.setAttribute("data-open", "");
      var first = nav.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else {
      nav.removeAttribute("data-open");
      if (returnFocus) menuBtn.focus();
    }
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && !mqDesktop.matches) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") setMenu(false, true);
    });
    document.addEventListener("click", function (e) {
      if (menuBtn.getAttribute("aria-expanded") === "true" && !e.target.closest("[data-header]")) setMenu(false);
    });
    var onBreakpoint = function (e) { if (e.matches) setMenu(false); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onBreakpoint);
    else if (mqDesktop.addListener) mqDesktop.addListener(onBreakpoint);
  }

  /* Active section in navigation and in case-study contents ------------- */
  function trackActive(selector) {
    var links = Array.prototype.slice.call(document.querySelectorAll(selector))
      .filter(function (a) { return (a.getAttribute("href") || "").charAt(0) === "#"; });
    var sections = links
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);
    if (!sections.length) return;

    function markActive() {
      var line = window.innerHeight * 0.35;
      var current = sections[0];
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s; });
      // At the very bottom, the last section is active even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
      links.forEach(function (a) {
        if (current && a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { markActive(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", markActive);
    markActive();
  }
  trackActive("[data-nav-link]");
  trackActive("[data-toc-link]");

  /* Scroll reveals ------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }
  // Anything targeted by a link (e.g. #contact) is shown immediately.
  window.addEventListener("hashchange", function () {
    var t = document.getElementById(location.hash.slice(1));
    if (t) t.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-visible"); });
  });

  /* Copy email ----------------------------------------------------------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var status = btn.parentElement.querySelector("[data-copy-status]");
    var timer;
    function report(msg) {
      if (!status) return;
      status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(function () { status.textContent = ""; }, 4000);
    }
    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { report("Email copied to clipboard."); },
          function () { report(fallbackCopy(text) ? "Email copied to clipboard." : "Couldn't copy — please select the address above."); }
        );
      } else {
        report(fallbackCopy(text) ? "Email copied to clipboard." : "Couldn't copy — please select the address above.");
      }
    });
  });
})();
