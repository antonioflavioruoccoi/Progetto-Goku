// Manche 9 di Cultura generale: "Punti di vista". Si ingrandisce la sagoma rosa finché, in scala, è grande quanto quella vera.
// app.js chiama window.goPunti (a ogni aggiornamento dello stato) e window.goPuntiTick (10 volte al secondo).
// Calcoli e disegno del palco sono in punti-di-vista/pdv-lib.js (window.PDV), gli stessi della prova locale.
import { bqReward, calm, el, pad2, sendAnswer, setText, vibrate } from "./round-kit.js";
import { createPresenter } from "./presenter.js";
const PDV = window.PDV;
const stage = el("punti-stage"), view = el("pv-view"), range = el("pv-range"), sendBtn = el("pv-send");
// Biscotto fotografo: sotto il set sul telefono, in cima alla colonna sul maxischermo
const foto = createPresenter({ outfit: "photographer", boxClass: "pv-foto", sayClass: "pv-say" });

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
  if (!revealed) photographer(me);
  if (revealed && revealedKey !== roundKey) reveal(s);
  else if (!revealed && host) wobble();
}

function photographer(me) {
  foto.show(host ? el("pv-side") : stage);
  foto.state = "idle";
  const done = player() && !!me.done;
  if (!foto.begin(`${roundKey}/${done ? "done" : "q"}`, done ? "point" : "wave", 1400)) return;
  foto.say(host ? "Luci accese: tutti in posa sul telefono!"
    : done ? "Scatto in archivio. Puoi ancora annullare."
    : foto.pick(["Mettila in posa: quanto è grande?", "Zoom avanti o indietro?", "Pizzica il set per zoomare.", "Inquadra bene il soggetto rosa!"]));
}

const TIER_LINES = {
  "Millimetrico!": "A fuoco al millimetro: copertina!",
  "Occhio clinico": "Che occhio! Quasi perfetta.",
  "Ci sei quasi": "Un filo mossa, ma ci siamo.",
  "Di misura": "Sfocata, ma si riconosce.",
  "Fuori scala": "Obiettivo sbagliato: fuori scala!",
};
function revealLine(s, truth) {
  if (player()) return s.me.choice ? TIER_LINES[PDV.scoreFor(s.me.choice, truth).tier] : "Niente scatto? Il soggetto è scappato!";
  const best = [...s.punti.picks].sort((a, b) => b.points - a.points)[0];
  if (!best?.points) return "Tutti fuori fuoco: si rifà il provino!";
  return PDV.scoreFor(best.m, truth).bonus ? `${best.nickname}: foto da copertina!` : `${best.nickname} ha l'occhio più a fuoco!`;
}

// Lo scatto: lampo bianco sul set, Biscotto fa "clic" e commenta
function snap(s, truth) {
  shutterSound();
  foto.show(host ? el("pv-side") : stage);
  const good = player() ? (s.me.points || 0) >= 120 : s.punti.picks.some((k) => k.points >= 120);
  foto.begin(`${roundKey}/r`, good ? "cheer" : "point", 1600);
  foto.say(revealLine(s, truth));
  if (calm()) return;
  for (const node of [view, foto.box]) {
    node.classList.remove("flash");
    void node.offsetWidth;
    node.classList.add("flash");
  }
  if (window.gsap) gsap.fromTo(foto.sprite.canvas, { y: 3, rotation: -4 }, { y: 0, rotation: 0, duration: .5, ease: "back.out(3)", clearProps: "transform" });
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

// Palloncino: la sagoma si gonfia fino alla misura vera (scala dal suolo, rimbalzo elastico) con il sibilo dell'aria
let ac = null;
function balloonSound(dur) {
  const vol = Number(el("volume")?.value ?? 70) / 100;
  if (!vol) return;
  try { ac ??= (window.bqAC ||= new AudioContext()); if (ac.state === "suspended") ac.resume(); } catch { return; }
  const t0 = ac.currentTime, end = t0 + dur;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf;
  f.type = "bandpass";
  f.Q.value = 4;
  f.frequency.setValueAtTime(350, t0);
  f.frequency.exponentialRampToValueAtTime(2400, end);
  g.gain.setValueAtTime(.0001, t0);
  g.gain.exponentialRampToValueAtTime(.22 * vol, t0 + .12);
  g.gain.setValueAtTime(.22 * vol, end - .08);
  g.gain.exponentialRampToValueAtTime(.0001, end);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
  // "squeak" finale quando il palloncino arriva a misura
  const o = ac.createOscillator(), og = ac.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(900, end - .02);
  o.frequency.exponentialRampToValueAtTime(1700, end + .1);
  og.gain.setValueAtTime(.0001, end - .02);
  og.gain.exponentialRampToValueAtTime(.07 * vol, end + .02);
  og.gain.exponentialRampToValueAtTime(.0001, end + .14);
  o.connect(og).connect(ac.destination);
  o.start(end - .02);
  o.stop(end + .16);
}

// Otturatore: due scatti secchi (specchio su e giù) di rumore filtrato e un colpo sordo
function shutterSound() {
  const vol = Number(el("volume")?.value ?? 70) / 100;
  if (!vol) return;
  try { ac ??= (window.bqAC ||= new AudioContext()); if (ac.state === "suspended") ac.resume(); } catch { return; }
  const t0 = ac.currentTime, len = Math.ceil(ac.sampleRate * .03);
  const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  for (const [at, freq, gain] of [[0, 2600, .5], [.075, 1700, .38]]) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf;
    f.type = "highpass";
    f.frequency.value = freq;
    g.gain.value = gain * vol;
    src.connect(f).connect(g).connect(ac.destination);
    src.start(t0 + at);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(180, t0 + at);
    o.frequency.exponentialRampToValueAtTime(60, t0 + at + .05);
    og.gain.setValueAtTime(.18 * vol, t0 + at);
    og.gain.exponentialRampToValueAtTime(.0001, t0 + at + .06);
    o.connect(og).connect(ac.destination);
    o.start(t0 + at);
    o.stop(t0 + at + .07);
  }
}

