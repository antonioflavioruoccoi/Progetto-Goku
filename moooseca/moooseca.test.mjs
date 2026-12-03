import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { titleOk, canGuess, pointsFor, medalFor, fireText, PLAY_MS, WRITE_MS } = createRequire(import.meta.url)("./moooseca.js");

test("titolo giusto anche con versione, accenti e apostrofi diversi", () => {
  assert.ok(titleOk("Certe notti (2020 Remaster)", "Certe notti"));
  assert.ok(titleOk("Certe Notti - Remastered", "Certe notti"));
  assert.ok(titleOk("Rossetto e caffe", "Rossetto e caffè"));
  assert.ok(titleOk("Un’emozione da poco", "Un'emozione da poco"));
  assert.ok(titleOk("Umbrella (feat. JAY-Z)", "Umbrella"));
  assert.ok(titleOk("Physical feat. Hwasa", "Physical"));
});

test("titolo sbagliato o vuoto non vale", () => {
  assert.ok(!titleOk("Certe donne", "Certe notti"));
  assert.ok(!titleOk("", "Due"));
  assert.ok(!titleOk("Due vite", "Due"));
});

test("punti e medaglie per strumento", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(pointsFor), [300, 250, 200, 150, 100]);
  assert.equal(medalFor(1, 5), "Orecchio assoluto");
  assert.equal(medalFor(5, 5), "Salvato dalla voce");
  assert.equal(medalFor(4, 4), "Salvato dalla voce");
});

test("popup on fire al singolare e plurale", () => {
  assert.equal(fireText(2, 1, "Chitarra"), "1 persona è on fire");
  assert.equal(fireText(2, 3, "Chitarra"), "3 persone sono on fire");
  assert.equal(fireText(1, 0, "Basso"), "Nessuno ancora. Ora entra: Basso");
});

test("10 s di ascolto, poi 5 s per scrivere: si risponde solo in quei due momenti", () => {
  assert.equal(PLAY_MS, 10000);
  assert.equal(WRITE_MS, 5000);
  assert.ok(canGuess("play"));
  assert.ok(canGuess("write"));
  for (const phase of ["lobby", "closing", "pause", "reveal", "final"]) assert.ok(!canGuess(phase), phase);
});
