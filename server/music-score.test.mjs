// Test della manche 10 "Moooseca!". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MUSIC_SONGS, drawMusic, musicDuration, musicPoints, musicStep, musicTitleOk } from "./worker-index.js";
const songs = JSON.parse(readFileSync(new URL("../moooseca/songs.json", import.meta.url)));

test("il server usa le stesse canzoni di moooseca/songs.json", () => {
  assert.deepEqual(MUSIC_SONGS, songs.map(({ id, title, artist, cover, layers }) => ({ id, title, artist, cover, layers })));
});

test("300 punti al primo strumento, 50 in meno per ognuno dopo", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(musicPoints), [300, 250, 200, 150, 100]);
});

test("ogni giro: 10 s di ascolto + 10 s per scrivere, poi 5 s di pausa con il 3-2-1", () => {
  const song = { layers: ["Batteria", "Basso", "Chitarra", "Archi", "Voce"] };
  assert.equal(musicDuration(song), 4 * 25e3 + 20e3);
  assert.deepEqual(musicStep(0, song), { step: 1, open: true });
  assert.deepEqual(musicStep(18e3, song), { step: 1, open: true }); // musica ferma, si scrive ancora
  assert.deepEqual(musicStep(22e3, song), { step: 1, open: false }); // pausa: risposte chiuse
  assert.deepEqual(musicStep(25e3, song), { step: 2, open: true });
  assert.deepEqual(musicStep(119e3, song), { step: 5, open: true });
});

test("titolo giusto anche con versione e accenti diversi, sbagliato se è un'altra canzone", () => {
  assert.ok(musicTitleOk("Certe Notti - Remastered", "Certe notti"));
  assert.ok(musicTitleOk("Un’emozione da poco", "Un'emozione da poco"));
  assert.ok(musicTitleOk("Rossetto e caffe", "Rossetto e caffè"));
  assert.ok(!musicTitleOk("Certe donne", "Certe notti"));
  assert.ok(!musicTitleOk("", "Due"));
});

test("6 canzoni diverse a partita", () => {
  for (let i = 0; i < 100; i++) {
    const order = drawMusic();
    assert.equal(order.length, 6);
    assert.equal(new Set(order).size, 6);
    assert.ok(order.every((k) => MUSIC_SONGS[k]));
  }
});
