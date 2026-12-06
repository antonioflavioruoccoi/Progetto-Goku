// Manche 7 di Cultura generale: "All you can quiz". Un nastro di sushi porta parole: servile al tavolo giusto.
// app.js chiama window.goSushi (a ogni aggiornamento dello stato) e window.goSushiTick (10 volte al secondo).
// Il nastro si calcola dal tempo del server: telefoni e maxischermo vedono gli stessi piatti nello stesso momento.
const A = "/assets/sushi/";
const stage = document.getElementById("sushi-stage");
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const vibrate = (pattern) => { try { navigator.vibrate?.(pattern); } catch {} };
const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const img = (name, cls, alt = "") => { const n = h("img", cls); n.src = A + name + ".png"; n.alt = alt; n.draggable = false; return n; };
const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const SPEED = ["tranquillo ▸", "veloce ▸▸", "a tutta ▸▸▸"];
const TABLE_IMG = ["tavolo-blu", "tavolo-rosso", "tavolo-crema"];

/* ---------- Suoni 8 bit col volume del progetto (0 = muto) ---------- */
let ac = null;
const volume = () => Number(document.getElementById("volume")?.value ?? 70) / 100;
function tone(freq, dur, { type = "square", vol = .05, at = 0, to } = {}) {
  const v = volume();
  if (!v) return;
  try { ac ??= new AudioContext(); if (ac.state === "suspended") ac.resume(); } catch { return; }
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol * v, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(t0);
  o.stop(t0 + dur + .02);
}
const SFX = {
  ok: (streak) => { tone(660 + Math.min(streak, 8) * 40, .08); tone(990 + Math.min(streak, 8) * 40, .1, { at: .07 }); },
  bad: () => tone(200, .25, { type: "sawtooth", to: 90 }),
  gold: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .1, { at: i * .06 })),
  fire: () => tone(400, .6, { type: "sawtooth", vol: .06, to: 60 }),
  pick: () => tone(880, .03, { vol: .03 }),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? .45 : .14, { at: i * .13 })),
};
const played = new Set();
const once = (key, fn) => { if (!played.has(key)) { played.add(key); fn(); } };

/* ---------- Piattini ---------- */
function plateSrc(p, i) {
  if (p.k === "word") return i % 2 ? "piatto-rosso" : "piatto-blu";
  if (p.k === "sushi") return i % 2 ? "piatto-maki" : "piatto-nigiri";
  return p.k === "gold" ? "piatto-oro" : "piatto-wasabi";
}
function plateNode(p, i) {
  const n = h("div", "ayc-plate");
  n.dataset.k = p.k;
  n.dataset.id = i;
  n.append(img(plateSrc(p, i), "", p.k === "word" ? "" : { gold: "Nigiri d'oro", wasabi: "Wasabi", sushi: "Sushi" }[p.k]));
  if (p.k === "word") n.append(h("span", "ayc-word", p.w.toUpperCase()));
  return n;
}

/* ---------- Stato ---------- */
let state = null, api = null, host = false, roundKey = "";
let anchor = { elapsed: -1, at: 0 }, running = false;
let served = new Set(), held = null, burnUntil = 0, gold = null, lastFeed = 0, talkAt = 0, rafOn = false;
const belts = [];

