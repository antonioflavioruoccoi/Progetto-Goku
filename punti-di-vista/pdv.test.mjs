import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";

const { scoreFor, makeRange, atPos, posOf, fmt, pickPairs, SPAN } = createRequire(import.meta.url)("./pdv-lib.js");
const data = JSON.parse(readFileSync(new URL("./paragoni.json", import.meta.url)));

test("punti: 200 esatto + 50 bonus, lineare fino a 0 al 50% di errore", () => {
  assert.deepEqual([scoreFor(100, 100).pts, scoreFor(100, 100).bonus], [250, true]);
  assert.equal(scoreFor(101, 100).pts, 196 + 50);
  assert.equal(scoreFor(98, 100).pts, 192);
  assert.equal(scoreFor(90, 100).pts, 160);
  assert.equal(scoreFor(125, 100).pts, 100);
  assert.equal(scoreFor(150, 100).pts, 0);
  assert.equal(scoreFor(50, 100).pts, 0);
  assert.equal(scoreFor(10, 100).pts, 0);
  assert.equal(scoreFor(150, 100).tier, "Fuori scala");
});

test("cursore: copre 1/8-8 volte, la misura vera è dentro ma non al punto di partenza", () => {
  for (let i = 0; i < 500; i++) {
    const t = 0.1 + Math.random() * 600, r = makeRange(t);
    assert.ok(Math.abs(Math.log(r.max / r.min) - SPAN) < 1e-9);
    const u = posOf(r, t);
    assert.ok(u >= 0.2 - 1e-9 && u <= 0.8 + 1e-9);
    assert.ok(r.start >= 0 && r.start <= 1 && Math.abs(r.start - u) >= 0.15 - 1e-9);
    assert.ok(Math.abs(atPos(r, u) - t) / t < 1e-9);
  }
});

test("formato delle misure in italiano", () => {
  assert.equal(fmt(330), "330 m");
  assert.equal(fmt(1.75), "1,75 m");
  assert.equal(fmt(0.17), "17 cm");
  assert.equal(fmt(1234), "1,23 km");
});

test("paragoni: 24, sagome esistenti, rapporto massimo 15", () => {
  assert.equal(data.paragoni.length, 24);
  for (const [a, b] of data.paragoni) {
    for (const k of [a, b]) {
      assert.ok(data.sagome[k], k);
      assert.ok(existsSync(new URL(`./sagome/${k}.svg`, import.meta.url)), k);
    }
    const ratio = data.sagome[a].m / data.sagome[b].m;
    assert.ok(ratio <= 15 && ratio >= 1 / 15, `${a}-${b}`);
  }
  assert.equal(new Set(data.paragoni.map(p => p.join())).size, 24);
  for (let i = 0; i < 300; i++) {
    const six = pickPairs(data.paragoni, 6);
    assert.equal(six.length, 6);
    assert.equal(new Set(six.flat()).size, 12, "nessun oggetto ripetuto nella partita");
  }
  const played = new Set(pickPairs(data.paragoni, 6).map(p => p.join()));
  const next = pickPairs(data.paragoni, 6, Math.random, played);
  assert.ok(next.every(p => !played.has(p.join())), "la seconda partita evita i paragoni già giocati");
});
