// ===============================
// Kamog Artistry (U) Ltd — script.js
// Site-wide script (safe checks included)
// Fixes:
// - Loader blocking mobile portfolio (hide early + only if loader exists)
// - Pause other videos when one plays
// - Performance helpers (no video preload, gallery load-more)
// - Portfolio filter, lightbox, testimonials, blog actions
// ===============================

/* ===============================
   LOADER (FIXED)
   - Only runs if #loader exists
   - Hides on DOMContentLoaded (not waiting for images/videos)
   - Safety timeout
=============================== */
(function () {
  const loader = document.getElementById("loader");
  if (!loader) return; // critical: do nothing on pages without loader

  const hide = () => loader.classList.add("hidden");

  document.addEventListener("DOMContentLoaded", hide);
  setTimeout(hide, 2000);
  window.addEventListener("load", hide);
})();

/* ===============================
   MOBILE NAV
   - Global menu open/close
   - MVP submenu open/close
=============================== */
function toggleMenu() {
  const nav = document.getElementById("navLinks");
  const btn = document.getElementById("menuBtn");
  if (!nav) return;

  const isOpen = nav.classList.toggle("show");

  if (btn) {
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    btn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const mvpHeader = document.querySelector(".header--mvp");
  const nav = document.getElementById("navLinks");
  const menuBtn = document.getElementById("menuBtn");

  if (mvpHeader) {
    const dropdownParents = mvpHeader.querySelectorAll(".has-dropdown");

    dropdownParents.forEach((item) => {
      const link = item.querySelector(":scope > a");
      if (!link) return;

      link.addEventListener("click", (e) => {
        if (window.innerWidth > 1024) return;

        e.preventDefault();

        const isOpen = item.classList.contains("open");

        dropdownParents.forEach((other) => {
          if (other !== item) {
            other.classList.remove("open");
            const otherLink = other.querySelector(":scope > a");
            if (otherLink) otherLink.setAttribute("aria-expanded", "false");
          }
        });

        item.classList.toggle("open", !isOpen);
        link.setAttribute("aria-expanded", (!isOpen).toString());
      });
    });
  }

  window.addEventListener("click", (e) => {
    const nav = document.getElementById("navLinks");
    if (!nav || !nav.classList.contains("show")) return;

    const clickedInsideNav = e.target.closest(".nav");
    if (!clickedInsideNav) {
      nav.classList.remove("show");
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      }

      document.querySelectorAll(".header--mvp .has-dropdown.open").forEach((item) => {
        item.classList.remove("open");
        const link = item.querySelector(":scope > a");
        if (link) link.setAttribute("aria-expanded", "false");
      });
      return;
    }

    const clickedLink = e.target.closest("#navLinks a");
    if (!clickedLink) return;

    const isMvpDropdownParent =
      clickedLink.closest(".header--mvp .has-dropdown") && window.innerWidth <= 1024;

    if (!isMvpDropdownParent) {
      nav.classList.remove("show");
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      }

      document.querySelectorAll(".header--mvp .has-dropdown.open").forEach((item) => {
        item.classList.remove("open");
        const link = item.querySelector(":scope > a");
        if (link) link.setAttribute("aria-expanded", "false");
      });
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      const nav = document.getElementById("navLinks");
      if (nav) nav.classList.remove("show");

      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      }

      document.querySelectorAll(".header--mvp .has-dropdown.open").forEach((item) => {
        item.classList.remove("open");
        const link = item.querySelector(":scope > a");
        if (link) link.setAttribute("aria-expanded", "false");
      });
    }
  });
});

/* ===============================
   PORTFOLIO FILTER
=============================== */
function filterPortfolio(category) {
  document.querySelectorAll(".portfolio-item").forEach((item) => {
    item.style.display =
      category === "all" || item.classList.contains(category) ? "block" : "none";
  });
}

/* ===============================
   LIGHTBOX
=============================== */
function openLightbox(el) {
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  if (!lightbox || !img) return;

  const selected = el.querySelector("img");
  if (!selected) return;

  lightbox.style.display = "flex";
  img.src = selected.src;
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  if (lightbox) lightbox.style.display = "none";
}

/* ===============================
   TESTIMONIALS (SAFE GLOBALS)
=============================== */
window.KA_TESTIMONIALS = window.KA_TESTIMONIALS || [
  { text: "Kamog Artistry elevated our brand presence beyond expectations.", author: "— Client" },
  { text: "Their creativity and professionalism stand out.", author: "— Client" },
  { text: "From print to branding, the quality is outstanding.", author: "— Client" }
];

window.KA_T_INDEX = window.KA_T_INDEX || 0;

function showTestimonial() {
  const t = document.getElementById("testimonialText");
  const a = document.getElementById("testimonialAuthor");
  if (!t || !a) return;

  const data = window.KA_TESTIMONIALS[window.KA_T_INDEX];
  t.innerText = data.text;
  a.innerText = data.author;
}

function nextTestimonial() {
  window.KA_T_INDEX = (window.KA_T_INDEX + 1) % window.KA_TESTIMONIALS.length;
  showTestimonial();
}

function prevTestimonial() {
  window.KA_T_INDEX =
    (window.KA_T_INDEX - 1 + window.KA_TESTIMONIALS.length) % window.KA_TESTIMONIALS.length;
  showTestimonial();
}