/* ---------- Maxischermo: il ristorante (disegnato a 1280x720 e scalato) ---------- */
const screen = h("div", "ayc-screen");
const hall = h("div", "ayc-hall");
screen.append(hall);
hall.append(img("scena", "ayc-bg"));
for (const [x, y, s, d] of [[416, 88, 2.2, 0], [560, 80, 3.1, -1], [744, 168, 2.7, -2], [856, 200, 3.6, 0]]) {
  const star = h("i", "ayc-star"); star.style.cssText = `left:${x}px;top:${y}px;animation-duration:${s}s;animation-delay:${d}s`; hall.append(star);
}
hall.append(h("i", "ayc-beam"), h("i", "ayc-sea ayc-sea-1"), h("i", "ayc-sea ayc-sea-2"));
for (const [x, y, s, d] of [[452, 96, 7, 0], [492, 84, 9, -3], [420, 100, 8, -5]]) {
  const petal = h("i", "ayc-petal"); petal.style.cssText = `left:${x}px;top:${y}px;animation-duration:${s}s;animation-delay:${d}s`; hall.append(petal);
}
for (const [x, name, s] of [[296, "lampada-gialla", 4], [916, "lampada-rossa", 4.6]]) {
  const lamp = h("div", "ayc-lamp"); lamp.style.cssText = `left:${x}px;animation-duration:${s}s`;
  lamp.append(h("i"), img(name)); hall.append(lamp);
}
const neon = h("div", "ayc-neon");
neon.append(h("span", "ayc-neon-a", "All you can"), h("span", "ayc-neon-b", "QUIZ"));
const orders = h("div", "ayc-orders");
const orderCards = [0, 1, 2].map((t) => {
  const c = h("div", "ayc-order"); c.style.animationDelay = `${-2 * t}s`;
  const name = h("b"), count = h("strong"), ticks = h("p");
  c.append(h("small", "", `TAVOLO ${t + 1}`), name, ticks, count);
  orders.append(c);
  return { name, count, ticks };
});
const neko = h("i", "ayc-neko");
const steam = [h("i", "ayc-steam"), h("i", "ayc-steam ayc-steam-2")];
const chef = h("div", "ayc-chef");
const chefImg = img("biscotto-chef", "", "Biscotto chef");
chef.append(chefImg);
const bubble = h("div", "ayc-bubble");
const bubbleText = h("p"), bubbleSub = h("small");
bubble.append(bubbleText, bubbleSub);
const plaque = h("div", "ayc-plaque");
const waveNode = h("span"), timeNode = h("strong");
plaque.append(waveNode, timeNode);
const speed = h("div", "ayc-speed");
const bar = h("i"), speedLabel = h("small");
speed.append(h("span", "", ""), speedLabel);
speed.firstChild.append(bar);
const board = h("div", "ayc-board");
const feed = h("ol", "ayc-feed"), chefs = h("ol", "ayc-chefs");
board.append(h("h3", "", "IN CUCINA"), feed, h("h3", "", "MIGLIORI CHEF"), chefs);
const counter = img("bancone", "ayc-counter");
const hostBelt = h("div", "ayc-belt");
const recap = h("div", "ayc-recap");
hall.append(neon, orders, neko, ...steam, chef, bubble, plaque, speed, board, counter, hostBelt, recap);
new ResizeObserver(() => hall.style.setProperty("--k", screen.clientWidth / 1280)).observe(screen);

function say(text, sub = "", force = false) {
  const now = performance.now();
  if (!force && now - talkAt < 6000) return;
  if (bubbleText.textContent === text) return;
  talkAt = now;
  bubbleText.textContent = text;
  bubbleSub.textContent = sub;
  bubble.style.animation = "none"; void bubble.offsetWidth; bubble.style.animation = "";
  chefImg.src = A + "biscotto-saluta.png";
  setTimeout(() => { chefImg.src = A + "biscotto-chef.png"; }, 1600);
}

function hostEvents(k) {
  const fresh = k.feed.filter((f) => f.n > lastFeed);
  if (!fresh.length) return;
  lastFeed = fresh.at(-1).n;
  const f = fresh.at(-1);
  if (f.result === "wasabi") say(`${f.nickname} ha preso il wasabi!`, "Fiamme per 5 secondi");
  else if (f.result === "gold") say(`${f.nickname} prende il nigiri d'oro!`, `Punti doppi al tavolo ${f.table}`);
  else if (f.n === fresh[0].n && f.n <= 2 && f.result === "correct") say(`${f.nickname} apre le danze!`, `Primo ordine giusto: ${f.table}`);
  else if (k.feed.slice(-3).length === 3 && k.feed.slice(-3).every((x) => x.result === "wrong")) say("Ordini sbagliati a raffica!", "Leggete bene prima di servire");
}

