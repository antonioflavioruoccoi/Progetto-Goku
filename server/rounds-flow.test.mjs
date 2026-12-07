// Partite intere giocate dal Durable Object con caso e orologio fissi: ogni passo (stato salvato, schermate
// inviate, sveglia, risposte) deve restare identico a rounds-flow.golden.json. Avvio: node --test server/*.test.mjs
// Cambio voluto delle regole: UPDATE_GOLDEN=1 node --test server/rounds-flow.test.mjs
// Per vedere dove differisce: FLOW_DUMP=/percorso/file.json
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Goku, PUZZLE_IMAGES, IDENTIKIT_VIPS, flashbackNews, CARTOLINA_PHOTOS, MUSIC_SONGS, PUNTI_PAIRS, PUNTI_SHAPES } from "./worker-index.js";

let now = 0, seed = 0, uuid = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a) { a.length ? super(...a) : super(now); }
  static now() { return now; }
};
const next32 = () => (seed = (seed * 1664525 + 1013904223) >>> 0);
Math.random = () => next32() / 2 ** 32;
crypto.getRandomValues = (a) => { for (let i = 0; i < a.length; i++) a[i] = next32() >>> 8; return a; };
crypto.randomUUID = () => `00000000-0000-4000-8000-${String(++uuid).padStart(12, "0")}`;
globalThis.fetch = async () => ({ ok: false, status: 503 });
console.warn = () => {};

const sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v;
const dump = {};

async function newGame(quiz, edit) {
  now = RealDate.UTC(2026, 11, 7, 12);
  seed = 12345;
  uuid = 0;
  const store = new Map(), key = (kind, id) => kind + "|" + id;
  let sockets = [], alarm = null, sent = [], roomId;
  const g = Object.create(Goku.prototype);
  Object.assign(g, {
    env: { ADMIN_PASSWORD: "test" },
    nextPruneAt: Infinity,
    ctx: {
      getWebSockets: () => sockets,
      blockConcurrencyWhile: (f) => f(),
      storage: { transactionSync: (f) => f(), getAlarm: async () => alarm, setAlarm: async (t) => { alarm = t; }, deleteAlarm: async () => { alarm = null; } }
    },
    get: (kind, id) => store.has(key(kind, id)) ? JSON.parse(store.get(key(kind, id))) : null,
    put: (kind, id, d) => store.set(key(kind, id), JSON.stringify(d)),
    del: (kind, id) => store.delete(key(kind, id)),
    all: (kind) => [...store].filter(([k]) => k.startsWith(kind + "|")).map(([, v]) => JSON.parse(v))
  });
  const steps = {};
  let label = "setup";
  const log = (entry) => (steps[label] ??= []).push(entry);
  const room = () => g.get("room", roomId);
  const record = (what, extra) => {
    log(sorted(JSON.parse(JSON.stringify({ what, extra, alarm, room: roomId ? room() : null, sent }))));
    sent = [];
  };
  const call = async (session, action, payload = {}, auth = {}) => {
    const res = await g.fetch(new Request("http://x/api", { method: "POST", body: JSON.stringify({ action, payload, auth: { session, ...auth } }) }));
    const out = await res.json();
    assert.ok(res.status < 500, `${action}: errore interno in ${label}`);
    record(`${session} ${action} ${JSON.stringify(payload)}`, { status: res.status, out });
    return { status: res.status, ...out };
  };
  const socket = (session, user) => {
    const ws = { readyState: 1, deserializeAttachment: () => ({ session, user, room: roomId }), send: (m) => sent.push([session, JSON.parse(m)]), close: () => { ws.readyState = 3; } };
    return ws;
  };
  await call("", "login", {}, { passwordOK: true, newHash: "adm" });
  const ids = {};
  for (const p of ["p1", "p2", "p3"]) {
    await call("", "identity", {}, { newHash: p });
    ids[p] = g.get("session", p).id;
  }
  const created = await call("adm", "create", { quiz });
  roomId = created.id;
  if (edit) {
    const r = room();
    edit(r);
    g.put("room", roomId, r);
  }
  for (const [p, nickname] of [["p1", "Anna"], ["p2", "Bruno"], ["p3", "Carla"]]) await call(p, "join", { code: created.code, nickname });
  sockets = [socket("adm", g.get("session", await g.adminSessionKey("adm")).id), socket("p1", ids.p1), socket("p2", ids.p2)];
  const tick = async (to) => {
    now = Math.max(now, to);
    await g.alarm();
    record("alarm " + now);
  };
  const command = (command, extra = {}) => call("adm", "command", { room_id: roomId, command, revision: room().revision, ...extra });
  const answer = (p, value, extra = {}) => call(p, "answer", { room_id: roomId, round: room().round, manche: room().manche, answer: value, request_id: crypto.randomUUID(), ...extra });
  const views = async () => { for (const p of ["p1", "p2", "p3", "adm"]) await call(p, "state", { room_id: roomId }); };
  const drop = async (p) => {
    const ws = sockets.find((w) => w.deserializeAttachment().session === p);
    ws.readyState = 3;
    await g.webSocketClose(ws);
    record("disconnect " + p);
    return () => { ws.readyState = 1; };
  };
  return { g, room, tick, command, answer, views, drop, call, record, steps, ids, roomId: () => roomId, setLabel: (l) => { label = l; } };
}

