/* Schreibt die Liste der Dateien für den Offline-Betrieb in sw.js.
   Nach dem Hinzufügen oder Entfernen von Dateien:  node tools/offline.mjs */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const W = resolve(fileURLToPath(new URL('..', import.meta.url)));
const alle = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(join(d, e.name)) : [join(d, e.name)]);
const dateien = [join(W, 'index.html'), join(W, 'manifest.webmanifest'), ...['css', 'js', 'bilder', 'games', 'klassiker'].flatMap(o => alle(join(W, o)))]
  .filter(f => !/[\\/]sw\.js$|\.txt$|\.md$/.test(f));
const liste = dateien.map(f => relative(W, f).replace(/\\/g, '/')).sort();
const sw = readFileSync(join(W, 'sw.js'), 'utf8');
writeFileSync(join(W, 'sw.js'), sw.replace(/const DATEIEN = \[[\s\S]*?\];/, () => 'const DATEIEN = [\n' + liste.map(x => `  '${x}',`).join('\n') + '\n];'));
console.log(liste.length + ' Dateien, ' + Math.round(dateien.reduce((a, f) => a + statSync(f).size, 0) / 1024) + ' KB');