function renderHost(s) {
  const k = s.sushi;
  k.tables.forEach((name, t) => {
    setText(orderCards[t].name, name);
    setText(orderCards[t].count, `${k.right[t]} ${k.right[t] === 1 ? "piatto" : "piatti"}`);
    setText(orderCards[t].ticks, k.right[t] ? "✓ ".repeat(Math.min(k.right[t], 8)).trim() + (k.right[t] > 8 ? " …" : "") : "· · ·");
  });
  setText(waveNode, `ONDATA ${s.room.round}/${k.total}`);
  setText(speedLabel, SPEED[s.room.round - 1] ?? SPEED[0]);
  feed.replaceChildren(...k.feed.slice(-4).reverse().map((f) => {
    const li = h("li");
    const what = f.result === "wasabi" ? ["WASABI", "fiamme 5 s"] : f.result === "gold" ? [`NIGIRI D'ORO → ${f.table}`, "×2"] : [`→ ${f.table}`, f.points > 0 ? `+${f.points}` : f.points < 0 ? `−${-f.points}` : "✗"];
    li.dataset.r = f.result;
    li.append(h("span", "", `${f.nickname} `), h("b", "", what[0]), h("em", "", ` ${what[1]}`));
    return li;
  }));
  if (!k.feed.length) feed.append(h("li", "ayc-empty", "Il nastro aspetta il primo ordine…"));
  chefs.replaceChildren(...k.chefs.slice(0, 3).map((c, i) => { const li = h("li"); li.append(h("span", "", `${i + 1} · ${c.nickname}`), h("b", "", String(c.points))); return li; }));
  if (!k.chefs.length) chefs.append(h("li", "ayc-empty", "Ancora nessuno ai fornelli"));
  if (k.solution) renderRecap(s, k); else { recap.replaceChildren(); lastRecap = ""; }
  if (!k.solution) hostEvents(k);
}

let lastRecap = "";
function renderRecap(s, k) {
  const key = `${roundKey}/${k.best.join()}`;
  if (lastRecap === key) return;
  lastRecap = key;
  const card = h("div", "ayc-recap-card");
  const head = h("div", "ayc-recap-head");
  head.append(h("h2", "", `FINE ONDATA ${s.room.round}`), h("small", "", s.room.round < k.total ? "prossima: nastro più veloce" : "cucina chiusa!"));
  const cols = h("div", "ayc-recap-tables");
  for (const t of k.solution) {
    const col = h("div");
    col.append(h("b", "", t.name), h("p", "", t.words.join(" · ")), h("s", "", t.decoy));
    cols.append(col);
  }
  const right = k.chefs.reduce((n, c) => n + c.right, 0), wrong = k.chefs.reduce((n, c) => n + c.errors, 0);
  const stats = h("div", "ayc-recap-stats");
  stats.append(h("span", "", `${right + wrong ? Math.round(100 * right / (right + wrong)) : 0}% ordini giusti`), h("span", "", `esche: ${k.solution.map((t) => t.decoy).join(", ")}`));
  const best = h("div", "ayc-recap-best");
  best.append(h("small", "", "MIGLIOR CHEF"), h("strong", "", k.best.length ? k.best.join(" e ") : "nessuno"), h("b", "", k.best.length ? "+75" : ""));
  card.append(head, cols, stats, best);
  recap.replaceChildren(card);
  say(k.best.length ? `Ondata chiusa! Miglior chef: ${k.best.join(" e ")}!` : "Ondata chiusa! Cucina deserta stasera…", `Le esche erano: ${k.solution.map((t) => t.decoy).join(", ")}`, true);
  once(`fan:${roundKey}`, SFX.fanfare);
}

