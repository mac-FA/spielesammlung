/* Verzeichnis aller Spiele. Neues Spiel: hier eintragen, Bild in tools/bilder.mjs
   ergänzen und danach node tools/offline.mjs laufen lassen. */
window.GRUPPEN = [
  { id: "brett", name: "Brettspiele", text: "Gegen den Computer oder zu zweit" },
  { id: "karten", name: "Karten, Steine & Würfel", text: "Ablegen, sammeln, würfeln" },
  { id: "worte", name: "Wörter", text: "Raten, ordnen, finden" },
  { id: "logik", name: "Logik & Knobeln", text: "In Ruhe allein tüfteln" },
  { id: "planen", name: "Legen & Planen", text: "Etwas anderes zwischendurch" },
  { id: "kopf", name: "Gedächtnis & Kopftraining", text: "Kurze Übungen für jeden Tag" }
];
window.SPIELE = [
  { id: "schach", g: "brett", name: "Schach", text: "Das königliche Spiel, mit allen Sonderregeln." },
  { id: "dame", g: "brett", name: "Dame", text: "Springen, schlagen, zur Dame aufsteigen." },
  { id: "muehle", g: "brett", name: "Mühle", text: "Drei in einer Linie – und ein Stein fällt." },
  { id: "backgammon", g: "brett", name: "Backgammon", text: "Der alte Wettlauf mit zwei Würfeln.", app: 1 },
  { id: "reversi", g: "brett", name: "Reversi", text: "Steine umdrehen und am Ende die Mehrheit haben." },
  { id: "vier-gewinnt", g: "brett", name: "Vier gewinnt", text: "Vier Steine in eine Reihe bringen." },
  { id: "tictactoe", g: "brett", name: "Tic-Tac-Toe", text: "Drei gewinnt – der schnelle Klassiker." },

  { id: "solitaire", g: "karten", name: "Solitaire", text: "Klondike, Spider, FreeCell und Pyramide.", app: 1 },
  { id: "mahjong", g: "karten", name: "Mahjong", text: "Gleiche Steine vom Stapel räumen.", app: 1 },
  { id: "rummy", g: "karten", name: "Rummy", text: "Zahlenreihen und Gruppen auslegen.", app: 1 },
  { id: "kniffel", g: "karten", name: "Kniffel", text: "Der Würfelklassiker mit Bonus und Full House." },
  { id: "balatra", g: "karten", name: "Balatra", text: "Poker-Solo: Blätter legen, Joker sammeln.", app: 1 },

  { id: "wortel", g: "worte", name: "Wortel", text: "Jeden Tag ein Wort mit fünf Buchstaben.", app: 1 },
  { id: "viererbande", g: "worte", name: "Viererbande", text: "Vier Gruppen aus sechzehn Begriffen.", app: 1 },
  { id: "wortdreher", g: "worte", name: "Wortdreher", text: "Durcheinandergeratene Buchstaben ordnen." },
  { id: "galgenraten", g: "worte", name: "Galgenraten", text: "Das gesuchte Wort Buchstabe für Buchstabe." },

  { id: "sudoku", g: "logik", name: "Sudoku", text: "Sechs Varianten, mit Notizen und Tipps.", app: 1 },
  { id: "nonogramm", g: "logik", name: "Nonogramm", text: "Mit Zahlenhinweisen ein Bild freilegen." },
  { id: "mastermind", g: "logik", name: "Superhirn", text: "Den geheimen Farbcode knacken." },
  { id: "minesweeper", g: "logik", name: "Minesweeper", text: "Alle sicheren Felder aufdecken." },
  { id: "2048", g: "logik", name: "2048", text: "Gleiche Zahlen verschmelzen lassen." },
  { id: "schiebepuzzle", g: "logik", name: "Schiebepuzzle", text: "Die Zahlen in Reihenfolge schieben." },
  { id: "solitaer", g: "logik", name: "Brett-Solitär", text: "Springen, bis nur ein Stein übrig bleibt." },
  { id: "hanoi", g: "logik", name: "Türme von Hanoi", text: "Den Scheibenturm Stück für Stück umsetzen." },
  { id: "lightsout", g: "logik", name: "Lights Out", text: "Alle Lampen ausschalten." },

  { id: "entwirren", g: "planen", name: "Fäden entwirren", text: "Verschlungene Seile auseinanderlegen.", app: 1 },
  { id: "parzelle", g: "planen", name: "Parzelle", text: "Einen Schrebergarten aus Plättchen legen.", app: 1 },
  { id: "dorfwacht", g: "planen", name: "Dorfwacht", text: "Das Dorf Zug um Zug vor wilden Tieren schützen.", app: 1 },

  { id: "gehirnjogging", g: "kopf", name: "Gehirnjogging", text: "Acht kurze Übungen, die sich anpassen.", app: 1 },
  { id: "memory", g: "kopf", name: "Memory", text: "Kartenpaare finden, allein oder zu zweit." },
  { id: "senso", g: "kopf", name: "Senso", text: "Eine Farb- und Tonfolge nachspielen." },
  { id: "zahlen-merken", g: "kopf", name: "Zahlen merken", text: "Immer längere Folgen im Kopf behalten." },
  { id: "kopfrechnen", g: "kopf", name: "Kopfrechnen", text: "Rechenaufgaben ganz nach Wunsch." }
];
window.SPIELE.forEach(function (s) {
  s.pfad = s.app ? "klassiker/" + s.id + "/index.html" : "games/" + s.id + ".html";
});
