// Avatar, selfie (cancellati dopo la partita) e classifica di fine manche. Avvio: node --test server/
import { test } from "node:test";
import assert from "node:assert/strict";
import { Goku } from "./worker-index.js";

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
  for (let i = 1; i <= 20; i++) g.put("session", "p" + i, { id: "P" + i, role: "player", expires: far });
  const call = (session, action, p = {}) => g.dispatch(action, p, { session });
  const { id, code } = call("admin", "create", { quiz: "culture" });
  const room = () => g.get("room", id);
  const command = (command) => call("admin", "command", { room_id: id, command, revision: room().revision });
  return { g, call, room, command, id, code };
}
const SELFIE = "data:image/jpeg;base64," + "A".repeat(400);

test("avatar a scelta, selfie valido o di riserva", () => {
  const { call, room, code, id } = makeGoku();
  call("p1", "join", { code, nickname: "Anna", avatar: "ciocco" });
  call("p2", "join", { code, nickname: "Bruno", avatar: "selfie", selfie: SELFIE });
  call("p3", "join", { code, nickname: "Carla", avatar: "selfie", selfie: "data:text/html;base64,AAAA" });
  call("p4", "join", { code, nickname: "Dario", avatar: "hacker" });
  const p = room().players;
  assert.equal(p.P1.avatar, "ciocco");
  assert.equal(p.P2.avatar, "selfie");
  assert.notEqual(p.P3.avatar, "selfie");
  assert.notEqual(p.P4.avatar, "hacker");
  assert.deepEqual(call("p1", "avatars", { room_id: id }).avatars, { P2: SELFIE });
  assert.equal(room().selfies, true);
});

test("selfie cancellati 15 minuti dopo la fine della partita", () => {
  const { g, call, room, command, code } = makeGoku();
  call("p2", "join", { code, nickname: "Bruno", avatar: "selfie", selfie: SELFIE });
  command("start");
  command("end");
  const end = room().finished_at;
  g.dropSelfies(end + 6e4);
  assert.equal(g.all("selfie").length, 1);
  g.dropSelfies(end + 9e5 + 1);
  assert.equal(g.all("selfie").length, 0);
  assert.equal(room().selfies, undefined);
});

test("fine manche: classifica a pagine da 10 s, poi la manche dopo; Shift+N e pausa", () => {
  const { g, call, room, command, code, id } = makeGoku();
  for (let i = 1; i <= 20; i++) call("p" + i, "join", { code, nickname: "G" + i });
  const r = room(), now = Date.now();
  g.advanceRound(r, now); // presentazione manche 1
  while (r.round < 10) g.advanceRound(r, now);
  r.players.P5.score = 50;
  r.players.P5.manche_scores = { 1: 50 };
  g.advanceRound(r, now);
  assert.deepEqual(r.standings, { manche: 1, ms: 2e4 });
  assert.equal(r.deadline, now + 2e4);
  g.put("room", r.id, r);
  const v = call("p1", "state", { room_id: id }).standings;
  assert.equal(v.players.length, 20);
  assert.equal(v.players[0].nickname, "G5");
  assert.equal(v.players[0].gain, 50);
  assert.equal(v.name, "Popolazione");
  command("pause");
  assert.equal(room().phase, "paused");
  assert.equal(call("p1", "state", { room_id: id }).standings.paused, true);
  command("resume");
  command("skip_round"); // Shift+N
  const after = room();
  assert.equal(after.standings, undefined);
  assert.equal(after.manche, 2);
  assert.equal(after.phase, "intro");
});

test("nessuna classifica dopo l'ultima manche: c'è il gran finale", () => {
  const { g, call, room, code } = makeGoku();
  call("p1", "join", { code, nickname: "Anna" });
  const r = room();
  r.bonus_done = [3, 6, 9];
  const seen = [];
  for (let i = 0; i < 2000 && r.phase !== "finished"; i++) {
    g.advanceRound(r, 1);
    if (r.standings) seen.push(r.standings.manche);
  }
  assert.equal(r.phase, "finished");
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