/* ---------- Presentazione: regole di Biscotto, tavoli uno alla volta, 3-2-1 (maxischermo e telefono) ---------- */
const RULES = [
  ["Benvenuti all'All you can quiz! Sono Biscotto, lo chef. Qui non si mangia: si serve!", "3 ondate da 40 secondi, 3 tavoli a ondata."],
  ["Sul nastro girano parole: trascina ogni piatto sul tavolo giusto.", "Oppure tocca il piatto e poi il tavolo. +25 punti, dal 4° di fila +35!"],
  ["Occhio alle esche! Sembrano buone, ma non vanno su nessun tavolo.", "Esca, tavolo sbagliato o sushi semplice: −15. Lasciateli girare!"],
  ["Il nigiri d'oro raddoppia i punti del tavolo che lo riceve, per 10 secondi.", "Il wasabi invece scotta: 5 secondi con la bocca in fiamme. Non assaggiatelo!"],
  ["12 ordini giusti e la tua cucina è pulita. Il miglior chef dell'ondata prende +75.", "A ogni ondata il nastro corre di più. Grembiuli allacciati?"],
];
// A che punto della presentazione siamo, da quanto manca alla partenza del nastro
function introStep(k, untilStart) {
  if (untilStart <= k.count_ms) return { kind: "count", i: Math.max(1, Math.ceil(untilStart / 1000)) };
  const tablesLeft = untilStart - k.count_ms;
  if (tablesLeft <= 3 * k.table_ms || !k.rules_ms) return { kind: "table", i: Math.max(0, 3 - Math.ceil(tablesLeft / k.table_ms)) };
  const left = tablesLeft - 3 * k.table_ms;
  return { kind: "rule", i: Math.max(0, RULES.length - Math.ceil(left / (k.rules_ms / RULES.length))) };
}
function introCard(s, step) {
  const k = s.sushi, card = h("div", "ayc-intro-card");
  card.dataset.kind = step.kind;
  if (step.kind === "rule") {
    const [text, sub] = RULES[step.i];
    const dots = h("span", "ayc-intro-dots");
    RULES.forEach((_, i) => dots.append(h("i", i <= step.i ? "on" : "")));
    card.append(img("biscotto-saluta", "ayc-intro-chef", "Biscotto chef"), h("p", "ayc-intro-text", text), h("small", "", sub), dots);
  } else if (step.kind === "table") {
    const sign = h("div", "ayc-intro-sign");
    sign.style.backgroundImage = `url(${A}${TABLE_IMG[step.i]}.png)`;
    sign.append(h("strong", "", k.tables[step.i]));
    card.append(h("small", "", `ONDATA ${s.room.round} · TAVOLO ${step.i + 1}`), sign, img("biscotto-chef", "ayc-intro-chef"));
  } else {
    card.append(h("small", "", `ONDATA ${s.room.round}: ${k.tables.join(" · ")}`), h("strong", "ayc-intro-num", String(step.i)), h("p", "ayc-intro-text", "Il nastro sta per partire!"));
  }
  return card;
}
let introKey = "";
function renderIntro(s, untilStart) {
  const box = host ? hostIntro : phoneIntro;
  const step = untilStart > 0 ? introStep(s.sushi, untilStart) : null;
  const key = step ? `${roundKey}/${host}/${step.kind}/${step.i}` : "";
  if (key === introKey) return;
  introKey = key;
  if (!step) return box.replaceChildren();
  box.replaceChildren(introCard(s, step));
  if (step.kind === "table") SFX.gold(); else SFX.pick();
  if (!host) vibrate(step.kind === "rule" ? 10 : 40);
}

