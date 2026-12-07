import test from "node:test";
import assert from "node:assert/strict";
import { sendAnswer, makeOnce } from "../round-kit.js";

test("sendAnswer: busta della risposta, con id nuovo o ripetuto", () => {
  const calls = [], api = { rpc: (...a) => calls.push(a) };
  const room = { id: "R", manche: 2, round: 3, phase: "question" };
  sendAnswer(api, room, { answer: 0 }, "x");
  sendAnswer(api, room, { undo: true });
  const base = { room_id: "R", manche: 2, round: 3 };
  assert.deepEqual(calls[0], ["answer", { ...base, answer: 0, request_id: "x" }]);
  const { request_id, ...rest } = calls[1][1];
  assert.match(request_id, /^[0-9a-f-]{36}$/);
  assert.deepEqual(rest, { ...base, undo: true });
});

test("makeOnce: una volta per chiave, registri separati", () => {
  const a = makeOnce(), b = makeOnce();
  let n = 0;
  a("k", () => n++); a("k", () => n++); b("k", () => n++);
  assert.equal(n, 2);
});
