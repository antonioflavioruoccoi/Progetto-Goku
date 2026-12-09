// Cronologia: quattro elementi da mettere in ordine di anno
import { __name, fail } from "./common.js";

var categories = [
  ["Invenzioni", [
    ["Occhiali da vista", 1286],
    ["Macchina a vapore", 1712],
    ["Microscopio", 1590],
    ["Lampadina elettrica pratica", 1879],
    ["WC con sciacquone", 1596],
    ["Il primo sottomarino militare sperimentale", 1775],
    ["Calcolatrice meccanica", 1642],
    ["Termometro a mercurio", 1714],
    ["Primo estintore chimico", 1723],
    ["Paracetamolo", 1877],
    ["Acqua gassata artificiale", 1767],
    ["Parafulmine", 1752]
  ]],
  ["Eventi Storici", [
    ["Dichiarazione d'indipendenza degli Stati Uniti", 1776],
    ["Napoleone diventa imperatore", 1804],
    ["Abolizione della schiavit\xF9 negli Stati Uniti", 1865],
    ["Prime Olimpiadi moderne", 1896],
    ["Primo uomo sulla Luna", 1969],
    ["Proclamazione del Regno d'Italia", 1861],
    ["Crollo di Wall Street", 1929],
    ["Attacco a Pearl Harbor", 1941],
    ["Caduta del Muro di Berlino", 1989],
    ["Affondamento del Titanic", 1912],
    ["Dissoluzione dell'Unione Sovietica", 1991],
    ["Disastro nucleare di Chernobyl", 1986]
  ]],
  ["Brand", [
    ["Adidas", 1949],
    ["Disney", 1923],
    ["Ferrari", 1947],
    ["Google", 1998],
    ["LEGO", 1932],
    ["Nike", 1964],
    ["Netflix", 1997],
    ["Louis Vuitton", 1854],
    ["McDonald's", 1940],
    ["IKEA", 1943],
    ["Rolex", 1905],
    ["Starbucks", 1971]
  ]],
  ["Canzoni", [
    ["Nel blu dipinto di blu (Volare) - Domenico Modugno", 1958],
    ["Azzurro - Adriano Celentano", 1968],
    ["Imagine - John Lennon", 1971],
    ["Bohemian Rhapsody - Queen", 1975],
    ["Felicit\xE0 - Al Bano e Romina Power", 1982],
    ["Billie Jean - Michael Jackson", 1983],
    ["Wonderwall - Oasis", 1995],
    ["Sar\xE0 perch\xE9 ti amo - Ricchi e Poveri", 1981],
    ["Acqua e sale - Mina e Adriano Celentano", 1998],
    ["Bad Romance - Lady Gaga", 2009],
    ["Sere nere - Tiziano Ferro", 2003],
    ["La notte - Arisa", 2012]
  ]],
  ["Film", [
    ["Fight Club - David Fincher", 1999],
    ["Il gladiatore - Ridley Scott", 2e3],
    ["Harry Potter e la pietra filosofale - Chris Columbus", 2001],
    ["Spider-Man - Sam Raimi", 2002],
    ["Ratatouille - Brad Bird", 2007],
    ["Il cavaliere oscuro - Christopher Nolan", 2008],
    ["Avatar - James Cameron", 2009],
    ["Inception - Christopher Nolan", 2010],
    ["Quasi amici - Olivier Nakache e \xC9ric Toledano", 2011],
    ["Il diavolo veste Prada - David Frankel", 2006],
    ["The Wolf of Wall Street - Martin Scorsese", 2013],
    ["Interstellar - Christopher Nolan", 2014]
  ]]
];
var CHRONOLOGY_ROUNDS = categories.length;
function drawChronology() {
  return categories.map(([category, entries]) => {
    const pool = [...entries];
    const items = Array.from({ length: 4 }, (_, id) => {
      const index = Math.floor(Math.random() * pool.length);
      const [[name, year]] = pool.splice(index, 1);
      return { id, name, year };
    });
    return { category, items };
  });
}
__name(drawChronology, "drawChronology");
function correctChronology(items) {
  return [...items].sort((a, b) => a.year - b.year).map(({ id }) => id);
}
__name(correctChronology, "correctChronology");
var CHRONOLOGY_POINTS = 50;
var CHRONOLOGY_CARD_INTERVAL = 2e3;
var CHRONOLOGY_INTRO = 3e3 + 3 * CHRONOLOGY_CARD_INTERVAL;
var CHRONOLOGY_RANKING = 1e4;
var CHRONOLOGY_REVEAL_STEP = 1500;
var chronologyPoints = /* @__PURE__ */ __name((r) => r.chronology_points ?? 30, "chronologyPoints");
var chronologyView = /* @__PURE__ */ __name((r) => r.chronology_view ?? "ranking", "chronologyView");