/* ---------- Telefono: nastro, tre tavoli, conto ---------- */
const phone = h("div", "ayc-phone");
const pHud = h("div", "ayc-hud");
const pWave = h("span"), pBar = h("i"), pTime = h("strong");
const pBarBox = h("span", "ayc-hud-bar"); pBarBox.append(pBar);
pHud.append(pWave, pBarBox, pTime);
const phoneBelt = h("div", "ayc-belt");
const pTip = h("p", "ayc-tip");
pTip.append("Trascina sul tavolo giusto · ", h("span", "", "occhio alle esche"));
const tablesBox = h("div", "ayc-tables");
const tables = [0, 1, 2].map((t) => {
  const b = h("button", "ayc-table");
  b.type = "button";
  b.dataset.t = t;
  b.style.backgroundImage = `url(${A}${TABLE_IMG[t]}.png)`;
  const tag = h("span", "ayc-tag"), name = h("b");
  tag.append(h("small", "", `TAVOLO ${t + 1}`), name);
  const note = h("span", "ayc-note"), x2 = h("span", "ayc-x2", "×2"), pop = h("span", "ayc-pop");
  b.append(tag, x2, note, pop);
  tablesBox.append(b);
  return { b, name, note, x2, pop };
});
const bill = h("div", "ayc-bill");
const billText = h("span"), billPoints = h("strong");
bill.append(img("biscotto-chef", "ayc-bill-chef"), billText, billPoints);
const burn = h("div", "ayc-burn");
const burnCount = h("div", "ayc-burn-count");
const burnFlames = h("div", "ayc-flames");
for (let i = 0; i < 9; i++) { const f = h("i"); f.style.setProperty("--i", i); burnFlames.append(f); }
const burnSay = h("div", "ayc-burn-say");
burnSay.append(img("biscotto-saluta", "", "Biscotto"), h("p", "", "Il wasabi non si mangia a cucchiaiate!"));
burn.append(burnFlames, h("strong", "ayc-burn-title", "SCOTTA!"), burnCount, burnSay);
const cover = h("div", "ayc-cover");
const ghost = h("div", "ayc-ghost");
const hostIntro = h("div", "ayc-intro"), phoneIntro = h("div", "ayc-intro");
hall.append(hostIntro);
phone.append(pHud, phoneBelt, pTip, tablesBox, bill, burn, cover, phoneIntro, ghost);
stage.append(screen, phone);

const playing = () => state?.room.phase === "question" && running && !state.me?.done;
const tableAt = (x, y) => { const el = document.elementFromPoint(x, y)?.closest(".ayc-table"); return el ? Number(el.dataset.t) : -1; };
function moveGhost(x, y) { ghost.style.transform = `translate(${x - 40}px, ${y - 40}px)`; }
function hover(t) { tables.forEach((x, i) => x.b.toggleAttribute("data-over", i === t)); }
function drop() { held = null; ghost.hidden = true; ghost.removeAttribute("data-parked"); hover(-1); stage.removeAttribute("data-holding"); }

phoneBelt.addEventListener("pointerdown", (e) => {
  const node = e.target.closest(".ayc-plate");
  if (!node || !playing() || performance.now() < burnUntil) return;
  e.preventDefault();
  const id = Number(node.dataset.id);
  held = { id, x: e.clientX, y: e.clientY, moved: false, pointer: e.pointerId };
  ghost.replaceChildren(plateNode(state.sushi.plates[id], id));
  ghost.hidden = false;
  ghost.removeAttribute("data-parked");
  stage.setAttribute("data-holding", "");
  moveGhost(e.clientX, e.clientY);
  SFX.pick();
  vibrate(8);
});
window.addEventListener("pointermove", (e) => {
  if (!held || held.pointer !== e.pointerId) return;
  if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 12) held.moved = true;
  moveGhost(e.clientX, e.clientY);
  hover(tableAt(e.clientX, e.clientY));
}, { passive: true });
window.addEventListener("pointerup", (e) => {
  if (!held || held.pointer !== e.pointerId) return;
  const t = tableAt(e.clientX, e.clientY);
  if (t >= 0) return serve(held.id, t);
  if (held.moved) return drop();
  // Tocco senza trascinare: il piatto resta in mano, poi si tocca il tavolo
  held.pointer = null;
  ghost.setAttribute("data-parked", "");
  const r = pTip.getBoundingClientRect();
  moveGhost(r.left + r.width / 2, r.top + r.height / 2);
});
window.addEventListener("pointercancel", () => held && held.pointer !== null && drop());
tablesBox.addEventListener("click", (e) => {
  const b = e.target.closest(".ayc-table");
  if (b && held?.pointer === null) serve(held.id, Number(b.dataset.t));
});
ghost.addEventListener("click", () => held?.pointer === null && drop());

