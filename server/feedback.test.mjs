// Test di fine quiz: finished_at, manche giocate, skip_show, questionario. Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { Goku } from "./worker-index.js";

// Goku con un archivio finto in memoria al posto di SQLite
function makeGoku() {
  const store = new Map(), key = (kind, id) => kind + "|" + id;
  const g = Object.create(Goku.prototype);
  Object.assign(g, {
    env: {},
    ctx: { getWebSockets: () => [] },
    changed: new Set(),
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
  const command = (command, session = "admin") => call(session, "command", { room_id: id, command, revision: room().revision });
  return { g, call, room, command, id };
}

// Partita finita col comando "end" dopo il primo round di Popolazione
function endedGame() {
  const t = makeGoku();
  t.command("start"); // presentazione della manche 1
  t.command("next"); // round 1
  t.command("end");
  return t;
}

test("fine naturale: finished_at e tutte le 11 manche giocate, in ordine", () => {
  const { g, room } = makeGoku();
  const r = room(), now = 1234567;
  r.bonus_done = [3, 6, 9];
  for (let i = 0; i < 1000 && r.phase !== "finished"; i++) g.advanceRound(r, now);
  assert.equal(r.phase, "finished");
  assert.equal(r.finished_at, now);
  const pub = g.publicRoom(r);
  assert.equal(pub.finished_at, now);
  assert.deepEqual(pub.manche_played.map((m) => m.id), ["population", "chronology", "puzzle", "meadow", "vault", "identikit", "shades", "flashback", "punti", "cartolina", "music"]);
  assert.deepEqual(pub.manche_played[0], { id: "population", name: "Popolazione" });
  assert.equal(pub.manche_played[10].name, "Moooseca!");
});

test("comando end: finished_at e solo le manche iniziate; lo stato dei telefoni li riceve", () => {
  const before = Date.now(), { call, room, id } = endedGame();
  const r = room();
  assert.equal(r.phase, "finished");
  assert.ok(r.finished_at >= before && r.finished_at <= Date.now());
  const state = call("p1", "state", { room_id: id });
  assert.equal(state.room.finished_at, r.finished_at);
  assert.deepEqual(state.room.manche_played, [{ id: "population", name: "Popolazione" }]);
  assert.ok(typeof state.server_now === "number");
});

test("end durante la presentazione: nessuna manche giocata", () => {
  const { command, g, room } = makeGoku();
  command("start");
  command("end");
  assert.deepEqual(g.publicRoom(room()).manche_played, []);
});

test("skip_show: solo a partita finita e solo il conduttore; porta finished_at indietro di 10 minuti", () => {
  const t = makeGoku();
  assert.throws(() => t.command("skip_show"), /Comando non disponibile/);
  t.command("start");
  t.command("end");
  assert.throws(() => t.command("skip_show", "p1"), /Privilegi Host/);
  const rev = t.room().revision, before = Date.now();
  assert.deepEqual(t.command("skip_show"), { ok: true });
  const r = t.room();
  assert.equal(r.revision, rev + 1);
  assert.ok(r.finished_at >= before - 6e5 && r.finished_at <= Date.now() - 6e5);
});

test("feedback: valida manche, durata, voto e testi; il secondo invio sovrascrive", () => {
  const { call, g, id, room } = endedGame();
  const send = (p, session = "p1") => call(session, "feedback", { room: id, improve: "", propose: "", ...p });
  assert.throws(() => send({ manche: { chronology: { duration: "giusto", like: true } } }), { status: 400 }); // non giocata
  assert.throws(() => send({ manche: { population: { duration: "lungo", like: true } } }), { status: 400 });
  assert.throws(() => send({ manche: { population: { duration: "poco", like: "sì" } } }), { status: 400 });
  assert.throws(() => send({ manche: [] }), { status: 400 });
  assert.throws(() => send({ manche: {}, improve: 5 }), { status: 400 });
  assert.throws(() => send({ manche: {} }, "admin"), /Solo giocatori/);
  assert.equal(g.all("feedback").length, 0);

  assert.deepEqual(send({ manche: { population: { duration: "tanto", like: false } }, improve: "  troppo lunga  ", propose: "x".repeat(1500) }), { ok: true });
  assert.deepEqual(send({ manche: { population: { duration: "giusto", like: null } }, improve: " ok " }), { ok: true });
  const all = g.all("feedback");
  assert.equal(all.length, 1);
  const f = all[0];
  assert.deepEqual(f.manche, { population: { duration: "giusto", like: null } });
  assert.equal(f.improve, "ok");
  assert.equal(f.nickname, "Anna");
  assert.equal(f.user_id, "P1");
  assert.equal(f.room_id, id);
  assert.equal(f.finished_at, room().finished_at);
  assert.ok(f.created_at > 0);

  send({ manche: {}, propose: "y".repeat(1500) }, "p2");
  assert.equal(g.all("feedback").find((x) => x.user_id === "P2").propose.length, 1000);
});

test("feedback rifiutato prima della fine della partita", () => {
  const { call, command, id } = makeGoku();
  command("start");
  assert.throws(() => call("p1", "feedback", { room: id, manche: {} }), /non ancora finita/);
});

test("feedback_list: solo Admin, dal più recente", () => {
  const { call, g, id } = endedGame();
  g.put("feedback", "old", { id: "old", created_at: 1 });
  call("p1", "feedback", { room: id, manche: { population: { duration: "poco", like: true } } });
  assert.throws(() => call("p1", "feedback_list"), /Solo Admin/);
  const { feedback } = call("admin", "feedback_list");
  assert.deepEqual(feedback.map((f) => f.id), [id + ":P1", "old"]);
});
