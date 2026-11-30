/* Punti di vista · prova locale. Host: ?host (computer). Giocatori: telefono.
   shortcut: il telefono carica paragoni.json con le misure vere (barare con gli strumenti del browser è possibile); nel Worker la misura va tenuta nel server. */
const PLAY_MS = 45000, INTRO_MS = 3000, CLOSE_MS = 1500, ROUNDS = 6;
const { scoreFor, makeRange, atPos, fmt, pickPairs, SPAN, el, meta, loadShape, shapes, word, drawStage, setShapes, addGhosts, layoutReveal, drawMarks, confetti, countUp, hue, simM, GUT_HOST, GUT_PHONE } = PDV;

/* ---------- comuni ---------- */
const $ = s => document.querySelector(s);
const send = msg => fetch("/punti-di-vista/send", { method: "POST", body: JSON.stringify(msg) }).catch(() => {});
const buzz = p => navigator.vibrate && navigator.vibrate(p);
let DATA = { sagome: {}, paragoni: [] };

function runTimer(bar, ms, onTick) {
  cancelAnimationFrame(bar._raf);
  const end = performance.now() + ms;
  let last = -1;
  const frame = () => {
    const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000);
    bar.style.setProperty("--p", left / PLAY_MS);
    bar.querySelector("span").textContent = `${s}`;
    bar.classList.toggle("hurry", left > 0 && left <= 10000);
    if (s !== last) { last = s; onTick?.(s); }
    if (left > 0) bar._raf = requestAnimationFrame(frame);
  };
  frame();
}

/* ---------- suoni (solo host) ---------- */
let ctx;
function tone(freq, start, dur, type = "sine", vol = 0.2) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}
const sfx = {
  tick: () => tone(1200, 0, 0.06, "square", 0.08),
  pop: () => { tone(520, 0, 0.08, "triangle", 0.2); tone(880, 0.05, 0.12, "sine", 0.15); },
  go: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.4, "triangle", 0.16)),
  grow: () => [262, 330, 392, 523, 659].forEach((f, i) => tone(f, i * 0.09, 0.3, "sine", 0.14)),
  bonus: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, "triangle", 0.15)),
};

/* ================= HOST ================= */
const H = { players: new Map(), played: new Set(), pairs: [], idx: -1, phase: "lobby", end: 0, range: null, results: [], paused: 0 };

function hostBroadcast() {
  send({
    t: "state", phase: H.phase, idx: H.idx, total: H.pairs.length, pair: H.pairs[H.idx] || null,
    range: H.range, paused: !!H.paused, remaining: H.paused || Math.max(0, H.end - Date.now()), results: H.phase === "reveal" ? H.results : [],
    players: [...H.players].map(([id, p]) => ({ id, name: p.name, score: p.score, sent: p.sent })),
  });
}

function renderPlayers() {
  const rows = [...H.players].sort((a, b) => b[1].score - a[1].score);
  $("#h-players").replaceChildren(...rows.map(([id, p]) => {
    const li = el("li", p.sent ? "sent" : "");
    li.style.setProperty("--h", hue(id));
    li.append(el("i", "dot"), el("span", "nm", p.name));
    const r = H.phase === "reveal" && H.results.find(x => x.id === id);
    if (r) li.append(el("em", r.bonus ? "gain bonus" : "gain", `+${r.pts}`));
    li.append(el("b", "", p.score));
    return li;
  }));
  $("#h-lobby-list").replaceChildren(...rows.map(([id, p]) => {
    const li = el("li", "", p.name);
    li.style.setProperty("--h", hue(id));
    return li;
  }));
  $("#h-start").disabled = !H.players.size;
  $("#h-count").textContent = H.players.size === 1 ? "1 giocatore" : `${H.players.size} giocatori`;
}

function onHostMsg(m) {
  if (m.t === "join" && m.id && m.name) {
    const old = H.players.get(m.id);
    H.players.set(m.id, { score: 0, sent: false, guess: null, ...old, name: String(m.name).slice(0, 16) });
    if (!old) sfx.pop();
    renderPlayers();
    hostBroadcast();
  }
  if (m.t === "guess") onGuess(m);
}

function onGuess(m) {
  const p = H.players.get(m.id), r = H.range;
  if (!p || m.idx !== H.idx || !["play", "closing"].includes(H.phase) || H.paused || !Number.isFinite(m.m)) return;
  if (H.phase === "closing" && p.sent) return; // a tempo scaduto vale l'ultima risposta inviata
  p.guess = Math.min(r.max, Math.max(r.min, m.m));
  p.sent = !!m.sent;
  if (p.sent) sfx.pop();
  renderPlayers();
  hostBroadcast();
  if (H.phase === "play" && [...H.players.values()].every(x => x.sent)) closeRound();
}

