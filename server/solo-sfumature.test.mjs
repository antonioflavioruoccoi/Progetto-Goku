// Test del quiz in solitaria della home (game.js + sfumature.json). Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const src = readFileSync(new URL("game.js", root), "utf8");
// Prende solo il blocco del punteggio da game.js (il resto usa la pagina)
const block = src.slice(src.indexOf("// score:start"), src.indexOf("// score:end"));
const { shadesScore, rgbHsv, hexRgb } = new Function("MAX", `${block}; return { shadesScore, rgbHsv, hexRgb };`)(200);
const items = JSON.parse(readFileSync(new URL("sfumature.json", root), "utf8"));

test("ogni disegno ha immagine, maschera e colore, e il colore esatto vale quasi 200 punti", () => {
  assert.ok(items.length >= 6);
  for (const x of items) {
    for (const k of ["image", "mask"]) assert.ok(existsSync(new URL(x[k], root)), `${x.name}: manca ${x[k]}`);
    assert.match(x.color, /^#[0-9a-f]{6}$/i);
    const t = rgbHsv(hexRgb(x.color));
    const guess = { h: Math.round(t.h) % 360, s: Math.round(t.s), v: Math.round(t.v) };
    assert.ok(shadesScore(guess, x.color).points >= 190, `${x.name}: ${JSON.stringify(guess)}`);
  }
});

test("colore opposto vale poco", () => {
  assert.ok(shadesScore({ h: 180, s: 100, v: 100 }, "#ff0000").points < 60);
});

test("6 disegni: 2 per ognuna delle 3 categorie", () => {
  const cats = new Set(items.map((x) => x.category));
  assert.equal(cats.size, 3);
  for (const c of cats) assert.ok(items.filter((x) => x.category === c).length >= 2, c);
});

test("la home ha il suo foglio di stile: non tocca style.css di multiplayer e admin", () => {
  const read = (f) => readFileSync(new URL(f, root), "utf8");
  assert.match(read("index.html"), /href="solo\.css(\?[^"]*)?"/);
  assert.doesNotMatch(read("index.html"), /style\.css/);
  assert.doesNotMatch(read("style.css"), /html[^{}]*\{[^}]*overflow:\s*hidden/);
  assert.match(read(".claude/deploy-files.txt"), /^solo\.css$/m);
});
