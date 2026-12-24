/* Holt die eigenständigen Spiele aus ihren Projektordnern in die Sammlung.
 *
 *   node tools/importieren.mjs            alle Spiele
 *   node tools/importieren.mjs sudoku     nur eines
 *
 * Die Originalordner werden nur gelesen. In der Kopie passiert genau dreierlei:
 *   1. js/bruecke.js wird als Erstes im <head> geladen (Heimknopf, gemeinsames
 *      Hell/Dunkel, „zuletzt gespielt“),
 *   2. der eigene Service Worker wird abgeschaltet – den Offline-Betrieb
 *      übernimmt sw.js der Sammlung,
 *   3. das eigene App-Manifest entfällt, damit nur die Sammlung installiert wird.
 * Änderungen also immer im Originalprojekt machen und danach neu importieren.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SAMMLUNG = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROJEKTE = resolve(SAMMLUNG, '..');

/* swAbloesen: Unter diesem Pfad war schon ein eigener Service Worker im Umlauf.
   Er wird durch einen ersetzt, der sich selbst abmeldet. */
const SPIELE = {
  backgammon:   { ordner: 'Backgammon',   dateien: ['index.html', 'app.js', 'style.css'] },
  mahjong:      { ordner: 'Mahjong',      dateien: ['index.html', 'icon.svg'], swAbloesen: 'mahjong-' },
  solitaire:    { ordner: 'Solitaire',    dateien: ['index.html', 'icon.svg', 'styles.css', 'app.js', 'cards.js', 'klondike.js', 'spider.js', 'freecell.js', 'pyramid.js'], swAbloesen: 'solitaire-' },
  sudoku:       { ordner: 'Sudoku',       dateien: ['index.html', 'icon.svg'], swAbloesen: 'sudoku-' },
  rummy:        { ordner: 'Rummy',        dateien: ['index.html', 'game.js', 'style.css'] },
  wortel:       { ordner: 'Wortel',       dateien: ['index.html', 'icon.svg', 'css', 'js', 'tools/COPYING-igerman98-GPLv3.txt'] },
  viererbande:  { ordner: 'Viererbande',  dateien: ['index.html', 'icon.svg', 'css', 'js'] },
  entwirren:    { ordner: 'Untangle',     dateien: ['index.html', 'css', 'js', 'lib'] },
  parzelle:     { ordner: 'Parzelle',     dateien: ['index.html', 'css', 'js'] },
  dorfwacht:    { ordner: 'Dorfwacht',    dateien: ['index.html', 'css', 'js'] },
  balatra:      { ordner: 'Balatra',      dateien: ['index.html', 'css', 'js'] },
  gehirnjogging:{ ordner: 'Gehirnjogging',dateien: ['index.html', 'ueber.html', 'icon.svg', 'css', 'js', 'uebungen'] },
};

const SW_ABLOESUNG = praefix => `/* Dieses Spiel gehört jetzt fest zur Spielesammlung, deren eigener Service Worker
   den Offline-Betrieb übernimmt. Früher installierte Fassungen melden sich hier ab. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('${praefix}')) await caches.delete(name);
  await self.registration.unregister();
})()));
`;

function alleDateien(ordner) {
  return readdirSync(ordner, { withFileTypes: true }).flatMap(e => {
    const p = join(ordner, e.name);
    return e.isDirectory() ? alleDateien(p) : [p];
  });
}

function anpassen(name, ziel) {
  for (const datei of alleDateien(ziel)) {
    if (!/\.(html|js)$/.test(datei) || /[\\/]lib[\\/]/.test(datei)) continue;
    const alt = readFileSync(datei, 'utf8');
    let neu = alt.replace(/navigator\.serviceWorker\.register\((['"])\.?\/?sw\.js\1\)/g, 'Promise.resolve()');
    if (datei.endsWith('.html')) {
      neu = neu.replace(/[ \t]*<link rel="manifest"[^>]*>\r?\n/g, '');
      if (dirname(datei) === ziel || name === 'gehirnjogging') {
        const hoch = '../'.repeat(datei.slice(SAMMLUNG.length + 1).split(/[\\/]/).length - 1);
        const bruecke = `\n<link rel="stylesheet" href="${hoch}css/bruecke.css">\n<script src="${hoch}js/bruecke.js" data-spiel="${name}"></script>`;
        const mit = neu.replace(/<meta charset="?utf-8"?\s*\/?>/i, m => m + bruecke);
        if (mit === neu) throw new Error('Kein <meta charset> gefunden: ' + datei);
        neu = mit;
      }
    }
    if (/serviceWorker\.register/.test(neu)) throw new Error('Service Worker nicht abgeschaltet: ' + datei);
    if (neu !== alt) writeFileSync(datei, neu);
  }
}

const wunsch = process.argv.slice(2);
for (const name of wunsch.length ? wunsch : Object.keys(SPIELE)) {
  const s = SPIELE[name];
  if (!s) { console.error('Unbekanntes Spiel: ' + name + '\nMöglich: ' + Object.keys(SPIELE).join(', ')); process.exit(1); }
  const quelle = join(PROJEKTE, s.ordner), ziel = join(SAMMLUNG, 'klassiker', name);
  const fehlt = s.dateien.filter(d => !existsSync(join(quelle, d)));
  if (fehlt.length) { console.error(`${name}: im Projektordner fehlt ${fehlt.join(', ')} – übersprungen`); process.exitCode = 1; continue; }
  rmSync(ziel, { recursive: true, force: true });
  for (const d of s.dateien) {
    mkdirSync(dirname(join(ziel, d)), { recursive: true });
    cpSync(join(quelle, d), join(ziel, d), { recursive: true });
  }
  anpassen(name, ziel);
  if (s.swAbloesen) writeFileSync(join(ziel, 'sw.js'), SW_ABLOESUNG(s.swAbloesen));
  const dateien = alleDateien(ziel);
  console.log(`${name.padEnd(14)} ${String(dateien.length).padStart(3)} Dateien  ${Math.round(dateien.reduce((a, d) => a + statSync(d).size, 0) / 1024)} KB`);
}
