// Test della manche 6 "Identikit": punti per indizio, +50 al primo, vite, "Quasi!", fine anticipata, badge. Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { Goku, IDENTIKIT_VIPS, identikitAnswer, identikitPoints, drawIdentikit } from "./worker-index.js";

const vip = (name) => IDENTIKIT_VIPS.find((v) => v.name === name);
const clooney = vip("George Clooney");

test("punti: valgono gli indizi visibili, +50 solo al primo", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(identikitPoints), [250, 200, 150, 100, 50]);
  const first = identikitAnswer("george clooney", clooney, 1, false);
  assert.deepEqual([first.result, first.points, first.first, first.done], ["correct", 300, true, true]);
  const second = identikitAnswer("Clooney", clooney, 3, true);
  assert.deepEqual([second.result, second.points, second.first], ["correct", 150, false]);
});

test("3 vite: ogni errore ne toglie una, a 0 sei fuori, niente punti negativi", () => {
  let a = identikitAnswer("Brad Pitt", clooney, 1, false);
  assert.deepEqual([a.result, a.attempts, a.done], ["wrong", 1, false]);
  a = identikitAnswer("Tom Cruise", clooney, 2, false, a);
  a = identikitAnswer("Johnny Depp", clooney, 2, false, a);
  assert.deepEqual([a.attempts, a.done, a.points ?? 0], [3, true, 0]);
});

test("Quasi! non toglie vite, al massimo 2 volte, poi conta come errore", () => {
  let a = identikitAnswer("Clooniy", clooney, 1, false);
  assert.ok(a.result !== "correct", "Clooniy non deve valere come giusta");
  a = identikitAnswer("Clunei", clooney, 1, false);
  assert.deepEqual([a.result, a.quasi, a.attempts], ["quasi", 1, 0]);
  a = identikitAnswer("Clunei", clooney, 1, false, a);
  assert.deepEqual([a.result, a.quasi, a.attempts], ["quasi", 2, 0]);
  a = identikitAnswer("Clunei", clooney, 1, false, a);
  assert.deepEqual([a.result, a.quasi, a.attempts], ["wrong", 2, 1]);
  assert.equal(identikitAnswer("Pippo", clooney, 1, false).result, "wrong", "una risposta lontana non e' Quasi");
});

test("sorteggio: 6 diversi, 3 donne e 3 uomini, 2 stranieri", () => {
  for (let i = 0; i < 50; i++) {
    const pickd = drawIdentikit().map((n) => IDENTIKIT_VIPS[n]);
    assert.equal(new Set(pickd).size, 6);
    assert.equal(pickd.filter((v) => v.sex === "f").length, 3);
    assert.equal(pickd.filter((v) => !v.it).length, 2);
  }
});

test("20 VIP con 5 indizi, risposte e immagini su disco; nessun indizio svela il cognome", () => {
  assert.equal(IDENTIKIT_VIPS.length, 20);
  for (const v of IDENTIKIT_VIPS) {
    assert.equal(v.clues.length, 5, v.name);
    assert.ok(v.answers[0] === v.name && v.intro && v.quip, v.name);
    for (const img of [v.color, v.shadow]) assert.ok(existsSync(new URL(`../${img}`, import.meta.url)), `manca ${img}`);
    const last = v.name.split(" ").at(-1).toLowerCase();
    for (const c of [...v.clues, v.intro]) assert.ok(!c.toLowerCase().includes(last), `${v.name}: "${c}"`);
  }
});

