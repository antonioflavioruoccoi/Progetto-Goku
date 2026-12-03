// Test della manche 9 "Punti di vista". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { puntiScore, drawPunti, PUNTI_SHAPES, PUNTI_PAIRS } from "./worker-index.js";
const data = JSON.parse(readFileSync(new URL("../punti-di-vista/paragoni.json", import.meta.url)));

test("punti: 250 se esatto, 0 dal 50% di errore", () => {
  assert.equal(puntiScore(100, 100), 250);
  assert.equal(puntiScore(101, 100), 246);
  assert.equal(puntiScore(90, 100), 160);
  assert.equal(puntiScore(150, 100), 0);
  assert.equal(puntiScore(10, 100), 0);
});

test("il server usa gli stessi paragoni e misure di paragoni.json", () => {
  assert.deepEqual(PUNTI_PAIRS, data.paragoni);
  for (const [k, s] of Object.entries(data.sagome)) {
    assert.equal(PUNTI_SHAPES[k].m, s.m, k);
    assert.equal(PUNTI_SHAPES[k].misura, s.misura, k);
    assert.ok(existsSync(new URL(`../punti-di-vista/sagome/${k}.svg`, import.meta.url)), k);
  }
  assert.equal(Object.keys(PUNTI_SHAPES).length, Object.keys(data.sagome).length);
});

test("6 paragoni senza oggetti ripetuti, misura vera dentro il cursore e mai al punto di partenza", () => {
  for (let i = 0; i < 300; i++) {
    const rounds = drawPunti();
    assert.equal(rounds.length, 6);
    assert.equal(new Set(rounds.flatMap(r => PUNTI_PAIRS[r.p])).size, 12);
    for (const r of rounds) {
      const truth = PUNTI_SHAPES[PUNTI_PAIRS[r.p][1]].m, u = Math.log(truth / r.min) / Math.log(r.max / r.min);
      assert.ok(u >= 0.2 - 1e-9 && u <= 0.8 + 1e-9);
      assert.ok(Math.abs(r.start - u) >= 0.15 - 1e-9);
    }
  }
});
