/* ============================================================
   sahelalsabouni.com — interactions
   Theme toggle · mobile nav · scroll reveal · active link · year
   ============================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "sahel-theme";

  /* ---------- theme ---------- */
  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    var btn = document.getElementById("themeToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.setAttribute("aria-label", theme === "dark" ? "الوضع النهاري" : "الوضع الليلي");
      btn.setAttribute("title", theme === "dark" ? "الوضع النهاري" : "الوضع الليلي");
    }
  }

  function storedTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }

  function preferredTheme() {
    var saved = storedTheme();
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  applyTheme(preferredTheme());

  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  /* ---------- header shadow ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, index) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Math.min(index * 70, 280);
        setTimeout(function () { el.classList.add("is-visible"); }, delay);
        revealObserver.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- active nav link ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- photo lightbox ---------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll("a[data-lightbox]"));
  if (!triggers.length) return;

  var isRTL = String(document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
  var labels = isRTL
    ? { viewer: "عارض الصور", close: "إغلاق", prev: "السابق", next: "التالي" }
    : { viewer: "Image viewer", close: "Close", prev: "Previous", next: "Next" };

  var lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", labels.viewer);
  lightbox.innerHTML =
    '<button class="lightbox-btn lightbox-close" type="button" aria-label="' + labels.close + '">×</button>' +
    '<button class="lightbox-btn lightbox-prev" type="button" aria-label="' + labels.prev + '">‹</button>' +
    '<button class="lightbox-btn lightbox-next" type="button" aria-label="' + labels.next + '">›</button>' +
    '<figure class="lightbox-figure"><img alt=""><figcaption class="lightbox-count"></figcaption></figure>';
  document.body.appendChild(lightbox);

  var lightboxImg = lightbox.querySelector("img");
  var lightboxCount = lightbox.querySelector(".lightbox-count");
  var closeBtn = lightbox.querySelector(".lightbox-close");
  var prevBtn = lightbox.querySelector(".lightbox-prev");
  var nextBtn = lightbox.querySelector(".lightbox-next");
  var lastFocused = null;
  var current = 0;

  function show(index) {
    current = (index + triggers.length) % triggers.length;
    var trigger = triggers[current];
    var img = trigger.querySelector("img");
    lightboxImg.src = trigger.getAttribute("href");
    lightboxImg.alt = img ? img.alt : "";
    lightboxCount.textContent = (current + 1) + " / " + triggers.length;
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    show(index);
    lightbox.classList.add("is-open");
    document.body.classList.add("is-locked");
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function step(delta) {
    show(current + delta);
  }

  triggers.forEach(function (trigger, index) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      openLightbox(index);
    });
  });

  function bindControl(button, handler) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      handler();
    });
  }

  bindControl(closeBtn, closeLightbox);
  bindControl(prevBtn, function () { step(-1); });
  bindControl(nextBtn, function () { step(1); });

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  /* swipe left / right on phones */
  var touchStartX = 0;
  var touchStartY = 0;
  var touchOnControl = false;

  lightbox.addEventListener("touchstart", function (event) {
    var touch = event.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchOnControl = Boolean(event.target.closest(".lightbox-btn"));
  }, { passive: true });

  lightbox.addEventListener("touchend", function (event) {
    if (touchOnControl || !lightbox.classList.contains("is-open")) return;
    var touch = event.changedTouches[0];
    var dx = touch.clientX - touchStartX;
    var dy = touch.clientY - touchStartY;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") step(isRTL ? -1 : 1);
    if (event.key === "ArrowLeft") step(isRTL ? 1 : -1);
  });
})();