function inflate(tgt) {
  const marks = view.querySelectorAll(".ghost, .mark");
  if (calm() || !window.gsap) return;
  balloonSound(.85);
  gsap.fromTo(tgt, { scale: .03, transformOrigin: "50% 100%" },
    { scale: 1, duration: 1.3, ease: "elastic.out(1, .5)", clearProps: "transform" });
  gsap.from(marks, { opacity: 0, duration: .3, delay: .9, clearProps: "opacity" });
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
    relayout();
    snap(s, truth);
    inflate(tgt);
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
  box.className = mine ? "" : "blank";
  if (!mine) {
    box.append(Object.assign(document.createElement("p"), { className: "big", textContent: "Nessuna risposta" }),
      Object.assign(document.createElement("p"), { textContent: `Era ${PDV.fmt(truth)}` }));
    box.hidden = false;
    return bqReward({ kind: "mancato" });
  }
  const r = PDV.scoreFor(mine, truth), pts = s.me.points || 0;
  const tag = Object.assign(document.createElement("p"), { className: `pv-tier ${r.bonus ? "gold" : pts ? "" : "miss"}`, textContent: r.tier });
  const num = Object.assign(document.createElement("p"), { className: "pts", textContent: "+0" });
  box.append(tag, num, Object.assign(document.createElement("p"), { textContent: `Hai detto ${PDV.fmt(mine)}, era ${PDV.fmt(truth)}` }));
  box.hidden = false;
  PDV.countUp(num, pts);
  // premio comune al posto di coriandoli e vibrazioni propri
  bqReward({ kind: r.bonus || pts >= 120 ? "esatto" : pts ? "quasi" : "mancato", points: pts });
}

window.goPunti = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  if (`${s.room.id}/${s.room.round}` !== roundKey) setupRound(s);
  else update();
};

// Riga in più nell'HUD: pallini dei round + legenda delle due sagome (blu = riferimento, rosa = da misurare)
function hudMeta(s) {
  let m = el("pv-meta");
  if (!m) {
    m = document.createElement("div");
    m.id = "pv-meta";
    m.innerHTML = '<ol id="pv-pips" aria-hidden="true"></ol><span class="pv-chip ref"></span><span class="pv-chip tgt">da misurare</span>';
    el("pv-phase").after(m);
  }
  const total = s.punti.total, round = s.room.round, pips = m.firstElementChild;
  if (pips.children.length !== total) pips.replaceChildren(...Array.from({ length: total }, () => document.createElement("li")));
  [...pips.children].forEach((li, i) => { li.className = i + 1 < round ? "done" : i + 1 === round ? "now" : ""; });
  m.querySelector(".ref").textContent = document.querySelector(".ref-name")?.textContent || "";
}

window.goPuntiTick = (s, remaining, untilStart) => {
  if (!s.punti || `${s.room.id}/${s.room.round}` !== roundKey) return;
  hudMeta(s);
  const revealed = s.punti.tgt.m !== undefined, intro = !revealed && untilStart > 0, paused = s.room.phase === "paused";
  stage.toggleAttribute("data-intro", intro);
  view.classList.toggle("paused", paused);
  setText(el("pv-count3"), intro ? String(Math.ceil(untilStart / 1000)) : "");
  const seconds = Math.ceil((revealed ? 0 : intro ? untilStart : remaining) / 1000);
  setText(el("pv-seconds"), pad2(seconds));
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
    await sendAnswer(api, room, undo ? { undo: true } : { answer: guessM() });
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