const stageIds = (r) => r.quiz === "pokemon" ? null : (r.culture_order === 2 ? ["population", "chronology", "puzzle", "meadow", "vault", "identikit", "sushi", "flashback", "punti", "cartolina", "music"] : ["population", "chronology", "vault", "meadow", "puzzle", "identikit"]);

// [risposte di p1 (giusta), p2 (sbagliata o parziale), p3 (a volte manca)]: ogni voce è una serie di tentativi
const answers = {
  population: (r) => { const pair = r.population_pairs[r.round - 1]; return [[pair[0]], [pair[1]], ["xx", pair[0]]]; },
  chronology: (r) => { const ids = r.chronologyOrder[r.round - 1].items.map((i) => i.id); return [[ids], [[...ids].reverse()], [ids.slice(1), [ids[1], ids[0], ...ids.slice(2)]]]; },
  puzzle: (r) => { const q = PUZZLE_IMAGES[r.puzzleOrder[r.round - 1]]; return [["", q.answers[0]], [q.artist[0], "zzzz", "qqqq"], [q.answers[0]]]; },
  meadow: (r) => { const items = r.meadowOrder[r.round - 1].items, safe = items.filter((i) => !i.bomb).map((i) => i.id); return [[safe], [[items.find((i) => i.bomb).id]], [[99], safe.slice(0, 2)]]; },
  vault: (r) => [[100 * r.round], [5000], [0, 12]],
  identikit: (r) => { const v = IDENTIKIT_VIPS[r.identikitOrder[r.round - 1]]; return [[v.name], ["Zzzzzz Qqqqq", v.name.slice(0, -1) + "x", "Aaaa", "Bbbb"], [v.name]]; },
  sushi: (r) => {
    const { plates } = r.sushiOrder[r.round - 1];
    const at = (k) => plates.findIndex((p) => p.k === k);
    const words = plates.flatMap((p, plate) => p.k === "word" ? [{ plate, table: p.t }] : []);
    return [
      [{ plate: at("gold"), table: words[0].table }, ...words],
      [{ plate: words[0].plate, table: (words[0].table + 1) % 3 }, { plate: at("wasabi"), table: 0 }, { plate: words[1].plate, table: words[1].table }],
      [{ plate: "x" }, words[2]]
    ];
  },
  flashback: (r) => { const year = +flashbackNews()[r.flashbackOrder[r.round - 1]].date.slice(0, 4); return [[year], [year - 7], [1, 1980]]; },
  punti: (r) => { const q = r.puntiOrder[r.round - 1], truth = PUNTI_SHAPES[PUNTI_PAIRS[q.p][1]].m; return [[truth], [q.min, { undo: true }, q.max], [-1, truth * 1.1]]; },
  cartolina: (r) => { const f = CARTOLINA_PHOTOS[r.cartolinaOrder[r.round - 1]]; return [[{ year: f.anno, lat: f.lat, lon: f.lon }], [{ year: 1900 }, { undo: true }, { year: 1950, lat: 0, lon: 0 }], [{ year: 1 }, { year: f.anno }]]; },
  music: (r) => { const t = MUSIC_SONGS[r.musicOrder[r.round - 1]].title; return [[t], ["Canzone sbagliata", "Altra"], [t]]; },
  cards: (r, g) => [[g.question(r).name], ["zzz", "Mew", "Mew", "Mew"], []],
  clues: (r, g) => [[g.question(r).name], ["Mew"], []],
  price: () => [["higher"], ["lower"], ["su", "higher"]]
};

async function playRound(game, id) {
  const { room, tick, command, answer, views, drop } = game;
  const round = room().round;
  await views();
  if (round === 2) {
    await command("pause");
    if (room().phase === "paused") { await views(); await command("resume"); }
  }
  await answer("p1", "presto");
  await tick(room().starts_at);
  await views();
  if (round === 2) {
    await command("pause");
    await views();
    now += 5000;
    await command("resume");
  }
  const [first, second, third] = answers[id](room(), game.g);
  const options = (v) => v && typeof v === "object" && v.undo ? [null, { undo: true }] : [v, {}];
  for (const v of first) { await answer("p1", ...options(v)); now += 300; }
  const last = await answer("p1", first.at(-1));
  assert.ok(last.status, "risposta doppia");
  await answer("p1", first.at(-1), { manche: 99 });
  const back = round === 3 ? null : second;
  // disconnessione (round 3): p3 risponde, p2 sparisce senza rispondere
  if (round % 2 === 1) for (const v of third) { await answer("p3", ...options(v)); now += 300; }
  if (back) for (const v of back) { await answer("p2", ...options(v)); now += id === "sushi" ? 5100 : 300; }
  else (await drop("p2"))();
  if (id === "music" && room().phase === "question") {
    await tick(room().starts_at + 25000);
    await answer("p2", MUSIC_SONGS[room().musicOrder[room().round - 1]].title);
  }
  await views();
  // sveglie intermedie (indizi) fino alla scadenza
  for (let i = 0; i < 8 && room().round === round && room().phase === "question"; i++) {
    const r = room();
    const mid = [1e4, 2e4, 35e3, 50e3, 65e3].map((t) => r.starts_at + t).find((t) => t > now && t < r.deadline);
    await tick(mid ?? r.deadline);
    await views();
  }
}