function popOn(t, text, tone) {
  const p = tables[t].pop;
  p.textContent = text;
  p.dataset.tone = tone;
  p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
}
function shake(t) { const b = tables[t].b; b.classList.remove("ayc-shake"); void b.offsetWidth; b.classList.add("ayc-shake"); }

async function serve(id, t) {
  drop();
  if (!playing()) return;
  served.add(id);
  const room = state.room;
  try {
    const res = await api.rpc("answer", { room_id: room.id, manche: room.manche, round: room.round, answer: { plate: id, table: t }, request_id: crypto.randomUUID() });
    feedback(res, t);
    await api.refresh();
  } catch (error) {
    served.delete(id);
    api.error(error.message);
  }
}
function feedback(res, t) {
  if (res.result === "correct") {
    popOn(t, `+${res.points}`, res.points > 35 ? "gold" : "ok");
    tables[t].b.classList.remove("ayc-yum"); void tables[t].b.offsetWidth; tables[t].b.classList.add("ayc-yum");
    SFX.ok(res.streak);
    vibrate(20);
  } else if (res.result === "wrong") {
    popOn(t, `Ordine sbagliato ${res.points ? `−${-res.points}` : ""}`.trim(), "bad");
    shake(t);
    SFX.bad();
    vibrate([40, 60, 40]);
  } else if (res.result === "gold") {
    gold = { table: t, until: performance.now() + res.gold_ms };
    popOn(t, "×2 per 10 s!", "gold");
    SFX.gold();
    vibrate([20, 30, 20, 30, 60]);
  } else if (res.result === "wasabi") {
    burnUntil = performance.now() + res.burn_ms;
    SFX.fire();
    vibrate(400);
  }
  billPoints.textContent = String(res.total);
}

function renderPhone(s) {
  const k = s.sushi, m = k.mine;
  for (const id of m.served) served.add(id);
  k.tables.forEach((name, t) => setText(tables[t].name, name));
  setText(pWave, `ONDATA ${s.room.round}/${k.total}`);
  setText(billPoints, String(m.points));
  if (m.burn_ms > 0 && burnUntil < performance.now()) burnUntil = performance.now() + m.burn_ms;
  if (m.gold && !gold) gold = { table: m.gold.table, until: performance.now() + m.gold.ms };
  billText.replaceChildren("Il tuo conto", h("br"), h("b", "", m.streak >= 3 ? `serie ×${m.streak} · il prossimo vale +35` : m.streak ? `serie ×${m.streak}` : `${m.right} / 12 ordini giusti`));
  renderCover(s, k);
}

function renderCover(s, k) {
  let html = null;
  if (k.solution) {
    const card = h("div", "ayc-cover-card");
    const m = k.mine;
    card.append(h("small", "", `FINE ONDATA ${s.room.round}`), h("strong", "", `${m.points} punti`));
    const list = h("ul");
    for (const b of k.badges) list.append(h("li", "", b));
    if (!k.badges.length) list.append(h("li", "ayc-dim", `${m.right} giusti · ${m.errors} sbagliati`));
    card.append(list, h("p", "", k.best.length ? `Miglior chef: ${k.best.join(" e ")} (+75)` : "Nessun miglior chef"));
    html = card;
  } else if (s.me?.done) {
    const card = h("div", "ayc-cover-card");
    card.append(h("small", "", "CUCINA PULITA"), h("strong", "", "12 su 12!"), h("p", "", "Tutti i tavoli serviti. Aspetta gli altri chef."));
    html = card;
  }
  cover.hidden = !html;
  if (!html) return;
  drop(); // un piatto lasciato in mano non deve restare appeso sopra il riepilogo
  cover.replaceChildren(html);
}

