/* Offline-Betrieb der Spielesammlung.
   Zuerst wird immer das Netz gefragt, damit Verbesserungen sofort ankommen; ohne Netz
   (oder wenn es sehr lange dauert) springt der Vorrat ein. Die Startseite bittet nach dem
   Laden darum, fehlende Dateien nachzufüllen – dann läuft jedes Spiel auch offline. */
const VORRAT = 'spielesammlung-1';
const GEDULD = 5000;
const DATEIEN = [
  'bilder/2048.svg',
  'bilder/backgammon.svg',
  'bilder/balatra.svg',
  'bilder/dame.svg',
  'bilder/dorfwacht.svg',
  'bilder/entwirren.svg',
  'bilder/galgenraten.svg',
  'bilder/gehirnjogging.svg',
  'bilder/hanoi.svg',
  'bilder/holz.svg',
  'bilder/kniffel.svg',
  'bilder/kopfrechnen.svg',
  'bilder/lightsout.svg',
  'bilder/mahjong.svg',
  'bilder/mastermind.svg',
  'bilder/memory.svg',
  'bilder/minesweeper.svg',
  'bilder/muehle.svg',
  'bilder/nonogramm.svg',
  'bilder/parzelle.svg',
  'bilder/reversi.svg',
  'bilder/rummy.svg',
  'bilder/sammlung-180.png',
  'bilder/sammlung-192.png',
  'bilder/sammlung-512-voll.png',
  'bilder/sammlung-512.png',
  'bilder/sammlung.svg',
  'bilder/schach.svg',
  'bilder/schiebepuzzle.svg',
  'bilder/senso.svg',
  'bilder/solitaer.svg',
  'bilder/solitaire.svg',
  'bilder/sudoku.svg',
  'bilder/tictactoe.svg',
  'bilder/vier-gewinnt.svg',
  'bilder/viererbande.svg',
  'bilder/wortdreher.svg',
  'bilder/wortel.svg',
  'bilder/zahlen-merken.svg',
  'css/bruecke.css',
  'css/common.css',
  'css/start.css',
  'games/2048.html',
  'games/dame.html',
  'games/galgenraten.html',
  'games/hanoi.html',
  'games/kniffel.html',
  'games/kopfrechnen.html',
  'games/lightsout.html',
  'games/mastermind.html',
  'games/memory.html',
  'games/minesweeper.html',
  'games/muehle.html',
  'games/nonogramm.html',
  'games/reversi.html',
  'games/schach.html',
  'games/schiebepuzzle.html',
  'games/senso.html',
  'games/solitaer.html',
  'games/tictactoe.html',
  'games/vier-gewinnt.html',
  'games/wortdreher.html',
  'games/zahlen-merken.html',
  'index.html',
  'js/bruecke.js',
  'js/common.js',
  'js/schach-ki.js',
  'js/spiele.js',
  'js/start.js',
  'js/woerter.js',
  'klassiker/backgammon/app.js',
  'klassiker/backgammon/index.html',
  'klassiker/backgammon/style.css',
  'klassiker/balatra/css/style.css',
  'klassiker/balatra/index.html',
  'klassiker/balatra/js/data.js',
  'klassiker/balatra/js/game.js',
  'klassiker/balatra/js/i18n.js',
  'klassiker/dorfwacht/css/style.css',
  'klassiker/dorfwacht/index.html',
  'klassiker/dorfwacht/js/data.js',
  'klassiker/dorfwacht/js/game.js',
  'klassiker/entwirren/css/style.css',
  'klassiker/entwirren/index.html',
  'klassiker/entwirren/js/audio.js',
  'klassiker/entwirren/js/levels.js',
  'klassiker/entwirren/js/logic.js',
  'klassiker/entwirren/js/main.js',
  'klassiker/entwirren/js/rope.js',
  'klassiker/entwirren/js/scene.js',
  'klassiker/entwirren/js/worker.js',
  'klassiker/entwirren/lib/three.module.min.js',
  'klassiker/gehirnjogging/css/common.css',
  'klassiker/gehirnjogging/icon.svg',
  'klassiker/gehirnjogging/index.html',
  'klassiker/gehirnjogging/js/common.js',
  'klassiker/gehirnjogging/js/uebungen.js',
  'klassiker/gehirnjogging/ueber.html',
  'klassiker/gehirnjogging/uebungen/bremse.html',
  'klassiker/gehirnjogging/uebungen/doppelspur.html',
  'klassiker/gehirnjogging/uebungen/gehoer.html',
  'klassiker/gehirnjogging/uebungen/marktstand.html',
  'klassiker/gehirnjogging/uebungen/merkzettel.html',
  'klassiker/gehirnjogging/uebungen/regelwechsel.html',
  'klassiker/gehirnjogging/uebungen/stadtplan.html',
  'klassiker/gehirnjogging/uebungen/weitblick.html',
  'klassiker/mahjong/icon.svg',
  'klassiker/mahjong/index.html',
  'klassiker/parzelle/css/style.css',
  'klassiker/parzelle/index.html',
  'klassiker/parzelle/js/game.js',
  'klassiker/parzelle/js/shapes.js',
  'klassiker/parzelle/js/ui.js',
  'klassiker/rummy/game.js',
  'klassiker/rummy/index.html',
  'klassiker/rummy/style.css',
  'klassiker/solitaire/app.js',
  'klassiker/solitaire/cards.js',
  'klassiker/solitaire/freecell.js',
  'klassiker/solitaire/icon.svg',
  'klassiker/solitaire/index.html',
  'klassiker/solitaire/klondike.js',
  'klassiker/solitaire/pyramid.js',
  'klassiker/solitaire/spider.js',
  'klassiker/solitaire/styles.css',
  'klassiker/sudoku/icon.svg',
  'klassiker/sudoku/index.html',
  'klassiker/viererbande/css/style.css',
  'klassiker/viererbande/icon.svg',
  'klassiker/viererbande/index.html',
  'klassiker/viererbande/js/app.js',
  'klassiker/viererbande/js/raetsel.js',
  'klassiker/wortel/css/style.css',
  'klassiker/wortel/icon.svg',
  'klassiker/wortel/index.html',
  'klassiker/wortel/js/app.js',
  'klassiker/wortel/js/words.js',
  'manifest.webmanifest',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VORRAT).then(c => c.addAll(['index.html', 'css/common.css', 'css/start.css', 'js/common.js', 'js/spiele.js', 'js/start.js'])));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith('spielesammlung-') && name !== VORRAT) await caches.delete(name);
  await self.clients.claim();
})()));