async function playGame(quiz, edit, name) {
  const game = await newGame(quiz, edit);
  const { room, tick, command, views, call, record, steps } = game;
  let shop = 0;
  await command("start");
  for (let i = 0; i < 600 && room().phase !== "finished"; i++) {
    const r = room(), id = stageIds(r)?.[r.manche - 1] ?? r.manche;
    game.setLabel(`${id} ${r.bonus ? "bonus" : r.standings ? "classifica" : r.round}`);
    if (r.bonus) {
      await views();
      const b = r.bonus;
      if (!b.costs && now < b.at + b.intro_ms) {
        now = b.at + b.intro_ms;
        for (const [p, pick] of [["p1", 50], ["p2", 0]]) await call(p, "bonus", { room_id: game.roomId(), pick });
        if (shop++ === 1) await command("skip_round");
      } else if (b.asked && !b.answers[game.ids.p1] && !b.result && b.picks[game.ids.p1]) await call("p1", "bonus", { room_id: game.roomId(), choice: 1 });
      else await tick([b.shop_end, b.shop_end + 3000, b.ask_end, b.end].filter((t) => t > now).sort((a, z) => a - z)[0] ?? now + 1000);
    } else if (r.standings) {
      await views();
      await tick(r.deadline);
    } else if (r.phase === "intro") {
      await views();
      await command("next");
    } else if (r.phase === "question") await playRound(game, id);
    else if (r.phase === "reveal") {
      await views();
      const early = await command("next");
      if (early.status === 200) continue;
      if (r.deadline === null) {
        await command("advance", { manche: 2, round: r.round });
        await views();
        await command("advance", { manche: 2, round: r.round });
      }
      await tick(room().deadline ?? now);
    } else assert.fail("fase imprevista " + r.phase);
  }
  assert.equal(room().phase, "finished");
  await views();
  record("fine");
  check(name, steps);
  return room();
}

function check(name, steps) {
  const golden = new URL("./rounds-flow.golden.json", import.meta.url);
  const all = existsSync(golden) ? JSON.parse(readFileSync(golden, "utf8")) : {};
  const hashes = Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, createHash("sha1").update(JSON.stringify(v)).digest("hex").slice(0, 16)]));
  if (process.env.FLOW_DUMP) writeFileSync(process.env.FLOW_DUMP, JSON.stringify(Object.assign(dump, { [name]: steps }), null, 1));
  if (process.env.UPDATE_GOLDEN) return writeFileSync(golden, JSON.stringify({ ...all, [name]: hashes }, null, 1) + "\n");
  assert.deepEqual(hashes, all[name]);
}

const total = (r) => Object.values(r.players).map((p) => p.score);

test("cultura: tutte le 11 manche, bonus e classifiche", async () => {
  const r = await playGame("culture", null, "cultura");
  assert.equal(r.manche, 11);
  assert.deepEqual(Object.keys(r.players[Object.keys(r.players)[0]].manche_scores).map(Number).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.ok(total(r)[0] > total(r)[1]);
});

test("cultura vecchio ordine (stanze senza culture_order)", async () => {
  const r = await playGame("culture", (r) => { delete r.culture_order; }, "vecchio ordine");
  assert.equal(r.manche, 6);
});

test("pokemon: carte, indizi, prezzo", async () => {
  const r = await playGame("pokemon", null, "pokemon");
  assert.equal(r.manche, "price");
});

test("salta round, fine partita e disconnessione in ogni manche", async () => {
  const ids = stageIds({ quiz: "culture", culture_order: 2 });
  const steps = {};
  for (const [i, id] of ids.entries())
    for (const how of ["end", "skip_round", "disconnect", "end_reveal"]) {
      const game = await newGame("culture", (r) => Object.assign(r, { manche: i + 1, round: 0, phase: "intro", bonus_done: [3, 6, 9] }));
      const { room, tick, command, answer, views, drop } = game;
      game.setLabel(`${id} ${how}`);
      await command("next");
      await tick(room().starts_at);
      const [first] = answers[id](room());
      for (const v of first) { await answer("p1", v); now += 300; }
      if (how === "disconnect") {
        const reconnect = await drop("p2");
        await views();
        reconnect();
      } else {
        if (how === "end_reveal") await tick(room().deadline);
        await command(how === "skip_round" ? "skip_round" : "end");
      }
      await views();
      Object.assign(steps, { [`${id} ${how}`]: game.steps[`${id} ${how}`] });
    }
  check("comandi", steps);
});
