/* Reha-baby – efekty strony (bez bibliotek). */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Odręczne podkreślenie w nagłówku rysuje się po załadowaniu
  requestAnimationFrame(function () { doc.classList.add("is-ready"); });

  // Nagłówek: tło po przewinięciu
  var header = document.querySelector(".header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu mobilne
  var burger = document.querySelector(".burger");
  var mnav = document.getElementById("mnav");
  if (burger && mnav) {
    var setMenu = function (open) {
      mnav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    };
    burger.addEventListener("click", function () { setMenu(!mnav.classList.contains("is-open")); });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // Wejście treści przy przewijaniu (fade-up 30 px, jak na zadbajokredyt.pl)
  var items = document.querySelectorAll(".rv, .timeline");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
        var counters = en.target.querySelectorAll("[data-count]");
        counters.forEach(countUp);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Liczniki (np. 20 lat, 10 metod)
  function countUp(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (!end || reduce) return;
    var start = null, dur = 1200;
    var step = function (t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Lekka paralaksa zdjęć
  var par = document.querySelectorAll("[data-parallax]");
  if (par.length && !reduce) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = parseFloat(el.getAttribute("data-parallax")) || 0;
        var off = (r.top + r.height / 2 - vh / 2) * k;
        el.style.translate = "0 " + off.toFixed(1) + "px";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // FAQ – płynne rozwijanie, otwarte jedno pytanie naraz
  var acc = document.querySelectorAll(".acc details");
  acc.forEach(function (d) {
    if (d.open) d.classList.add("is-open");
    d.querySelector("summary").addEventListener("click", function (e) {
      e.preventDefault();
      if (d.classList.contains("is-open")) { close(d); return; }
      acc.forEach(function (o) { if (o !== d && o.classList.contains("is-open")) close(o); });
      d.open = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add("is-open"); }); });
    });
  });
  function close(d) {
    d.classList.remove("is-open");
    setTimeout(function () { if (!d.classList.contains("is-open")) d.open = false; }, reduce ? 0 : 400);
  }

  // Zdarzenia dla analityki (dataLayer – GTM). Nie zmieniają istniejących tagów,
  // dają gotowe punkty zaczepienia: telefon, e-mail, przyciski „Umów wizytę”.
  function track(event, params) {
    window.dataLayer = window.dataLayer || [];
    var o = { event: event }; for (var k in params) o[k] = params[k];
    window.dataLayer.push(o);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a) return;
    var href = a.getAttribute("href") || "";
    var where = a.closest("header") ? "naglowek" : a.closest("footer") ? "stopka" : (a.closest("section") || {}).id || "strona";
    if (href.indexOf("tel:") === 0) track("klik_telefon", { link_location: where });
    else if (href.indexOf("mailto:") === 0) track("klik_email", { link_location: where });
    else if (href === "#kontakt") track("klik_umow_wizyte", { link_location: where });
    if (a.classList.contains("js-cookies")) {
      e.preventDefault();
      if (window.Cookiebot && typeof window.Cookiebot.renew === "function") window.Cookiebot.renew();
    }
  });

  // Formularz kontaktowy
  var form = document.querySelector(".form");
  if (form && window.fetch && window.FormData) {
    var msg = form.querySelector(".form__msg");
    var btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "form__msg";
      var okBox = document.getElementById("msgSubmit"); if (okBox) okBox.hidden = true;
      var data = new FormData(form);
      var email = String(data.get("email") || "").trim();
      if (!String(data.get("imie") || "").trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !String(data.get("wiadomosc") || "").trim()) {
        msg.textContent = "Uzupełnij imię, poprawny e-mail i wiadomość."; msg.classList.add("err"); return;
      }
      if (!data.get("zgoda")) { msg.textContent = "Zaznacz zgodę na przetwarzanie danych."; msg.classList.add("err"); return; }
      btn.disabled = true; btn.style.opacity = ".7";
      fetch(form.action, { method: "POST", body: data, headers: { "Accept": "application/json" } })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (res && res.ok) {
            form.reset(); msg.textContent = "";
            // #msgSubmit pokazuje się TYLKO po udanym wysłaniu – na tym elemencie wisi
            // konwersja Google Ads i zdarzenie GA4 „formularz” w GTM (widoczność elementu).
            var ok = document.getElementById("msgSubmit");
            if (ok) { ok.hidden = false; ok.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
            track("formularz_wyslany", { form_id: "kontakt" });
          }
          else { msg.textContent = (res && res.error) || "Nie udało się wysłać. Zadzwoń: +48 512 021 327."; msg.classList.add("err"); }
        })
        .catch(function () { msg.textContent = "Nie udało się wysłać. Zadzwoń: +48 512 021 327."; msg.classList.add("err"); })
        .finally(function () { btn.disabled = false; btn.style.opacity = ""; });
    });
  }
})();
