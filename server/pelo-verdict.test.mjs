import test from "node:test";
import assert from "node:assert/strict";
import { peloVerdict, peloRatio } from "../pelo-verdict.js";

test("il sarto commenta in base alla vicinanza", () => {
  assert.match(peloVerdict(54, 54), /perfetto|Millimetrico/);
  assert.match(peloVerdict(100, 102), /pelo/);
  assert.match(peloVerdict(100, 120), /centimetro|Misuriamo/);
  assert.match(peloVerdict(50, 100), /orlo|manica/);
  assert.match(peloVerdict(1, 1000), /stoffa|strappo/);
});
test("il rapporto è simmetrico e senza stima il sarto non inventa", () => {
  assert.equal(peloRatio(50, 100), peloRatio(100, 50));
  assert.match(peloVerdict(NaN, 10), /Nessuna stima/);
  assert.match(peloVerdict(100, 100, 0, "Anna"), /^Anna: /);
});
