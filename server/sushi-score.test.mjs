// Test della manche 7 "All you can quiz": punti, serie, errori, nigiri d'oro, wasabi, miglior chef, dati. Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SUSHI_TABLES, drawSushi, sushiServe, sushiBest } from "./worker-index.js";

const wave = {
  tables: [0, 1, 2],
  plates: [
    { k: "word", w: "lanterna", t: 0 }, { k: "word", w: "guardiano", t: 0 }, { k: "word", w: "scogliera", t: 0 },
    { k: "word", w: "sirena", t: 0 }, { k: "word", w: "orlo", t: 1 }, { k: "esca", w: "pattino" },
    { k: "gold" }, { k: "wasabi" }, { k: "sushi" }
  ]
};
const serve = (a, plate, table, now = 0) => {
  const out = sushiServe(wave, plate, table, a, now);
  return out.error ? out : { a: { ...a, ...out.a }, out: out.out };
};

test("giusto +25, dalla quarta di fila +35, errore -15 e serie azzerata", () => {
  let a = {};
  for (const id of [0, 1, 2]) ({ a } = serve(a, id, 0));
  assert.equal(a.points, 75);
  const fourth = serve(a, 3, 0);
  assert.deepEqual([fourth.out.points, fourth.a.points, fourth.a.streak], [35, 110, 4]);
  const wrong = serve(fourth.a, 4, 0);
  assert.deepEqual([wrong.out.result, wrong.a.points, wrong.a.streak, wrong.a.errors], ["wrong", 95, 0, 1]);
});

test("esca e sushi semplice sono errori, il totale non va sotto zero", () => {
  const { a, out } = serve({}, 5, 2);
  assert.deepEqual([out.result, a.points, out.points], ["wrong", 0, 0]);
  assert.equal(serve(a, 8, 0).out.result, "wrong");
});

test("ogni piatto si serve una volta, tavolo e piatto validati", () => {
  const { a } = serve({}, 0, 0);
  assert.ok(serve(a, 0, 0).error);
  assert.ok(serve(a, 99, 0).error);
  assert.ok(serve(a, 1, 3).error);
});

test("nigiri d'oro: x2 su quel tavolo per 10 s", () => {
  const { a } = serve({}, 6, 0, 1000);
  assert.equal(serve(a, 0, 0, 5000).out.points, 50);
  assert.equal(serve(a, 0, 0, 12000).out.points, 25);
  assert.equal(serve(a, 4, 1, 5000).out.points, 25);
});

test("wasabi: 5 s di fiamme, niente servizio, poi si riparte", () => {
  const { a, out } = serve({ streak: 3 }, 7, 1, 1000);
  assert.deepEqual([out.result, a.streak], ["wasabi", 0]);
  assert.ok(serve(a, 0, 0, 3000).error);
  assert.equal(serve(a, 0, 0, 6000).out.result, "correct");
});

test("12 parole giuste chiudono l'ondata", () => {
  const out = sushiServe({ ...wave }, 0, 0, { right: 11, served: [] }, 0);
  assert.equal(out.a.done, true);
});

test("miglior chef: +75 a chi ha piu' punti, pari merito a tutti, niente a zero", () => {
  const answers = { a: { points: 200 }, b: { points: 200 }, c: { points: 50 } };
  sushiBest(answers);
  assert.deepEqual([answers.a.points, answers.b.points, answers.c.points, !!answers.c.best], [275, 275, 50, false]);
  const none = { a: { points: 0 } };
  sushiBest(none);
  assert.equal(none.a.best, undefined);
});

test("sorteggio: 3 ondate, 9 tavoli diversi, 21 piatti con 12 parole giuste", () => {
  for (let i = 0; i < 30; i++) {
    const waves = drawSushi();
    assert.equal(new Set(waves.flatMap((w) => w.tables)).size, 9);
    for (const w of waves) {
      assert.equal(w.plates.length, 21);
      assert.equal(w.plates.filter((p) => p.k === "word").length, 12);
      assert.equal(w.plates.filter((p) => p.k === "esca").length, 3);
    }
  }
});

test("dati: il server ha gli stessi tavoli di sushi/tavoli.json, le esche non sono parole di nessun tavolo", () => {
  const json = JSON.parse(readFileSync(new URL("../sushi/tavoli.json", import.meta.url))).tavoli;
  assert.deepEqual(SUSHI_TABLES, json);
  const words = new Set(SUSHI_TABLES.flatMap((t) => t.parole));
  assert.equal(words.size, SUSHI_TABLES.length * 5, "parole ripetute tra tavoli");
  for (const t of SUSHI_TABLES) assert.ok(!words.has(t.esca), t.esca);
});
