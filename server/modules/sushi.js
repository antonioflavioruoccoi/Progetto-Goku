import { __name, shuffle3, pick, fail } from "./common.js";
var SUSHI_TABLES = [
  { nome: "Faro", parole: ["lanterna", "guardiano", "scogliera", "sirena", "naufragio"], esca: "pattino" },
  { nome: "Sartoria", parole: ["orlo", "ditale", "asola", "cartamodello", "imbastitura"], esca: "fodero" },
  { nome: "Banca", parole: ["mutuo", "caveau", "sportello", "bonifico", "interessi"], esca: "bancarella" },
  { nome: "Teatro", parole: ["sipario", "quinte", "suggeritore", "loggione", "copione"], esca: "proiettore" },
  { nome: "Tribunale", parole: ["arringa", "toga", "udienza", "sentenza", "cancelliere"], esca: "aringa" },
  { nome: "Ospedale", parole: ["corsia", "prognosi", "reparto", "barella", "primario"], esca: "scontrino" },
  { nome: "Vulcano", parole: ["cratere", "magma", "lapilli", "eruzione", "fumarola"], esca: "valanga" },
  { nome: "Orchestra", parole: ["leggio", "ottoni", "bacchetta", "spartito", "timpani"], esca: "karaoke" },
  { nome: "Alveare", parole: ["celletta", "fuco", "pappa reale", "favo", "apicoltore"], esca: "vespaio" },
  { nome: "Scacchi", parole: ["arrocco", "alfiere", "scacco", "pedone", "gambetto"], esca: "dama" },
  { nome: "Calcio", parole: ["fuorigioco", "rigore", "traversa", "dribbling", "ammonizione"], esca: "canestro" },
  { nome: "Museo", parole: ["restauro", "curatore", "teca", "audioguida", "vernissage"], esca: "prestito" },
  { nome: "Cantina", parole: ["botte", "tappo", "sommelier", "annata", "barrique"], esca: "luppolo" },
  { nome: "Circo", parole: ["trapezio", "domatore", "funambolo", "giocoliere", "pista"], esca: "acquario" },
  { nome: "Pasticceria", parole: ["lievito", "mattarello", "sfoglia", "glassa", "ganache"], esca: "baguette" },
  { nome: "Astronomia", parole: ["cometa", "nebulosa", "telescopio", "equinozio", "galassia"], esca: "meteorologo" },
  { nome: "Biblioteca", parole: ["scaffale", "catalogo", "segnalibro", "archivista", "emeroteca"], esca: "cartoleria" },
  { nome: "Aeroporto", parole: ["imbarco", "scalo", "hangar", "decollo", "atterraggio"], esca: "stazione" },
  { nome: "Montagna", parole: ["rifugio", "cordata", "ghiacciaio", "crepaccio", "piccozza"], esca: "dune" },
  { nome: "Cucina", parole: ["soffritto", "brigata", "mantecare", "impiattare", "comanda"], esca: "armadio" },
  { nome: "Cinema", parole: ["ciak", "regista", "trailer", "montaggio", "comparsa"], esca: "palinsesto" },
  { nome: "Archeologia", parole: ["scavo", "reperto", "stratigrafia", "sarcofago", "papiro"], esca: "geyser" },
  { nome: "Meteo", parole: ["isobara", "anticiclone", "nubifragio", "scirocco", "barometro"], esca: "terremoto" },
  { nome: "Tennis", parole: ["rovescio", "tiebreak", "battuta", "schiacciata", "ace"], esca: "touchdown" }
];
var SUSHI_ROUNDS = 3;
var SUSHI_DURATION = 4e4;
// Presentazione: regole di Biscotto (solo 1ª ondata), un tavolo annunciato alla volta, conto alla rovescia
var SUSHI_RULES_MS = 2.2e4;
var SUSHI_TABLE_MS = 1800;
var SUSHI_COUNT_MS = 3e3;
var SUSHI_INTRO = 3 * SUSHI_TABLE_MS + SUSHI_COUNT_MS;
var SUSHI_INTRO_FIRST = SUSHI_RULES_MS + SUSHI_INTRO;
var SUSHI_REVEAL = 1e4;
var SUSHI_REVEAL_LAST = 14e3;
var SUSHI_RIGHT = 25;
var SUSHI_STREAK = 35;
var SUSHI_WRONG = 15;
var SUSHI_BEST = 75;
var SUSHI_GOLD_MS = 1e4;
var SUSHI_BURN_MS = 5e3;
var SUSHI_CROSS = [6667, 5556, 4444];
// 3 ondate da 3 tavoli diversi; ogni ondata: 4 parole per tavolo, le 3 esche, 1 nigiri d'oro, 2 wasabi, 3 sushi semplici
function drawSushi() {
  const tables = pick(SUSHI_TABLES.map((_, i) => i), SUSHI_ROUNDS * 3);
  return Array.from({ length: SUSHI_ROUNDS }, (_, w) => {
    const ids = tables.slice(w * 3, w * 3 + 3);
    const plates = ids.flatMap((id, t) => [...pick(SUSHI_TABLES[id].parole, 4).map((w2) => ({ k: "word", w: w2, t })), { k: "esca", w: SUSHI_TABLES[id].esca }]);
    plates.push({ k: "gold" }, { k: "wasabi" }, { k: "wasabi" }, { k: "sushi" }, { k: "sushi" }, { k: "sushi" });
    return { tables: ids, plates: shuffle3(plates) };
  });
}
__name(drawSushi, "drawSushi");
// Un piatto servito: torna i campi da unire alla risposta del giocatore e il risultato da mostrare
function sushiServe(wave, plateId, table, a, now) {
  const plate = wave.plates[plateId];
  const served = [...a.served || []];
  if (!plate || !Number.isInteger(table) || table < 0 || table > 2) return { error: "Piatto o tavolo non valido" };
  if (served.includes(plateId)) return { error: "Piatto gi\xE0 servito" };
  if (a.burn && now < a.burn) return { error: "Hai la bocca in fiamme!" };
  served.push(plateId);
  if (plate.k === "wasabi") return { a: { served, burn: now + SUSHI_BURN_MS, streak: 0 }, out: { result: "wasabi", burn_ms: SUSHI_BURN_MS } };
  if (plate.k === "gold") return { a: { served, gold: { t: table, until: now + SUSHI_GOLD_MS } }, out: { result: "gold", table, gold_ms: SUSHI_GOLD_MS } };
  if (plate.k === "word" && plate.t === table) {
    const streak = (a.streak || 0) + 1;
    const pts = (streak >= 4 ? SUSHI_STREAK : SUSHI_RIGHT) * (a.gold?.t === table && now < a.gold.until ? 2 : 1);
    const right = (a.right || 0) + 1;
    const hits = [0, 1, 2].map((t) => (a.hits?.[t] || 0) + (t === table ? 1 : 0));
    return { a: { served, hits, streak, best_streak: Math.max(streak, a.best_streak || 0), right, points: (a.points || 0) + pts, done: right === 12 }, out: { result: "correct", points: pts, streak } };
  }
  const points = Math.max(0, (a.points || 0) - SUSHI_WRONG);
  return { a: { served, streak: 0, errors: (a.errors || 0) + 1, points }, out: { result: "wrong", points: points - (a.points || 0) } };
}
__name(sushiServe, "sushiServe");
// Miglior chef dell'ondata: +75 a chi ha fatto piu' punti (pari merito: a tutti)
function sushiBest(answers) {
  const top = Math.max(0, ...Object.values(answers).map((a) => a.points || 0));
  if (top > 0) for (const a of Object.values(answers)) if ((a.points || 0) === top) Object.assign(a, { best: true, points: top + SUSHI_BEST });
}
__name(sushiBest, "sushiBest");
function sushiSnapshot(r, wave, revealed, userId) {
  const names = wave.tables.map((id) => SUSHI_TABLES[id].nome);
  const right = [0, 1, 2].map((t) => Object.values(r.answers).reduce((n, a) => n + (a.hits?.[t] || 0), 0));
  const me = r.answers[userId] || {};
  const chefs = Object.entries(r.answers).filter(([id]) => r.players[id]).map(([id, a]) => ({ nickname: r.players[id].nickname, points: a.points || 0, right: a.right || 0, errors: a.errors || 0, best: !!a.best, streak: a.best_streak || 0 })).sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname));
  return {
    total: SUSHI_ROUNDS,
    tables: names,
    plates: wave.plates.map((p) => p.k === "esca" ? { k: "word", w: p.w } : p.k === "word" ? { k: "word", w: p.w } : { k: p.k }),
    cross_ms: SUSHI_CROSS[r.round - 1] ?? SUSHI_CROSS[0],
    rules_ms: r.round === 1 ? SUSHI_RULES_MS : 0,
    table_ms: SUSHI_TABLE_MS,
    count_ms: SUSHI_COUNT_MS,
    gold_ms: SUSHI_GOLD_MS,
    burn_ms: SUSHI_BURN_MS,
    right,
    feed: (r.sushi_feed?.round === r.round ? r.sushi_feed.items : []).slice(-6).map((f) => ({ n: f.n, nickname: f.nickname, table: names[f.t] ?? null, result: f.result, points: f.points })),
    chefs: chefs.slice(0, 5),
    mine: { served: me.served || [], hits: me.hits || [0, 0, 0], points: me.points || 0, streak: me.streak || 0, right: me.right || 0, errors: me.errors || 0, burn_ms: me.burn ? Math.max(0, me.burn - Date.now()) : 0, gold: me.gold && me.gold.until > Date.now() ? { table: me.gold.t, ms: me.gold.until - Date.now() } : null },
    ...revealed ? {
      solution: wave.tables.map((id, t) => ({ name: names[t], words: wave.plates.filter((p) => p.k === "word" && p.t === t).map((p) => p.w), decoy: SUSHI_TABLES[id].esca })),
      best: chefs.filter((c) => c.best).map((c) => c.nickname),
      badges: [...me.right && !me.errors ? ["Senza errori"] : [], ...(me.best_streak || 0) >= 6 ? [`Serie da ${me.best_streak}`] : [], ...me.done ? ["Tutti i tavoli serviti"] : [], ...me.best ? ["Miglior chef"] : []]
    } : {}
  };
}
__name(sushiSnapshot, "sushiSnapshot");

