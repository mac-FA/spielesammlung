'use strict';

(function () {

  const $ = id => document.getElementById(id);

  const brettEl = $('brett');
  const popupsEl = $('popups');
  const marktEl = $('markt');
  const hinweisEl = $('hinweis');

  const hoverFaehig = matchMedia('(hover:hover) and (pointer:fine)').matches;

  const zellen = [];      // zellen[y][x] -> div
  const parzellenEl = []; // 9 Parzellen-Container
  let gewaehlt = 0;       // Markt-Slot
  let geist = [];         // aktuell markierte Geister-Zellen [[x,y],...]
  let wartePos = null;    // Touch: erster Tipp setzt Vorschau
  let letztePos = null;   // letzte Brettposition für Geist-Refresh

  // ---------- Aufbau ----------

  function baueBrett() {
    for (let y = 0; y < SIZE; y++) zellen.push([]);
    for (let p = 0; p < 9; p++) {
      const pa = document.createElement('div');
      pa.className = 'parzelle';
      for (let i = 0; i < 9; i++) {
        const x = (p % 3) * 3 + (i % 3);
        const y = Math.floor(p / 3) * 3 + Math.floor(i / 3);
        const z = document.createElement('div');
        z.className = 'zelle';
        z.dataset.x = x;
        z.dataset.y = y;
        pa.appendChild(z);
        zellen[y][x] = z;
      }
      parzellenEl.push(pa);
      brettEl.appendChild(pa);
    }
  }

  // ---------- Rendering ----------

  function renderZelle(x, y) {
    const el = zellen[y][x];
    const z = G.brett[y][x];
    el.className = 'zelle' + (z ? ' belegt f-' + FARBEN[z.farbe].id : '');
    el.innerHTML = z && z.symbol !== null
      ? `<span class="sym">${SYMBOLE[z.symbol].glyph}</span>` : '';
  }

  function renderBrett() {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) renderZelle(x, y);
    }
    for (let p = 0; p < 9; p++) {
      parzellenEl[p].classList.toggle('fertig', G.parzelleFertig[p]);
      parzellenEl[p].classList.toggle('rein', G.parzelleRein[p]);
    }
  }

  function renderMarkt() {
    marktEl.innerHTML = '';
    G.markt.forEach((st, i) => {
      const slot = document.createElement('button');
      slot.className = 'markt-slot' + (i === gewaehlt ? ' gewaehlt' : '');
      const passt = passtIrgendwo(st);
      if (!passt) slot.classList.add('passt-nicht');
      slot.dataset.slot = i;

      const { w, h } = abmessungen(st.cells);
      const mini = document.createElement('div');
      mini.className = 'mini';
      mini.style.gridTemplateColumns = `repeat(${w}, var(--mz))`;
      mini.style.gridTemplateRows = `repeat(${h}, var(--mz))`;
      const belegt = new Map();
      st.cells.forEach(([x, y], idx) => belegt.set(y * 10 + x, idx));
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const mz = document.createElement('div');
          const idx = belegt.get(y * 10 + x);
          if (idx !== undefined) {
            mz.className = 'mz f-' + FARBEN[st.farbe].id;
            if (st.symbol && st.symbol.zelle === idx) {
              mz.innerHTML = `<span class="sym">${SYMBOLE[st.symbol.art].glyph}</span>`;
            }
          } else {
            mz.className = 'mz leer';
          }
          mini.appendChild(mz);
        }
      }
      slot.appendChild(mini);
      if (!passt) {
        const hint = document.createElement('span');
        hint.className = 'passt-hinweis';
        hint.textContent = 'passt nicht';
        slot.appendChild(hint);
      }
      marktEl.appendChild(slot);
    });
  }

  function renderStatus() {
    $('punkte').textContent = G.punkte;
    const rekord = ladeRekord();
    $('rekord').textContent = rekord === null ? '–' : rekord;
    $('mischen-rest').textContent = G.mischen;
    $('b-nachbar').textContent = G.detail.nachbarschaft;
    $('b-parzellen').textContent = G.detail.parzellen;
    $('b-sammlung').textContent = G.detail.sammlung;
    $('c-sonne').textContent = G.symbole[0];
    $('c-bluete').textContent = G.symbole[1];
    $('c-wabe').textContent = G.symbole[2];
    $('btn-undo').disabled = G.verlauf.length === 0;
    $('btn-mischen').disabled = G.vorbei || G.mischen <= 0;
    $('btn-drehen').disabled = G.vorbei;
    $('btn-spiegeln').disabled = G.vorbei;
    $('tab-frei').classList.toggle('aktiv', G.modus === 'frei');
    $('tab-taeglich').classList.toggle('aktiv', G.modus === 'taeglich');
  }

  function renderAll() {
    renderBrett();
    renderMarkt();
    renderStatus();
  }

  function hinweis(text) {
    hinweisEl.textContent = text;
  }

  function standardHinweis() {
    if (G.modus === 'taeglich') {
      const [j, m, t] = G.heute.split('-');
      hinweis(`Tagesgarten vom ${t}.${m}.${j} – gleiche Plättchen für alle.`);
    } else {
      hinweis(hoverFaehig
        ? 'Plättchen wählen, R dreht, F spiegelt, Klick legt ab.'
        : 'Plättchen wählen, aufs Brett tippen, zum Ablegen erneut tippen.');
    }
  }

  // ---------- Geist (Platzierungsvorschau) ----------

  function ankerZelle(cells) {
    let cx = 0, cy = 0;
    for (const [x, y] of cells) { cx += x; cy += y; }
    cx /= cells.length; cy /= cells.length;
    let best = cells[0], bd = Infinity;
    for (const c of cells) {
      const d = (c[0] - cx) ** 2 + (c[1] - cy) ** 2;
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  function geistOffsets(x, y) {
    const st = G.markt[gewaehlt];
    const [ax, ay] = ankerZelle(st.cells);
    return st.cells.map(([cx, cy]) => [x + cx - ax, y + cy - ay]);
  }

  function loescheGeist() {
    for (const [x, y] of geist) {
      if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) renderZelle(x, y);
    }
    geist = [];
  }

  function zeichneGeist(x, y) {
    loescheGeist();
    if (G.vorbei) return;
    const st = G.markt[gewaehlt];
    const offsets = geistOffsets(x, y);
    const gueltig = offsets.every(([ox, oy]) => frei(ox, oy));
    offsets.forEach(([ox, oy], i) => {
      if (ox < 0 || oy < 0 || ox >= SIZE || oy >= SIZE) return;
      const el = zellen[oy][ox];
      el.classList.add('geist');
      if (gueltig) {
        el.classList.add('f-' + FARBEN[st.farbe].id);
        if (st.symbol && st.symbol.zelle === i) {
          el.innerHTML = `<span class="sym">${SYMBOLE[st.symbol.art].glyph}</span>`;
        }
      } else {
        el.classList.add('schlecht');
      }
      geist.push([ox, oy]);
    });
    return gueltig;
  }

  // ---------- Punkte-Popups ----------

  let popupVersatz = 0;

  function popup(text, x, y, extraKlasse) {
    const zielRect = zellen[y][x].getBoundingClientRect();
    const basisRect = popupsEl.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'popup' + (extraKlasse ? ' ' + extraKlasse : '');
    el.textContent = text;
    el.style.left = (zielRect.left - basisRect.left + zielRect.width / 2) + 'px';
    el.style.top = (zielRect.top - basisRect.top + zielRect.height / 2 - popupVersatz) + 'px';
    popupsEl.appendChild(el);
    popupVersatz += 26;
    setTimeout(() => { el.remove(); popupVersatz = Math.max(0, popupVersatz - 26); }, 1500);
  }

  // ---------- Aktionen ----------

  function autoWahl() {
    if (!passtIrgendwo(G.markt[gewaehlt])) {
      const idx = G.markt.findIndex(p => passtIrgendwo(p));
      if (idx >= 0) gewaehlt = idx;
    }
  }

  function lege(x, y) {
    const offsets = geistOffsets(x, y);
    loescheGeist();
    const ereignis = platziere(gewaehlt, offsets);
    if (!ereignis) return;
    wartePos = null;

    autoWahl();
    renderAll();

    for (const [ox, oy] of offsets) {
      zellen[oy][ox].classList.add('neu');
      setTimeout(() => zellen[oy][ox].classList.remove('neu'), 350);
    }

    const [ax, ay] = offsets[Math.floor(offsets.length / 2)];
    if (ereignis.nachbar > 0) popup(`+${ereignis.nachbar} Nachbarschaft`, ax, ay);
    for (const pz of ereignis.parzellen) {
      const px = (pz.index % 3) * 3 + 1;
      const py = Math.floor(pz.index / 3) * 3 + 1;
      popup(`+${pz.bonus} Parzelle${pz.rein ? ' – sortenrein!' : ''}`, px, py, 'stark');
    }
    if (ereignis.setsNeu > 0) {
      popup(`+${ereignis.setsNeu * SET_BONUS} Sammlung ☀✿⬡`, 4, 0, 'stark');
    }

    if (ereignis.ende) {
      zeigeEnde();
    } else if (ereignis.klemmt) {
      hinweis('Kein Plättchen passt – mische den Markt neu!');
      $('btn-mischen').classList.add('pulsieren');
    } else {
      $('btn-mischen').classList.remove('pulsieren');
      standardHinweis();
    }
  }

  function klick(x, y) {
    if (G.vorbei) return;
    const st = G.markt[gewaehlt];
    if (!passtIrgendwo(st)) { hinweis('Dieses Plättchen passt nirgends – wähle ein anderes.'); return; }
    const offsets = geistOffsets(x, y);
    const gueltig = offsets.every(([ox, oy]) => frei(ox, oy));

    if (hoverFaehig) {
      if (gueltig) lege(x, y);
      else hinweis('Hier ist kein Platz.');
      return;
    }
    // Touch: erster Tipp = Vorschau, zweiter Tipp auf dieselbe Zelle = ablegen
    if (wartePos && wartePos.x === x && wartePos.y === y && gueltig) {
      lege(x, y);
    } else {
      wartePos = { x, y };
      letztePos = { x, y };
      zeichneGeist(x, y);
      hinweis(gueltig ? 'Erneut tippen zum Ablegen – R dreht, F spiegelt.' : 'Hier ist kein Platz.');
    }
  }

  function dreheAktion() {
    if (G.vorbei) return;
    const st = G.markt[gewaehlt];
    st.cells = drehe(st.cells);
    renderMarkt();
    if (letztePos) zeichneGeist(letztePos.x, letztePos.y);
  }

  function spiegleAktion() {
    if (G.vorbei) return;
    const st = G.markt[gewaehlt];
    st.cells = spiegle(st.cells);
    renderMarkt();
    if (letztePos) zeichneGeist(letztePos.x, letztePos.y);
  }

  function mischeAktion() {
    const e = mische();
    if (!e) return;
    wartePos = null;
    loescheGeist();
    gewaehlt = 0;
    autoWahl();
    $('btn-mischen').classList.remove('pulsieren');
    renderAll();
    if (e.ende) zeigeEnde();
    else if (e.klemmt) hinweis('Immer noch nichts – mische erneut!');
    else standardHinweis();
  }

  function undoAktion() {
    if (!rueckgaengig()) return;
    wartePos = null;
    geist = [];
    $('overlay-ende').classList.add('versteckt');
    $('btn-mischen').classList.remove('pulsieren');
    autoWahl();
    renderAll();
    standardHinweis();
  }

  function neuesSpielStarten(modus) {
    neuesSpiel(modus);
    gewaehlt = 0;
    wartePos = null;
    letztePos = null;
    geist = [];
    popupsEl.innerHTML = '';
    $('overlay-ende').classList.add('versteckt');
    $('btn-mischen').classList.remove('pulsieren');
    renderAll();
    standardHinweis();
  }

  function moduswechsel(modus) {
    if (G && G.modus === modus && !G.vorbei && G.zuege === 0) return;
    if (G && !G.vorbei && G.zuege > 0) {
      if (!confirm('Aktuelles Spiel verwerfen?')) return;
    }
    neuesSpielStarten(modus);
  }

  // ---------- Overlays ----------

  function zeigeEnde() {
    $('e-nachbar').textContent = G.detail.nachbarschaft;
    $('e-parzellen').textContent = G.detail.parzellen;
    $('e-sammlung').textContent = G.detail.sammlung;
    $('e-luecken').textContent = G.detail.luecken;
    $('e-gesamt').textContent = G.punkte;
    const info = G.endInfo;
    $('ende-rekord').textContent = info.neu
      ? '★ Neuer Rekord!'
      : `Rekord: ${info.alt} Punkte`;
    $('ende-rekord').classList.toggle('neu-rekord', info.neu);
    $('overlay-ende').classList.remove('versteckt');
    renderStatus();
  }

  function zeigeRegeln() {
    $('overlay-regeln').classList.remove('versteckt');
  }

  // ---------- Ereignisse ----------

  function ereignisse() {
    brettEl.addEventListener('mouseover', e => {
      if (!hoverFaehig) return;
      const z = e.target.closest('.zelle');
      if (!z) return;
      const x = +z.dataset.x, y = +z.dataset.y;
      letztePos = { x, y };
      zeichneGeist(x, y);
    });
    brettEl.addEventListener('mouseleave', () => {
      if (hoverFaehig) { loescheGeist(); letztePos = null; }
    });
    brettEl.addEventListener('click', e => {
      const z = e.target.closest('.zelle');
      if (!z) return;
      klick(+z.dataset.x, +z.dataset.y);
    });
    brettEl.addEventListener('contextmenu', e => {
      e.preventDefault();
      dreheAktion();
    });

    marktEl.addEventListener('click', e => {
      const slot = e.target.closest('.markt-slot');
      if (!slot) return;
      gewaehlt = +slot.dataset.slot;
      wartePos = null;
      loescheGeist();
      renderMarkt();
      if (letztePos && hoverFaehig) zeichneGeist(letztePos.x, letztePos.y);
    });

    $('btn-drehen').addEventListener('click', dreheAktion);
    $('btn-spiegeln').addEventListener('click', spiegleAktion);
    $('btn-mischen').addEventListener('click', mischeAktion);
    $('btn-undo').addEventListener('click', undoAktion);
    $('btn-neu').addEventListener('click', () => moduswechsel(G.modus));
    $('btn-regeln').addEventListener('click', zeigeRegeln);
    $('btn-regeln-zu').addEventListener('click', () => $('overlay-regeln').classList.add('versteckt'));
    $('btn-nochmal').addEventListener('click', () => neuesSpielStarten(G.modus));
    $('btn-ende-zu').addEventListener('click', () => $('overlay-ende').classList.add('versteckt'));
    $('tab-frei').addEventListener('click', () => moduswechsel('frei'));
    $('tab-taeglich').addEventListener('click', () => moduswechsel('taeglich'));

    document.querySelectorAll('.overlay').forEach(ov => {
      ov.addEventListener('click', e => {
        if (e.target === ov) ov.classList.add('versteckt');
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.overlay').forEach(ov => ov.classList.add('versteckt'));
        return;
      }
      if (e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === '2' || k === '3') {
        gewaehlt = +k - 1;
        renderMarkt();
        if (letztePos) zeichneGeist(letztePos.x, letztePos.y);
      } else if (k === 'r') {
        dreheAktion();
      } else if (k === 'f') {
        spiegleAktion();
      } else if (k === 'u' || k === 'z') {
        undoAktion();
      }
    });
  }

  // ---------- Start ----------

  baueBrett();
  ereignisse();
  neuesSpielStarten('frei');
  if (!localStorage.getItem('parzelle.intro')) {
    zeigeRegeln();
    localStorage.setItem('parzelle.intro', '1');
  }

})();