async function startGame() {
  ctx ||= new AudioContext();
  H.pairs = pickPairs(DATA.paragoni, ROUNDS, Math.random, H.played);
  H.pairs.forEach(p => H.played.add(p.join()));
  H.players.forEach(p => Object.assign(p, { score: 0 }));
  H.idx = -1;
  $("#h-lobby").hidden = true;
  $("#h-final").hidden = true;
  $("#h-game").hidden = false;
  nextRound();
}

async function nextRound() {
  if (H.idx + 1 >= H.pairs.length) return finalScreen();
  H.idx++;
  const pair = H.pairs[H.idx];
  await Promise.all(pair.map(loadShape));
  H.range = makeRange(meta(pair[1]).m);
  H.players.forEach(p => Object.assign(p, { sent: false, guess: null }));
  H.results = [];
  Object.assign(H, { phase: "intro", end: Date.now() + INTRO_MS, paused: 0 });
  clearTimeout(H.timer);
  clearTimeout(H.closeT);
  setPauseBtn();
  setShapes($("#h-stage"), pair);
  drawStage($("#h-stage"), pair, simM(pair), [simM(pair) * 1.08]);
  $("#h-stage").className = "stage intro";
  $("#h-round").textContent = `Paragone ${H.idx + 1} di ${H.pairs.length}`;
  $("#h-next").hidden = true;
  $("#h-verdict").hidden = true;
  renderPlayers();
  hostBroadcast();
  const idx = H.idx;
  countdown($("#h-count3"), () => H.idx === idx && H.phase === "intro" && playRound());
}

function countdown(node, done) {
  let n = 3;
  clearTimeout(node._t);
  node.hidden = false;
  const step = () => {
    if (!n) { node.hidden = true; return done(); }
    node.textContent = n;
    node.classList.remove("pulse");
    void node.offsetWidth;
    node.classList.add("pulse");
    sfx.tick();
    n--;
    node._t = setTimeout(step, INTRO_MS / 3);
  };
  step();
}

function playRound() {
  Object.assign(H, { phase: "play", end: Date.now() + PLAY_MS });
  $("#h-stage").className = "stage play";
  sfx.go();
  hostBroadcast();
  runTimer($("#h-timer"), PLAY_MS, s => s <= 5 && s > 0 && sfx.tick());
  clearTimeout(H.timer);
  H.timer = setTimeout(closeRound, PLAY_MS);
  setPauseBtn();
  wobble();
}

