// Popolazione: quale delle due nazioni ha più abitanti
import { __name, fail } from "./common.js";
import { population_comparisons_default, population_comparisons_2019_default, population_countries_default } from "./population-data.js";

var POPULATION_ROUNDS = 10;
var MIN_RATIO = 1.05;
var MAX_RATIO = 3;
var POPULATION_BANDS = [
  { id: "hard", min: MIN_RATIO, max: 1.35, count: 3 },
  { id: "medium", min: 1.35, max: 1.9, count: 4 },
  { id: "easy", min: 1.9, max: MAX_RATIO, count: 3 }
];
var byId = new Map(population_countries_default.countries.map((country) => [country.id, country]));
var populationCountry = /* @__PURE__ */ __name((id) => byId.get(id), "populationCountry");
var populationRatio = /* @__PURE__ */ __name((a, b) => Math.max(a.population, b.population) / Math.min(a.population, b.population), "populationRatio");
var populationBand = /* @__PURE__ */ __name((a, b) => {
  const ratio = populationRatio(a, b);
  return POPULATION_BANDS.find((band) => ratio >= band.min && ratio < band.max)?.id ?? (ratio === MAX_RATIO ? "easy" : null);
}, "populationBand");
var randomInt = /* @__PURE__ */ __name((n) => crypto.getRandomValues(new Uint32Array(1))[0] % n, "randomInt");
function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
__name(shuffle, "shuffle");
var candidates = Object.fromEntries(POPULATION_BANDS.map((band) => [band.id, []]));
for (const [i, a] of population_countries_default.countries.entries())
  for (const b of population_countries_default.countries.slice(i + 1)) {
    const band = populationBand(a, b);
    if (band) candidates[band].push([a.id, b.id]);
  }
function drawPopulationPairs(random = randomInt) {
  for (let attempt = 0; attempt < 500; attempt++) {
    const bands = shuffle(POPULATION_BANDS.flatMap((band) => Array(band.count).fill(band.id)), random);
    if (bands.some((band, i) => i > 1 && band === bands[i - 1] && band === bands[i - 2])) continue;
    const used = /* @__PURE__ */ new Set();
    const pairs = [];
    for (const band of bands) {
      const pool = candidates[band].filter(([a, b]) => !used.has(a) && !used.has(b));
      if (!pool.length) break;
      const pair = [...pool[random(pool.length)]];
      if (random(2)) pair.reverse();
      pair.forEach((id) => used.add(id));
      pairs.push(pair);
    }
    if (pairs.length === POPULATION_ROUNDS) return pairs;
  }
  throw new Error("Impossibile estrarre i confronti sulla popolazione");
}
__name(drawPopulationPairs, "drawPopulationPairs");
var populationYear = population_countries_default.year;
var POPULATION_COUNT = population_comparisons_default.pairs.length;
var populationsFor = /* @__PURE__ */ __name((r) => r.population_pairs ? { year: r.population_year, pairs: r.population_pairs.map((pair) => pair.map(populationCountry)) } : (r.population_year || population_comparisons_2019_default.year) === population_comparisons_default.year ? population_comparisons_default : population_comparisons_2019_default, "populationsFor");

// "Contro il branco!": +50 a chi azzecca quando almeno il 75% di chi ha risposto (minimo 4 risposte) sbaglia
var BRANCO_MIN = 4, BRANCO_SHARE = 0.75, BRANCO_BONUS = 50;
function brancoWinners(answers) {
  const done = Object.entries(answers).filter(([, a]) => a.done);
  const wrong = done.filter(([, a]) => a.result === "wrong").length;
  return done.length >= BRANCO_MIN && wrong / done.length >= BRANCO_SHARE ? done.filter(([, a]) => a.result === "correct").map(([id]) => id) : [];
}
__name(brancoWinners, "brancoWinners");

export var populationRound = {
  question: (r) => populationsFor(r).pairs[r.population_pairs ? r.round - 1 : r.order[r.round - 1]],
  intro: () => 2e3,
  reveal: () => 1e4,
  // come sempre: non controlla il numero di manche e non registra la presenza
  anyManche: true,
  noPoll: true,
  answer({ r, p, id, now, q }) {
    const [first, second] = q;
    const correct = second.population > first.population ? second : first;
    if (![first.id, second.id].includes(p.answer)) fail("Scegli una nazione");
    const result = { done: true, result: p.answer === correct.id ? "correct" : "wrong", choice: p.answer, points: p.answer === correct.id ? Math.ceil(Math.min(15e3, r.deadline - now) / 1e3) * 10 : 0 };
    r.answers[id] = { ...result, requests: { [p.request_id]: result } };
    return result;
  },
  // come il punteggio standard (somma dei punti di ogni risposta), più il bonus "Contro il branco!"
  score(r, q, early, addPoints) {
    const winners = new Set(brancoWinners(r.answers));
    for (const [id, a] of Object.entries(r.answers)) {
      if (winners.has(id)) {
        a.branco = BRANCO_BONUS;
        a.points += BRANCO_BONUS;
      }
      addPoints(r, id, a.points || 0);
    }
  },
  snapshot: (r, q, view) => ({
    population: {
      year: populationsFor(r).year,
      countries: q.map(({ id, iso2, name }) => ({ id, iso2, name })),
      ...view.revealed ? {
        values: q.map(({ population: value }) => value),
        correct: q.reduce((a, b) => a.population > b.population ? a : b).id,
        branco: Object.values(r.answers).filter((a) => a.branco).length
      } : {}
    }
  }),
  me: (a) => ({ choice: a?.choice || null, branco: a?.branco || 0 })
};
export { BRANCO_BONUS, POPULATION_COUNT, brancoWinners, drawPopulationPairs, populationYear };