// Partita vera con l'archivio in memoria (come feedback.test.mjs), portata alla manche 6
function room6() {
  const store = new Map(), key = (kind, id) => kind + "|" + id;
  const g = Object.create(Goku.prototype);
  Object.assign(g, {
    env: {}, ctx: { getWebSockets: () => [] }, changed: new Set(),
    get: (kind, id) => store.has(key(kind, id)) ? structuredClone(store.get(key(kind, id))) : null,
    put: (kind, id, d) => store.set(key(kind, id), structuredClone(d)),
    del: (kind, id) => store.delete(key(kind, id)),
    all: (kind) => [...store].filter(([k]) => k.startsWith(kind + "|")).map(([, v]) => structuredClone(v)),
  });
  const far = Date.now() + 1e9;
  g.put("session", "admin", { id: "A", role: "admin", expires: far });
  for (const p of ["p1", "p2"]) g.put("session", p, { id: p.toUpperCase(), role: "player", expires: far });
  const call = (session, action, p = {}) => g.dispatch(action, p, { session });
  const { id, code } = call("admin", "create", { quiz: "culture" });
  call("p1", "join", { code, nickname: "Anna" });
  call("p2", "join", { code, nickname: "Bruno" });
  const room = () => g.get("room", id);
  const r = room();
  Object.assign(r, { manche: 6, round: 0, phase: "intro", bonus_done: [3, 6, 9] });
  g.put("room", id, r);
  call("admin", "command", { room_id: id, command: "next", revision: r.revision });
  const live = room();
  live.starts_at = Date.now() - 1; // salta gli 8 s di presentazione
  live.deadline = live.starts_at + 55e3;
  g.put("room", id, live);
  let n = 0;
  const answer = (p, text) => {
    const r = room(); // niente attesa di 250 ms tra un tentativo e l'altro
    for (const a of Object.values(r.answers)) delete a.last;
    g.put("room", id, r);
    return call(p, "answer", { room_id: id, manche: 6, round: room().round, answer: text, request_id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });
  };
  return { g, call, room, answer, id };
}

test("partita: primo +50, secondo senza bonus, Quasi senza vite, fine anticipata quando tutti hanno finito", () => {
  const { call, room, answer, id } = room6();
  assert.equal(room().phase, "question");
  const v = IDENTIKIT_VIPS[room().identikitOrder[0]];
  const phone = call("p1", "state", { room_id: id });
  assert.equal(phone.identikit.clues.length, 1);
  assert.equal(phone.identikit.name, undefined, "il nome non arriva prima della risposta giusta");
  assert.equal(answer("p1", v.name).points, 300);
  assert.equal(call("p1", "state", { room_id: id }).identikit.name, v.name, "chi l'ha preso vede il volto");
  assert.equal(call("p2", "state", { room_id: id }).identikit.color, undefined, "gli altri no");
  assert.equal(answer("p2", "Zzzzzz Qqqqq").result, "wrong");
  assert.equal(call("p2", "state", { room_id: id }).me.lives, 2);
  assert.equal(room().phase, "question");
  assert.equal(answer("p2", v.name).points, 250, "stesso indizio, niente bonus del primo");
  assert.equal(room().phase, "reveal", "tutti hanno finito: si rivela subito");
  const shown = call("p2", "state", { room_id: id }).identikit;
  assert.equal(shown.clues.length, 5);
  assert.deepEqual(shown.finders.map((f) => [f.nickname, f.fastest]), [["Anna", true], ["Bruno", false]]);
});

test("partita: chi finisce le vite e' fuori; badge a fine manche", () => {
  const { g, call, room, answer, id } = room6();
  const v = IDENTIKIT_VIPS[room().identikitOrder[0]];
  for (const w of ["Aaaaaa", "Bbbbbb", "Cccccc"]) answer("p2", w);
  assert.equal(call("p2", "state", { room_id: id }).me.done, true);
  assert.equal(room().phase, "question", "Anna non ha ancora risposto");
  answer("p1", "Xxxxxx Yyyyy");
  answer("p1", "Xxxxxx Wwwww");
  answer("p1", v.name); // ultima vita, primo indizio
  assert.equal(room().phase, "reveal");
  const r = room();
  r.round = 6; // l'ultimo sospettato mostra l'album e i badge
  g.put("room", id, r);
  const end = call("p1", "state", { room_id: id }).identikit;
  assert.equal(end.album.length, 6);
  assert.deepEqual(end.badges.hawk.map((b) => b.nickname), ["Anna"]);
  assert.deepEqual(end.badges.breath.map((b) => b.nickname), ["Anna"]);
  assert.deepEqual(end.badges.hound, []);
  assert.equal(r.players.P2.score, 0, "niente punti negativi");
});