// Mentre si aspetta, la sagoma "respira" di poco (±8%) e lo zoom resta fermo
function wobble() {
  const pair = H.pairs[H.idx], base = simM(pair);
  let from = 1, to = 1, t0 = performance.now(), dur = 1;
  const frame = now => {
    if (H.phase !== "play" && H.phase !== "closing") return;
    let k = Math.min(1, (now - t0) / dur);
    if (k === 1) { from = to; to = 0.92 + Math.random() * 0.16; t0 = now; dur = 1800 + Math.random() * 1400; k = 0; }
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    drawStage($("#h-stage"), pair, base * (from + (to - from) * e), [base * 1.08]);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function closeRound() {
  if (H.phase !== "play") return;
  clearTimeout(H.timer);
  Object.assign(H, { phase: "closing", end: Date.now(), paused: 0 });
  runTimer($("#h-timer"), 0);
  setPauseBtn();
  hostBroadcast();
  H.closeT = setTimeout(reveal, CLOSE_MS);
}

// Pausa: il tempo si ferma e i telefoni si bloccano finché il conduttore non riprende
function togglePause() {
  if (H.phase !== "play") return;
  if (H.paused) {
    H.end = Date.now() + H.paused;
    H.timer = setTimeout(closeRound, H.paused);
    runTimer($("#h-timer"), H.paused, s => s <= 5 && s > 0 && sfx.tick());
    H.paused = 0;
  } else {
    H.paused = Math.max(1, H.end - Date.now());
    clearTimeout(H.timer);
    cancelAnimationFrame($("#h-timer")._raf);
  }
  $("#h-stage").classList.toggle("paused", !!H.paused);
  setPauseBtn();
  hostBroadcast();
}

function setPauseBtn() {
  const b = $("#h-pause");
  b.hidden = H.phase !== "play";
  b.innerHTML = H.paused ? '<svg class="ico"><use href="#i-play"/></svg>Riprendi' : '<svg class="ico"><use href="#i-pause"/></svg>Pausa';
}

// Shift+N: salta il paragone in corso (senza punti) o, a rivelazione finita, passa al successivo
function skipRound() {
  if (!["intro", "play", "closing", "reveal"].includes(H.phase)) return;
  clearTimeout(H.timer);
  clearTimeout(H.closeT);
  $("#h-count3").hidden = true;
  clearTimeout($("#h-count3")._t);
  $("#h-stage").classList.remove("paused");
  nextRound();
}

function reveal() {
  const pair = H.pairs[H.idx], truth = meta(pair[1]).m;
  H.results = [...H.players].filter(([, p]) => p.guess != null)
    .map(([id, p]) => ({ id, name: p.name, guess: p.guess, ...scoreFor(p.guess, truth) }))
    .sort((a, b) => a.delta - b.delta);
  H.results.forEach(r => (H.players.get(r.id).score += r.pts));
  H.phase = "reveal";
  hostBroadcast();
  hostReveal(pair, truth);
}

function hostReveal(pair, truth) {
  const stage = $("#h-stage"), tgt = stage.querySelector(".tgt"), idx = H.idx;
  const items = H.results.map(r => ({ m: r.guess, label: `${r.name} ${fmt(r.guess)}`, h: hue(r.id) }));
  const marks = [...items, { m: truth, label: `Vera ${fmt(truth)}`, cls: "truth" }];
  stage.className = "stage reveal";
  addGhosts(stage, pair, items);
  layoutReveal(stage, pair, truth * 0.02, items, GUT_HOST);
  H.relayout = () => drawMarks(stage, pair[1], layoutReveal(stage, pair, truth, items, GUT_HOST), marks);
  sfx.grow();
  setTimeout(() => {
    if (H.idx !== idx || H.phase !== "reveal") return;
    tgt.classList.add("spring");
    H.relayout();
    stage.querySelector(".tgt-q").textContent = `${word(pair[1])} ${fmt(truth)}`;
    const v = $("#h-verdict");
    v.hidden = false;
    v.querySelector(".truth").textContent = `${word(pair[1])} ${fmt(truth)}`;
    v.querySelector(".note").textContent = meta(pair[1]).nota || "";
    const best = H.results[0];
    v.querySelector(".best").textContent = best ? `Più vicino: ${best.name}, ${best.tier.toLowerCase()}` : "Nessuna risposta";
    if (H.results.some(r => r.bonus)) { sfx.bonus(); confetti(stage, 60, "70%", "40%"); }
    renderPlayers();
    $("#h-next").hidden = false;
    $("#h-next").textContent = H.idx + 1 < H.pairs.length ? "Prossimo paragone" : "Classifica finale";
  }, 1400 + H.results.length * 120);
  setTimeout(() => tgt.classList.remove("spring"), 3200);
}

function finalScreen() {
  H.phase = "final";
  hostBroadcast();
  $("#h-game").hidden = true;
  $("#h-final").hidden = false;
  const rows = [...H.players.values()].sort((a, b) => b.score - a.score);
  $("#h-podium").replaceChildren(...rows.slice(0, 3).map((p, i) => {
    const li = el("li", `pstep s${i + 1}`);
    li.append(el("span", "nm", p.name), el("b", "", p.score));
    return li;
  }));
  $("#h-rest").replaceChildren(...rows.slice(3).map((p, i) => el("li", "", `${i + 4}. ${p.name} · ${p.score}`)));
  sfx.bonus();
  confetti($("#h-final"), 120, "50%", "45%");
}

async function initHost() {
  $("#host").hidden = false;
  document.body.classList.add("is-host");
  DATA = await fetch("paragoni.json").then(r => r.json());
  PDV.setData(DATA.sagome);
  $("#h-credits").textContent = "Sagome da Wikimedia Commons: " + Object.values(DATA.sagome).map(x => `${x.nome} (${x.autore}, ${x.licenza})`).join("; ");
  $("#h-start").onclick = startGame;
  $("#h-again").onclick = startGame;
  $("#h-next").onclick = nextRound;
  $("#h-pause").onclick = togglePause;
  addEventListener("keydown", e => {
    if (!e.shiftKey || e.key.toLowerCase() !== "n" || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    e.preventDefault();
    skipRound();
  });
  new EventSource("/punti-di-vista/events").onmessage = e => onHostMsg(JSON.parse(e.data));
  fetch("info").then(r => r.json()).then(i => ($("#h-url").textContent = i.url.replace("http://", "")))
    .catch(() => ($("#h-url").textContent = "Avvia punti-di-vista/server.py"));
  addEventListener("resize", () => H.phase === "reveal" && H.relayout?.());
  renderPlayers();
}

/* ================= TELEFONO ================= */
const P = { id: "", name: "", idx: -1, phase: "", sent: false, pos: 0.5, range: null, pair: null, shown: -1, tickStep: -1 };

const guessM = () => atPos(P.range, P.pos);

function phoneDraw() {
  if (!P.pair || !shapes.has(P.pair[1]) || P.phase === "reveal") return;
  drawStage($("#p-stage"), P.pair, guessM());
  $("#p-est").textContent = fmt(guessM());
}

function setPos(p, haptic = true) {
  P.pos = Math.min(1, Math.max(0, p));
  $("#p-range").value = Math.round(P.pos * 1000);
  $("#p-range").style.setProperty("--fill", `${P.pos * 100}%`);
  const step = Math.round(P.pos * 40);
  if (haptic && step !== P.tickStep) buzz(4);
  P.tickStep = step;
  phoneDraw();
}

function setSent(sent, burst) {
  P.sent = sent;
  const btn = $("#p-send"), stage = $("#p-stage");
  btn.innerHTML = sent ? '<svg class="ico"><use href="#i-undo-2"/></svg>Annulla' : '<svg class="ico"><use href="#i-check"/></svg>Invia';
  btn.classList.toggle("undo", sent);
  btn.disabled = P.phase !== "play";
  lockInput(sent || P.phase !== "play");
  stage.classList.toggle("locked", sent);
  if (!burst) return;
  btn.classList.remove("boing");
  void btn.offsetWidth;
  btn.classList.add("boing");
  if (sent) { confetti($("#p-fx"), 26, "50%", "88%"); buzz([18, 40, 30]); } else buzz(12);
}

function lockInput(off) {
  ["#p-range", "#p-minus", "#p-plus"].forEach(s => ($(s).disabled = off));
}

function phoneMsg(html, cls = "") {
  const o = $("#p-over");
  o.className = `over ${cls}`;
  o.innerHTML = html;
  o.hidden = !html;
}

async function onPhoneState(m) {
  if (!m.players.some(p => p.id === P.id)) return send({ t: "join", id: P.id, name: P.name });
  const me = m.players.find(p => p.id === P.id);
  $("#p-score").textContent = me.score;
  $("#p-round").textContent = m.idx >= 0 && m.phase !== "lobby" ? `${m.idx + 1}/${m.total}` : "";
  const fresh = m.idx !== P.idx;
  Object.assign(P, { phase: m.phase, idx: m.idx, pair: m.pair, range: m.range, paused: !!m.paused });
  if (m.phase === "lobby") return phoneMsg(`<p class="big">Sei dentro!</p><p>Aspetta che parta la partita</p>`, "wait");
  if (m.phase === "final") return phoneFinal(m);
  if (fresh && m.pair) {
    await Promise.all(m.pair.map(loadShape));
    setShapes($("#p-stage"), m.pair);
    Object.assign(P, { sent: false, shown: -1 });
    $("#p-est-l").textContent = "La tua stima";
    setPos(m.range.start, false);
  }
  $("#p-stage").classList.toggle("reveal", m.phase === "reveal");
  if (m.phase === "intro") { phoneMsg(""); setSent(false); return countdown($("#p-count3"), () => {}); }
  if (m.phase === "play" && m.paused) {
    runTimer($("#p-timer"), m.remaining);
    cancelAnimationFrame($("#p-timer")._raf);
    phoneMsg(`<p class="big">In pausa</p><p>Il conduttore ha fermato il tempo</p>`, "wait");
    lockInput(true);
    $("#p-send").disabled = true;
  } else if (m.phase === "play") { phoneMsg(""); setSent(me.sent && P.sent); runTimer($("#p-timer"), m.remaining, s => s <= 5 && s > 0 && buzz(15)); }
  if (m.phase === "closing") {
    runTimer($("#p-timer"), 0);
    if (!P.sent) { send({ t: "guess", id: P.id, idx: P.idx, m: guessM(), sent: true }); setSent(true, true); }
    lockInput(true);
    $("#p-send").disabled = true;
  }
  if (m.phase === "reveal" && P.shown !== m.idx) phoneReveal(m);
}

function phoneReveal(m) {
  P.shown = m.idx;
  const truth = meta(m.pair[1]).m, r = m.results.find(x => x.id === P.id), stage = $("#p-stage");
  setSent(false);
  const items = r ? [{ m: r.guess, label: `Tu ${fmt(r.guess)}`, cls: "mine" }] : [];
  addGhosts(stage, m.pair, items);
  stage.querySelector(".tgt").classList.add("spring");
  drawMarks(stage, m.pair[1], layoutReveal(stage, m.pair, truth, items, GUT_PHONE), [...items, { m: truth, label: `Vera ${fmt(truth)}`, cls: "truth" }]);
  stage.querySelector(".tgt-q").textContent = `${word(m.pair[1])} ${fmt(truth)}`;
  $("#p-est-l").textContent = "Misura vera";
  $("#p-est").textContent = fmt(truth);
  const rank = r ? m.results.indexOf(r) + 1 : 0;
  setTimeout(() => {
    phoneMsg(r
      ? `<p class="stamp ${r.bonus ? "gold" : r.pts ? "" : "miss"}">${r.tier}</p><p class="pts">+0</p><p>Hai detto ${fmt(r.guess)}, era ${fmt(truth)}</p><p class="rank">${rank}° su ${m.results.length}</p>`
      : `<p class="big">Nessuna risposta</p><p>Era ${fmt(truth)}</p>`, "result");
    if (r) countUp($("#p-over .pts"), r.pts);
    if (r?.bonus) { confetti($("#p-fx"), 70, "50%", "40%"); buzz([40, 40, 40, 40, 200]); }
    else if (r?.pts >= 120) { confetti($("#p-fx"), 30, "50%", "40%"); buzz([30, 50, 80]); }
    else buzz(r?.pts ? 60 : [120, 60, 120]);
  }, 900);
  setTimeout(() => stage.querySelector(".tgt").classList.remove("spring"), 2500);
}

function phoneFinal(m) {
  const rows = [...m.players].sort((a, b) => b.score - a.score), i = rows.findIndex(p => p.id === P.id);
  phoneMsg(`<p class="stamp ${i === 0 ? "gold" : ""}">${i === 0 ? "Campione di scala!" : `${i + 1}° posto`}</p><p class="pts">${rows[i].score}</p><p>punti in totale</p>`, "result");
  if (i < 3) confetti($("#p-fx"), 80, "50%", "40%");
  buzz(i === 0 ? [60, 40, 60, 40, 300] : 80);
}

function pinch(stage) {
  const pts = new Map();
  let base = 0, basePos = 0;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  stage.addEventListener("pointerdown", e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { base = dist(); basePos = P.pos; }
  });
  stage.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && base && P.phase === "play" && !P.sent && !P.paused) setPos(basePos + Math.log(dist() / base) / SPAN);
  });
  const up = e => { pts.delete(e.pointerId); base = 0; };
  ["pointerup", "pointercancel", "pointerleave"].forEach(t => stage.addEventListener(t, up));
}

