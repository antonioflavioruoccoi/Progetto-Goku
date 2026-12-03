// Manche 9 di Cultura generale: "Punti di vista". Si ingrandisce la sagoma rosa finché, in scala, è grande quanto quella vera.
// app.js chiama window.goPunti (a ogni aggiornamento dello stato) e window.goPuntiTick (10 volte al secondo).
// Calcoli e disegno del palco sono in punti-di-vista/pdv-lib.js (window.PDV), gli stessi della prova locale.
const PDV = window.PDV;
const el = (id) => document.getElementById(id);
const stage = el("punti-stage"), view = el("pv-view"), range = el("pv-range"), sendBtn = el("pv-send");
const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const vibrate = (pattern) => { try { navigator.vibrate?.(pattern); } catch {} };
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let state = null, api = null, host = false, roundKey = "", ready = false, pos = 0.5, tickStep = -1;
let sending = false, autoSent = "", revealedKey = "", wob = 0, relayout = null;

const x = () => state.punti;
const pair = () => [x().ref.key, x().tgt.key];
const guessM = () => PDV.atPos(x().range, pos);
const player = () => !host && !!state?.me;

function draw() {
  if (!ready || revealedKey === roundKey) return;
  PDV.drawStage(view, pair(), guessM());
  setText(el("pv-est-v"), PDV.fmt(guessM()));
}

function setPos(p, haptic = true) {
  pos = Math.min(1, Math.max(0, p));
  range.value = Math.round(pos * 1000);
  range.style.setProperty("--fill", `${pos * 100}%`);
  const step = Math.round(pos * 40);
  if (haptic && step !== tickStep) vibrate(4);
  tickStep = step;
  if (player()) draw();
}

async function setupRound(s) {
  const key = `${s.room.id}/${s.room.round}`, q = s.punti;
  roundKey = key;
  ready = false;
  relayout = null;
  cancelAnimationFrame(wob);
  wob = 0;
  view.classList.remove("revealed", "locked");
  el("pv-result").hidden = true;
  el("pv-verdict").hidden = true;
  el("pv-board").replaceChildren();
  setText(el("pv-est-l"), "La tua stima");
  PDV.setData({ [q.ref.key]: q.ref, [q.tgt.key]: q.tgt });
  try {
    await Promise.all([q.ref.key, q.tgt.key].map(PDV.loadShape));
  } catch {
    return api?.error("Sagome non caricate: ricarica la pagina");
  }
  if (roundKey !== key) return;
  PDV.setShapes(view, pair());
  ready = true;
  if (host) PDV.drawStage(view, pair(), PDV.simM(pair()), [PDV.simM(pair()) * 1.08]);
  setPos(q.range.start, false);
  update();
}

function update() {
  const s = state, q = s.punti, me = s.me, revealed = q.tgt.m !== undefined;
  stage.dataset.phase = revealed ? "reveal" : "question";
  stage.toggleAttribute("data-done", !!me?.done);
  setText(el("pv-round"), `${s.room.round}/${q.total}`);
  const count = `${s.received}/${s.players.length}`;
  if (el("pv-count").dataset.count !== count) {
    el("pv-count").dataset.count = count;
    el("pv-count").replaceChildren(Object.assign(document.createElement("b"), { textContent: count }), s.players.length === 1 ? " ha risposto" : " hanno risposto");
  }
  if (!ready) return;
  view.classList.toggle("locked", player() && !!me.done && !revealed);
  sendBtn.classList.toggle("undo", !!me?.done);
  sendBtn.innerHTML = me?.done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>Annulla'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Invia';
  if (revealed && revealedKey !== roundKey) reveal(s);
  else if (!revealed && host) wobble();
}

// Sul maxischermo, mentre si aspetta, la sagoma rosa "respira" di poco (±8%) senza svelare la risposta
function wobble() {
  if (wob || calm()) return;
  const key = roundKey, p = pair(), base = PDV.simM(p);
  let from = 1, to = 1, t0 = performance.now(), dur = 1;
  const frame = (now) => {
    if (roundKey !== key || revealedKey === key) return (wob = 0);
    if (state.room.phase === "paused") t0 = now - Math.min(1, (now - t0) / dur) * dur;
    else {
      let k = Math.min(1, (now - t0) / dur);
      if (k === 1) { from = to; to = 0.92 + Math.random() * 0.16; t0 = now; dur = 1800 + Math.random() * 1400; k = 0; }
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      PDV.drawStage(view, p, base * (from + (to - from) * e), [base * 1.08]);
    }
    wob = requestAnimationFrame(frame);
  };
  wob = requestAnimationFrame(frame);
}

