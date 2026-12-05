/* =====================================================================
   FRBONPLAN — Script commun (index.html, concours.html)
   Menu mobile, copie des codes, apparition au scroll, compteur concours,
   enregistrement de l'application (service worker).
   ===================================================================== */

(function () {
  "use strict";

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "✕" : "☰";
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰";
      });
    });
  }

  /* ---------- Petit message de confirmation ---------- */
  var toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.setAttribute("role", "status");
  document.body.appendChild(toastEl);
  var toastTimer;
  window.showToast = function (msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  };

  /* ---------- Copie des codes promo ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); resolve(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.getAttribute("data-copy");
      copyText(code).then(function () {
        var old = btn.textContent;
        btn.textContent = "Copié ✓";
        btn.classList.add("done");
        showToast("Code " + code + " copié");
        setTimeout(function () { btn.textContent = old; btn.classList.remove("done"); }, 1800);
      }).catch(function () { showToast("Copie impossible, notez : " + code); });
    });
  });

  /* ---------- Apparition au scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Compteur concours (lit concours-config.js) ---------- */
  window.fillContestProgress = function () {
    if (typeof currentMembers === "undefined" || typeof targetMembers === "undefined") return;
    var pct = Math.max(0, Math.min(100, Math.round((currentMembers / targetMembers) * 100)));
    var left = Math.max(0, targetMembers - currentMembers);
    var fmt = function (n) { return Number(n).toLocaleString("fr-FR"); };
    document.querySelectorAll("[data-members]").forEach(function (el) { el.textContent = fmt(currentMembers); });
    document.querySelectorAll("[data-target]").forEach(function (el) { el.textContent = fmt(targetMembers); });
    document.querySelectorAll("[data-left]").forEach(function (el) { el.textContent = fmt(left); });
    document.querySelectorAll("[data-pct]").forEach(function (el) { el.textContent = pct + " %"; });
    var fills = document.querySelectorAll(".progress-fill");
    requestAnimationFrame(function () {
      setTimeout(function () { fills.forEach(function (f) { f.style.width = pct + "%"; }); }, 150);
    });
    document.querySelectorAll(".progress-track").forEach(function (t) {
      t.setAttribute("role", "progressbar");
      t.setAttribute("aria-valuemin", "0");
      t.setAttribute("aria-valuemax", String(targetMembers));
      t.setAttribute("aria-valuenow", String(currentMembers));
    });
  };

  /* ---------- Liens Telegram / TikTok depuis la config ---------- */
  window.applyConfigLinks = function () {
    if (typeof telegramDM !== "undefined") {
      document.querySelectorAll("[data-link='dm']").forEach(function (a) { a.href = telegramDM; });
    }
    if (typeof telegramChannel !== "undefined") {
      document.querySelectorAll("[data-link='channel']").forEach(function (a) { a.href = telegramChannel; });
    }
    if (typeof tiktokProfile !== "undefined") {
      document.querySelectorAll("[data-link='tiktok']").forEach(function (a) { a.href = tiktokProfile; });
    }
  };

  /* ---------- Année du pied de page ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Application (service worker) ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
