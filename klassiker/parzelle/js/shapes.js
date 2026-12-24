'use strict';

// Polyomino-Formen: Zellen als [x, y], normalisiert (min = 0).
// weight steuert, wie oft eine Form im Markt auftaucht.
const SHAPES = [
  { name: 'Punkt', weight: 2, cells: [[0, 0]] },
  { name: 'Duo',   weight: 5, cells: [[0, 0], [1, 0]] },
  { name: 'I3',    weight: 8, cells: [[0, 0], [1, 0], [2, 0]] },
  { name: 'Eck',   weight: 10, cells: [[0, 0], [1, 0], [0, 1]] },
  { name: 'I4',    weight: 7, cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { name: 'O4',    weight: 9, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { name: 'T4',    weight: 9, cells: [[0, 0], [1, 0], [2, 0], [1, 1]] },
  { name: 'S4',    weight: 8, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
  { name: 'L4',    weight: 9, cells: [[0, 0], [0, 1], [0, 2], [1, 2]] },
  { name: 'P5',    weight: 6, cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]] },
  { name: 'L5',    weight: 4, cells: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]] },
  { name: 'N5',    weight: 4, cells: [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3]] },
  { name: 'T5',    weight: 4, cells: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]] },
  { name: 'U5',    weight: 3, cells: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
  { name: 'W5',    weight: 3, cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]] },
  { name: 'Z5',    weight: 3, cells: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] },
  { name: 'Plus',  weight: 2, cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] },
];

const SHAPES_GESAMTGEWICHT = SHAPES.reduce((s, f) => s + f.weight, 0);

// Verschiebt die Zellen so, dass min x/y = 0 ist. Reihenfolge bleibt
// erhalten, damit ein Symbol-Index auf dieselbe Zelle zeigt.
function normalisiere(cells) {
  let minX = Infinity, minY = Infinity;
  for (const [x, y] of cells) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
  }
  return cells.map(([x, y]) => [x - minX, y - minY]);
}

// 90° im Uhrzeigersinn (y zeigt nach unten): (x, y) -> (-y, x)
function drehe(cells) {
  return normalisiere(cells.map(([x, y]) => [-y, x]));
}

// Horizontal spiegeln: (x, y) -> (-x, y)
function spiegle(cells) {
  return normalisiere(cells.map(([x, y]) => [-x, y]));
}

// Alle eindeutigen Orientierungen (max. 8) einer Zellmenge.
function orientierungen(cells) {
  const ergebnis = [];
  const gesehen = new Set();
  let c = cells;
  for (let f = 0; f < 2; f++) {
    for (let r = 0; r < 4; r++) {
      const key = c.map(z => z[0] + ',' + z[1]).sort().join(';');
      if (!gesehen.has(key)) {
        gesehen.add(key);
        ergebnis.push(c);
      }
      c = drehe(c);
    }
    c = spiegle(c);
  }
  return ergebnis;
}

function abmessungen(cells) {
  let w = 0, h = 0;
  for (const [x, y] of cells) {
    if (x + 1 > w) w = x + 1;
    if (y + 1 > h) h = y + 1;
  }
  return { w, h };
}
