/* Schachregeln und Computergegner. Läuft sowohl in der Seite (Regeln) als auch in
   einem Hintergrund-Worker (Suche), damit das Brett beim Nachdenken nie stockt.

   Brett: Int8Array(64), Feld 0 = a8 … 63 = h1. Weiß 1–6 (Bauer, Springer, Läufer, Turm,
   Dame, König), Schwarz negativ. Zug als Zahl: von | nach<<6 | Umwandlung<<12 | Art<<15
   (Art: 1 Doppelschritt, 2 en passant, 3 Rochade). */
(function (welt) {
  "use strict";
  var VAL = [0, 100, 320, 330, 500, 900, 0];
  /* Positionstabellen aus Sicht von Weiß */
  var PST = [null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
     0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30,
     -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30,
     -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10,
     -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10,
     -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
     -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10,
     -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10,
     -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10,
     20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  ];
  /* WERT[(figur + 6) * 64 + feld]: Material und Stellung, positiv = gut für Weiß */
  var WERT = new Int32Array(13 * 64), i, f, p, d;
  for (p = 1; p <= 6; p++) for (f = 0; f < 64; f++) {
    WERT[(p + 6) * 64 + f] = VAL[p] + PST[p][f];
    WERT[(6 - p) * 64 + f] = -(VAL[p] + PST[p][f ^ 56]);
  }
  /* Vorberechnete Wege: Strahlen (0–3 gerade, 4–7 schräg), Springer- und Königsfelder */
  var RI = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
  var STRAHL = [], SPRUNG = [], KOENIG = [];
  for (f = 0; f < 64; f++) {
    var r = f >> 3, c = f & 7;
    STRAHL[f] = RI.map(function (v) {
      var l = [], y = r + v[0], x = c + v[1];
      while (y >= 0 && y < 8 && x >= 0 && x < 8) { l.push(y * 8 + x); y += v[0]; x += v[1]; }
      return l;
    });
    KOENIG[f] = STRAHL[f].filter(function (l) { return l.length; }).map(function (l) { return l[0]; });
    SPRUNG[f] = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].map(function (v) { return [r + v[0], c + v[1]]; })
      .filter(function (v) { return v[0] >= 0 && v[0] < 8 && v[1] >= 0 && v[1] < 8; }).map(function (v) { return v[0] * 8 + v[1]; });
  }
  /* Rochaderechte (1 K, 2 Q, 4 k, 8 q), die beim Betreten eines Feldes erhalten bleiben */
  var BLEIBT = new Uint8Array(64).fill(15);
  BLEIBT[63] = 14; BLEIBT[56] = 13; BLEIBT[60] = 12; BLEIBT[7] = 11; BLEIBT[0] = 7; BLEIBT[4] = 3;

  function bedroht(b, feld, von) {
    var k, l, n, q, s, c = feld & 7, z = feld + (von > 0 ? 8 : -8);
    if (z >= 0 && z < 64) {
      if (c > 0 && b[z - 1] === von) return true;
      if (c < 7 && b[z + 1] === von) return true;
    }
    l = SPRUNG[feld]; for (k = 0; k < l.length; k++) if (b[l[k]] === 2 * von) return true;
    s = STRAHL[feld];
    for (k = 0; k < 8; k++) {
      l = s[k];
      for (n = 0; n < l.length; n++) {
        q = b[l[n]] * von;
        if (!q) continue;
        if (q === 5 || q === (k < 4 ? 4 : 3) || (q === 6 && n === 0)) return true;
        break;
      }
    }
    return false;
  }

  /* Alle Züge ohne Rücksicht auf Schach; nurSchlag für die Ruhesuche */
  function pseudo(st, nurSchlag) {
    var b = st.b, t = st.t, out = [], f, k, n, l, z, c, x;
    for (f = 0; f < 64; f++) {
      var q = b[f] * t;
      if (q <= 0) continue;
      if (q === 1) {
        c = f & 7; z = f - 8 * t;
        var letzte = z < 8 || z > 55;
        if (!b[z] && (!nurSchlag || letzte)) {
          if (letzte) for (k = 5; k > 1; k--) out.push(f | z << 6 | k << 12);
          else {
            out.push(f | z << 6);
            if ((t > 0 ? f > 47 : f < 16) && !b[z - 8 * t]) out.push(f | (z - 8 * t) << 6 | 1 << 15);
          }
        }
        for (k = -1; k < 2; k += 2) {
          if (c + k < 0 || c + k > 7) continue;
          x = z + k;
          if (b[x] * t < 0) {
            if (letzte) for (n = 5; n > 1; n--) out.push(f | x << 6 | n << 12);
            else out.push(f | x << 6);
          } else if (x === st.ep) out.push(f | x << 6 | 2 << 15);
        }
      } else if (q === 2 || q === 6) {
        l = q === 2 ? SPRUNG[f] : KOENIG[f];
        for (k = 0; k < l.length; k++) { x = b[l[k]] * t; if (x < 0 || (!x && !nurSchlag)) out.push(f | l[k] << 6); }
        if (q === 6 && !nurSchlag) {
          var rechte = t > 0 ? st.r & 3 : st.r >> 2;
          if (rechte && !bedroht(b, f, -t)) {
            if (rechte & 1 && !b[f + 1] && !b[f + 2] && !bedroht(b, f + 1, -t)) out.push(f | (f + 2) << 6 | 3 << 15);
            if (rechte & 2 && !b[f - 1] && !b[f - 2] && !b[f - 3] && !bedroht(b, f - 1, -t)) out.push(f | (f - 2) << 6 | 3 << 15);
          }
        }
      } else {
        for (k = q === 3 ? 4 : 0; k < (q === 4 ? 4 : 8); k++) {
          l = STRAHL[f][k];
          for (n = 0; n < l.length; n++) {
            x = b[l[n]] * t;
            if (x > 0) break;
            if (x || !nurSchlag) out.push(f | l[n] << 6);
            if (x) break;
          }
        }
      }
    }
    return out;
  }

  /* Zug ausführen; gibt zurück, was zum Zurücknehmen nötig ist */
  function mache(st, m) {
    var b = st.b, t = st.t, von = m & 63, nach = m >> 6 & 63, um = m >> 12 & 7, art = m >> 15, q = b[von];
    var alt = { cap: b[nach], ep: st.ep, r: st.r, w: st.w, h: st.h, kw: st.kw, ks: st.ks };
    var w = st.w - WERT[(q + 6) * 64 + von] - WERT[(b[nach] + 6) * 64 + nach], neu = um ? um * t : q;
    b[von] = 0; b[nach] = neu;
    w += WERT[(neu + 6) * 64 + nach];
    st.ep = -1; st.h++;
    if (alt.cap || q === t) st.h = 0;
    if (art === 1) st.ep = (von + nach) >> 1;
    else if (art === 2) { w -= WERT[(6 - t) * 64 + nach + 8 * t]; b[nach + 8 * t] = 0; }
    else if (art === 3) {
      var tv = nach > von ? nach + 1 : nach - 2, tn = nach > von ? nach - 1 : nach + 1;
      b[tn] = b[tv]; b[tv] = 0;
      w += WERT[(4 * t + 6) * 64 + tn] - WERT[(4 * t + 6) * 64 + tv];
    }
    if (q === 6) st.kw = nach; else if (q === -6) st.ks = nach;
    st.r &= BLEIBT[von] & BLEIBT[nach];
    st.w = w; st.t = -t;
    return alt;
  }
  function zurueck(st, m, alt) {
    var b = st.b, t = -st.t, von = m & 63, nach = m >> 6 & 63, art = m >> 15;
    b[von] = m >> 12 & 7 ? t : b[nach];
    b[nach] = alt.cap;
    if (art === 2) b[nach + 8 * t] = -t;
    else if (art === 3) {
      var tv = nach > von ? nach + 1 : nach - 2, tn = nach > von ? nach - 1 : nach + 1;
      b[tv] = b[tn]; b[tn] = 0;
    }
    st.t = t; st.ep = alt.ep; st.r = alt.r; st.w = alt.w; st.h = alt.h; st.kw = alt.kw; st.ks = alt.ks;
  }
  /* Steht der, der gerade gezogen hat, im Schach? (dann war der Zug nicht erlaubt) */
  function verboten(st) { return bedroht(st.b, st.t < 0 ? st.kw : st.ks, st.t); }
  function imSchach(st) { return bedroht(st.b, st.t > 0 ? st.kw : st.ks, -st.t); }
  function zuege(st) {
    return pseudo(st).filter(function (m) {
      var a = mache(st, m), ok = !verboten(st);
      zurueck(st, m, a);
      return ok;
    });
  }

  function start() {
    var g = [4, 2, 3, 5, 6, 3, 2, 4];
    return stellung({ b: g.map(function (x) { return -x; }).concat(new Array(8).fill(-1), new Array(32).fill(0), new Array(8).fill(1), g), t: 1, r: 15, ep: -1, h: 0 });
  }
  /* Aus einfachen Daten (gespeichert oder an den Worker geschickt) eine Stellung aufbauen */
  function stellung(o) {
    var b = Int8Array.from(o.b), w = 0, i;
    for (i = 0; i < 64; i++) w += WERT[(b[i] + 6) * 64 + i];
    return { b: b, t: o.t, r: o.r, ep: o.ep, h: o.h || 0, w: w, kw: b.indexOf(6), ks: b.indexOf(-6) };
  }
  function daten(st) { return { b: Array.from(st.b), t: st.t, r: st.r, ep: st.ep, h: st.h }; }
  /* Kennung für die dreimalige Wiederholung */
  function kennung(st) {
    var ep = st.ep;
    if (ep >= 0) {
      var z = ep + 8 * st.t, c = ep & 7;
      if (!((c > 0 && st.b[z - 1] === st.t) || (c < 7 && st.b[z + 1] === st.t))) ep = -1;
    }
    return st.b.join("") + st.t + "/" + st.r + "/" + ep;
  }

  /* ---------- Suche ---------- */
  var MATT = 900000;
  function hatZug(st) {
    var l = pseudo(st);
    for (var k = 0; k < l.length; k++) {
      var a = mache(st, l[k]), ok = !verboten(st);
      zurueck(st, l[k], a);
      if (ok) return true;
    }
    return false;
  }
  function gewicht(b, m) {
    var o = Math.abs(b[m >> 6 & 63]), v = 0;
    if (o) v = 10 * VAL[o] - Math.abs(b[m & 63]) + 10000;
    if (m >> 12 & 7) v += 8000 + (m >> 12 & 7);
    return v;
  }
  function sortiere(l, w) {
    var s = l.map(function (m, k) { return [w(m), k, m]; });
    s.sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    for (var k = 0; k < l.length; k++) l[k] = s[k][2];
    return l;
  }
  /* Einfache Suche fester Tiefe für Leicht, Mittel und Schwer */
  function fest(st, tiefe, alpha, beta) {
    if (tiefe === 0) return hatZug(st) ? st.w * st.t : imSchach(st) ? -MATT : 0;
    var l = sortiere(pseudo(st), function (m) { return gewicht(st.b, m); }), best = -Infinity, k;
    for (k = 0; k < l.length; k++) {
      var a = mache(st, l[k]);
      if (verboten(st)) { zurueck(st, l[k], a); continue; }
      var v = -fest(st, tiefe - 1, -beta, -alpha);
      zurueck(st, l[k], a);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best > -Infinity ? best : imSchach(st) ? -MATT - tiefe : 0;
  }

  /* Meister: schrittweise tiefer, mit Ruhesuche und Zugtabelle, bis die Zeit um ist */
  var ende = 0, knoten = 0, tabelle = new Map(), killer = [], verlauf = new Int32Array(4096), gesehen = {};
  var ABBRUCH = {};
  function ruhe(st, alpha, beta) {
    if ((++knoten & 2047) === 0 && Date.now() > ende) throw ABBRUCH;
    var v = st.w * st.t;
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
    var l = sortiere(pseudo(st, true), function (m) { return gewicht(st.b, m); }), best = v;
    for (var k = 0; k < l.length; k++) {
      if (!(l[k] >> 12 & 7) && v + VAL[Math.abs(st.b[l[k] >> 6 & 63])] + 200 < alpha) continue;
      var a = mache(st, l[k]);
      if (verboten(st)) { zurueck(st, l[k], a); continue; }
      var w = -ruhe(st, -beta, -alpha);
      zurueck(st, l[k], a);
      if (w > best) best = w;
      if (w > alpha) alpha = w;
      if (alpha >= beta) break;
    }
    return best;
  }
  function tief(st, tiefe, ab, alpha, beta) {
    if ((++knoten & 2047) === 0 && Date.now() > ende) throw ABBRUCH;
    var schach = imSchach(st);
    if (schach) tiefe++;
    if (tiefe <= 0) return ruhe(st, alpha, beta);
    if (st.h >= 100) return 0;
    var key = kennung(st);
    if (gesehen[key]) return 0;
    var e = tabelle.get(key), merk = 0;
    if (e) {
      merk = e.m;
      if (e.d >= tiefe && Math.abs(e.v) < MATT - 1000) {
        if (e.f === 0 || (e.f === 1 && e.v >= beta) || (e.f === 2 && e.v <= alpha)) return e.v;
      }
    }
    var kl = killer[ab] || 0, a0 = alpha, best = -Infinity, bm = 0, n = 0;
    var l = sortiere(pseudo(st), function (m) {
      return m === merk ? 1e6 : gewicht(st.b, m) || (m === kl ? 5000 : Math.min(4000, verlauf[m & 4095]));
    });
    gesehen[key] = 1;
    try {
      for (var k = 0; k < l.length; k++) {
        var m = l[k], still = !st.b[m >> 6 & 63] && !(m >> 12 & 7), a = mache(st, m), v;
        if (verboten(st)) { zurueck(st, m, a); continue; }
        n++;
        try {
          if (n === 1) v = -tief(st, tiefe - 1, ab + 1, -beta, -alpha);
          else {
            /* Spätere stille Züge erst flach mit engem Fenster prüfen */
            var kuerzer = n > 4 && tiefe > 2 && still && !schach ? 1 : 0;
            v = -tief(st, tiefe - 1 - kuerzer, ab + 1, -alpha - 1, -alpha);
            if (v > alpha && (v < beta || kuerzer)) v = -tief(st, tiefe - 1, ab + 1, -beta, -alpha);
          }
        } finally { zurueck(st, m, a); }
        if (v > best) { best = v; bm = m; }
        if (v > alpha) alpha = v;
        if (alpha >= beta) { if (still) { killer[ab] = m; verlauf[m & 4095] += tiefe * tiefe; } break; }
      }
    } finally { delete gesehen[key]; }
    if (!n) return schach ? -MATT + ab : 0;
    if (tabelle.size < 400000) tabelle.set(key, { d: tiefe, v: best, m: bm, f: best >= beta ? 1 : best <= a0 ? 2 : 0 });
    return best;
  }
  function meister(st, l, zeit, bekannt) {
    ende = Date.now() + zeit; knoten = 0; tabelle.clear(); killer = []; verlauf.fill(0); gesehen = {};
    (bekannt || []).forEach(function (k) { gesehen[k] = 1; });
    delete gesehen[kennung(st)];
    sortiere(l, function (m) { return gewicht(st.b, m); });
    var wahl = l[0], breite = st.r === 15 ? 12 : 0; /* in der Eröffnung etwas Abwechslung */
    for (var t = 1; t <= 30; t++) {
      var best = -Infinity, werte = [];
      try {
        l.forEach(function (m) {
          var a = mache(st, m), v;
          try { v = -tief(st, t - 1, 1, -Infinity, -(best - breite - 1)); } finally { zurueck(st, m, a); }
          werte.push([v, m]);
          if (v > best) best = v;
        });
      } catch (x) { if (x !== ABBRUCH) throw x; break; }
      werte.sort(function (x, y) { return y[0] - x[0]; });
      l = werte.map(function (x) { return x[1]; });
      var gut = werte.filter(function (x) { return x[0] >= best - breite; });
      wahl = gut[Math.floor(Math.random() * gut.length)][1];
      if (Math.abs(best) > MATT - 1000 || Date.now() > ende - zeit * .55) break;
    }
    return wahl;
  }

  /* level: 1 Leicht, 2 Mittel, 3 Schwer, 4 Meister */
  function waehle(o, level, bekannt, zeit) {
    var st = stellung(o), l = zuege(st);
    if (level === 1 && Math.random() < 0.4) return l[Math.floor(Math.random() * l.length)];
    if (level >= 4) return meister(st, l, zeit || 1100, bekannt);
    sortiere(l, function (m) { return gewicht(st.b, m); });
    var best = -Infinity, aus = [];
    l.forEach(function (m) {
      var a = mache(st, m), v = -fest(st, level - 1, -Infinity, -(best - 1));
      zurueck(st, m, a);
      if (v > best) { best = v; aus = [m]; } else if (v === best) aus.push(m);
    });
    return aus[Math.floor(Math.random() * aus.length)];
  }

  welt.Schach = { start: start, stellung: stellung, daten: daten, zuege: zuege, mache: mache, zurueck: zurueck, imSchach: imSchach, kennung: kennung, waehle: waehle };
  /* Im Worker: Aufgabe annehmen, Zug zurückschicken */
  if (typeof document === "undefined" && typeof welt.postMessage === "function")
    welt.onmessage = function (e) { welt.postMessage({ nr: e.data.nr, zug: waehle(e.data.st, e.data.level, e.data.bekannt) }); };
})(typeof self !== "undefined" ? self : globalThis);
