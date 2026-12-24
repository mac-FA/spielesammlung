# Spielesammlung

33 ruhige Brett-, Karten-, Wort- und Denkspiele an einem Ort – gut lesbar, mit großen
Bedienelementen, für Laptop, Handy und Fernseher-Browser.

**Komplett statisch** (HTML, CSS, JavaScript ohne Build-Schritt) und damit direkt über
GitHub Pages hostbar. Nach dem ersten Besuch funktioniert alles auch offline.

## Spiele

| Gruppe | Spiele |
|---|---|
| Brettspiele | Schach, Dame, Mühle, Backgammon\*, Reversi, Vier gewinnt, Tic-Tac-Toe |
| Karten, Steine & Würfel | Solitaire\*, Mahjong\*, Rummy\*, Kniffel, Balatra\* |
| Wörter | Wortel\*, Viererbande\*, Wortdreher, Galgenraten |
| Logik & Knobeln | Sudoku\*, Nonogramm, Superhirn, Minesweeper, 2048, Schiebepuzzle, Brett-Solitär, Türme von Hanoi, Lights Out |
| Legen & Planen | Fäden entwirren\*, Parzelle\*, Dorfwacht\* |
| Gedächtnis & Kopftraining | Gehirnjogging\*, Memory, Senso, Zahlen merken, Kopfrechnen |

\* eigenständiges Projekt, als Kopie unter `klassiker/` eingebunden.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html`, `js/start.js`, `css/start.css` | Startseite mit „Heute für dich“ und „Zuletzt gespielt“ |
| `js/spiele.js` | Verzeichnis aller Spiele und Gruppen |
| `games/` | die 21 eigenen Spiele, je eine Datei |
| `js/common.js`, `css/common.css` | gemeinsames Fundament der eigenen Spiele (Einstellungen, Dialoge, Uhr, Animationen, Aussehen) |
| `js/schach-ki.js` | Schachregeln und Computergegner, läuft im Hintergrund-Thread |
| `js/woerter.js` | Wortliste für Galgenraten und Wortdreher |
| `klassiker/` | Kopien der zwölf eigenständigen Projekte |
| `js/bruecke.js`, `css/bruecke.css` | verbinden die Klassiker mit der Sammlung: Heimknopf, gemeinsames Hell/Dunkel, „zuletzt gespielt“ |
| `bilder/` | Spielsymbole und Holzmaserung |
| `sw.js` | Offline-Betrieb: erst das Netz, sonst der Vorrat |

## Pflege

```
node tools/importieren.mjs          # Klassiker neu aus ihren Projektordnern holen (alle)
node tools/importieren.mjs sudoku   # … oder nur eines
node tools/bilder.mjs               # Spielsymbole neu zeichnen
node tools/symbole.mjs              # App-Symbole (PNG) neu erzeugen
node tools/offline.mjs              # Dateiliste für den Offline-Betrieb erneuern
```

- Klassiker nie unter `klassiker/` ändern, sondern im Originalprojekt, und danach neu importieren.
- Kommt eine Datei hinzu oder fällt eine weg: zum Schluss `tools/offline.mjs` laufen lassen.
- **Spielstände** liegen im `localStorage` des Browsers. Schlüssel (`sg-…` und die der
  Klassiker) und Formate nicht ändern, sonst gehen Bestwerte und angefangene Partien verloren.

Lokal starten: `index.html` öffnen oder, für den Offline-Betrieb und „Fäden entwirren“,
einen kleinen Server nehmen, etwa `python -m http.server 8094`.

## Archiv

Der Stand vor dem großen Umbau trägt das Git-Etikett `archiv-2026-07`
(ansehen mit `git checkout archiv-2026-07`).

## Fremde Bestandteile

- **three.js** (Fäden entwirren): MIT-Lizenz
- **Wortliste igerman98** (Wortel): GPL, Lizenztext liegt bei Wortel
- **Schachfiguren**: Colin M. L. Burnett, CC BY-SA 3.0