// worker/flashback.js (manche 8 "Flashback: Edizione Straordinaria"): si legge una notizia e si indovina l'anno.
// Ogni notizia ha un giorno preciso; il titolo non contiene l'anno, il sottotitolo da' un indizio d'epoca.
export { SUSHI_TABLES, SUSHI_ROUNDS, SUSHI_DURATION, drawSushi, sushiServe, sushiBest };

export var sushiRound = {
  question: (r) => r.sushiOrder[r.round - 1],
  intro: (round) => round === 1 ? SUSHI_INTRO_FIRST : SUSHI_INTRO,
  reveal: (r) => r.round === SUSHI_ROUNDS ? SUSHI_REVEAL_LAST : SUSHI_REVEAL,
  presence: true,
  answer({ r, p, id, now, answer, q }) {
    if (answer.last && now - answer.last < 150) fail("Piano, chef!", 429);
    if (!Number.isInteger(p.answer?.plate)) fail("Piatto non valido", 400);
    const served = sushiServe(q, p.answer.plate, p.answer.table, answer, now);
    if (served.error) fail(served.error, 400);
    Object.assign(answer, served.a, { last: now });
    const result = { ...served.out, total: answer.points, done: !!answer.done };
    const keys = Object.keys(answer.requests);
    if (keys.length >= 20) delete answer.requests[keys[0]];
    answer.requests[p.request_id] = result;
    r.answers[id] = answer;
    if (r.sushi_feed?.round !== r.round) r.sushi_feed = { round: r.round, items: [], count: 0 };
    r.sushi_feed.count++;
    r.sushi_feed.items = [...r.sushi_feed.items, { n: r.sushi_feed.count, nickname: r.players[id].nickname, t: served.out.result === "wasabi" ? -1 : p.answer.table, result: served.out.result, points: served.out.points || 0 }].slice(-12);
    return result;
  },
  score(r, q, early, addPoints) {
    sushiBest(r.answers);
    for (const [id, a] of Object.entries(r.answers)) addPoints(r, id, a.points || 0);
  },
  snapshot: (r, q, view) => ({ sushi: sushiSnapshot(r, q, view.revealed, view.userId) })
};
