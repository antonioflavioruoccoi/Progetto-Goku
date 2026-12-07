import { shuffle3, min, max, fail } from "./common.js";
var PUNTI_SHAPES = {"giraffa": {"nome": "Giraffa", "misura": "h", "m": 5.5, "nota": "Maschio adulto, fino agli ossiconi"}, "trex": {"nome": "Tirannosauro", "misura": "w", "m": 12.3, "nota": "Sue, il T. rex più completo mai trovato"}, "elefante": {"nome": "Elefante africano", "misura": "h", "m": 3.3, "nota": "Maschio adulto di savana, alla spalla"}, "a380": {"nome": "Airbus A380", "misura": "w", "m": 72.7, "nota": "Il più grande aereo di linea, dal muso alla coda"}, "eiffel": {"nome": "Torre Eiffel", "misura": "h", "m": 330, "nota": "Antenne in cima comprese"}, "skytree": {"nome": "Tokyo Skytree", "misura": "h", "m": 634, "nota": "La torre più alta del mondo"}, "ulma": {"nome": "Duomo di Ulma", "misura": "h", "m": 161.5, "nota": "Il campanile di chiesa più alto del mondo"}, "brandeburgo": {"nome": "Porta di Brandeburgo", "misura": "h", "m": 26, "nota": "Con la quadriga in cima"}, "frauenkirche": {"nome": "Frauenkirche di Dresda", "misura": "h", "m": 91.2, "nota": "Ricostruita nel 2005, in parte con le pietre originali"}, "iss": {"nome": "Stazione spaziale", "misura": "w", "m": 109, "parola": "larghezza", "nota": "La ISS è larga quanto un campo da calcio"}, "squalo": {"nome": "Squalo bianco", "misura": "w", "m": 4.5, "nota": "Femmina adulta: le femmine sono più grandi dei maschi"}, "coccodrillo": {"nome": "Coccodrillo del Nilo", "misura": "w", "m": 4.5, "nota": "Maschio adulto, dal muso alla coda"}, "struzzo": {"nome": "Struzzo", "misura": "h", "m": 2.5, "nota": "Il più grande uccello vivente"}, "bicicletta": {"nome": "Bicicletta", "misura": "w", "m": 1.75, "nota": "Una bici da adulto, da ruota a ruota"}, "kiwi": {"nome": "Kiwi", "misura": "h", "m": 0.35, "nota": "Kiwi bruno adulto: depone uova enormi per la sua taglia"}, "gatto": {"nome": "Gatto accucciato", "misura": "w", "m": 0.5, "nota": "Un gatto di casa raggomitolato"}, "topo": {"nome": "Topolino", "misura": "w", "m": 0.17, "nota": "Topo domestico, coda compresa"}, "cammello": {"nome": "Dromedario", "misura": "h", "m": 2.2, "nota": "Adulto, fino alla testa"}, "mucca": {"nome": "Mucca frisona", "misura": "h", "m": 1.5, "nota": "Alla groppa: la razza da latte più diffusa"}, "puma": {"nome": "Puma", "misura": "w", "m": 2.2, "nota": "Maschio adulto, coda compresa"}, "orso": {"nome": "Orso grizzly", "misura": "h", "m": 2.4, "nota": "Maschio adulto in piedi sulle zampe posteriori"}};
var PUNTI_PAIRS = [["giraffa", "trex"], ["elefante", "trex"], ["mucca", "elefante"], ["cammello", "giraffa"], ["gatto", "topo"], ["kiwi", "gatto"], ["bicicletta", "coccodrillo"], ["squalo", "coccodrillo"], ["mucca", "cammello"], ["orso", "puma"], ["trex", "a380"], ["a380", "frauenkirche"], ["frauenkirche", "eiffel"], ["eiffel", "skytree"], ["ulma", "eiffel"], ["brandeburgo", "frauenkirche"], ["iss", "a380"], ["iss", "ulma"], ["brandeburgo", "trex"], ["elefante", "brandeburgo"], ["struzzo", "kiwi"], ["giraffa", "brandeburgo"], ["orso", "squalo"], ["kiwi", "topo"]];
var PUNTI_ROUNDS = 6;
var PUNTI_DURATION = 45e3;
var PUNTI_INTRO = 3e3;
var PUNTI_MAX = 250;
var PUNTI_SPAN = Math.log(64);
// 200 punti se esatto, scendono in linea retta fino a 0 al 50% di errore; +50 entro l'1%
function puntiScore(guess, truth) {
  const delta = Math.abs(guess - truth) / truth;
  return (delta >= 0.5 ? 0 : Math.round(200 * (1 - delta / 0.5))) + (delta <= 0.01 ? 50 : 0);
}
// 6 paragoni senza oggetti ripetuti; ognuno ha il suo cursore logaritmico (da 1/8 a 8 volte) con la misura vera tra il 20% e l'80%
function drawPunti(rnd = Math.random) {
  for (let t = 0; t < 400; t++) {
    const used = new Set(), out = [];
    for (const p of shuffle3(PUNTI_PAIRS.map((_, i) => i))) {
      if (out.length === PUNTI_ROUNDS || PUNTI_PAIRS[p].some((k) => used.has(k))) continue;
      PUNTI_PAIRS[p].forEach((k) => used.add(k));
      const truth = PUNTI_SHAPES[PUNTI_PAIRS[p][1]].m, u = 0.2 + rnd() * 0.6, min = truth * Math.exp(-u * PUNTI_SPAN);
      let start = 0.1 + rnd() * 0.8;
      if (Math.abs(start - u) < 0.15) start = u < 0.5 ? u + 0.3 : u - 0.3;
      out.push({ p, min, max: min * Math.exp(PUNTI_SPAN), start });
    }
    if (out.length === PUNTI_ROUNDS) return out;
  }
  throw new Error("Punti di vista: non ci sono abbastanza paragoni con oggetti tutti diversi");
}
var puntiShape = (k, withSize) => {
  const { m, nota, ...shape } = PUNTI_SHAPES[k];
  return { key: k, ...shape, ...withSize ? { m } : {} };
};
var puntiSnapshot = (r, q, revealed) => {
  const [rk, tk] = PUNTI_PAIRS[q.p];
  return {
    total: PUNTI_ROUNDS,
    max: PUNTI_MAX,
    ref: puntiShape(rk, true),
    tgt: puntiShape(tk, revealed),
    range: { min: q.min, max: q.max, start: q.start },
    ...revealed ? {
      nota: PUNTI_SHAPES[tk].nota || "",
      picks: Object.entries(r.answers).filter(([id, a]) => a.choice && r.players[id]).map(([id, a]) => ({ user_id: id, nickname: r.players[id].nickname, m: a.choice, points: a.points })).sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname))
    } : {}
  };
};

