# 🧠 Spielesammlung – Gehirntraining

Eine Sammlung klassischer Spiele zum Gehirntraining – ruhig gestaltet, gut lesbar,
optimiert für Laptop-Bildschirme und ebenso auf dem Handy spielbar.

**Komplett statisch** (HTML + CSS + Vanilla-JavaScript, keine Abhängigkeiten) und damit
direkt über GitHub Pages hostbar.

## Spiele

| Spiel | Beschreibung | Besonderheiten |
|---|---|---|
| 🔴 Vier gewinnt | Vier in eine Reihe | KI (3 Stärken), 2-Spieler, Undo |
| ⚫ Reversi | Othello-Klassiker | KI (3 Stärken), Zughinweise, Undo |
| 🎯 Superhirn | Farbcode knacken | Codelänge, Farbanzahl, Symbole für bessere Unterscheidbarkeit |
| ❌ Tic-Tac-Toe | Drei gewinnt | KI bis „unschlagbar", 2-Spieler |
| 🎴 Memory | Paare finden | Solo, gegen Computer (3 Stärken) oder zu zweit; 4 Motiv-Sets, 4 Feldgrößen |
| 🔵 Senso | Farbfolgen merken | 4/6 Felder, Tempo-Optionen, Ton per WebAudio |
| 💣 Minesweeper | Minen meiden | 3 Presets + eigene Größe, Flaggen-Modus für Touch, Bestzeiten |
| 🖼️ Nonogramm | Pixelbild-Logikrätsel | 5×5 bis 15×15, Ziehen zum Füllen, optionale Fehleranzeige |
| 🔢 2048 | Kacheln verschmelzen | 3×3 bis 6×6, Undo, Bestwerte je Größe |
| 🧩 Schiebepuzzle | 15er-Puzzle | 3×3 bis 5×5, Mehrfach-Schieben, Pfeiltasten |
| ➗ Kopfrechnen | Mentales Rechnen | Rechenarten wählbar, 3 Schwierigkeiten, Aufgaben- oder Zeitmodus |
| ⚪ Mühle | Strategie-Klassiker | KI (3 Stärken), 2-Spieler, alle drei Phasen inkl. Springen |
| ♟️ Schach | Das königliche Spiel | Vollständige Regeln (Rochade, en passant, Umwandlung), KI (3 Stärken), 2-Spieler |
| 👑 Dame | Brett-Klassiker | Schlagzwang, Mehrfachsprünge, fliegende Dame (alles einstellbar), KI (3 Stärken) |
| 🎲 Kniffel | Würfel-Klassiker | Computer-Gegner, 2-Spieler oder Solo-Highscore, Zusatz-Kniffel |
| 🪢 Galgenraten | Worträtsel | 6 Kategorien, über 350 deutsche Wörter, wählbare Fehlerzahl |
| 🔤 Wortdreher | Anagramme | 3 Wortlängen, Tipp-Funktion, 10 Wörter pro Runde |
| ⭕ Brett-Solitär | Steckspiel | Englisches und europäisches Brett, Undo, Bestwert |
| 🗼 Türme von Hanoi | Umschicht-Puzzle | 3–8 Scheiben, Minimum-Vergleich, Tastatursteuerung |
| 💡 Lights Out | Schalter-Rätsel | 3×3 bis 7×7, garantiert lösbar, 3 Schwierigkeiten |
| 🧮 Zahlen merken | Merkspanne | Zahlen oder Buchstaben, Rückwärts-Modus, Tempo einstellbar |

## Große Klassiker (eigenständige Apps unter `klassiker/`)

| Spiel | Beschreibung | Besonderheiten |
|---|---|---|
| 🃏 Solitaire | Kartenspiele | Klondike, Spider, FreeCell, Pyramide |
| ✏️ Sudoku | Zahlenrätsel | 6 Varianten, 4 Schwierigkeitsstufen, Notizen, Tipps, offline-fähig |
| 🏁 Backgammon | Würfel-Brettspiel | Computer-Gegner (2 Stufen), Zug-Verlauf |
| 🀄 Mahjong | Paare räumen | 4 Bretter, eindeutige Symbolpaare, offline-fähig |

Diese vier sind Kopien eigenständiger Projekte (jeweils mit eigenem Design und eigenen
Einstellungen). Änderungen an den Originalprojekten müssen bei Bedarf neu
hierher kopiert werden.

## Überall verfügbar

- 🌙 **Dunkelmodus** (folgt anfangs der Systemeinstellung, umschaltbar, wird gespeichert)
- ⛶ **Vollbild-Umschalter**
- ⚙️ **Einstellungen pro Spiel**, werden lokal gespeichert
- 🏆 **Bestwerte** pro Spiel und Schwierigkeit (localStorage, nur auf diesem Gerät)
- Große Bedienelemente, hohe Kontraste, Tastatur- und Touch-Bedienung

## Lokal starten

Einfach `index.html` im Browser öffnen – oder einen kleinen Server starten:

```
python -m http.server 8094
```

## Auf GitHub Pages veröffentlichen

1. Repository anlegen und diesen Ordner pushen.
2. In den Repo-Einstellungen unter **Pages** den Branch (`main`, Ordner `/`) auswählen.
3. Fertig – die Seite liegt dann unter `https://<benutzername>.github.io/<repo>/`.