async function auffuellen() {
  const c = await caches.open(VORRAT);
  const da = new Set((await c.keys()).map(r => r.url));
  const fehlt = DATEIEN.map(d => new URL(d, self.registration.scope).href).filter(u => !da.has(u));
  const arbeiter = async () => {
    for (let u; (u = fehlt.shift());) { try { await c.add(u); } catch (e) { /* beim nächsten Mal */ } }
  };
  await Promise.all([arbeiter(), arbeiter(), arbeiter()]);
}
self.addEventListener('message', e => { if (e.data === 'auffuellen') e.waitUntil(auffuellen()); });

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;
  /* „…/“ und „…/index.html“ sind dieselbe Seite */
  const schluessel = url.origin + url.pathname.replace(/\/$/, '/index.html');
  const netz = (async () => {
    const antwort = await fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' }));
    if (antwort.ok && antwort.type === 'basic' && !antwort.redirected) {
      const kopie = antwort.clone();
      caches.open(VORRAT).then(c => c.put(schluessel, kopie)).catch(() => {});
    }
    return antwort;
  })();
  e.respondWith((async () => {
    const vorrat = () => caches.match(schluessel, { ignoreVary: true });
    let wecker;
    const zuLange = new Promise(ok => { wecker = setTimeout(async () => { const v = await vorrat(); if (v) ok(v); }, GEDULD); });
    try { return await Promise.race([netz, zuLange]); }
    catch (fehler) { const v = await vorrat(); if (v) return v; throw fehler; }
    finally { clearTimeout(wecker); }
  })());
});
