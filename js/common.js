/* Gemeinsame Logik aller Spiele: Hell/Dunkel, Dialoge, Einstellungen,
   abbrechbare Zeitgeber, ruhige Bewegungen, Speichern. */
(function () {
  "use strict";
  var THEME_KEY = "spielesammlung-theme";
  var skript = document.currentScript;
  var WURZEL = skript.src.replace(/js\/common\.js.*$/, "");
  var wurzelEl = document.documentElement;

  function byId(id) { return document.getElementById(id); }
  function wunschThema() {
    var t = null;
    try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
    return t || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function applyTheme(t) {
    wurzelEl.dataset.theme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === "dark" ? "#22252b" : "#fffdf9";
  }
  applyTheme(wunschThema());

  /* ---------- Zeitgeber, die mit der Partie enden ----------
     Alles, was ein Spiel „gleich“ tun will (Computerzug, Karten umdrehen, Ergebnis zeigen),
     läuft über SG.spaeter. SG.stopp() bricht es ab, sobald neu begonnen oder
     zurückgenommen wird – so kann nichts mehr in die nächste Partie hineinfunken. */
  var geber = new Set();

  var ruhig = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  /* ---------- Dialoge ---------- */
  var vorher = null;
  function offenes() { return document.querySelector(".overlay.open"); }

  var SG = window.SG = {
    $: function (sel) { return document.querySelector(sel); },
    $$: function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); },
    id: byId,
    text: function (id, t) { var e = byId(id); t = String(t); if (e.textContent !== t) e.textContent = t; },
    wurzel: WURZEL,

    toggleTheme: function () {
      var t = wurzelEl.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(t);
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    },
    toggleFullscreen: function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (wurzelEl.requestFullscreen) wurzelEl.requestFullscreen().catch(function () {});
    },

    spaeter: function (fn, ms) {
      var t = setTimeout(function () { geber.delete(t); fn(); }, ms);
      geber.add(t);
      return t;
    },
    stopp: function () {
      geber.forEach(function (t) { clearTimeout(t); });
      geber.clear();
    },

    /* ---------- Speichern (JSON, Schlüssel mit „sg-“) ---------- */
    save: function (key, val) {
      try { localStorage.setItem("sg-" + key, JSON.stringify(val)); } catch (e) {}
    },
    load: function (key, def) {
      try {
        var v = localStorage.getItem("sg-" + key);
        return v === null ? def : JSON.parse(v);
      } catch (e) { return def; }
    },
    vergiss: function (key) { try { localStorage.removeItem("sg-" + key); } catch (e) {} },

    /* Bestwert prüfen und ggf. merken; besser(neu, alt) → true, wenn übertroffen */
    bestwert: function (key, wert, besser) {
      var alt = SG.load(key, null);
      if (alt !== null && !besser(wert, alt)) return false;
      SG.save(key, wert);
      return true;
    },

    /* ---------- Segment-Knöpfe ---------- */
    seg: function (el, onChange) {
      el.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b || !el.contains(b)) return;
        SG.segSet(el, b.dataset.value);
        if (onChange) onChange(b.dataset.value);
      });
    },
    segVal: function (el) {
      var a = el.querySelector(".active");
      return a ? a.dataset.value : null;
    },
    segSet: function (el, v) {
      Array.prototype.forEach.call(el.children, function (c) {
        var an = c.dataset.value === String(v);
        c.classList.toggle("active", an);
        c.setAttribute("aria-pressed", an);
      });
    },

    /* ---------- Einstellungen ----------
       Felder im Dialog tragen data-cfg="name"; Zahl/Text/Ja-Nein ergibt sich aus dem
       Vorgabewert. data-wenn="mode=cpu" blendet ein Feld nur dann ein.
       Gibt das cfg-Objekt zurück, das bei „Übernehmen“ aktualisiert wird. */
    einstellungen: function (key, vorgabe, uebernommen, nachpruefen) {
      var cfg = Object.assign({}, vorgabe, SG.load(key, {}));
      var dlg = byId("ov-settings");
      var felder = Array.prototype.slice.call(dlg.querySelectorAll("[data-cfg]"));
      function wert(el) {
        var v = el.type === "checkbox" ? el.checked : el.classList.contains("seg") ? SG.segVal(el) : el.value;
        return typeof vorgabe[el.dataset.cfg] === "number" ? +v : v;
      }
      function zeige() {
        var jetzt = {};
        felder.forEach(function (el) { jetzt[el.dataset.cfg] = wert(el); });
        dlg.querySelectorAll("[data-wenn]").forEach(function (f) {
          var p = f.dataset.wenn.split("=");
          f.hidden = p[1].split("|").indexOf(String(jetzt[p[0]])) < 0;
        });
      }
      function fuelle() {
        felder.forEach(function (el) {
          var v = cfg[el.dataset.cfg];
          if (el.type === "checkbox") el.checked = !!v;
          else if (el.classList.contains("seg")) SG.segSet(el, v);
          else el.value = v;
        });
        zeige();
      }
      felder.forEach(function (el) {
        if (el.classList.contains("seg")) SG.seg(el, zeige);
        else el.addEventListener("change", zeige);
      });
      byId("btn-settings").addEventListener("click", function () { fuelle(); SG.open("ov-settings"); });
      byId("btn-apply").addEventListener("click", function () {
        felder.forEach(function (el) { cfg[el.dataset.cfg] = wert(el); });
        if (nachpruefen) nachpruefen(cfg);
        SG.save(key, cfg);
        SG.close("ov-settings");
        uebernommen(cfg);
      });
      return cfg;
    },

    /* ---------- Dialoge ---------- */
    open: function (id) {
      var ov = byId(id), p = ov.querySelector(".panel");
      if (ov.classList.contains("open")) return;
      if (!offenes()) vorher = document.activeElement;
      ov.classList.add("open");
      if (p) { p.tabIndex = -1; p.focus({ preventScroll: true }); }
    },
    close: function (id) {
      var ov = byId(id);
      if (!ov.classList.contains("open")) return;
      ov.classList.remove("open");
      if (vorher && vorher.focus && document.contains(vorher)) vorher.focus({ preventScroll: true });
      vorher = null;
    },
    offen: function () { return !!offenes(); },

    /* Ergebnis zeigen. art: "sieg", "remis" oder "aus" */
    ergebnis: function (art, titel, text, ms) {
      byId("r-title").textContent = titel;
      var t = byId("r-text");
      if (t) t.textContent = text || "";
      var p = SG.$("#ov-result .panel"), m = p.querySelector(".medaille");
      if (!m) {
        m = document.createElement("div");
        m.setAttribute("aria-hidden", "true");
        p.insertBefore(m, p.firstChild);
      }
      m.className = "medaille " + (art === "sieg" ? "sieg" : "still");
      m.innerHTML = '<i class="ic ic-' + { sieg: "pokal", remis: "waage", aus: "blatt" }[art] + '"></i>';
      SG.spaeter(function () { SG.open("ov-result"); }, ms === undefined ? 700 : ms);
    },
    siegtitel: function (name) {
      return name === "Du" ? "Du gewinnst!" : name === "Computer" ? "Der Computer gewinnt" : name + " gewinnt!";
    },
    amZug: function (name) { return name + (name === "Du" ? " bist am Zug" : " ist am Zug"); },

    /* Statuszeile, wahlweise mit Spielstein davor */
    status: function (text, stein) {
      var el = byId("status"), alt = el.dataset.stand, neu = text + "|" + (stein || "");
      if (alt === neu) return;
      el.dataset.stand = neu;
      el.textContent = text;
      if (stein) {
        var i = document.createElement("i");
        i.className = "stein " + stein;
        el.insertBefore(i, el.firstChild);
      }
    },
    /* Namen und „wer ist dran“ in der Anzeige über dem Brett; dran: 1, 2 oder 0 */
    paar: function (namen, dran) {
      SG.text("h-n1", namen[0]);
      SG.text("h-n2", namen[1]);
      byId("st1").classList.toggle("turn", dran === 1);
      byId("st2").classList.toggle("turn", dran === 2);
    },
    /* Besten Zug wählen, bei Gleichstand zufällig. wert(zug, alpha) darf Züge, die unter
       alpha bleiben, grob bewerten – so genügt für den Rest eine schnelle Suche. */
    beste: function (zuege, wert) {
      var best = -Infinity, aus = [];
      zuege.forEach(function (z) {
        var v = wert(z, best - 1);
        if (v > best) { best = v; aus = [z]; }
        else if (v === best) aus.push(z);
      });
      return SG.zufall(aus);
    },

    /* ---------- Ruhige Bewegungen ----------
       bewege: Element gleitet aus einer verschobenen Lage an seinen Platz. */
    ruhig: function () { return ruhig.matches; },
    animiere: function (el, bilder, ms, opt) {
      if (ruhig.matches || !el || !el.animate) return null;
      return el.animate(bilder, Object.assign({ duration: ms, easing: "cubic-bezier(.3,.7,.3,1)" }, opt));
    },
    bewege: function (el, dx, dy, ms, opt) {
      return SG.animiere(el, [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], ms, opt);
    },
    /* Von der Mitte eines Elements zur Mitte eines anderen */
    gleite: function (el, von, nach, ms) {
      if (ruhig.matches || !el) return null;
      var a = von.getBoundingClientRect(), b = nach.getBoundingClientRect();
      nach.style.zIndex = 5; /* während der Fahrt über den Nachbarfeldern */
      var an = SG.bewege(el, a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2, ms || 320);
      if (an) an.onfinish = an.oncancel = function () { nach.style.zIndex = ""; };
      return an;
    },
    /* Vergehendes Abbild (z. B. geschlagener Stein) */
    verblasse: function (el, ms) {
      var a = SG.animiere(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.7)" }], ms || 280, { fill: "forwards" });
      if (a) a.onfinish = function () { el.remove(); }; else el.remove();
    },

    fmtTime: function (s) {
      s = Math.max(0, Math.floor(s));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    },
    /* Stoppuhr, die beim Verlassen des Fensters pausiert */
    uhr: function (id) {
      var gesamt = 0, seit = 0, laeuft = false, takt = null;
      function jetzt() { return gesamt + (laeuft && seit ? Date.now() - seit : 0); }
      function zeige() { SG.text(id, SG.fmtTime(jetzt() / 1000)); }
      document.addEventListener("visibilitychange", function () {
        if (!laeuft) return;
        if (document.hidden) { gesamt = jetzt(); seit = 0; } else if (!seit) seit = Date.now();
      });
      return {
        start: function () { if (laeuft) return; laeuft = true; seit = Date.now(); clearInterval(takt); takt = setInterval(zeige, 500); },
        stopp: function () { gesamt = jetzt(); laeuft = false; clearInterval(takt); zeige(); },
        neu: function (ab) { laeuft = false; clearInterval(takt); gesamt = (ab || 0) * 1000; zeige(); },
        sekunden: function () { return Math.floor(jetzt() / 1000); },
        laeuft: function () { return laeuft; }
      };
    },
    zufall: function (arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = arr[i];
        arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    }
  };

  /* ---------- „Zuletzt gespielt“ für die Startseite ---------- */
  var spiel = (location.pathname.match(/\/games\/([\w-]+)\.html$/) || [])[1];
  if (spiel) {
    var liste = SG.load("zuletzt", []);
    if (!Array.isArray(liste)) liste = [];
    liste = liste.filter(function (x) { return x !== spiel; });
    liste.unshift(spiel);
    SG.save("zuletzt", liste.slice(0, 8));
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(wurzelEl.dataset.theme);
    var t = byId("btn-theme"), f = byId("btn-fs");
    if (t) t.addEventListener("click", SG.toggleTheme);
    if (f) {
      if (!document.fullscreenEnabled) f.hidden = true;
      else f.addEventListener("click", SG.toggleFullscreen);
    }
    SG.$$(".icon-btn[title]").forEach(function (b) {
      if (!b.hasAttribute("aria-label")) b.setAttribute("aria-label", b.title);
    });
    SG.$$(".overlay").forEach(function (ov) {
      var p = ov.querySelector(".panel"), h = ov.querySelector("h2, .big");
      if (p) {
        p.setAttribute("role", "dialog");
        p.setAttribute("aria-modal", "true");
        if (h) { h.id = h.id || ov.id + "-titel"; p.setAttribute("aria-labelledby", h.id); }
      }
      ov.addEventListener("click", function (e) {
        if (e.target.closest("[data-zu]") || (e.target === ov && ov.hasAttribute("data-dismiss"))) SG.close(ov.id);
      });
    });
    var st = byId("status");
    if (st) st.setAttribute("aria-live", "polite");
  });

  /* Esc schließt, Tab bleibt im Dialog */
  document.addEventListener("keydown", function (e) {
    var ov = offenes();
    if (!ov) return;
    if (e.key === "Escape") {
      if (!ov.hasAttribute("data-fest")) SG.close(ov.id);
    } else if (e.key === "Tab") {
      var alle = Array.prototype.filter.call(ov.querySelectorAll("button, input, a[href]"), function (x) {
        return !x.disabled && x.offsetParent;
      });
      if (!alle.length) return;
      var i = alle.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); alle[alle.length - 1].focus(); }
      else if (!e.shiftKey && i === alle.length - 1) { e.preventDefault(); alle[0].focus(); }
    }
  });

  /* Aus dem Zurück-Zwischenspeicher geholt: Hell/Dunkel kann inzwischen anders sein */
  window.addEventListener("pageshow", function (e) { if (e.persisted) applyTheme(wunschThema()); });

  /* ---------- Offline-Betrieb ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(WURZEL + "sw.js").catch(function () {});
    });
  }
})();
