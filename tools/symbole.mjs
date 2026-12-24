/* Schreibt die Symbole als CSS-Masken nach css/common.css (zwischen die Marken).
   node tools/symbole.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const CSS = fileURLToPath(new URL('../css/common.css', import.meta.url));
const S = {
  heim: 'M3.5 11.2 12 4l8.500 7.200M5.800 9.600V20h4.400v-5.600h3.600V20h4.400V9.600',
  zurueck: 'M9 6 4.500 10.500 9 15M4.500 10.500h9a5.500 5.500 0 0 1 0 11H9',
  neu: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.500v4.300h-4.300',
  einst: 'M4 7h9M18 7h2M4 17h2M11 17h9M15.500 4.500a2.500 2.500 0 1 0 .01 0M8.500 14.500a2.500 2.500 0 1 0 .01 0',
  mond: 'M20 14.200A8.300 8.300 0 0 1 9.800 4a8.300 8.300 0 1 0 10.200 10.200z',
  sonne: 'M12 8a4 4 0 1 0 .01 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  voll: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  buch: 'M12 6.500C10 5 7 4.500 3.500 4.800v13.700C7 18.200 10 18.700 12 20c2-1.300 5-1.800 8.500-1.500V4.800C17 4.500 14 5 12 6.500zM12 6.500V20',
  start: '!M8 5.200v13.600c0 .8.900 1.200 1.500.8l10.200-6.800a1 1 0 0 0 0-1.600L9.500 4.400C8.900 4 8 4.400 8 5.200z',
  haken: 'M4.500 12.500 10 18 20 6.500',
  kreuz: 'M6 6l12 12M18 6 6 18',
  loesch: 'M9 5h11.500v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5',
  tipp: 'M9 17.500h6M10 21h4M9 17.500c0-2.300-3-3.700-3-8a6 6 0 0 1 12 0c0 4.300-3 5.700-3 8',
  mischen: 'M3.500 7h3.200c5 0 5.600 10 10.600 10h3M3.500 17h3.200c1.900 0 3.100-1.500 4-3.300M13.300 10.300c.9-1.800 2.100-3.300 4-3.300h3M17.800 4.300 20.500 7l-2.700 2.700M17.800 14.300l2.700 2.700-2.700 2.700',
  weiter: 'M5 12h14M13 6l6 6-6 6',
  fahne: 'M6 21V4M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0',
  wuerfel: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM8.700 8.700h.01M15.300 8.700h.01M12 12h.01M8.700 15.300h.01M15.300 15.300h.01',
  pokal: 'M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 5.500H4c0 3.500 1.300 5.500 4 5.700M16.500 5.500H20c0 3.500-1.300 5.500-4 5.700M12 14.500V18M8 20.500h8M9.500 20.500c0-1.700 1-2.500 2.500-2.500s2.500.8 2.500 2.500',
  waage: 'M12 4v16M7.500 20h9M4.500 7h15M4.500 7 2 13.500c1 2 4 2 5 0zM19.500 7 17 13.500c1 2 4 2 5 0z',
  blatt: 'M5 19.500C5 10 10 5 19.500 4.500 20 14 15 19 7.500 17.500M5 19.500c2-5 5-8 9-10',
  uhr: 'M12 3.500a8.500 8.500 0 1 0 .01 0M12 7.500V12l3 2',
  ton: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',
};
const zeilen = Object.entries(S).map(([k, d]) => {
  const voll = d[0] === '!'; if (voll) d = d.slice(1);
  d = d.replace(/(\.\d*?[1-9])0+(?=\D|$)/g, '$1');
  const art = voll ? '' : " fill='none' stroke='%23000' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'";
  return `.ic-${k}{--i:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'${art}%3E%3Cpath d='${d}'/%3E%3C/svg%3E")}`;
});
const css = readFileSync(CSS, 'utf8');
const mitte = '/*SYMBOLE*/\n' + zeilen.join('\n') + '\n[data-theme="dark"] .ic-mond' + zeilen.find(z => z.startsWith('.ic-sonne')).slice('.ic-sonne'.length) + '\n/*SYMBOLE-ENDE*/';
writeFileSync(CSS, css.replace(/\/\*SYMBOLE\*\/(?:[\s\S]*?\/\*SYMBOLE-ENDE\*\/)?/, () => mitte));
console.log(Object.keys(S).length + ' Symbole geschrieben');
