// "Contro il branco!" (Popolazione) e "Ci scommetto!" (Cronologia). Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { populationRound } from "./modules/population.js";
import { chronologyRound } from "./modules/chronology.js";

const ans = (...results) => Object.fromEntries(results.map((result, i) => [`p${i}`, { done: true, result, points: result === "correct" ? 100 : 0 }]));
const score = (answers) => {
  const added = {};
  populationRound.score({ answers }, null, false, (r, id, pts) => (added[id] = pts));
  return added;
};

test("Contro il branco: 3 su 4 sbagliano, chi azzecca prende +50", () => {
  const a = ans("correct", "wrong", "wrong", "wrong");
  assert.deepEqual(score(a), { p0: 150, p1: 0, p2: 0, p3: 0 });
  assert.equal(a.p0.branco, 50);
});

test("Contro il branco: sotto il 75% di errori o sotto 4 risposte niente bonus", () => {
  assert.equal(score(ans("correct", "correct", "wrong", "wrong")).p0, 100);
  assert.equal(score(ans("correct", "wrong", "wrong")).p0, 100);
});

const ROOM = () => ({ round: 1, chronology_points: 50, answers: {}, chronology_bets: {} });
const Q = { items: [{ id: 0, year: 1 }, { id: 1, year: 2 }, { id: 2, year: 3 }, { id: 3, year: 4 }] };
const send = (r, id, bet) => chronologyRound.answer({ r, p: { answer: [0, 1, 2, 3], bet, request_id: "x" }, id, q: Q });

test("Ci scommetto: raddoppia i punti del round", () => {
  const r = ROOM();
  send(r, "a", false);
  send(r, "b", true);
  assert.equal(r.answers.a.points, 200);
  assert.equal(r.answers.b.points, 400);
  assert.equal(r.answers.b.bet, true);
});

test("Ci scommetto: una sola volta per giocatore in tutta la manche", () => {
  const r = ROOM();
  send(r, "a", true);
  r.round = 2;
  assert.throws(() => send(r, "a", true), /scommessa/i);
  assert.doesNotThrow(() => send(r, "a", false));
});
