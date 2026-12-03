// Test della manche 11 "Cartolina dal passato". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { cartolinaScore, drawCartolina, CARTOLINA_PHOTOS } from "./worker-index.js";
const foto = JSON.parse(readFileSync(new URL("../cartolina/foto.json", import.meta.url)));
const lib = createRequire(import.meta.url)("../cartolina/cartolina-lib.js");

test("il server usa le stesse foto di cartolina/foto.json, e ogni foto esiste", () => {
  assert.deepEqual(CARTOLINA_PHOTOS, foto);
  for (const f of foto) assert.ok(existsSync(new URL(`../cartolina/foto/${f.id}.jpg`, import.meta.url)), f.id);
});

test("punti uguali alla prova locale (cartolina-lib.js)", () => {
  const truth = foto[0];
  const guesses = [
    { year: truth.anno, lat: truth.lat + 0.05, lon: truth.lon },
    { year: truth.anno + 2, lat: 48.85, lon: 2.35 },
    { year: 1880, lat: -33.9, lon: 151.2 },
    { year: 2026, lat: null, lon: null },
  ];
  for (const g of guesses) assert.deepEqual(cartolinaScore(g, truth), lib.scoreGuess(g, truth));
  const hit = cartolinaScore(guesses[0], truth);
  assert.equal(hit.bonus, true);
  assert.equal(hit.pts, 450 - (200 - hit.pPts));
  assert.equal(cartolinaScore(guesses[3], truth).pPts, 0);
});

test("6 foto diverse: 2 per epoca, Europa da 2 a 3, America da 1 a 2", () => {
  for (let i = 0; i < 300; i++) {
    const s = drawCartolina().map((k) => CARTOLINA_PHOTOS[k]);
    assert.equal(new Set(s.map((f) => f.id)).size, 6);
    for (const e of [0, 1, 2]) assert.equal(s.filter((f) => lib.era(f.anno) === e).length, 2);
    const n = (c) => s.filter((f) => f.continente === c).length;
    assert.ok(n("EU") >= 2 && n("EU") <= 3);
    assert.ok(n("AM") >= 1 && n("AM") <= 2);
  }
});