function reveal(s) {
  revealedKey = roundKey;
  const key = roundKey, q = s.punti, truth = q.tgt.m, p = pair(), mine = player() ? s.me.choice : null;
  PDV.setData({ [q.ref.key]: q.ref, [q.tgt.key]: q.tgt });
  const items = player() ? (mine ? [{ m: mine, label: `Tu ${PDV.fmt(mine)}`, cls: "mine" }] : [])
    : q.picks.map((k) => ({ m: k.m, label: `${k.nickname} ${PDV.fmt(k.m)}`, h: PDV.hue(k.user_id) }));
  const marks = [...items, { m: truth, label: `Vera ${PDV.fmt(truth)}`, cls: "truth" }];
  const gutter = player() ? PDV.GUT_PHONE : PDV.GUT_HOST;
  view.classList.remove("locked");
  view.classList.add("revealed");
  view.querySelectorAll(".ghost, .mark").forEach((n) => n.remove());
  PDV.addGhosts(view, p, items);
  relayout = () => PDV.drawMarks(view, p[1], PDV.layoutReveal(view, p, truth, items, gutter), marks);
  // La sagoma rosa parte piccolissima e cresce con un rimbalzo fino alla misura vera
  if (!calm()) PDV.layoutReveal(view, p, truth * 0.02, items, gutter);
  const word = `${PDV.word(p[1])} ${PDV.fmt(truth)}`;
  setTimeout(() => {
    if (roundKey !== key) return;
    const tgt = view.querySelector(".tgt");
    tgt.classList.add("spring");
    relayout();
    setTimeout(() => tgt.classList.remove("spring"), 1200);
    setText(view.querySelector(".tgt-q"), word);
    setText(el("pv-est-l"), "Misura vera");
    setText(el("pv-est-v"), PDV.fmt(truth));
    const v = el("pv-verdict");
    setText(v.querySelector(".truth"), word);
    setText(v.querySelector(".note"), q.nota || "");
    v.hidden = false;
    renderBoard(q);
    if (player()) playerResult(s, truth);
    else if (q.picks.some((k) => PDV.scoreFor(k.m, truth).bonus)) PDV.confetti(el("pv-fx"), 60, "40%", "40%");
  }, calm() ? 0 : 700);
}

function renderBoard(q) {
  el("pv-board").replaceChildren(...q.picks.map((k, i) => {
    const li = document.createElement("li");
    li.style.setProperty("--h", PDV.hue(k.user_id));
    li.style.animationDelay = `${i * 70}ms`;
    li.append(Object.assign(document.createElement("i"), { className: "dot" }),
      Object.assign(document.createElement("span"), { textContent: k.nickname }),
      Object.assign(document.createElement("small"), { textContent: PDV.fmt(k.m) }),
      Object.assign(document.createElement("b"), { textContent: `+${k.points}` }));
    return li;
  }));
}

function playerResult(s, truth) {
  const box = el("pv-result"), mine = s.me.choice;
  box.replaceChildren();
  if (!mine) {
    box.append(Object.assign(document.createElement("p"), { className: "big", textContent: "Nessuna risposta" }),
      Object.assign(document.createElement("p"), { textContent: `Era ${PDV.fmt(truth)}` }));
    box.hidden = false;
    return vibrate([120, 60, 120]);
  }
  const r = PDV.scoreFor(mine, truth), pts = s.me.points || 0;
  const tag = Object.assign(document.createElement("p"), { className: `pv-tier ${r.bonus ? "gold" : pts ? "" : "miss"}`, textContent: r.tier });
  const num = Object.assign(document.createElement("p"), { className: "pts", textContent: "+0" });
  box.append(tag, num, Object.assign(document.createElement("p"), { textContent: `Hai detto ${PDV.fmt(mine)}, era ${PDV.fmt(truth)}` }));
  box.hidden = false;
  PDV.countUp(num, pts);
  if (r.bonus) { PDV.confetti(el("pv-fx"), 70, "50%", "45%"); vibrate([40, 40, 40, 40, 200]); }
  else if (pts >= 120) { PDV.confetti(el("pv-fx"), 30, "50%", "45%"); vibrate([30, 50, 80]); }
  else vibrate(pts ? 60 : [120, 60, 120]);
}