window.addEventListener("load", () => {
  if (document.getElementById("testimonialText")) {
    showTestimonial();
    setInterval(nextTestimonial, 5000);
  }
});

/* ===============================
   BLOG / ARTICLE ACTIONS
=============================== */
function copyLink() {
  if (!navigator.clipboard) {
    alert("Clipboard not supported in this browser.");
    return;
  }

  navigator.clipboard
    .writeText(window.location.href)
    .then(() => alert("Link copied!"))
    .catch(() => alert("Failed to copy link."));
}

function shareArticle() {
  if (navigator.share) {
    navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
  } else {
    copyLink();
    alert("Sharing not supported here — link copied instead.");
  }
}

function likeArticle() {
  const key = "likes_" + window.location.search;
  let count = parseInt(localStorage.getItem(key) || "0", 10);
  count += 1;
  localStorage.setItem(key, count);

  const el = document.getElementById("likeCount");
  if (el) el.innerText = count;
}

window.addEventListener("load", () => {
  const el = document.getElementById("likeCount");
  if (el) {
    const key = "likes_" + window.location.search;
    el.innerText = localStorage.getItem(key) || "0";
  }
});

/* ===============================
   VIDEO FIX: Pause other videos when one starts
=============================== */
document.addEventListener(
  "play",
  (e) => {
    const target = e.target;
    if (!(target instanceof HTMLVideoElement)) return;

    document.querySelectorAll("video").forEach((v) => {
      if (v !== target) v.pause();
    });
  },
  true
);

/* ===============================
   PERFORMANCE HELPERS (GLOBAL)
   - Force no-preload on videos (reduces mobile blocking)
   - Universal lazy/async images (safety)
   - Optional true lazy-video if you use data-src on <source>
   - Auto "Load more" for big galleries (.portfolio-preview)
=============================== */
(function () {
  // Image safety net
  document.querySelectorAll("img").forEach((img) => {
    if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
    if (!img.hasAttribute("decoding")) img.setAttribute("decoding", "async");
  });

  // Make videos not preload (big win)
  document.querySelectorAll("video").forEach((v) => {
    v.setAttribute("preload", "none");
    if (!v.hasAttribute("playsinline")) v.setAttribute("playsinline", "");
    // If you want ALL videos muted by default, uncomment:
    // if (!v.hasAttribute("muted")) v.setAttribute("muted", "");
  });

  // Optional true lazy-video loading (only works if you change src -> data-src)
  const canIO = "IntersectionObserver" in window;
  if (canIO) {
    const vids = Array.from(document.querySelectorAll("video"));
    if (vids.length) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const v = entry.target;
            const sources = v.querySelectorAll("source");
            let changed = false;

            sources.forEach((s) => {
              const ds = s.getAttribute("data-src");
              if (ds && !s.getAttribute("src")) {
                s.setAttribute("src", ds);
                changed = true;
              }
            });

            if (changed) v.load();
            obs.unobserve(v);
          });
        },
        { rootMargin: "300px 0px" }
      );

      vids.forEach((v) => io.observe(v));
    }
  }

  // Gallery: auto "Load more" for big case-study grids
  const previews = Array.from(document.querySelectorAll(".portfolio-preview"));
  if (previews.length > 20) {
    const SHOW_FIRST = 20;

    previews.forEach((el, i) => {
      if (i >= SHOW_FIRST) el.style.display = "none";
    });

    const grid = previews[0].closest(".grid") || previews[0].parentElement;
    if (grid) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary";
      btn.style.margin = "18px auto 0";
      btn.style.display = "block";
      btn.textContent = `Load more (${previews.length - SHOW_FIRST})`;

      btn.addEventListener("click", () => {
        previews.forEach((el) => (el.style.display = ""));
        btn.remove();
      });

      grid.insertAdjacentElement("afterend", btn);
    }
  }
})();


/* KA FESTIVE GLOBAL LOADER — seasonal, additive and deferred; does not touch existing UI. */
;(() => {
  'use strict';
  if (window.__kaFestiveLoaderQueued || window.__kaFestiveControllerStarted) return;
  const override = new URLSearchParams(location.search).get('ka-festive');
  if (override === 'off') return;
  if (/^\/(?:admin|api|payments|checkout|track-order)(?:\/|$)/.test(location.pathname) ||
      /^\/marketplace\/(?:checkout|cart|orders|payment)(?:\/|$)/.test(location.pathname)) return;
  if (override !== 'on' && override !== 'all') {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Kampala', month: 'numeric', day: 'numeric'
      }).formatToParts(new Date());
      const month = Number(parts.find(p => p.type === 'month')?.value);
      const day = Number(parts.find(p => p.type === 'day')?.value);
      if (!(month === 12 || (month === 1 && day <= 5))) return;
    } catch (_) { return; }
  }
  window.__kaFestiveLoaderQueued = true;
  function mountController() {
    if (document.querySelector('script[data-ka-festive-controller]')) return;
    if (!document.querySelector('#global-header a.brand, header.header nav img.logo')) return;
    const script = document.createElement('script');
    script.src = '/assets/js/ka-festive.js';
    script.async = true;
    script.dataset.kaFestiveController = '';
    document.head.appendChild(script);
  }
  function schedule() {
    if ('requestIdleCallback' in window) requestIdleCallback(mountController, { timeout: 1800 });
    else setTimeout(mountController, 400);
  }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