export var chronologyRound = {
  question: (r) => r.chronologyOrder[r.round - 1],
  // stanze nate senza Cronologia: l'estrazione si fa entrando nella manche
  lateDraw: drawChronology,
  start: (r) => {
    r.chronology_points = CHRONOLOGY_POINTS;
    r.chronology_bets = {};
  },
  intro: () => CHRONOLOGY_INTRO,
  reveal: (r) => {
    r.chronology_view = "solution";
    r.chronology_reveal_at = Date.now(); // le carte della soluzione si girano una ogni CHRONOLOGY_REVEAL_STEP da qui
    return null;
  },
  // Dalla soluzione alla classifica (comando "advance" dello schermo grande)
  advance(r, target, now) {
    if (r.round !== target || r.phase !== "reveal" || r.chronology_view !== "solution") return false;
    r.chronology_view = "ranking";
    r.remaining_ms = CHRONOLOGY_RANKING;
    r.deadline = now + CHRONOLOGY_RANKING;
    return true;
  },
  presence: true,
  timeline: true,
  rewinds: (r, duration) => r.remaining_ms > duration,
  secretPoints: true,
  answer({ r, p, id, q }) {
    const items = q.items;
    if (!Array.isArray(p.answer) || p.answer.length !== items.length || new Set(p.answer).size !== items.length || !items.every((item) => p.answer.includes(item.id))) fail("Ordina tutti e quattro gli elementi");
    // "Ci scommetto!": raddoppia i punti del round, una sola volta in tutta la manche (si consuma anche se sbagli)
    const bet = p.bet === true;
    r.chronology_bets ??= {};
    if (bet && r.chronology_bets[id]) fail("Scommessa gi\xE0 usata in questa manche");
    if (bet) r.chronology_bets[id] = r.round;
    const base = correctChronology(items).reduce((sum, item, index) => sum + (p.answer[index] === item ? chronologyPoints(r) : 0), 0);
    const points = bet ? base * 2 : base;
    const result = { done: true, choice: p.answer };
    r.answers[id] = { ...result, bet, points, requests: { [p.request_id]: result } };
    return result;
  },
  snapshot: (r, q, view) => ({
    chronology: {
      category: q.category,
      total: CHRONOLOGY_ROUNDS,
      card_interval_ms: CHRONOLOGY_CARD_INTERVAL,
      bets: Object.keys(r.answers).filter((id) => r.answers[id].bet),
      bets_used: Object.keys(r.chronology_bets || {}),
      points_per_match: chronologyPoints(r),
      items: view.revealed ? q.items : q.items.map(({ id, name }) => ({ id, name })),
      ...view.revealed ? { reveal_at: r.chronology_reveal_at, reveal_step_ms: CHRONOLOGY_REVEAL_STEP, correct: correctChronology(q.items), view: chronologyView(r), ranking_ms: CHRONOLOGY_RANKING } : {},
      participants: view.participants()
    }
  }),
  me: (a) => ({ choice: a?.choice || null })
};
export { CHRONOLOGY_ROUNDS, drawChronology };
