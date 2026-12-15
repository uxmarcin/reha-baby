/* Reha-baby – efekty strony (bez bibliotek). */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Odręczne podkreślenie w nagłówku rysuje się po załadowaniu
  requestAnimationFrame(function () { doc.classList.add("is-ready"); });

  // Nagłówek: tło po przewinięciu
  var header = document.querySelector(".header");
  var lastY = window.scrollY;
  // Nagłówek: chowa się przy przewijaniu w dół, wraca przy przewijaniu w górę
  var onScroll = function () {
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 12);
    var menuOpen = document.getElementById("mnav") && document.getElementById("mnav").classList.contains("is-open");
    if (Math.abs(y - lastY) > 6) {
      header.classList.toggle("is-hidden", y > lastY && y > 120 && !menuOpen);
      lastY = y;
    }
  };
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

  // Logo bez tła: plik logo.png ma białe tło – wycinamy je w przeglądarce
  // (białe obszary połączone z krawędzią + środki liter), z wygładzeniem krawędzi.
  function logoBezTla(img) {
    var run = function () {
      try {
        var W = img.naturalWidth, H = img.naturalHeight; if (!W || !H) return;
        var c = document.createElement("canvas"); c.width = W; c.height = H;
        var x = c.getContext("2d"); x.drawImage(img, 0, 0);
        var id = x.getImageData(0, 0, W, H), d = id.data, n = W * H, bg = new Uint8Array(n), q = [], p, i;
        var white = function (k) { return d[k] > 232 && d[k + 1] > 232 && d[k + 2] > 232; };
        for (i = 0; i < W; i++) { q.push(i, i + (H - 1) * W); } for (i = 0; i < H; i++) { q.push(i * W, i * W + W - 1); }
        while (q.length) { p = q.pop(); if (bg[p] || !white(p * 4)) continue; bg[p] = 1; var X = p % W, Y = (p / W) | 0;
          if (X > 0) q.push(p - 1); if (X < W - 1) q.push(p + 1); if (Y > 0) q.push(p - W); if (Y < H - 1) q.push(p + W); }
        // środki liter (zamknięte białe pola na prawo od ikony dziecka)
        var seen = new Uint8Array(n);
        for (p = 0; p < n; p++) { if (bg[p] || seen[p] || !white(p * 4)) continue; var comp = [], st = [p], minx = W; seen[p] = 1;
          while (st.length) { var a = st.pop(); comp.push(a); var ax = a % W; if (ax < minx) minx = ax;
            [a - 1, a + 1, a - W, a + W].forEach(function (b) { if (b < 0 || b >= n || Math.abs((b % W) - ax) > 1) return; if (!seen[b] && !bg[b] && white(b * 4)) { seen[b] = 1; st.push(b); } }); }
          if (minx > W * 0.26) comp.forEach(function (a) { bg[a] = 1; }); }
        var o = new Uint8ClampedArray(d);
        for (p = 0; p < n; p++) { i = p * 4; if (bg[p]) { o[i + 3] = 0; continue; }
          var X2 = p % W, Y2 = (p / W) | 0, near = false, ref = 255;
          for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var xx = X2 + dx, yy = Y2 + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; var q2 = yy * W + xx;
            if (bg[q2]) near = true; else { var j2 = q2 * 4; ref = Math.min(ref, d[j2], d[j2 + 1], d[j2 + 2]); } }
          if (!near) continue; var m = Math.min(d[i], d[i + 1], d[i + 2]);
          if (ref >= 250) { o[i + 3] = 0; continue; }
          var al = Math.max(0, Math.min(1, (255 - m) / (255 - ref)));
          if (al < 1) { for (var k = 0; k < 3; k++) o[i + k] = al > 0.02 ? Math.max(0, Math.min(255, (d[i + k] - (1 - al) * 255) / al)) : 0; o[i + 3] = Math.round(al * 255); } }
        x.putImageData(new ImageData(o, W, H), 0, 0);
        var url = c.toDataURL("image/png");
        document.querySelectorAll(".logo img").forEach(function (el) { el.src = url; el.style.mixBlendMode = "normal"; });
      } catch (e) { /* zostaje wersja z mix-blend-mode */ }
    };
    if (img.complete) run(); else img.addEventListener("load", run, { once: true });
  }
  var logoImg = document.querySelector(".logo img");
  if (logoImg) logoBezTla(logoImg);

  // Kursy i konferencje – zwijane na telefonie
  var tlBtn = document.querySelector(".tl-toggle"), tlMore = document.getElementById("tl-more");
  if (tlBtn && tlMore) {
    tlBtn.addEventListener("click", function () {
      var open = !tlMore.classList.contains("is-open");
      tlMore.classList.toggle("is-open", open);
      tlBtn.setAttribute("aria-expanded", String(open));
      tlBtn.firstChild.textContent = open ? "Zwiń kursy i konferencje " : "Pokaż kursy i konferencje ";
    });
  }

  // Opinie – kropki karuzeli na telefonie
  var track = document.getElementById("rev-track"), dotsBox = document.querySelector(".rev-dots");
  if (track && dotsBox) {
    var cards = track.children;
    for (var di = 0; di < cards.length; di++) dotsBox.appendChild(document.createElement("i"));
    var dots = dotsBox.children;
    var mark = function () {
      var idx = Math.round(track.scrollLeft / (cards[0].offsetWidth + 12));
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle("on", k === Math.min(idx, dots.length - 1));
    };
    track.addEventListener("scroll", function () { requestAnimationFrame(mark); }, { passive: true });
    mark();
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
    if (a.classList.contains("js-home")) {
      // Logo: na stronie głównej przewija na samą górę i czyści #kotwicę; na innych adresach otwiera stronę główną
      var onHome = location.pathname === "/" || /\/index\.html$/.test(location.pathname);
      if (onHome) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        if (location.hash) history.replaceState(null, "", location.pathname + location.search);
        var mn = document.getElementById("mnav"); if (mn) mn.classList.remove("is-open");
      }
    }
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
            if (ok) {
              ok.hidden = false;
              // przewijamy stronę (nie kontener), żeby karta formularza się nie ucinała
              var y = ok.getBoundingClientRect().top + window.pageYOffset - window.innerHeight / 2 + ok.offsetHeight / 2;
              window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
            }
            track("formularz_wyslany", { form_id: "kontakt" });
          }
          else { msg.textContent = (res && res.error) || "Nie udało się wysłać. Zadzwoń: +48 512 021 327."; msg.classList.add("err"); }
        })
        .catch(function () { msg.textContent = "Nie udało się wysłać. Zadzwoń: +48 512 021 327."; msg.classList.add("err"); })
        .finally(function () { btn.disabled = false; btn.style.opacity = ""; });
    });
  }
})();