/* ---------- Il nastro: posizione di ogni piatto dal tempo trascorso ---------- */
function setupBelt(belt, k, big) {
  belt.replaceChildren();
  const nodes = k.plates.map((p, i) => { const n = plateNode(p, i); belt.append(n); return n; });
  return { belt, nodes, big, k };
}
function drawBelt(b, elapsed) {
  const { nodes, belt, k, big } = b;
  const W = big ? 1280 : belt.clientWidth, P = big ? 96 : 72;
  const cross = k.cross_ms, gap = cross / 4.5, loop = gap * nodes.length;
  nodes.forEach((n, i) => {
    const phase = elapsed < 0 ? -1 : ((elapsed - i * gap) % loop + loop) % loop;
    const show = phase >= 0 && phase < cross && elapsed >= i * gap && (big || (!served.has(i) && held?.id !== i));
    if (!show) { if (!n.hidden) n.hidden = true; return; }
    n.hidden = false;
    n.style.transform = `translateX(${(W - phase / cross * (W + P)).toFixed(1)}px)`;
  });
}
function frame() {
  if (!state?.sushi || !rafOn) { rafOn = false; return; }
  const elapsed = running ? anchor.elapsed + (performance.now() - anchor.at) : anchor.elapsed;
  for (const b of belts) drawBelt(b, elapsed);
  phoneFrame();
  requestAnimationFrame(frame);
}
function phoneFrame() {
  if (host) return;
  const now = performance.now();
  const left = burnUntil - now;
  stage.toggleAttribute("data-burn", left > 0);
  if (left > 0) setText(burnCount, String(Math.ceil(left / 1000)));
  if (left > 0 && held) drop();
  tables.forEach((x, t) => {
    const g = gold && gold.table === t && gold.until > now;
    x.b.toggleAttribute("data-gold", !!g);
    setText(x.note, g ? `nigiri d'oro · ancora ${Math.ceil((gold.until - now) / 1000)} s` : held ? "Rilascia qui" : `${state.sushi.mine.hits[t]} ${state.sushi.mine.hits[t] === 1 ? "servito" : "serviti"}`);
  });
}

function setupRound(s) {
  roundKey = `${s.room.id}/${s.room.round}`;
  served = new Set();
  burnUntil = 0;
  gold = null;
  lastFeed = s.sushi.feed.at(-1)?.n ?? 0;
  bubbleText.textContent = "";
  introKey = "";
  hostIntro.replaceChildren();
  phoneIntro.replaceChildren();
  drop();
  belts.length = 0;
  belts.push(setupBelt(host ? hostBelt : phoneBelt, s.sushi, host));
}

window.goSushi = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  if (`${s.room.id}/${s.room.round}` !== roundKey || belts[0]?.big !== host) setupRound(s);
  stage.toggleAttribute("data-host", host);
  stage.toggleAttribute("data-paused", s.room.phase === "paused");
  stage.toggleAttribute("data-revealed", !!s.sushi.solution);
  if (host) renderHost(s); else renderPhone(s);
  if (!rafOn) { rafOn = true; requestAnimationFrame(frame); }
};

window.goSushiTick = (s, remaining, untilStart) => {
  if (!s.sushi || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const k = s.sushi, intro = !k.solution && untilStart > 0;
  running = s.room.phase === "question" && !intro;
  const elapsed = intro ? -1 : k.solution ? anchor.elapsed : s.duration_ms - remaining;
  // Ricalibra l'orologio del nastro solo se scappa di oltre 150 ms (evita scatti a ogni tick)
  const guess = anchor.elapsed + (performance.now() - anchor.at);
  if (!running || Math.abs(guess - elapsed) > 150) anchor = { elapsed, at: performance.now() };
  const shown = intro ? clock(k.solution ? 0 : s.duration_ms) : clock(k.solution ? 0 : remaining);
  setText(host ? timeNode : pTime, s.room.phase === "paused" ? "pausa" : shown);
  (host ? bar : pBar).style.transform = `scaleX(${k.solution ? 0 : intro ? 1 : remaining / s.duration_ms})`;
  stage.toggleAttribute("data-intro", intro);
  stage.toggleAttribute("data-urgent", running && remaining <= 10000);
  renderIntro(s, intro ? untilStart : 0);
  if (!host) return;
  if (running && remaining <= 10000) once(`last:${roundKey}`, () => say("Ultimi 10 secondi: servite tutto!", "", true));
};
