/* Brücke zwischen der Spielesammlung und den eigenständigen Spielen unter klassiker/.
   Läuft als allererstes Skript im <head> und kümmert sich um drei Dinge:
   den Weg zurück zur Sammlung, ein gemeinsames Hell/Dunkel und „zuletzt gespielt“. */
(function () {
  "use strict";
  var skript = document.currentScript;
  var spiel = skript.dataset.spiel;
  var wurzel = skript.src.replace(/js\/bruecke\.js.*$/, "");
  var THEMA = "spielesammlung-theme";
  var wurzelEl = document.documentElement;

  function lies(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function schreib(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function liesObjekt(k) { try { return JSON.parse(lies(k)) || {}; } catch (e) { return {}; } }

  /* ---------- Hell/Dunkel: Jedes Spiel merkt es sich anders ---------- */
  function imObjekt(schluessel, feld, unter) {
    return function (dunkel) {
      var o = liesObjekt(schluessel);
      var ziel = unter ? (o[unter] = o[unter] || {}) : o;
      var wert = feld === "theme" ? (dunkel ? "dark" : "light") : dunkel;
      if (ziel[feld] === wert) return;
      ziel[feld] = wert;
      schreib(schluessel, JSON.stringify(o));
    };
  }
  function alsText(schluessel) {
    return function (dunkel) { schreib(schluessel, dunkel ? "dark" : "light"); };
  }
  var THEMEN = {
    backgammon: alsText("bg.theme"),
    solitaire: alsText("sol.theme"),
    gehirnjogging: alsText("gj-theme"),
    sudoku: imObjekt("sudoku.de.v1", "theme", "settings"),
    mahjong: imObjekt("mahjong.de.v1", "theme", "settings"),
    wortel: imObjekt("wortel.einstellungen", "dunkel"),
    viererbande: imObjekt("viererbande-v1", "dunkel")
  };

  function sammlungDunkel() {
    var t = lies(THEMA);
    if (t) return t === "dark";
    return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function spielDunkel() {
    return wurzelEl.classList.contains("dunkel") || wurzelEl.classList.contains("dark") ||
      wurzelEl.dataset.theme === "dark" || (document.body && document.body.dataset.theme === "dark") || false;
  }

  wurzelEl.dataset.spiel = spiel;
  if (THEMEN[spiel]) THEMEN[spiel](sammlungDunkel());
  /* Spiele ohne eigenen Dunkelmodus: bruecke.css kann hierauf reagieren */
  else if (sammlungDunkel()) wurzelEl.classList.add("sammlung-dunkel");

  /* Die Sammlung ist deutsch – Balatra richtet sich sonst nach dem Browser */
  if (spiel === "balatra" && !lies("balatra-lang")) schreib("balatra-lang", "de");

  /* Von „Heute für dich“ kommend direkt zum Tagesspiel */
  if (location.hash === "#heute") {
    if (spiel === "wortel") schreib("wortel.modus", '"taeglich"');
    if (spiel === "parzelle") window.addEventListener("load", function () {
      var tab = document.getElementById("tab-taeglich");
      if (tab) tab.click();
    });
  }

  /* ---------- Zuletzt gespielt ---------- */
  (function () {
    var liste;
    try { liste = JSON.parse(lies("sg-zuletzt")) || []; } catch (e) { liste = []; }
    liste = liste.filter(function (x) { return x !== spiel; });
    liste.unshift(spiel);
    schreib("sg-zuletzt", JSON.stringify(liste.slice(0, 8)));
  })();

  /* ---------- Weg zurück zur Sammlung ---------- */
  var HAUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.8 9.6V20h4.4v-5.6h3.6V20h4.4V9.6"/></svg>';
  /* wo: Ziel-Element, klasse: Aussehen des Spiels, vor: davor statt an den Anfang */
  var KNOEPFE = {
    wortel:        [{ wo: ".kopf-links", klasse: "icon-btn" }],
    viererbande:   [{ wo: ".kopf-seite", klasse: "icon-btn" }],
    sudoku:        [{ vor: "#newBtn", klasse: "icon-btn" }],
    mahjong:       [{ vor: "#newBtn", klasse: "icon-btn" }],
    gehirnjogging: [{ wo: ".topbar", klasse: "icon-btn" }],
    parzelle:      [{ wo: "#app > header", klasse: "sg-rund" }],
    rummy:         [{ wo: "#topbar", klasse: "sg-rund" }, { ende: "#start-panel", klasse: "sg-zeile", text: true }],
    entwirren:     [{ wo: "#hud", klasse: "icon" }, { ende: "#screenMenu .panel", klasse: "sg-zeile", text: true }],
    balatra:       [{ wo: ".top-btns", klasse: "icon-btn" }],
    dorfwacht:     [{ ende: "body", klasse: "rules-fab sg-links", text: true }],
    solitaire:     [{ ende: ".menu-actions", klasse: "ghost sg-inline", text: true }],
    backgammon:    [{ ende: "#screen-start .card", klasse: "sg-zeile", text: true }]
  };

  function heimknopf(k) {
    var a = document.createElement("a");
    a.href = wurzel + "index.html";
    a.className = "sg-heim " + k.klasse;
    a.title = "Zur Spielesammlung";
    a.setAttribute("aria-label", "Zur Spielesammlung");
    a.innerHTML = HAUS + (k.text ? "<span>Spielesammlung</span>" : "");
    return a;
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* Übungsseiten von Gehirnjogging haben schon ihren eigenen Weg zurück */
    var unterseite = /\/uebungen\/|ueber\.html/.test(location.pathname);
    if (!unterseite) (KNOEPFE[spiel] || []).forEach(function (k) {
      var ziel = document.querySelector(k.vor || k.ende || k.wo);
      if (!ziel) return;
      if (k.vor) ziel.parentNode.insertBefore(heimknopf(k), ziel);
      else if (k.ende) ziel.appendChild(heimknopf(k));
      else ziel.insertBefore(heimknopf(k), ziel.firstChild);
    });

    if (!document.querySelector('link[rel~="icon"]')) {
      var l = document.createElement("link");
      l.rel = "icon"; l.type = "image/svg+xml"; l.href = wurzel + "bilder/" + spiel + ".svg";
      document.head.appendChild(l);
    }

    /* Schaltet man im Spiel um, gilt das für die ganze Sammlung */
    if (THEMEN[spiel] && window.MutationObserver) {
      var stand = spielDunkel();
      var beob = new MutationObserver(function () {
        var jetzt = spielDunkel();
        if (jetzt === stand) return;
        stand = jetzt;
        schreib(THEMA, jetzt ? "dark" : "light");
      });
      var opt = { attributes: true, attributeFilter: ["class", "data-theme"] };
      window.addEventListener("load", function () {
        stand = spielDunkel();
        beob.observe(wurzelEl, opt);
        beob.observe(document.body, opt);
      });
    }
  });
})();