async function initPhone() {
  $("#player").hidden = false;
  DATA = await fetch("paragoni.json").then(r => r.json());
  PDV.setData(DATA.sagome);
  P.id = localStorage.pdvId ||= crypto.randomUUID?.() || String(Math.random()).slice(2);
  $("#p-name").value = localStorage.pdvName || "";
  $("#p-join-form").onsubmit = e => {
    e.preventDefault();
    P.name = localStorage.pdvName = $("#p-name").value.trim().slice(0, 16);
    if (!P.name) return;
    $("#p-join").hidden = true;
    $("#p-game").hidden = false;
    $("#p-me").textContent = P.name;
    phoneMsg(`<p class="big">Collegamento…</p>`, "wait");
    send({ t: "join", id: P.id, name: P.name });
  };
  $("#p-range").oninput = e => setPos(e.target.value / 1000);
  const nudge = d => P.phase === "play" && !P.sent && !P.paused && setPos(P.pos + d / 90);
  $("#p-minus").onclick = () => nudge(-1);
  $("#p-plus").onclick = () => nudge(1);
  $("#p-send").onclick = () => {
    if (P.phase !== "play" || P.paused) return;
    send({ t: "guess", id: P.id, idx: P.idx, m: guessM(), sent: !P.sent });
    setSent(!P.sent, true);
  };
  pinch($("#p-stage"));
  setSent(false);
  addEventListener("resize", phoneDraw);
  new EventSource("/punti-di-vista/events").onmessage = e => {
    const m = JSON.parse(e.data);
    if (!P.name || $("#p-game").hidden || m.t !== "state") return;
    onPhoneState(m);
  };
}

if (typeof document !== "undefined") (new URLSearchParams(location.search).has("host") ? initHost : initPhone)();
