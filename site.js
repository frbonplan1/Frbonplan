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
  window.showToast = function (msg, linkUrl, linkLabel) {
    toastEl.textContent = msg;
    if (linkUrl) {
      var a = document.createElement("a");
      a.href = linkUrl; a.target = "_blank"; a.rel = "noopener";
      a.className = "toast-link"; a.textContent = linkLabel || "Ouvrir";
      toastEl.appendChild(a);
    }
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, linkUrl ? 6000 : 2200);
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
        showToast("Code " + code + " copié ✓ Colle-le au paiement sur Hacoo", "https://www.hacoo.pl/@frbonplan", "Ouvrir Hacoo →");
        track("copie_code", { code: code });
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

  /* ---------- Compteur concours ----------
     1) affiche tout de suite la valeur de secours (currentMembers dans concours-config.js)
     2) puis lit membres.json, mis à jour automatiquement par GitHub toutes les 30 min */
  var fmtNum = function (n) { return Number(n).toLocaleString("fr-FR"); };
  window.liveMembers = null;

  window.fillContestProgress = function (m) {
    if (typeof targetMembers === "undefined") return;
    var members = typeof m === "number" ? m : (typeof currentMembers !== "undefined" ? currentMembers : 0);
    var pct = Math.max(0, Math.min(100, Math.round((members / targetMembers) * 100)));
    var left = Math.max(0, targetMembers - members);
    document.querySelectorAll("[data-members]").forEach(function (el) { el.textContent = fmtNum(members); });
    document.querySelectorAll("[data-target]").forEach(function (el) { el.textContent = fmtNum(targetMembers); });
    document.querySelectorAll("[data-left]").forEach(function (el) { el.textContent = fmtNum(left); });
    document.querySelectorAll("[data-pct]").forEach(function (el) { el.textContent = pct + " %"; });
    document.querySelectorAll("[data-left-wrap]").forEach(function (el) {
      if (left === 0) el.textContent = "Objectif atteint 🎉 tirage imminent";
    });
    var fills = document.querySelectorAll(".progress-fill");
    requestAnimationFrame(function () {
      setTimeout(function () { fills.forEach(function (f) { f.style.width = pct + "%"; }); }, 150);
    });
    document.querySelectorAll(".progress-track").forEach(function (t) {
      t.setAttribute("role", "progressbar");
      t.setAttribute("aria-valuemin", "0");
      t.setAttribute("aria-valuemax", String(targetMembers));
      t.setAttribute("aria-valuenow", String(members));
    });
  };

  function applyMembers(n, when) {
    if (typeof n !== "number" || n <= 0) return;
    var base = typeof currentMembers !== "undefined" ? currentMembers : 0;
    if (n < base || (window.liveMembers && n < window.liveMembers)) return; // jamais en dessous
    window.liveMembers = n;
    window.fillContestProgress(n);
    document.querySelectorAll("[data-live]").forEach(function (el) {
      el.hidden = false;
      if (when && !isNaN(when)) {
        el.title = "Mis à jour le " + when.toLocaleDateString("fr-FR") + " à " + when.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      }
    });
  }
  function parseTelegram(html) {
    var m = /tgme_page_extra">\s*([0-9][0-9\s\u00a0\u202f,.]*)\s*(subscribers|members|abonnés|membres)/i.exec(html || "");
    return m ? parseInt(m[1].replace(/\D/g, ""), 10) : 0;
  }
  function timeoutFetch(url, ms) {
    var ctrl = window.AbortController ? new AbortController() : null;
    if (ctrl) setTimeout(function () { ctrl.abort(); }, ms);
    return fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
  }
  window.loadLiveMembers = function () {
    if (!window.fetch) return;
    // 1) fichier membres.json (robot GitHub, s'il est installé)
    timeoutFetch("membres.json?t=" + Date.now(), 6000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) applyMembers(d.members, d.updated ? new Date(d.updated) : null); })
      .catch(function () {});
    // 2) page publique du canal Telegram, lue en direct
    var page = "https://t.me/" + (typeof telegramChannel !== "undefined" ? telegramChannel.split("/").pop() : "promohacoo");
    var relays = [
      "https://api.allorigins.win/raw?url=" + encodeURIComponent(page) + "&t=" + Date.now(),
      "https://api.codetabs.com/v1/proxy/?quest=" + encodeURIComponent(page)
    ];
    (function next(i) {
      if (i >= relays.length) return;
      timeoutFetch(relays[i], 8000)
        .then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (html) { var n = parseTelegram(html); if (n) applyMembers(n, new Date()); else next(i + 1); })
        .catch(function () { next(i + 1); });
    })(0);
  };

  window.startLiveMembers = function () {
    window.fillContestProgress();
    window.loadLiveMembers();
    setInterval(window.loadLiveMembers, 5 * 60 * 1000);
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

  /* ---------- Mesure des clics (Google Analytics) ---------- */
  function track(name, params) { try { if (window.gtag) gtag("event", name, params || {}); } catch (e) {} }
  window.track = track;
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.href;
    if (h.indexOf("payhip.com") > -1) track("clic_formation_payhip", { link_url: h });
    else if (h.indexOf("hacoo") > -1) track("clic_hacoo", { link_url: h });
    else if (h.indexOf("t.me/") > -1) track("clic_telegram", { link_url: h });
    else if (h.indexOf("forms.gle") > -1 || h.indexOf("docs.google.com/forms") > -1) track("clic_inscription_concours", { link_url: h });
  });

  /* ---------- Offre formation (prix, date de fin, compte à rebours) ---------- */
  window.applyFormationOffer = function () {
    if (typeof formationPrixNormal === "undefined") return;
    var fin = new Date(formationFinOffre);
    var mois = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
    var finTexte = fin.toLocaleDateString ? (fin.getDate() + " " + mois[fin.getMonth()]) : "";
    function eur(n) { return (Math.round(n * 100) % 100 ? n.toFixed(2).replace(".", ",") : String(Math.round(n))) + " €"; }
    function tick() {
      var reste = fin - new Date();
      var actif = reste > 0 && formationPrixLancement < formationPrixNormal;
      var prix = actif ? formationPrixLancement : formationPrixNormal;
      var lien = actif ? formationLien + "?coupon=" + encodeURIComponent(formationCode) : formationLien;
      document.querySelectorAll("[data-f='prix']").forEach(function (el) { el.textContent = eur(prix); });
      document.querySelectorAll("[data-f='barre']").forEach(function (el) { el.textContent = eur(formationPrixNormal); el.hidden = !actif; });
      document.querySelectorAll("[data-f='code']").forEach(function (el) { el.textContent = formationCode; });
      document.querySelectorAll("[data-f='fin']").forEach(function (el) { el.textContent = finTexte; });
      document.querySelectorAll("[data-f='promo']").forEach(function (el) { el.hidden = !actif; });
      document.querySelectorAll("[data-f='normal']").forEach(function (el) { el.hidden = actif; });
      document.querySelectorAll("a[data-link='payhip']").forEach(function (a) { a.href = lien; });
      document.querySelectorAll("[data-f='compte']").forEach(function (el) {
        if (!actif) { el.hidden = true; return; }
        var j = Math.floor(reste / 86400000), h = Math.floor(reste / 3600000) % 24, m = Math.floor(reste / 60000) % 60;
        el.textContent = "⏳ Fin de l'offre dans " + (j > 0 ? j + " j " : "") + h + " h " + (m < 10 ? "0" : "") + m + " min";
        el.hidden = false;
      });
      return actif;
    }
    if (tick()) setInterval(tick, 30000);
  };
  window.applyFormationOffer();

  /* ---------- Année du pied de page ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Application (service worker) ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
