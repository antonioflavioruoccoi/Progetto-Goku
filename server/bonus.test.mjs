// Test del round bonus "Imprevisto". Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bonusDb, bonusPayout, bonusRefunds, drawBonus, BONUS_FALLBACK } from "./worker-index.js";

const file = JSON.parse(readFileSync(new URL("../bonus/domande.json", import.meta.url)));

test("il file delle domande è valido: 10 domande per carta, tutte con 3 risposte sbagliate", () => {
  for (const c of [50, 100, 150, 200]) {
    assert.equal(file.domande[c].length, 10, `carta ${c}`);
    assert.deepEqual(bonusDb(file).questions[c].length, 10, `carta ${c}: domande scartate`);
  }
});

test("domande scritte male: saltate; un costo vuoto usa la copia di riserva", () => {
  const raw = { domande: { 50: [{ argomento: "X", domanda: "Ok?", giusta: "Sì", sbagliate: ["No", "Forse", "Mai"] }, { domanda: "senza argomento", giusta: "a", sbagliate: ["b", "c", "d"] }, { argomento: "X", domanda: "doppia", giusta: "a", sbagliate: ["a", "c", "d"] }], 100: "rotto" } };
  const db = bonusDb(raw);
  assert.equal(db.questions[50].length, 1);
  assert.equal(db.questions[100].length, BONUS_FALLBACK.domande[100].length);
  assert.ok(db.lines.imprevisto.length > 0);
});

test("ogni carta ha 4 risposte mescolate e quella giusta è al suo posto; niente domande ripetute", () => {
  const db = bonusDb(file), used = [];
  for (let i = 0; i < 3; i++) {
    const { cards } = drawBonus(db, used);
    for (const c of [50, 100, 150, 200]) {
      const q = db.questions[c].find((x) => x.domanda === cards[c].text);
      assert.equal(cards[c].options.length, 4);
      assert.equal(cards[c].options[cards[c].correct], q.giusta);
      assert.ok(!used.includes(cards[c].text), "domanda ripetuta");
      used.push(cards[c].text);
    }
  }
});

test("punti: giusta = doppio del costo (+costo netto), sbagliata = -costo, il più veloce di ogni carta +50", () => {
  const b = {
    cards: { 100: { correct: 2 }, 200: { correct: 0 } },
    picks: { a: 100, b: 100, c: 200, d: 0, e: 200 },
    answers: { a: { choice: 2, at: 5 }, b: { choice: 2, at: 3 }, c: { choice: 1, at: 1 } }
  };
  const { result, fastest } = bonusPayout(b);
  assert.deepEqual(result.b, { ok: true, gain: 150, back: 250, fastest: true });
  assert.deepEqual(result.a, { ok: true, gain: 100, back: 200 });
  assert.deepEqual(result.c, { ok: false, gain: -200, back: 0 });
  assert.deepEqual(result.e, { ok: false, gain: -200, back: 0 }, "chi non risponde perde la carta");
  assert.equal(result.d, undefined, "chi passa non c'è");
  assert.deepEqual(fastest, { 100: "b" });
});

test("Biscotto: regole lunghe al 1° bonus, brevi al 2°, 'ormai le sapete' al 3°; battute mai ripetute", () => {
  const db = bonusDb(file), seen = new Set();
  [1, 2, 3].forEach((n, i) => {
    const { lines } = drawBonus(db, [], n);
    assert.deepEqual(lines.regole, file.battute[["regole", "regole_breve", "regole_ormai"][i]]);
    for (const k of ["imprevisto", "negozio", "fine"]) {
      assert.ok(!seen.has(lines[k]), `battuta ripetuta: ${lines[k]}`);
      seen.add(lines[k]);
    }
  });
});

test("Shift+N salta il bonus: rimborsa le carte comprate solo se non c'è ancora il risultato", () => {
  const picks = { a: 100, b: 0, c: 200 };
  assert.deepEqual(bonusRefunds({ picks }), [["a", 100], ["c", 200]]);
  assert.deepEqual(bonusRefunds({ picks, result: {} }), []);
});