// worker/music.js (manche 11 "Moooseca!", l'ultima): si indovina la canzone, a ogni giro entra uno strumento in più (l'ultimo è la voce).
// Dati copiati da moooseca/songs.json (server/music-score.test.mjs controlla che coincidano). Audio in assets/moooseca/<id>-<giro>.mp3.
export { PUNTI_SHAPES, PUNTI_PAIRS, PUNTI_ROUNDS, PUNTI_DURATION, puntiScore, drawPunti };

export var puntiRound = {
  question: (r) => r.puntiOrder[r.round - 1],
  intro: () => PUNTI_INTRO,
  reveal: () => null,
  presence: true,
  secretPoints: true,
  reopen: true,
  answer({ r, p, id, answer, q }) {
    // Annulla: la risposta torna modificabile, ma resta valida se il tempo scade prima di un nuovo invio
    if (p.undo === true) r.answers[id] = { ...answer, done: false, requests: { ...answer.requests, [p.request_id]: { done: false } } };
    else {
      if (typeof p.answer !== "number" || !(p.answer >= q.min * 0.999 && p.answer <= q.max * 1.001)) fail("Misura non valida");
      const points = puntiScore(p.answer, PUNTI_SHAPES[PUNTI_PAIRS[q.p][1]].m);
      r.answers[id] = { ...answer, done: true, choice: p.answer, points, requests: { ...answer.requests, [p.request_id]: { done: true } } };
    }
    return { done: r.answers[id].done };
  },
  snapshot: (r, q, view) => ({ punti: puntiSnapshot(r, q, view.revealed) }),
  me: (a) => ({ choice: a?.choice || null })
};