window.goPunti = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  if (`${s.room.id}/${s.room.round}` !== roundKey) setupRound(s);
  else update();
};

window.goPuntiTick = (s, remaining, untilStart) => {
  if (!s.punti || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const revealed = s.punti.tgt.m !== undefined, intro = !revealed && untilStart > 0, paused = s.room.phase === "paused";
  stage.toggleAttribute("data-intro", intro);
  view.classList.toggle("paused", paused);
  setText(el("pv-count3"), intro ? String(Math.ceil(untilStart / 1000)) : "");
  const seconds = Math.ceil((revealed ? 0 : intro ? untilStart : remaining) / 1000);
  setText(el("pv-seconds"), String(seconds).padStart(2, "0"));
  stage.toggleAttribute("data-urgent", !intro && !revealed && seconds <= 10 && s.room.phase === "question");
  el("pv-progress").firstElementChild.style.transform = `scaleX(${revealed ? 0 : Math.min(1, remaining / s.duration_ms)})`;
  const last = s.room.round === s.punti.total && s.room.manche === s.room.manche_total;
  setText(el("pv-phase"), paused ? "In pausa"
    : revealed ? (!s.can_control ? "Ecco la misura vera" : last ? "Ecco la misura vera. Poi il podio." : "Ecco la misura vera. Premi Avanti.")
    : intro ? "Pronti a misurare…"
    : s.can_control ? "Ridimensionate la sagoma rosa sul telefono"
    : s.me?.done ? "Inviata: puoi annullare fino allo scadere"
    : "Quanto è grande davvero?");
  const canPlay = ready && !intro && s.room.phase === "question" && remaining > 0 && !!s.me && !s.can_control;
  for (const node of [range, el("pv-minus"), el("pv-plus")]) node.disabled = !canPlay || sending || !!s.me?.done;
  sendBtn.disabled = !canPlay || sending;
  // A tempo scaduto valgono tutte le risposte: chi non ha inviato manda la sua stima da solo (margine per reti lente)
  if (canPlay && !s.me.done && remaining < 2500 && autoSent !== roundKey) {
    autoSent = roundKey;
    send();
  }
};

async function send() {
  if (sending || !state || !api || !ready) return;
  sending = true;
  const { room, me } = state, undo = !!me?.done;
  sendBtn.classList.remove("boing");
  void sendBtn.offsetWidth;
  sendBtn.classList.add("boing");
  if (undo) vibrate(12);
  else { PDV.confetti(el("pv-fx"), 26, "50%", "88%"); vibrate([18, 40, 30]); }
  try {
    await api.rpc("answer", { room_id: room.id, manche: room.manche, round: room.round, ...undo ? { undo: true } : { answer: guessM() }, request_id: crypto.randomUUID() });
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
  }
}

range.addEventListener("input", () => setPos(range.value / 1000));
const nudge = (d) => { if (!range.disabled) setPos(pos + d / 90); };
el("pv-minus").addEventListener("click", () => nudge(-1));
el("pv-plus").addEventListener("click", () => nudge(1));
sendBtn.addEventListener("click", send);
addEventListener("resize", () => {
  if (!ready || !state) return;
  if (revealedKey === roundKey) relayout?.();
  else if (player()) draw();
});

// Pizzico a due dita sul palco per ingrandire o rimpicciolire
const touches = new Map();
let base = 0, basePos = 0;
const dist = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
view.addEventListener("pointerdown", (e) => {
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2) { base = dist(); basePos = pos; }
});
view.addEventListener("pointermove", (e) => {
  if (!touches.has(e.pointerId)) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size === 2 && base && !range.disabled) setPos(basePos + Math.log(dist() / base) / PDV.SPAN);
});
for (const type of ["pointerup", "pointercancel", "pointerleave"]) view.addEventListener(type, (e) => { touches.delete(e.pointerId); base = 0; });
