import { test } from "node:test";
import assert from "node:assert/strict";
import { flashbackVerdict } from "../flashback-verdict.js";

const p = (nickname, year) => ({ nickname, year });

test("anno esatto e bufala nella stessa battuta", () => {
  assert.equal(flashbackVerdict([p("Ada", 1922), p("Bo", 1800)], 1922), "SCOOP di Ada: anno in pieno! Bo: 122 anni fuori, bufala!");
});

test("pari merito, un anno al singolare, niente sfottò sotto i 50", () => {
  assert.equal(flashbackVerdict([p("Ada", 1921), p("Bo", 1923), p("Cu", 1940)], 1922), "Più vicino: Ada e Bo, a 1 anno.");
});

test("un solo giocatore lontanissimo: non è insieme primo e bufala", () => {
  assert.equal(flashbackVerdict([p("Ada", 1700)], 1922), "Più vicino: Ada, a 222 anni.");
});

test("nessuna risposta", () => {
  assert.match(flashbackVerdict([], 1922), /bianco/);
});
