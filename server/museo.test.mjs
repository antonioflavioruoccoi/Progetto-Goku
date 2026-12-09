// Test della manche 3 "Il Museo". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PUZZLE_IMAGES, puzzleAnswer, museoTitle, museoArtist, museoOptions, puzzleChoice } from "./worker-index.js";

const item = (nome) => PUZZLE_IMAGES.find((p) => p.name.toLowerCase().includes(nome.toLowerCase()));
const vg = item("notte stellata");

test("solo artista = meta' punti e non finisce; poi il titolo = punti pieni al nuovo istante, non sommati", () => {
  const a = puzzleAnswer("Van Gogh", vg, 30000, false);
  assert.deepEqual([a.result, a.points, a.attempts, a.done, a.first], ["artist", 45, 1, false, false]);
  const t = puzzleAnswer("La notte stellata", vg, 20000, false, a);
  assert.deepEqual([t.result, t.points, t.done, t.first], ["correct", 20 * 3 + 30, true, true]);
});

test("l'artista ripetuto o una risposta sbagliata consumano un tentativo e tengono l'artista", () => {
  const a = puzzleAnswer("Van Gogh", vg, 30000, false);
  const b = puzzleAnswer("Vincent", vg, 10000, false, a);
  assert.deepEqual([b.result, b.points, b.attempts, b.done], ["artist", 45, 2, false]);
  const c = puzzleAnswer("boh", vg, 5000, false, b);
  assert.deepEqual([c.result, c.points, c.attempts, c.done], ["artist", 45, 3, true]);
  assert.equal(puzzleAnswer("boh", vg, 5000, false).result, "wrong");
});

test("bonus primo mai sull'artista, dato al primo titolo, non al secondo", () => {
  assert.equal(puzzleAnswer("Van Gogh", vg, 30000, false).first, false);
  assert.equal(puzzleAnswer("Van Gogh", vg, 30000, false).points, 45);
  assert.equal(puzzleAnswer("stellata", vg, 10000, false).points, 60);
  assert.equal(puzzleAnswer("stellata", vg, 10000, true).points, 30);
  assert.equal(puzzleAnswer("stellata", vg, 10000, true).first, false);
});

test("titoli permissivi", () => {
  const ok = [["Saturno", "Saturno che mangia i figli"], ["notte stellata", "la notte stellata di van gogh"], ["Gioconda", "monnalisa"],
    ["L'urlo", "l'urlo"], ["I girasoli", "girasole"], ["Gioconda", "Mona Lisa"], ["ermellino", "dama con ermellino"]];
  for (const [n, g] of ok) assert.ok(museoTitle(g, item(n)), g);
  assert.ok(!museoTitle("Van Gogh", vg));
});

test("artista severo: Monet non e' Manet", () => {
  const monet = item("Ninfee"), manet = item("colazione");
  assert.ok(museoArtist("Monet", monet) && museoArtist("claude monet", monet));
  assert.ok(!museoArtist("Manet", monet) && !museoArtist("Monet", manet));
  assert.ok(museoArtist("Manet", manet) && museoArtist("vangogh", vg) && museoArtist("Vincent van Gogh", vg));
});

test("18 dipinti con tutti i dati e le immagini su disco", () => {
  assert.equal(PUZZLE_IMAGES.length, 18);
  for (const p of PUZZLE_IMAGES) {
    assert.ok(p.artist.length && p.year && p.museum && p.hint && p.fact, p.name);
    assert.ok(p.fact.length <= 90 && p.hint.length <= 70, p.name);
    assert.deepEqual([p.cols, p.rows], [6, 6]);
    assert.ok(existsSync(new URL(`../${p.image}`, import.meta.url)), `manca ${p.image}`);
  }
});

test("trucchi bloccati: elenchi di titoli, parole dentro altre parole, Monet/Manet col nome", () => {
  assert.equal(museoTitle("giocondastarryurlokissperlagirasollibertyermineninfenebbiabendatlevarraftsaturn", item("saturno")), false);
  assert.equal(museoTitle("gioconda starry urlo kiss saturn", item("saturno")), false);
  assert.equal(museoTitle("gioconda", item("grande onda")), false);
  assert.equal(museoTitle("abbondanza", item("la danza")), false);
  assert.equal(museoTitle("The Dance Class", item("la danza")), false);
  assert.equal(museoTitle("The Dance Class", item("lezione di danza")), true);
  assert.equal(museoArtist("Claude Manet", item("ninfee")), false);
  assert.equal(museoArtist("Edouard Monet", item("colazione")), false);
});

test("il titolo dopo il pittore non abbassa mai i punti", () => {
  const prima = puzzleAnswer("Van Gogh", vg, 60000, true);
  assert.equal(puzzleAnswer("stellata", vg, 5000, true, prima).points, prima.points);
});

test("ultimi 5 s: 4 opzioni stabili con il titolo giusto una sola volta; scelta giusta = 20 punti fissi, sbagliata = 0", () => {
  for (const q of PUZZLE_IMAGES) {
    const o = museoOptions(q, "stanza/1");
    assert.equal(o.length, 4);
    assert.equal(new Set(o).size, 4);
    assert.equal(o.filter((t) => t === q.name).length, 1);
    assert.deepEqual(o, museoOptions(q, "stanza/1"));
  }
  const o = museoOptions(vg, "x/2"), right = o.indexOf(vg.name), wrong = (right + 1) % 4;
  assert.deepEqual([puzzleChoice(o, right, vg.name).result, puzzleChoice(o, right, vg.name).points], ["correct", 20]);
  assert.equal(puzzleChoice(o, right, vg.name, { points: 45, result: "artist", attempts: 1 }).points, 45);
  const bad = puzzleChoice(o, wrong, vg.name);
  assert.deepEqual([bad.result, bad.points, bad.done], ["wrong", 0, true]);
});
