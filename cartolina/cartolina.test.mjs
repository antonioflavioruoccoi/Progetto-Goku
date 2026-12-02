import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";

const { yearScore, distKm, placeScore, scoreGuess, pickPhotos, era, eraLabel } = createRequire(import.meta.url)("./cartolina-lib.js");
const foto = JSON.parse(readFileSync(new URL("./foto.json", import.meta.url)));

test("anno: 200 esatto, −10 per anno, 0 da 20 anni", () => {
  assert.deepEqual([0, 3, 19, 20, 60].map(d => yearScore(1950 + d, 1950)), [200, 170, 10, 0, 0]);
});

test("distanza: Roma-Milano circa 477 km", () => {
  assert.equal(Math.round(distKm({ lat: 41.9028, lon: 12.4964 }, { lat: 45.4642, lon: 9.19 })), 477);
});

test("luogo: segue i punti concordati e non sale mai", () => {
  assert.deepEqual([0.5, 1, 500, 2000, 5000, 10000, 15000].map(placeScore), [200, 200, 150, 75, 20, 0, 0]);
  for (let km = 1; km < 11000; km += 37) assert.ok(placeScore(km + 37) <= placeScore(km));
  assert.equal(placeScore(null), 0);
});

test("combo +50 solo con anno esatto ed entro 25 km", () => {
  const truth = { lat: 45.4341, lon: 12.339, anno: 1902 };
  const hit = scoreGuess({ lat: 45.44, lon: 12.33, year: 1902 }, truth);
  assert.equal(hit.bonus, true);
  assert.equal(hit.pts, hit.yPts + hit.pPts + 50);
  assert.deepEqual(hit.stamps, ["Centro!", "Anno esatto!"]);
  const near = scoreGuess({ lat: 45.44, lon: 12.33, year: 1904 }, truth);
  assert.equal(near.bonus, false);
  assert.deepEqual(near.stamps, ["Centro!", "Quasi"]);
  const none = scoreGuess({ lat: null, lon: null, year: 1950 }, truth);
  assert.equal(none.pPts, 0);
});

test("foto.json: 29 foto con file, licenza e dati validi", () => {
  assert.equal(foto.length, 29);
  for (const f of foto) {
    assert.ok(existsSync(new URL(`./foto/${f.id}.jpg`, import.meta.url)), f.id);
    assert.ok(f.anno >= 1880 && f.anno <= 2026 && Math.abs(f.lat) <= 90 && Math.abs(f.lon) <= 180, f.id);
    assert.ok(f.autore && f.licenza && f.luogo && f.continente, f.id);
  }
});

test("partita: 6 foto, 2 per epoca, Europa da 2 a 3, America da 1 a 2, niente ripetute", () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 300; i++) {
    const s = pickPhotos(foto, rnd);
    assert.equal(new Set(s.map(f => f.id)).size, 6);
    for (const e of [0, 1, 2]) assert.equal(s.filter(f => era(f.anno) === e).length, 2);
    for (const [c, min, max] of [["EU", 2, 3], ["AM", 1, 2]]) { const n = s.filter(f => f.continente === c).length; assert.ok(n >= min && n <= max, `${c}=${n}`); }
  }
  const played = new Set(pickPhotos(foto, rnd).map(f => f.id));
  assert.ok(pickPhotos(foto, rnd, played).every(f => !played.has(f.id)));
});

test("etichette d'epoca", () => {
  assert.equal(eraLabel(1880), "Belle Époque");
  assert.equal(eraLabel(1960), "Boom economico");
  assert.equal(eraLabel(2026), "Oggi");
});
