// Round bonus "Imprevisto" (dopo le manche 3, 6 e 9 di Cultura generale): Biscotto presenta, 4 carte da 50-200 punti.
// app.js chiama window.goBonus a ogni aggiornamento dello stato; tempi e punti decisi dal server (bonusView in server/worker-index.js).
// Il livello copre tutta la pagina finché lo stato contiene "bonus". Domande e battute: bonus/domande.json.
import { createSprite, W } from "./mascot.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const CARD_IMG = new URL("../assets/interface/bonus-biscotto.webp", import.meta.url).href;
const LETTERS = ["A", "B", "C", "D"];
const root = document.createElement("section");
root.id = "bonus";
root.hidden = true;
root.setAttribute("aria-label", "Round bonus Imprevisto");
document.body.append(root);

let s = null, b = null, api = null, host = false, offset = 0, raf = 0, key = "", timers = [], selected = null, sending = false;
let shown = { score: null, result: false };

const now = () => Date.now() + offset;
const vibrate = (p) => { try { navigator.vibrate?.(p); } catch {} };
const later = (fn, ms) => timers.push(setTimeout(fn, Math.max(0, ms)));
const pts = (n) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}`;
function h(tag, cls = "", text = "") {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== "") n.textContent = text;
  return n;
}
const $ = (sel) => root.querySelector(sel);

// In che momento siamo: intro, negozio, argomento, domanda, rivelazione carta per carta, bilancio
function scene(t) {
  if (t < b.at + b.intro_ms) return { id: "intro", ms: t - b.at, ...host ? {} : { left: b.at + b.intro_ms - t, total: b.intro_ms } };
  if (!b.ask_end || t < b.shop_end) return { id: "shop", left: Math.max(0, b.shop_end - t), total: b.shop_ms };
  if (b.reveal && !b.reveal.length) return { id: "none" };
  if (t < b.ask_start) return { id: "topic" };
  if (!b.reveal || t < b.ask_end) return { id: "ask", left: Math.max(0, Math.min(b.ask_end, b.ask_start + b.ask_ms) - t), total: b.ask_ms };
  const i = Math.floor((t - b.ask_end) / b.card_ms);
  if (i < b.reveal.length) return { id: "reveal", i, half: (t - b.ask_end) % b.card_ms >= b.card_ms / 2 ? "a" : "q" };
  return { id: "final" };
}

/* ---------- Biscotto presentatore (solo maxischermo, pose già esistenti) ---------- */
const mascot = { sprite: null, pose: "idle", until: 0, el: null, bubble: null, live: null, typing: 0, hold: 0 };
function buildMascot(fall) {
  mascot.sprite = createSprite("biscotto");
  const scale = Math.max(3, Math.min(6, Math.floor(innerHeight / 200)));
  mascot.sprite.canvas.style.width = `${W * scale}px`;
  const wrap = h("div", "bn-host");
  const body = h("div", "bn-mascot" + (fall ? " is-falling" : ""));
  mascot.bubble = h("p", "bn-bubble");
  mascot.live = h("span", "bn-sr");
  mascot.live.setAttribute("aria-live", "polite");
  body.append(mascot.sprite.canvas);
  wrap.append(mascot.bubble, body, mascot.live);
  mascot.el = body;
  setPose(fall ? "fall" : "idle");
  if (fall) body.addEventListener("animationend", () => {
    setPose("land", 450);
    body.classList.add("is-landed");
    later(() => setPose("wave", 1300), 450);
  }, { once: true });
  return wrap;
}
const setPose = (p, ms = 0) => { mascot.pose = p; mascot.until = ms ? performance.now() + ms : 0; };
let audio = null;
function bip() {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = "square";
    o.frequency.value = 480 + Math.random() * 220;
    g.gain.setValueAtTime(.03, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .06);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + .07);
  } catch {}
}
// Fumetto: il testo scorre lettera per lettera, con un bip a ogni parola; poi resta 3 s da leggere prima del successivo
const TYPE_MS = 42, HOLD_MS = 3000;
let speech = [];
function say(text) {
  speech = [];
  speak(text);
}
function speak(text, action) {
  if (!host || !mascot.bubble || !text) return;
  clearInterval(mascot.typing);
  clearTimeout(mascot.hold);
  action?.();
  const next = () => { mascot.hold = setTimeout(() => { const item = speech.shift(); if (item) speak(...item); }, HOLD_MS); };
  mascot.live.textContent = text;
  mascot.bubble.classList.remove("is-on");
  void mascot.bubble.offsetWidth;
  mascot.bubble.classList.add("is-on");
  if (mascot.pose !== "fall") setPose("wave", 900);
  if (reduce.matches) { mascot.bubble.textContent = text; return next(); }
  let i = 0;
  mascot.bubble.textContent = "";
  mascot.typing = setInterval(() => {
    i++;
    mascot.bubble.textContent = text.slice(0, i);
    if (i === 1 || text[i - 2] === " ") bip();
    if (i >= text.length) { clearInterval(mascot.typing); next(); }
  }, TYPE_MS);
}

/* ---------- Pioggia di biscotti (canvas) ---------- */
// Solo per i premi (risposta giusta, il più veloce): niente pioggia di sottofondo
const rain = { cv: null, ctx: null, items: [], sprites: [] };
function cookie(r) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), m = r + 3;
  c.width = c.height = m * 2;
  x.fillStyle = "#b0681f"; x.beginPath(); x.arc(m, m + 1.5, r, 0, 7); x.fill();
  x.fillStyle = "#e9a94f"; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill();
  x.fillStyle = "#f7cd7c"; x.beginPath(); x.arc(m - r * .25, m - r * .3, r * .55, 0, 7); x.fill();
  x.fillStyle = "#3a1d10";
  for (const [dx, dy, k] of [[-.4, -.2, .16], [.3, -.45, .13], [.35, .25, .17], [-.15, .45, .12], [.05, 0, .1]]) {
    x.beginPath(); x.arc(m + dx * r, m + dy * r, Math.max(1.5, k * r), 0, 7); x.fill();
  }
  return c;
}
function buildRain() {
  rain.cv = h("canvas", "bn-rain");
  rain.cv.setAttribute("aria-hidden", "true");
  rain.ctx = rain.cv.getContext("2d");
  rain.sprites = [10, 15, 22, 30].map(cookie);
  rain.items = [];
  return rain.cv;
}
function drop(x, y, vy, vx = (Math.random() - .5) * 40) {
  if (reduce.matches) return;
  const sp = rain.sprites[Math.floor(Math.random() * rain.sprites.length)];
  rain.items.push({ sp, x, y, vx, vy, a: Math.random() * 6, va: (Math.random() - .5) * 3 });
}
function burst(n = 26) {
  const w = rain.cv?.width || innerWidth;
  for (let i = 0; i < n; i++) drop(w * (.3 + Math.random() * .4), -40 - Math.random() * 120, 260 + Math.random() * 320, (Math.random() - .5) * 420);
}
function rainStep(dt) {
  const { cv, ctx } = rain;
  if (!cv) return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, hh = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, hh);
  rain.items = rain.items.filter((c) => c.y < hh + 60);
  for (const c of rain.items) {
    c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
    ctx.drawImage(c.sp, -c.sp.width / 2, -c.sp.height / 2);
    ctx.restore();
  }
}

/* ---------- Pezzi comuni ---------- */
function card(cost, cls = "") {
  const c = h("div", `bn-card ${cls}`);
  c.dataset.cost = cost;
  const inner = h("div", "bn-card-in"), back = h("div", "bn-face bn-back"), front = h("div", "bn-face bn-front");
  const img = new Image();
  img.src = CARD_IMG; img.alt = ""; img.decoding = "async";
  back.append(img, h("span", "bn-price", String(cost)), h("span", "bn-pts", "punti"));
  front.append(h("span", "bn-kicker", `Carta da ${cost}`), h("strong", "bn-topic"));
  inner.append(back, front);
  c.append(inner);
  return c;
}
function timer() {
  const t = h("div", "bn-timer");
  t.append(h("i"), h("span"));
  return t;
}
function setTimer(left, total) {
  const t = $(".bn-timer");
  if (!t) return;
  const sec = Math.ceil(left / 1000), txt = `0:${String(sec).padStart(2, "0")}`;
  t.style.setProperty("--p", total ? Math.max(0, Math.min(1, left / total)) : 0);
  t.classList.toggle("is-hurry", left > 0 && sec <= 5);
  if (t.lastChild.textContent !== txt) t.lastChild.textContent = txt;
}
// Numero che scorre da un valore all'altro
function roll(node, from, to, ms = 1100) {
  if (reduce.matches || from === to) { node.textContent = String(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3;
    node.textContent = String(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function floater(parent, text, good) {
  const f = h("span", `bn-float ${good ? "good" : "bad"}`, text);
  parent.append(f);
  later(() => f.remove(), 1600);
}
function tape() {
  const t = h("header", "bn-tape");
  const run = h("div", "bn-tape-run");
  for (let i = 0; i < 6; i++) run.append(h("span", "", "IMPREVISTO"));
  t.append(run);
  return t;
}

/* ---------- Maxischermo ---------- */
function hostBuild(fall) {
  const stage = h("div", "bn-stage"), main = h("div", "bn-main"), aside = h("aside", "bn-brave");
  aside.append(h("h3", "", "I coraggiosi"), h("p", "bn-count"), h("ol"));
  const deck = h("div", "bn-deck");
  b.costs.forEach((c, i) => { const k = card(c); k.style.setProperty("--i", i); deck.append(k); });
  main.append(deck, h("div", "bn-show"));
  stage.append(buildMascot(fall), main, aside);
  root.replaceChildren(buildRain(), h("div", "bn-static"), tape(), stage, timer());
  renderBrave();
}
function renderBrave() {
  const list = $(".bn-brave ol");
  if (!list) return;
  const sc = scene(now()), asking = sc.id === "ask" || sc.id === "topic";
  for (const p of b.brave) {
    let li = [...list.children].find((n) => n.dataset.name === p.nickname);
    if (!li) {
      li = h("li");
      li.dataset.name = p.nickname;
      li.append(h("span", "bn-chip", String(p.cost)), h("span", "bn-name", p.nickname), h("span", "bn-state"));
      list.append(li);
    }
    li.classList.toggle("is-done", asking && p.answered);
    li.lastChild.textContent = asking ? (p.answered ? "Risposto" : "…") : "";
  }
  const passed = b.decided - b.brave.length;
  $(".bn-count").textContent = b.brave.length ? `${b.brave.length} in gara${passed ? ` · ${passed} ${passed === 1 ? "ha" : "hanno"} passato` : ""}` : `Hanno deciso ${b.decided} su ${b.players}`;
}
// Biscotto atterra (2 s), annuncia l'imprevisto, poi le regole una alla volta; le carte arrivano con la prima regola
function hostIntro(ms) {
  const deal = () => root.classList.add("is-dealt");
  if (ms > 2500) { deal(); return say(b.lines.regole.at(-1)); }
  const [first, ...rest] = b.lines.regole;
  later(() => {
    speech = [[first, deal], ...rest.map((line) => [line])];
    speak(b.lines.imprevisto);
  }, 2000 - ms);
}
function hostScene(sc) {
  const show = $(".bn-show"), sold = new Set(b.brave.map((p) => p.cost));
  root.dataset.scene = sc.id;
  if (sc.id === "intro") return hostIntro(sc.ms);
  root.classList.add("is-dealt");
  if (sc.id === "shop") return say(b.lines.negozio);
  root.querySelectorAll(".bn-deck .bn-card").forEach((c) => {
    c.classList.toggle("is-sold", sold.has(+c.dataset.cost));
    c.classList.toggle("is-unsold", !sold.has(+c.dataset.cost));
  });
  if (sc.id === "none") return say(b.lines.nessuno);
  if (sc.id === "topic") return say(b.lines.attesa);
  if (sc.id === "ask") return say(b.lines.domanda);
  if (sc.id === "reveal") return hostReveal(show, b.reveal[sc.i], sc.half);
  hostFinal(show);
}
function hostReveal(show, r, half) {
  root.classList.add("is-revealing");
  if (half === "q") {
    const panel = h("div", "bn-reveal");
    panel.append(h("span", "bn-chip", String(r.cost)), h("span", "bn-kicker", r.topic), h("p", "bn-q", r.text), h("p", "bn-a"), h("p", "bn-fast"));
    show.replaceChildren(panel);
    return say(r.text);
  }
  const panel = $(".bn-reveal") || (hostReveal(show, r, "q"), $(".bn-reveal"));
  panel.querySelector(".bn-a").textContent = r.answer;
  panel.classList.add("is-answered");
  say(`${b.lines.risposta} ${r.answer}!`);
  later(() => {
    const fast = panel.querySelector(".bn-fast");
    if (r.fastest) {
      fast.replaceChildren(h("span", "", "Il più veloce"), h("strong", "", r.fastest), h("em", "", `+${b.fastest_points}`));
      burst();
    } else fast.textContent = b.lines.nessuno_giusto;
    fast.classList.add("is-on");
  }, 1500);
}
function hostFinal(show) {
  root.classList.remove("is-revealing");
  const box = h("div", "bn-final"), list = h("ol");
  box.append(h("h2", "", "Il bilancio dell'imprevisto"), list);
  [...b.brave].sort((x, y) => y.gain - x.gain).forEach((p, i) => {
    const li = h("li", p.gain >= 0 ? "good" : "bad"), num = h("b", "", "0");
    li.style.setProperty("--i", i);
    li.append(h("span", "bn-chip", String(p.cost)), h("span", "bn-name", p.nickname), num);
    list.append(li);
    later(() => { roll(num, 0, p.gain, 900); later(() => (num.textContent = pts(p.gain)), 950); }, 300 + i * 160);
  });
  show.replaceChildren(box);
  say(b.lines.fine);
}

/* ---------- Telefono ---------- */
function phoneBuild() {
  const score = h("div", "bn-score");
  score.append(h("span", "", "I tuoi punti"), h("b"));
  const foot = h("footer", "bn-foot");
  root.replaceChildren(buildRain(), h("div", "bn-static"), tape(), score, h("div", "bn-main"), timer(), foot);
  shown.score = b.me?.score ?? 0;
  $(".bn-score b").textContent = String(shown.score);
}
function setScore(to, from = shown.score) {
  if (to === shown.score) return;
  const node = $(".bn-score b");
  if (from !== to && to < from) floater($(".bn-score"), pts(to - from), false);
  if (to > from) floater($(".bn-score"), pts(to - from), true);
  shown.score = to;
  roll(node, from, to);
}
function phoneIntro(main) {
  const rules = h("ul", "bn-rules");
  b.lines.regole.forEach((l, i) => { const li = h("li", "", l); li.style.setProperty("--i", i); rules.append(li); });
  const img = new Image();
  img.src = CARD_IMG; img.alt = ""; img.className = "bn-hero";
  main.append(img, h("h2", "bn-title", "Round bonus!"), rules);
}
function phoneShop(main, foot) {
  const me = b.me, grid = h("div", "bn-grid");
  b.costs.forEach((c, i) => {
    const k = card(c, c > me.score ? "is-locked" : "");
    k.style.setProperty("--i", i);
    k.setAttribute("role", "button");
    k.tabIndex = c > me.score ? -1 : 0;
    k.setAttribute("aria-label", c > me.score ? `Carta da ${c}: non hai abbastanza punti` : `Carta da ${c} punti`);
    k.addEventListener("click", () => { if (c <= me.score && !sending) { selected = selected === c ? null : c; vibrate(12); paintShop(); } });
    grid.append(k);
  });
  main.append(h("h2", "bn-title", "Scegli la tua carta"), h("p", "bn-sub", "Più costa, più è difficile. Se indovini, vale il doppio."), grid);
  const buy = h("button", "bn-btn bn-buy"), pass = h("button", "bn-btn bn-pass", "Passo, stavolta no");
  buy.type = pass.type = "button";
  buy.addEventListener("click", () => selected && send({ pick: selected }));
  pass.addEventListener("click", () => send({ pick: 0 }));
  foot.append(buy, pass);
  paintShop();
}
function paintShop() {
  root.querySelectorAll(".bn-grid .bn-card").forEach((k) => {
    k.classList.toggle("is-picked", +k.dataset.cost === selected);
    k.classList.toggle("is-dim", selected !== null && +k.dataset.cost !== selected);
  });
  const buy = $(".bn-buy");
  if (!buy) return;
  buy.hidden = !selected;
  buy.textContent = sending ? "Acquisto…" : `Compra · ${selected} punti`;
  buy.disabled = sending;
  $(".bn-pass").hidden = !!selected;
}
async function send(payload) {
  if (sending) return;
  sending = true;
  paintShop();
  vibrate(payload.pick ? [20, 30, 40] : 15);
  try {
    await api.rpc("bonus", { room_id: s.room.id, ...payload });
    await api.refresh();
  } catch (e) {
    api.error(e.message);
  } finally {
    sending = false;
    paintShop();
  }
}
function phoneMine(main, flipped) {
  const me = b.me, k = card(me.pick, "is-center" + (flipped ? " is-flipped" : ""));
  k.querySelector(".bn-topic").textContent = me.topic || "";
  main.append(k);
  return k;
}
function phoneQuestion(main) {
  const me = b.me, box = h("div", "bn-ask");
  // Orologio del telefono un filo avanti rispetto al server: si chiede di nuovo lo stato finché non arrivano le risposte
  if (!me.options) {
    later(() => api?.refresh(), 600);
    return main.append(h("p", "bn-sub", "Preparati…"));
  }
  box.append(h("span", "bn-kicker", `${me.topic} · carta da ${me.pick}`), h("p", "bn-q", me.text || ""));
  const opts = h("div", "bn-opts");
  (me.options || []).forEach((o, i) => {
    const btn = h("button", "bn-opt");
    btn.type = "button";
    btn.style.setProperty("--i", i);
    btn.append(h("span", "", LETTERS[i]), h("strong", "", o));
    btn.disabled = me.choice !== null;
    btn.classList.toggle("is-chosen", me.choice === i);
    btn.addEventListener("click", () => {
      opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
      btn.classList.add("is-chosen");
      send({ choice: i });
    });
    opts.append(btn);
  });
  box.append(opts);
  if (me.choice !== null) box.append(h("p", "bn-sub", "Risposta bloccata. Incrocia le dita!"));
  main.append(box);
}
function phoneResult(main) {
  const me = b.me, box = h("div", `bn-result ${me.ok ? "good" : "bad"}`);
  box.append(h("strong", "bn-verdict", me.ok ? "Giusta!" : "Sbagliata"), h("b", "bn-big", pts(me.gain)));
  if (me.fastest) box.append(h("p", "bn-medal", `Il più veloce! +${b.fastest_points}`));
  if (!me.ok) box.append(h("p", "bn-sub", `Era: ${me.options?.[me.correct] ?? ""}`));
  main.append(box);
  if (!shown.result) {
    shown.result = true;
    setScore(me.score, me.score - (me.back || 0));
    vibrate(me.ok ? [30, 40, 30, 40, 90] : [160]);
    if (me.ok) burst(me.fastest ? 34 : 20);
  }
}
function phoneScene(sc) {
  const main = $(".bn-main"), foot = $(".bn-foot"), me = b.me;
  main.replaceChildren();
  foot.replaceChildren();
  root.dataset.scene = sc.id;
  if (!me) return main.append(h("h2", "bn-title", "Guarda il maxischermo"));
  const mine = me.pick > 0, myTurn = mine && b.reveal ? b.reveal.findIndex((r) => r.cost === me.pick) : -1;
  if (sc.id === "intro") return phoneIntro(main);
  if (sc.id === "shop" && me.pick === null) return phoneShop(main, foot);
  if (sc.id === "none") return main.append(h("h2", "bn-title", "Nessuna carta venduta"), h("p", "bn-sub", "Si torna al quiz!"));
  if (!mine) return main.append(h("h2", "bn-title", sc.id === "final" ? "Alla prossima!" : "Hai passato"), h("p", "bn-sub", "Goditi lo spettacolo sul maxischermo."));
  if (sc.id === "shop") {
    phoneMine(main, false);
    main.append(h("p", "bn-sub", "Carta tua! Il negozio sta per chiudere…"));
    if (shown.score !== me.score) setScore(me.score, me.score + me.pick);
    return;
  }
  if (sc.id === "topic") {
    const k = phoneMine(main, false);
    requestAnimationFrame(() => requestAnimationFrame(() => k.classList.add("is-flipped")));
    vibrate(40);
    return main.append(h("p", "bn-sub", "Preparati…"));
  }
  if (sc.id === "ask") return phoneQuestion(main);
  if (sc.id === "reveal" && (sc.i < myTurn || sc.i === myTurn && sc.half === "q")) {
    return main.append(h("h2", "bn-title", "Guarda il maxischermo"), h("p", "bn-sub", sc.i === myTurn ? "Tocca alla tua carta!" : `Tra poco tocca alla carta da ${me.pick}`));
  }
  phoneResult(main);
}
// Punteggio mostrato: il premio si vede solo quando il maxischermo rivela la tua carta
function phoneScoreSync() {
  const me = b?.me;
  if (!me || host || shown.result || !$(".bn-score b")) return;
  const target = me.score - (b.reveal ? me.back || 0 : 0);
  if (shown.score !== target && root.dataset.scene !== "shop") setScore(target, target);
}

/* ---------- Ciclo ---------- */
// Le risposte arrivano dal server un attimo dopo l'inizio della domanda: quando arrivano la scena va ridisegnata
const sceneKey = (sc) => `${sc.id}/${sc.i ?? ""}/${sc.half ?? ""}/${b.me?.pick ?? "-"}/${b.me?.choice ?? "-"}/${b.me?.options ? "o" : ""}`;
function tick() {
  const sc = scene(now()), k = sceneKey(sc);
  if (k !== key) {
    key = k;
    timers.forEach(clearTimeout);
    timers = [];
    host ? hostScene(sc) : phoneScene(sc);
  }
  if (sc.left !== undefined) setTimer(sc.left, sc.total);
  root.classList.toggle("has-timer", sc.left !== undefined);
}
let last = 0;
function frame(t) {
  if (!b) return;
  const dt = last ? Math.min(t - last, 50) / 1000 : 0;
  last = t;
  tick();
  rainStep(dt);
  if (mascot.sprite && host) {
    if (mascot.until && t > mascot.until) setPose("idle");
    mascot.sprite.draw({ state: mascot.pose, time: reduce.matches ? 0 : t / 1000, blink: t % 3700 < 140 });
  }
  raf = requestAnimationFrame(frame);
}
function open() {
  cancelAnimationFrame(raf);
  timers.forEach(clearTimeout);
  timers = [];
  key = "";
  selected = null;
  shown = { score: null, result: false };
  const fresh = now() - b.at < 1500;
  root.className = host ? "is-host" : "is-phone";
  root.hidden = false;
  document.body.classList.add("bonus-on");
  host ? hostBuild(fresh && !reduce.matches) : phoneBuild();
  if (fresh && !reduce.matches) {
    root.classList.add("is-glitch");
    document.body.classList.add("bn-shake");
    vibrate([70, 40, 70, 40, 140]);
    setTimeout(() => { root.classList.remove("is-glitch"); document.body.classList.remove("bn-shake"); }, 1500);
  }
  last = 0;
  raf = requestAnimationFrame(frame);
}
function close() {
  if (!b) return;
  b = null;
  cancelAnimationFrame(raf);
  timers.forEach(clearTimeout);
  timers = [];
  clearInterval(mascot.typing);
  clearTimeout(mascot.hold);
  speech = [];
  mascot.sprite = null;
  document.body.classList.remove("bonus-on", "bn-shake");
  root.classList.add("is-out");
  setTimeout(() => { if (!b) { root.hidden = true; root.replaceChildren(); } }, 600);
}
window.goBonus = (snap, isHost, tools) => {
  api = tools;
  host = !!isHost;
  const nb = snap?.bonus;
  if (!nb) return close();
  offset = nb.server_now - Date.now();
  const fresh = !b || nb.at !== b.at;
  s = snap;
  b = nb;
  if (fresh) return open();
  if (host) renderBrave();
  else {
    phoneScoreSync();
    if (root.dataset.scene === "ask" && b.me?.pick > 0 && !b.me.options) later(() => api?.refresh(), 600);
  }
};
