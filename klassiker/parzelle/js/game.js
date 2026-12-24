'use strict';

const SIZE = 9;
const MAX_MISCHEN = 3;
const SET_BONUS = 7;
const PARZELLE_BONUS = 8;
const PARZELLE_BONUS_REIN = 16;
const SYMBOL_CHANCE = 0.42;

const FARBEN = [
  { id: 'blumen',  name: 'Blumen'  },
  { id: 'gemuese', name: 'Gemüse'  },
  { id: 'wasser',  name: 'Wasser'  },
  { id: 'wege',    name: 'Wege'    },
  { id: 'baeume',  name: 'Bäume'   },
];

const SYMBOLE = [
  { id: 'sonne',  glyph: '☀' },
  { id: 'bluete', glyph: '✿' },
  { id: 'wabe',   glyph: '⬡' },
];

// ---------- Zufall ----------

function mulberry32(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    getState() { return a >>> 0; },
    setState(s) { a = s >>> 0; },
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function heuteStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const t = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${t}`;
}

// ---------- Spielzustand ----------

let G = null;

function zufallsPlaettchen(rng) {
  let r = rng.next() * SHAPES_GESAMTGEWICHT;
  let form = SHAPES[0];
  for (const f of SHAPES) {
    r -= f.weight;
    if (r <= 0) { form = f; break; }
  }
  const cells = form.cells.map(c => c.slice());
  const farbe = Math.floor(rng.next() * FARBEN.length);
  let symbol = null;
  if (rng.next() < SYMBOL_CHANCE) {
    symbol = {
      art: Math.floor(rng.next() * SYMBOLE.length),
      zelle: Math.floor(rng.next() * cells.length),
    };
  }
  return { cells, farbe, symbol };
}

function neuesSpiel(modus) {
  const heute = heuteStr();
  const seed = modus === 'taeglich'
    ? hashStr('parzelle-' + heute)
    : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const rng = mulberry32(seed);
  G = {
    modus, heute, rng,
    brett: Array.from({ length: SIZE }, () => Array(SIZE).fill(null)),
    markt: [zufallsPlaettchen(rng), zufallsPlaettchen(rng), zufallsPlaettchen(rng)],
    punkte: 0,
    detail: { nachbarschaft: 0, parzellen: 0, sammlung: 0, luecken: 0 },
    mischen: MAX_MISCHEN,
    zuege: 0,
    symbole: [0, 0, 0],
    sets: 0,
    parzelleFertig: Array(9).fill(false),
    parzelleRein: Array(9).fill(false),
    verlauf: [],
    vorbei: false,
    endInfo: null,
  };
  return G;
}

function schnappschuss() {
  G.verlauf.push({
    brett: structuredClone(G.brett),
    markt: structuredClone(G.markt),
    punkte: G.punkte,
    detail: { ...G.detail },
    mischen: G.mischen,
    zuege: G.zuege,
    symbole: [...G.symbole],
    sets: G.sets,
    parzelleFertig: [...G.parzelleFertig],
    parzelleRein: [...G.parzelleRein],
    rngState: G.rng.getState(),
  });
}

function rueckgaengig() {
  const s = G.verlauf.pop();
  if (!s) return false;
  G.brett = s.brett;
  G.markt = s.markt;
  G.punkte = s.punkte;
  G.detail = s.detail;
  G.mischen = s.mischen;
  G.zuege = s.zuege;
  G.symbole = s.symbole;
  G.sets = s.sets;
  G.parzelleFertig = s.parzelleFertig;
  G.parzelleRein = s.parzelleRein;
  G.rng.setState(s.rngState);
  G.vorbei = false;
  G.endInfo = null;
  return true;
}

// ---------- Platzierung ----------

function frei(x, y) {
  return x >= 0 && y >= 0 && x < SIZE && y < SIZE && !G.brett[y][x];
}

function passtBei(cells, ox, oy) {
  return cells.every(([x, y]) => frei(x + ox, y + oy));
}

function passtIrgendwo(plaettchen) {
  for (const c of orientierungen(plaettchen.cells)) {
    const { w, h } = abmessungen(c);
    for (let oy = 0; oy <= SIZE - h; oy++) {
      for (let ox = 0; ox <= SIZE - w; ox++) {
        if (passtBei(c, ox, oy)) return true;
      }
    }
  }
  return false;
}

function marktPasst() {
  return G.markt.some(p => passtIrgendwo(p));
}

// offsets: absolute Brettkoordinaten [[x,y],...] in Zellreihenfolge des Plättchens.
function platziere(slot, offsets) {
  const st = G.markt[slot];
  if (G.vorbei || !offsets.every(([x, y]) => frei(x, y))) return null;
  schnappschuss();

  const ereignis = { nachbar: 0, parzellen: [], setsNeu: 0, zellen: offsets, farbe: st.farbe };

  offsets.forEach(([x, y], i) => {
    G.brett[y][x] = {
      farbe: st.farbe,
      symbol: st.symbol && st.symbol.zelle === i ? st.symbol.art : null,
    };
  });

  // Nachbarschaft: +1 je gleichfarbige, bereits vorhandene Nachbarzelle
  const neu = new Set(offsets.map(([x, y]) => y * SIZE + x));
  let n = 0;
  for (const [x, y] of offsets) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ax = x + dx, ay = y + dy;
      if (ax < 0 || ay < 0 || ax >= SIZE || ay >= SIZE) continue;
      if (neu.has(ay * SIZE + ax)) continue;
      const z = G.brett[ay][ax];
      if (z && z.farbe === st.farbe) n++;
    }
  }
  ereignis.nachbar = n;
  G.detail.nachbarschaft += n;
  G.punkte += n;

  // Parzellen: neu vollständige 3×3-Felder werten
  for (let p = 0; p < 9; p++) {
    if (G.parzelleFertig[p]) continue;
    const px = (p % 3) * 3, py = Math.floor(p / 3) * 3;
    let voll = true;
    const farben = new Set();
    for (let dy = 0; dy < 3 && voll; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        const z = G.brett[py + dy][px + dx];
        if (!z) { voll = false; break; }
        farben.add(z.farbe);
      }
    }
    if (!voll) continue;
    const rein = farben.size <= 2;
    const bonus = rein ? PARZELLE_BONUS_REIN : PARZELLE_BONUS;
    G.parzelleFertig[p] = true;
    G.parzelleRein[p] = rein;
    G.detail.parzellen += bonus;
    G.punkte += bonus;
    ereignis.parzellen.push({ index: p, rein, bonus });
  }

  // Sammlung: komplette Sets aus ☀ + ✿ + ⬡
  if (st.symbol) {
    G.symbole[st.symbol.art]++;
    const neueSets = Math.min(...G.symbole) - G.sets;
    if (neueSets > 0) {
      G.sets += neueSets;
      const pts = neueSets * SET_BONUS;
      G.detail.sammlung += pts;
      G.punkte += pts;
      ereignis.setsNeu = neueSets;
    }
  }

  G.zuege++;
  G.markt[slot] = zufallsPlaettchen(G.rng);

  if (!marktPasst()) {
    if (G.mischen <= 0) {
      beende();
      ereignis.ende = true;
    } else {
      ereignis.klemmt = true;
    }
  }
  return ereignis;
}

function mische() {
  if (G.vorbei || G.mischen <= 0) return null;
  schnappschuss();
  G.mischen--;
  G.markt = [zufallsPlaettchen(G.rng), zufallsPlaettchen(G.rng), zufallsPlaettchen(G.rng)];
  const e = {};
  if (!marktPasst()) {
    if (G.mischen <= 0) {
      beende();
      e.ende = true;
    } else {
      e.klemmt = true;
    }
  }
  return e;
}

// ---------- Ende & Rekorde ----------

function rekordKey(modus, heute) {
  return modus === 'taeglich' ? `parzelle.best.taeglich.${heute}` : 'parzelle.best.frei';
}

function ladeRekord() {
  const roh = localStorage.getItem(rekordKey(G.modus, G.heute));
  return roh === null ? null : Number(roh);
}

function beende() {
  let leer = 0;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!G.brett[y][x]) leer++;
    }
  }
  G.detail.luecken = -leer;
  G.punkte += G.detail.luecken;
  G.vorbei = true;

  const alt = ladeRekord();
  const neu = alt === null || G.punkte > alt;
  if (neu) localStorage.setItem(rekordKey(G.modus, G.heute), String(G.punkte));
  G.endInfo = { neu, alt, leer };
}
