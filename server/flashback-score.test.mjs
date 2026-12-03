// Test della manche 8 "Flashback: Edizione Straordinaria". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { flashbackScore, flashbackNews, drawFlashback } from "./worker-index.js";
const FLASHBACK_NEWS = flashbackNews();

test("anno esatto: 150 + 50 = 200 punti", () => {
  assert.equal(flashbackScore(1922, 1922), 200);
});

test("-3 punti per ogni anno di errore, in piu' o in meno", () => {
  assert.equal(flashbackScore(1923, 1922), 147);
  assert.equal(flashbackScore(1917, 1922), 135);
  assert.equal(flashbackScore(1932, 1922), 120);
  assert.equal(flashbackScore(1971, 1922), 3);
});

test("da 50 anni di errore in su: 0 punti, mai negativi", () => {
  assert.equal(flashbackScore(1972, 1922), 0);
  assert.equal(flashbackScore(1600, 2020), 0);
});

test("24 notizie: 4 prima del 1900, 8 dal 1900 al 1969, 12 dal 1970, date vere e titoli senza anno", () => {
  const years = FLASHBACK_NEWS.map((n) => +n.date.slice(0, 4));
  assert.equal(years.filter((y) => y < 1900).length, 4);
  assert.equal(years.filter((y) => y >= 1900 && y < 1970).length, 8);
  assert.equal(years.filter((y) => y >= 1970).length, 12);
  for (const n of FLASHBACK_NEWS) {
    const d = new Date(n.date + "T12:00:00Z");
    assert.equal(d.toISOString().slice(0, 10), n.date, `data non valida ${n.date}`);
    assert.ok(!(n.title + n.subtitle).includes(n.date.slice(0, 4)), `l'anno si legge nel testo: ${n.title}`);
  }
});

test("ogni partita: 8 notizie diverse, 1 + 3 + 4 per epoca", () => {
  for (let i = 0; i < 200; i++) {
    const order = drawFlashback();
    assert.equal(new Set(order).size, 8);
    const years = order.map((id) => +FLASHBACK_NEWS[id].date.slice(0, 4));
    assert.equal(years.filter((y) => y < 1900).length, 1);
    assert.equal(years.filter((y) => y >= 1900 && y < 1970).length, 3);
    assert.equal(years.filter((y) => y >= 1970).length, 4);
  }
});
