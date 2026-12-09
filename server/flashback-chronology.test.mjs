// Flashback e Cronologia non devono ripetere lo stesso evento o lo stesso tema: nessuna parola "forte" in comune. Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flashbackNews } from "./worker-index.js";

// Voci della Cronologia lette dal sorgente (["Nome", anno]): la lista non è esportata
const source = readFileSync(new URL("./modules/chronology.js", import.meta.url), "utf8");
const entries = [...source.matchAll(/\["((?:[^"\\]|\\.)+)", (\d+(?:e\d)?)\]/g)].map(([, name]) => name);
// Parole troppo generiche per indicare un tema (ci sta "Italia" in entrambe le manche senza che l'evento sia lo stesso)
const GENERIC = new Set(["italia", "italiano", "italiani", "stati", "uniti", "unione", "mondo", "prima", "della", "nuovo", "nuova", "presidente", "dichiarazione", "regno", "attacco", "diventa", "primo"]);
const words = (text) => new Set(text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z]{5,}/g)?.filter((w) => !GENERIC.has(w)));

test("la Cronologia è stata letta (altrimenti il controllo non dice nulla)", () => {
  assert.ok(entries.length >= 50, `voci trovate: ${entries.length}`);
});

test("nessuna notizia di Flashback ripete un evento o un tema della Cronologia", () => {
  const chrono = entries.map((name) => [name, words(name)]);
  for (const news of flashbackNews()) {
    const shared = words(`${news.title} ${news.subtitle}`);
    for (const [name, ws] of chrono) {
      const common = [...ws].filter((w) => shared.has(w));
      assert.deepEqual(common, [], `«${news.title}» ripete «${name}» (${common.join(", ")})`);
    }
  }
});
