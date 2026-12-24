/* Startseite: baut die Spielkarten auf und zeigt, was heute noch offen ist. */
(function () {
  "use strict";
  var nachId = {};
  SPIELE.forEach(function (s) { nachId[s.id] = s; });

  function lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function bild(s, g) { return '<img src="bilder/' + s.id + '.svg" alt="" width="' + g + '" height="' + g + '" decoding="async">'; }

  /* ---------- Spielgruppen ---------- */
  SG.id("gruppen").innerHTML = GRUPPEN.map(function (g) {
    return '<section id="' + g.id + '"><h2 class="titel">' + g.name.replace("&", "&amp;") + " <small>" + g.text + '</small></h2><div class="karten">' +
      SPIELE.filter(function (s) { return s.g === g.id; }).map(function (s) {
        return '<a class="spiel" href="' + s.pfad + '">' + bild(s, 84) + "<div><h3>" + s.name + "</h3><p>" + s.text + "</p></div></a>";
      }).join("") + "</div></section>";
  }).join("");
  SG.id("sprung").innerHTML = GRUPPEN.map(function (g) {
    return '<a href="#' + g.id + '">' + g.name.replace("&", "&amp;") + "</a>";
  }).join("");

  /* ---------- Heute für dich ----------
     Liest nur die Spielstände der jeweiligen Spiele, schreibt nichts. */
  function tagesNr(jahr, monat, tag) {
    var d = new Date();
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(jahr, monat - 1, tag)) / 864e5) + 1;
  }
  function zwei(n) { return (n < 10 ? "0" : "") + n; }
  var TAGES = [
    { id: "wortel", name: "Wort des Tages", ziel: "#heute", stand: function () {
      var s = lies("wortel.spiel.taeglich");
      if (!s || s.nr !== tagesNr(2026, 10, 7)) return "offen";
      return s.fertig ? "fertig" : s.versuche && s.versuche.length ? "begonnen" : "offen";
    } },
    { id: "viererbande", name: "Tagesrätsel", stand: function () {
      var d = lies("viererbande-v1"), nr = Math.max(1, tagesNr(2026, 10, 28));
      var s = d && d.spiele && d.spiele[(nr - 1) % 180];
      return !s ? "offen" : s.fertig ? "fertig" : s.versuche && s.versuche.length ? "begonnen" : "offen";
    } },
    { id: "parzelle", name: "Tagesgarten", ziel: "#heute", stand: function () {
      var d = new Date();
      var tag = d.getFullYear() + "-" + zwei(d.getMonth() + 1) + "-" + zwei(d.getDate());
      return lies("parzelle.best.taeglich." + tag) !== null ? "fertig" : "offen";
    } },
    { id: "gehirnjogging", name: "Tagesaufgabe", stand: function () {
      var d = new Date();
      return lies("gj-tag-erledigt") === d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() ? "fertig" : "offen";
    } }
  ];
  var WORTE = {
    offen: "offen",
    begonnen: "angefangen",
    fertig: '<i class="ic ic-haken"></i>erledigt'
  };

  function tageszeit(h) { return h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend"; }

  function auffrischen() {
    var jetzt = new Date();
    SG.text("gruss", tageszeit(jetzt.getHours()));
    SG.text("datum", jetzt.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + " – worauf hast du heute Lust?");
    SG.id("tageskarten").innerHTML = TAGES.map(function (t) {
      var s = nachId[t.id], st = "offen";
      try { st = t.stand(); } catch (e) {}
      return '<a class="tag ' + (st === "fertig" ? "fertig" : "offen") + '" href="' + s.pfad + (t.ziel || "") + '">' + bild(s, 58) +
        "<div><b>" + t.name + "</b><span>" + s.name + " · " + WORTE[st] + "</span></div></a>";
    }).join("");
    var letzte = SG.load("zuletzt", []);
    letzte = (Array.isArray(letzte) ? letzte : []).map(function (id) { return nachId[id]; }).filter(Boolean);
    SG.id("zuletzt").hidden = !letzte.length;
    SG.id("reihe").innerHTML = letzte.map(function (s) {
      return '<a class="klein" href="' + s.pfad + '">' + bild(s, 72) + "<span>" + s.name + "</span></a>";
    }).join("");
  }
  auffrischen();
  /* Zurück aus einem Spiel: Stand neu lesen */
  window.addEventListener("pageshow", function (e) { if (e.persisted) auffrischen(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) auffrischen(); });

  /* ---------- Sprungleiste: aktuelle Gruppe hervorheben ---------- */
  var links = SG.$$("#sprung a");
  if (window.IntersectionObserver) {
    var sichtbar = {};
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { sichtbar[e.target.id] = e.isIntersecting; });
      var hier = GRUPPEN.filter(function (g) { return sichtbar[g.id]; })[0];
      links.forEach(function (a) {
        var an = !!hier && a.getAttribute("href") === "#" + hier.id;
        if (an && !a.classList.contains("hier")) {
          var leiste = a.parentNode;
          leiste.scrollTo({ left: a.offsetLeft - (leiste.clientWidth - a.offsetWidth) / 2, behavior: SG.ruhig() ? "auto" : "smooth" });
        }
        a.classList.toggle("hier", an);
      });
    }, { rootMargin: "-130px 0px -55% 0px" });
    GRUPPEN.forEach(function (g) { beob.observe(SG.id(g.id)); });
  }
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      SG.id(a.getAttribute("href").slice(1)).scrollIntoView({ behavior: SG.ruhig() ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- Offline-Vorrat in Ruhe auffüllen ---------- */
  if ("serviceWorker" in navigator) navigator.serviceWorker.ready.then(function (r) {
    setTimeout(function () { if (r.active) r.active.postMessage("auffuellen"); }, 3000);
  }).catch(function () {});
})();
