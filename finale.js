// Gran finale di Cultura generale: Biscotto presenta la classifica come uno show del sabato sera, poi sondaggio.
// app.js chiama window.goFinale a ogni aggiornamento quando la partita è finita (null quando non lo è).
// Una sola timeline calcolata da room.finished_at con l'orologio del server: maxischermo e telefoni rivelano
// insieme e un ricaricamento riprende dal punto giusto. Nessuna posizione appare prima di essere annunciata.
import { createSprite, W } from "./mascot.js";
import { avatarImg, loadSelfies } from "./avatar.js";
import { h, reduce, vibrateIfActive as vibrate } from "./round-kit.js";

const IDS = ["population", "chronology", "puzzle", "meadow", "vault", "identikit", "sushi", "flashback", "punti", "cartolina", "music"];
const NAMES = ["Popolazione", "Cronologia", "Il Museo", "Prato fiorito", "Per un pelo", "Identikit", "All you can quiz", "Flashback", "Punti di vista", "Cartolina dal passato", "Moooseca!"];
const MANCHE_TITLE = ["Anagrafe vivente", "Macchina del tempo", "Incastro perfetto", "Artificiere del prato", "Precisione al millimetro", "Paparazzo d'oro", "Chef stellato", "Archivio ambulante", "Occhio panoramico", "GPS umano", "Orecchio d'oro"];

/* ---------- Battute di Biscotto (scelte con un seme dalla stanza: tutti gli schermi dicono la stessa) ---------- */
const L = {
  intro: ["Signore e signori, buonasera! È il momento della verità: la classifica finale!", "Luci, camera, biscotti! Le buste sono sigillate... e a me tremano le mani!", "Silenzio in sala! Allacciate le cinture: si svela la classifica!", "Benvenuti alla serata più attesa dell'anno! Partiamo dal fondo..."],
  introSmall: ["Pochi ma buonissimi: si va dritti al podio!", "Squadra piccola, sfida enorme: tutti sul podio, signori!", "Niente giri di parole stasera: andiamo subito al podio!"],
  quick: ["{pos} posto: {name}! {title}!", "Al {pos} posto... {name}! {title}!", "Ecco {name}, {pos}! {title}, mica male!", "{name} si prende il {pos} posto: {title}!"],
  quickTie: ["Ex aequo al {pos} posto: {names}!", "Pari merito, {pos} posto: {names}!"],
  quickMany: ["Ecco {names}! Applausi!", "Avanti i prossimi: {names}!", "Un bell'applauso per {names}!"],
  closePre: ["Ci siamo quasi... per un pelo fuori dal podio...", "Attenzione, adesso fa male: per un pelo!", "Questo posto scotta più di un biscotto nel forno..."],
  closePost: ["{pos} posto: {name}! {title}: il podio era a un passo!", "{name}, {pos}! {title}. Così vicino che il podio ti ha salutato!", "Per un pelo: {name}! {title}, partita da professionista!"],
  closeTie: ["Ex aequo! {names}: {pos} posto insieme, per un pelo!", "Per un pelo e pure in coppia: {names}, {pos} posto!"],
  drum: ["E ora... il momento che aspettavate tutti: il podio!", "Rullo di tamburi... saliamo sul podio!", "Spegnete le luci: entrano i migliori della serata!"],
  pre3: ["Medaglia di bronzo... chi sarà?", "Al terzo gradino del podio... rullo di tamburi!", "Il terzo posto va a..."],
  pre2: ["Medaglia d'argento... a un soffio dalla vittoria...", "Secondo posto... il primo dei grandissimi!", "L'argento di stasera va a..."],
  pre1: ["E il vincitore della serata è...", "Il trono di Biscotto va a...", "Rullo di tamburi lunghissimo... primo posto per..."],
  post3: ["{name}! {title}! Bronzo meritatissimo!", "Terzo posto per {name}! {title}, che classe!"],
  post2: ["{name}! Argento vivo! {title}!", "Secondo posto: {name}! {title}: applausi!"],
  post1: ["{name}! {title}! Il trono è tuo: applausi a scena aperta!", "{name}! Vittoria! {title}: stasera hai dominato!", "{name}!!! {title}! Campioni del quiz, inchinatevi!"],
  tie: ["Ex aequo! {names}: pari merito al {pos} posto!", "Incredibile, ex aequo! {pos} posto per {names}!"],
  tie1: ["Ex aequo! Il trono è condiviso: {names}!", "Incredibile, ex aequo! Il trono va a {names}!"],
  outro: ["Complimenti a tutti, siete stati fantastici! Compilate il sondaggio sul telefono!", "Che serata! Bravi tutti, nessuno escluso. Ora ditemi la vostra: sondaggio sul telefono!", "Applausi per tutti voi! E prima di andare: un minuto per il sondaggio sul telefono!"],
  end: ["Grazie a tutti e alla prossima puntata!", "È stato un onore presentarvi. Alla prossima sfida!"],
};

let root = null, st = null, timer = 0, raf = 0, confettiHome = null;
const now = () => Date.now() + st.offset;
// Il browser rifiuta (e segnala in console) la vibrazione prima di un tocco reale sulla pagina
const ms = (v) => typeof v === "number" ? v : new Date(v).getTime();
function hash(s) {
  let x = 2166136261;
  for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  return x >>> 0;
}
const pick = (k, arr) => arr[hash(`${st.roomId}:${k}`) % arr.length];
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
const list = (a) => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} e ${a.at(-1)}`;

/* ---------- Dati: manche giocate, titoli personali, scaletta ---------- */
function played(room) {
  const ids = room.manche_played?.length ? room.manche_played.map((m) => m.id) : IDS.slice(0, room.manche_total || 0);
  return ids.map((id) => IDS.indexOf(id)).filter((i) => i >= 0).map((i) => ({ id: IDS[i], n: i + 1, name: NAMES[i] }));
}
// Titolo per tutti, ultimo compreso: record di manche, poi rimonta, partenza a razzo, simpatia, regolarità, specialità
function titles(players, ms_) {
  const sc = (p, m) => p.manche_scores?.[m.n] || 0;
  const out = new Map(), give = (p, name, why) => out.has(p.user_id) || out.set(p.user_id, { name, why });
  const best = new Map();
  for (const m of ms_) {
    const v = players.map((p) => sc(p, m)).sort((a, b) => b - a), top = v[0];
    const winners = players.filter((p) => sc(p, m) === top);
    if (!top || winners.length > 2) continue;
    const margin = (top - (v.find((x) => x < top) ?? 0)) / top;
    for (const p of winners) if (!best.has(p.user_id) || best.get(p.user_id).margin < margin) best.set(p.user_id, { m, margin });
  }
  for (const p of players) { const b = best.get(p.user_id); if (b) give(p, MANCHE_TITLE[b.m.n - 1], `record in ${b.m.name}`); }
  const rankAfter = (k) => { const sum = (p) => ms_.slice(0, k).reduce((s, m) => s + sc(p, m), 0); return (p) => 1 + players.filter((q) => sum(q) > sum(p)).length; };
  if (ms_.length > 1) {
    const mid = rankAfter(Math.floor(ms_.length / 2));
    for (const p of players) if (mid(p) - p.rank >= 2) give(p, "Rimonta da film", `dal ${mid(p)}° al ${p.rank}° posto`);
    const first = rankAfter(1);
    for (const p of players) if (first(p) === 1 && sc(p, ms_[0]) > 0 && p.rank > 2) give(p, "Partenza a razzo", "in testa dopo la prima manche");
  }
  const last = Math.max(...players.map((p) => p.rank));
  for (const p of players) if (p.rank === last && last > 1) give(p, "Premio simpatia", "il sorriso più bello della serata");
  for (const p of players) if (ms_.length > 2 && ms_.every((m) => sc(p, m) > 0)) give(p, "Regolarità svizzera", "punti in ogni manche");
  for (const p of players) {
    const m = [...ms_].sort((a, b) => sc(p, b) - sc(p, a))[0];
    if (m && sc(p, m) > 0) give(p, `Specialista di ${m.name}`, "il suo pezzo forte");
    give(p, "Spirito olimpico", "l'importante è partecipare");
  }
  return out;
}
function groupsOf(players) {
  const g = [];
  for (const p of players) g.at(-1)?.rank === p.rank ? g.at(-1).players.push(p) : g.push({ rank: p.rank, players: [p] });
  return g;
}
// Dall'ultimo al 6° veloce (a gruppi di 3 oltre i 10 giocatori), 5° e 4° "per un pelo", poi podio con rullo di tamburi
function schedule(groups, n) {
  const steps = [];
  let t = 0;
  const add = (kind, dur, gs = [], revealAt = 0) => { steps.push({ kind, at: t, dur, groups: gs, revealAt }); t += dur; };
  add(n > 3 ? "intro" : "introSmall", n > 3 ? 5500 : 4500);
  const rev = [...groups].reverse();
  let chunk = [];
  const size = () => chunk.reduce((s, g) => s + g.players.length, 0);
  const flush = () => { if (chunk.length) add("quick", size() > 1 ? 2800 : 1800, chunk); chunk = []; };
  for (const g of rev.filter((g) => g.rank >= 6)) {
    if (n > 10 && chunk.length && size() + g.players.length > 3) flush();
    chunk.push(g);
    if (n <= 10) flush();
  }
  flush();
  for (const g of rev.filter((g) => g.rank === 4 || g.rank === 5)) add("close", 5200, [g], 2000);
  if (n > 3) add("drum", 3500);
  for (const g of rev.filter((g) => g.rank <= 3)) add("podium", 8000, [g], 3200);
  add("outro", 7000);
  return { steps, total: t };
}
function lineFor(step, i, after) {
  const g = step.groups, all = g.flatMap((x) => x.players), p = all[0];
  const o = { pos: g[0] ? `${g[0].rank}°` : "", name: p?.nickname, title: p && st.titles.get(p.user_id).name, names: list(all.map((q) => q.nickname)) };
  const tie = all.length > 1;
  let key = step.kind;
  if (key === "quick") key = !tie ? "quick" : g.length === 1 ? "quickTie" : "quickMany";
  else if (key === "close") key = !after ? "closePre" : tie ? "closeTie" : "closePost";
  else if (key === "podium") key = !after ? `pre${g[0].rank}` : tie ? (g[0].rank === 1 ? "tie1" : "tie") : `post${g[0].rank}`;
  return fill(pick(`${i}:${key}`, L[key]), o);
}

/* ---------- Suoni (WebAudio, niente file) ---------- */
let ac = null;
function audio() {
  try { ac ??= (window.bqAC ||= new AudioContext()); if (ac.state === "suspended") ac.resume(); return ac; } catch { return null; }
}
function tone(freq, dur, { type = "square", vol = .04, at = 0, to } = {}) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + .02);
}
function noise(dur, { vol = .05, at = 0, hp = 800 } = {}) {
  const a = audio();
  if (!a) return;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + at;
  s.buffer = buf;
  f.type = "highpass";
  f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(f).connect(g).connect(a.destination);
  s.start(t0);
}
const SFX = {
  blip: () => tone(480 + Math.random() * 220, .06, { vol: .03 }),
  whoosh: () => tone(260, .22, { type: "sine", vol: .06, to: 1100 }),
  ding: () => { tone(880, .5, { type: "triangle", vol: .07 }); tone(1320, .6, { type: "triangle", vol: .04, at: .08 }); },
  drum: (sec) => { const n = Math.round(sec * 20); for (let i = 0; i < n; i++) noise(.05, { vol: .015 + .05 * i / n, at: i / 20, hp: 250 }); },
  crash: () => noise(1.4, { vol: .12, hp: 3000 }),
  pop: () => noise(.25, { vol: .05, hp: 1500 }),
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? .7 : .16, { type: "triangle", vol: .07, at: i * .13 })),
  clack: () => { noise(.06, { vol: .08, hp: 1800 }); tone(140, .08, { vol: .05 }); },
  kaching: () => { [1568, 2093, 2637].forEach((f, i) => tone(f, .35, { type: "triangle", vol: .05, at: i * .06 })); noise(.3, { vol: .04, hp: 5000, at: .05 }); },
};

/* ---------- Effetti: coriandoli (#confetti di app.css), fuochi d'artificio in pixel ---------- */
function confetti() {
  const c = document.getElementById("confetti");
  if (reduce.matches || !c) return;
  if (c.parentNode !== root) { confettiHome = c.parentNode; root.append(c); }
  c.hidden = false;
  c.replaceChildren(...Array.from({ length: 70 }, (_, i) => {
    const s = h("span");
    for (const [k, v] of [["--x", `${Math.round(Math.random() * 100)}%`], ["--d", `${(Math.random() * 1.2).toFixed(2)}s`], ["--t", `${(2.4 + Math.random() * 1.8).toFixed(2)}s`], ["--r", `${Math.round(Math.random() * 720 - 360)}deg`], ["--s", (.6 + Math.random() * .8).toFixed(2)]]) s.style.setProperty(k, v);
    s.dataset.tone = String(i % 3);
    return s;
  }));
}
function fireworks(dur = 3600, coins = false) {
  if (reduce.matches || !st) return;
  const cv = st.dom.fw, x = cv.getContext("2d"), end = performance.now() + dur, parts = [];
  const colors = ["#e8cb77", "#ef7474", "#52cc8d", "#7fb8ff", "#fff4dc"];
  cv.width = innerWidth;
  cv.height = innerHeight;
  let next = 0;
  const burst = () => {
    const cx = cv.width * (.15 + Math.random() * .7), cy = cv.height * (.12 + Math.random() * .35), col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, v = 2 + Math.random() * 3.5; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col }); }
    if (st?.host) SFX.pop();
  };
  const frame = (t) => {
    if (t < end && t > next) { burst(); next = t + 420; }
    if (coins && t < end) for (let i = 0; i < 2; i++) parts.push({ x: Math.random() * cv.width, y: -20, vx: 0, vy: 3 + Math.random() * 3, life: 3, coin: Math.random() * 6 });
    x.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += .06; p.vx *= .985; p.life -= .013;
      if (p.coin !== undefined) { coin(x, p); if (p.y > cv.height) p.life = 0; continue; }
      x.globalAlpha = Math.max(0, p.life);
      x.fillStyle = p.col;
      x.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    if (parts.length || t < end) requestAnimationFrame(frame);
    else x.clearRect(0, 0, cv.width, cv.height);
  };
  requestAnimationFrame(frame);
}

// moneta che gira su se stessa mentre cade (larghezza = coseno della rotazione)
function coin(x, p) {
  p.coin += .15;
  const w = Math.max(1.5, Math.abs(Math.cos(p.coin)) * 11);
  x.globalAlpha = 1;
  x.fillStyle = "#b8862f";
  x.beginPath(); x.ellipse(p.x, p.y + 2, w, 11, 0, 0, 6.283); x.fill();
  x.fillStyle = "#ffd75e";
  x.beginPath(); x.ellipse(p.x, p.y, w, 11, 0, 0, 6.283); x.fill();
}

/* ---------- Slot machine: 3 rulli e il display delle vincite al neon ---------- */
const TIER = { 1: "Jackpot", 2: "Mega Win", 3: "Big Win" };
const SUITS = ["♠", "♥", "♦", "♣"];
function neon(text, cls = "") {
  const el = h("strong", `fn-neon ${cls}`);
  el.setAttribute("aria-label", text);
  [...text].forEach((ch, i) => {
    const s = h("span", "", ch === " " ? "\u00a0" : ch);
    s.style.setProperty("--i", i);
    s.setAttribute("aria-hidden", "true");
    el.append(s);
  });
  return el;
}
const cell = (make) => { const c = h("div", "fn-cell"); const v = make(); typeof v === "string" ? c.textContent = v : c.append(v); return c; };
const avatarFace = (p) => () => avatarImg(p, "av-img fn-cell-av");
function buildSlot(cls) {
  const cab = h("div", `fn-slot ${cls}`), box = h("div", "fn-reels"), win = h("div", "fn-win");
  const reels = [0, 1, 2].map(() => { const r = h("div", "fn-reel"), strip = h("div", "fn-strip"); strip.append(cell(() => "?")); r.append(strip); box.append(r); return r; });
  cab.append(box, win);
  return { cab, reels, win };
}
function land(reel, goal) {
  const strip = reel.firstChild;
  window.gsap?.killTweensOf(strip);
  strip.replaceChildren(cell(goal));
  strip.style.transform = "";
}
// Il rullo gira da `from` a `to` (ms della timeline) e si ferma su `goal`: un ricaricamento riprende a metà giro
function spinReel(reel, pool, goal, from, to, t, onStop) {
  const g = window.gsap;
  if (t >= to) return land(reel, goal);
  if (!g || reduce.matches) return;
  const strip = reel.firstChild, n = Math.max(6, Math.round((to - from) / 80));
  strip.replaceChildren(strip.firstChild ?? cell(() => "?"), ...Array.from({ length: n }, (_, i) => cell(pool[(i * 7 + n) % pool.length])), cell(goal));
  g.killTweensOf(strip);
  g.fromTo(strip, { yPercent: 0 }, { yPercent: -100 * (n + 1) / (n + 2), duration: (to - from) / 1000, ease: "back.out(1.1)", onComplete: () => { land(reel, goal); onStop(); } })
    .seek(Math.max(0, t - from) / 1000);
}
// Maxischermo: ogni posto del podio fa girare la slot; i rulli si fermano uno dopo l'altro sul vincitore
function hostSlot(t, step) {
  const sl = st.slot, pod = st.steps.filter((s) => s.kind === "podium");
  const won = pod.filter((s) => t >= s.at + s.revealAt).at(-1);
  if (won && sl.won !== won) {
    sl.won = won;
    const g = won.groups[0];
    sl.reels.forEach((r, i) => land(r, avatarFace(g.players[i % g.players.length])));
    sl.cab.dataset.rank = String(g.rank);
    sl.cab.dataset.won = "1";
    sl.win.replaceChildren(neon(TIER[g.rank], g.rank === 1 ? "is-red" : ""), h("span", "fn-win-who", `${list(g.players.map((p) => p.nickname))} · ${g.score ?? g.players[0].score} punti`));
  }
  if (step?.kind !== "podium" || sl.spun === step || t >= step.at + step.revealAt) return;
  sl.spun = step;
  const g = step.groups[0], reveal = step.at + step.revealAt, pool = st.players.map(avatarFace);
  delete sl.cab.dataset.won;
  sl.cab.dataset.rank = String(g.rank);
  sl.win.replaceChildren(h("span", "fn-win-wait", `In palio il ${g.rank}° posto`));
  sl.reels.forEach((r, i) => spinReel(r, pool, avatarFace(g.players[i % g.players.length]), step.at + 500, reveal - (2 - i) * 450, t, SFX.clack));
}
// Telefono: la tua slot parte poco prima che Biscotto ti annunci, vibra a ogni rullo e mostra la tua vincita
function mySlot(t) {
  const sl = st.mine, p = sl && st.players.find((q) => q.user_id === st.me?.user_id);
  if (!p) return;
  const reveal = st.reveal.get(p.user_id), suit = () => p.rank <= 3 ? "★" : SUITS[p.rank % 4];
  const goals = [avatarFace(p), () => `${p.rank}°`, suit];
  if (t >= reveal) {
    if (sl.won) return;
    sl.won = true;
    sl.reels.forEach((r, i) => land(r, goals[i]));
    sl.cab.dataset.rank = String(Math.min(p.rank, 4));
    sl.cab.dataset.won = "1";
    const tt = st.titles.get(p.user_id);
    sl.win.replaceChildren(neon(TIER[p.rank] ?? "Vincita", p.rank === 1 ? "is-red" : ""), h("span", "fn-win-title", tt.name), h("span", "fn-win-why", tt.why), h("span", "fn-win-pts", `${p.rank}° posto · ${p.score} punti`));
    sl.cab.setAttribute("aria-label", `La tua slot: ${p.rank}° posto, ${tt.name}, ${p.score} punti`);
    return;
  }
  if (sl.spun || t < reveal - 2600) return;
  sl.spun = true;
  const pools = [st.players.map(avatarFace), st.players.map((q) => () => `${q.rank}°`), SUITS.map((x) => () => x)];
  sl.reels.forEach((r, i) => spinReel(r, pools[i], goals[i], reveal - 2600, reveal - (2 - i) * 400, t, () => vibrate(35)));
}

/* ---------- Costruzione della scena ---------- */
function buildHostArea() {
  const wrap = h("div", "fn-host");
  st.sprite = createSprite("biscotto");
  const scale = st.host ? Math.max(3, Math.min(6, Math.floor(innerHeight / 190))) : 2;
  st.sprite.canvas.style.width = `${W * scale}px`;
  st.dom.bubble = h("p", "fn-bubble");
  st.dom.live = h("span", "fn-sr");
  st.dom.live.setAttribute("aria-live", "polite");
  const body = h("div", "fn-mascot");
  body.append(st.sprite.canvas);
  wrap.append(st.dom.bubble, body, st.dom.live);
  return wrap;
}
function row(p) {
  const li = h("li", "fn-row");
  li.dataset.uid = p.user_id;
  if (p.user_id === st.me?.user_id) li.classList.add("is-me");
  li.append(h("span", "fn-row-pos", "?"), h("span", "fn-row-name", "???"), h("span", "fn-row-pts", ""));
  return li;
}
function buildPodium() {
  const pod = h("div", "fn-podium");
  const podGroups = st.groups.filter((g) => g.rank <= 3);
  st.dom.steps = [1, 0, 2].map((i) => {
    const s = h("div", "fn-step");
    s.dataset.place = String(i + 1);
    s.dataset.slot = String(i);
    s.append(h("div", "fn-step-who"), h("div", "fn-step-block", "?"));
    if (!podGroups[i]) s.classList.add("is-empty");
    return s;
  });
  pod.append(...st.dom.steps);
  return pod;
}
function buildMySlot() {
  st.mine = buildSlot("is-mine");
  st.mine.cab.setAttribute("aria-label", "La tua slot: gira quando Biscotto ti annuncia");
  st.mine.win.append(h("span", "fn-win-wait", "Aspetta il tuo turno…"));
  return st.mine.cab;
}
// #confetti appartiene a #results (app.js lo usa): lo riporto a casa prima di svuotare il livello
function homeConfetti() {
  const c = document.getElementById("confetti");
  if (c && confettiHome && c.parentNode === root) { c.hidden = true; confettiHome.append(c); }
}
function build() {
  homeConfetti();
  root.replaceChildren();
  root.dataset.view = st.host ? "host" : "phone";
  const top = h("header", "fn-top");
  // insegna al neon in cornice dorata: le lettere si accendono una alla volta
  const marquee = h("h2", "fn-marquee");
  marquee.setAttribute("aria-label", "Gran Finale");
  [..."Gran Finale"].forEach((ch, i) => {
    const reel = h("span", "", ch === " " ? "\u00a0" : ch);
    reel.style.setProperty("--i", i);
    reel.setAttribute("aria-hidden", "true");
    marquee.append(reel);
  });
  top.append(marquee);
  if (st.host && st.canControl) {
    st.dom.skip = h("button", "fn-skip", "Salta ⏭");
    st.dom.skip.type = "button";
    st.dom.skip.addEventListener("click", skip);
    top.append(st.dom.skip);
  }
  const stage = h("div", "fn-stage");
  st.dom.spot = h("div", "fn-spot");
  st.dom.spot.setAttribute("aria-hidden", "true");
  stage.append(st.dom.spot);
  st.dom.rows = new Map();
  const ol = h("ol", "fn-board");
  ol.setAttribute("aria-label", "Classifica");
  const boardPlayers = st.host ? st.players.filter((p) => p.rank > 3) : st.players;
  for (const p of boardPlayers) { const li = row(p); st.dom.rows.set(p.user_id, li); ol.append(li); }
  if (st.host) {
    st.slot = buildSlot("is-host");
    const wrap = h("div", "fn-podwrap");
    wrap.append(st.slot.cab, buildPodium());
    stage.append(buildHostArea(), wrap, ol);
  }
  else {
    if (st.me && st.players.some((p) => p.user_id === st.me.user_id)) stage.append(buildMySlot());
    stage.append(buildHostArea(), ol);
  }
  if (st.host && !boardPlayers.length) ol.hidden = true;
  st.dom.endbar = h("div", "fn-endbar");
  const detail = h("button", "fn-btn", "Dettaglio punti");
  detail.type = "button";
  detail.addEventListener("click", openDetails);
  const back = h("a", "fn-btn fn-btn-ghost", "Torna alla dashboard");
  back.href = document.getElementById("back")?.getAttribute("href") || "./";
  st.dom.endbar.append(detail, back);
  st.dom.fw = h("canvas", "fn-fw");
  st.dom.fw.setAttribute("aria-hidden", "true");
  root.append(top, stage, st.dom.endbar, st.dom.fw);
}

/* ---------- Rivelazioni ---------- */
function revealTimes() {
  const m = new Map();
  for (const s of st.steps) for (const g of s.groups) for (const p of g.players) m.set(p.user_id, s.at + s.revealAt);
  return m;
}
function paintRow(li, p) {
  if (li.dataset.on) return;
  li.dataset.on = "1";
  const t = st.titles.get(p.user_id);
  li.replaceChildren(h("span", "fn-row-pos", `${p.rank}°`), avatarImg(p, "av-img fn-av"), h("span", "fn-row-name", p.nickname), h("span", "fn-row-title", t.name), h("span", "fn-row-pts", `${p.score} pt`));
}
function paintStep(slot, g) {
  const s = st.dom.steps[[1, 0, 2].indexOf(slot)];
  if (s.dataset.on) return;
  s.dataset.on = "1";
  s.dataset.medal = String(g.rank);
  const who = s.firstChild;
  for (const p of g.players) {
    const b = h("div", "fn-step-name");
    b.append(avatarImg(p, "av-img fn-step-av"), h("strong", "", p.nickname), h("span", "fn-step-title", st.titles.get(p.user_id).name));
    who.append(b);
  }
  who.append(h("span", "fn-step-pts", `${g.score ?? g.players[0].score} punti`));
  if (g.players.length > 1) who.prepend(h("span", "fn-tie", "Ex aequo!"));
  s.lastChild.textContent = `${g.rank}°`;
}
function paint(t) {
  for (const p of st.players) {
    if (t < st.reveal.get(p.user_id)) continue;
    const li = st.dom.rows.get(p.user_id);
    if (li) paintRow(li, p);
  }
  if (!st.host) return;
  const pg = st.groups.filter((g) => g.rank <= 3);
  pg.forEach((g, i) => { if (t >= st.reveal.get(g.players[0].user_id)) paintStep(i, g); });
  // i posti vuoti (pari merito) spariscono solo a podio svelato, per non anticipare nulla
  st.dom.steps[0].parentNode.classList.toggle("is-done", pg.every((g) => t >= st.reveal.get(g.players[0].user_id)));
}
// Effetti solo per ciò che succede ora (non per i passi già passati dopo un ricaricamento o un "Salta")
function effects(from, t) {
  const fresh = (x) => x > from && x <= t && t - x < 1500;
  for (const s of st.steps) {
    if (st.host && fresh(s.at)) {
      if (s.kind === "podium") SFX.drum(s.revealAt / 1000);
      if (s.kind === "drum") { SFX.whoosh(); SFX.ding(); }
    }
    if (!s.groups.length || !fresh(s.at + s.revealAt)) continue;
    const rank = s.groups[0].rank, mine = s.groups.some((g) => g.players.some((p) => p.user_id === st.me?.user_id));
    if (st.host) {
      if (s.kind === "quick") SFX.whoosh();
      if (s.kind === "close") SFX.ding();
      if (s.kind === "podium") { SFX.kaching(); SFX.crash(); SFX.fanfare(); }
    }
    if (s.kind === "podium" && rank === 1) { fireworks(4200, true); confetti(); }
    else if (s.kind === "podium" && st.host) confetti();
    if (mine) {
      vibrate(rank <= 3 ? [60, 40, 60, 40, 200] : [40, 30, 90]);
      if (!st.host) { SFX.fanfare(); if (rank !== 1) confetti(); }
    }
    for (const g of s.groups) for (const p of g.players) st.dom.rows.get(p.user_id)?.classList.add("is-new");
  }
}

/* ---------- Biscotto: fumetto con macchina da scrivere, pose ---------- */
function say(text, live) {
  const b = st.dom.bubble;
  clearInterval(st.typing);
  st.dom.live.textContent = text;
  b.classList.remove("is-on");
  void b.offsetWidth;
  b.classList.add("is-on");
  if (!live || reduce.matches) { b.textContent = text; return; }
  let i = 0;
  const speed = text.length > 60 ? 26 : 34;
  b.textContent = "";
  st.typing = setInterval(() => {
    i++;
    b.textContent = text.slice(0, i);
    if (st.host && (i === 1 || text[i - 2] === " ")) SFX.blip();
    if (i >= text.length) clearInterval(st.typing);
  }, speed);
}
function stepAt(t) {
  const i = st.steps.findIndex((s) => t < s.at + s.dur);
  return i < 0 ? st.steps.length : i;
}
function tick() {
  if (!st) return;
  const t = now() - st.start, first = st.lastT === null;
  const idx = stepAt(t), step = st.steps[idx];
  paint(t);
  if (st.slot) hostSlot(t, step);
  if (st.mine) mySlot(t);
  if (!first && t > st.lastT) effects(st.lastT, t);
  const after = step && t >= step.at + step.revealAt && step.groups.length;
  const text = step ? lineFor(step, idx, after) : pick("end", L.end);
  if (text !== st.line) { st.line = text; say(text, !first && (!step || t - step.at < 2500 || after)); }
  const tense = step && (step.kind === "drum" || step.kind === "podium" && !after);
  root.dataset.kind = step?.kind ?? "end";
  root.dataset.tense = tense ? "1" : "";
  root.dataset.stage = step ? "show" : "end";
  if (st.host && step?.kind === "podium") root.dataset.spot = String(st.groups.filter((g) => g.rank <= 3).indexOf(step.groups[0]) + 1);
  else delete root.dataset.spot;
  st.pose = tense ? "walk" : !step || after && t - step.at - step.revealAt < 1800 || step.kind === "intro" || step.kind === "introSmall" || step.kind === "outro" ? "wave" : "idle";
  if (!st.host && st.me && st.fbAt !== null && t >= st.fbAt) showFeedbackCard();
  st.lastT = first ? t : Math.max(st.lastT, t); // la correzione dell'orologio può tornare indietro: niente effetti doppi
}
function loop(ts) {
  if (!st) return;
  if (st.pose === "walk") st.phase += .25;
  st.sprite?.draw({ state: st.pose, phase: st.phase, time: reduce.matches ? 0 : ts / 1000, blink: ts % 3700 < 140 });
  raf = requestAnimationFrame(loop);
}
async function skip() {
  st.dom.skip.disabled = true;
  try {
    await st.api.rpc("command", { room_id: st.roomId, revision: st.snap.room.revision, command: "skip_show" });
    await st.api.refresh();
  } catch (e) {
    st.api.error?.(e.message);
    st.dom.skip.disabled = false;
  }
}

/* ---------- Dettaglio punti (tabella per manche, dopo lo show) ---------- */
function dialog(cls, title) {
  const d = h("dialog", `fn-dialog ${cls}`);
  const head = h("div", "fn-dialog-head");
  const close = h("button", "fn-x", "✕");
  close.type = "button";
  close.setAttribute("aria-label", "Chiudi");
  close.addEventListener("click", () => d.close());
  head.append(h("h3", "", title), close);
  d.append(head);
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  return d;
}
function openDetails() {
  const d = dialog("fn-details", "Dettaglio punti");
  const wrap = h("div", "fn-table-wrap"), table = h("table", "fn-table"), head = h("tr");
  const bonus = (p) => p.score - st.played.reduce((s, m) => s + (p.manche_scores?.[m.n] || 0), 0);
  const hasBonus = st.players.some((p) => bonus(p) !== 0);
  for (const c of ["#", "Giocatore", ...st.played.map((m) => m.name), ...hasBonus ? ["Bonus"] : [], "Totale"]) { const th = h("th", "", c); th.scope = "col"; head.append(th); }
  const body = h("tbody");
  for (const p of st.players) {
    const tr = h("tr");
    if (p.user_id === st.me?.user_id) tr.setAttribute("aria-current", "true");
    const name = h("th", "", p.nickname);
    name.scope = "row";
    tr.append(h("td", "", `${p.rank}°`), name, ...st.played.map((m) => h("td", "", String(p.manche_scores?.[m.n] || 0))), ...hasBonus ? [h("td", "", String(bonus(p)))] : [], h("td", "fn-total", String(p.score)));
    body.append(tr);
  }
  const thead = h("thead");
  thead.append(head);
  table.append(thead, body);
  wrap.append(table);
  d.append(wrap);
  root.append(d);
  d.showModal();
}

/* ---------- Sondaggio (solo giocatori, sul telefono) ---------- */
const fbKey = () => `goku-feedback-${st.roomId}`;
function showFeedbackCard() {
  if (st.dom.fb) return;
  const card = h("aside", "fn-fb");
  st.dom.fb = card;
  paintFeedbackCard();
  root.append(card);
  requestAnimationFrame(() => card.classList.add("is-in"));
}
function paintFeedbackCard() {
  const card = st.dom.fb;
  if (store.get(fbKey())) {
    card.classList.add("is-done");
    card.replaceChildren(h("strong", "", "Grazie! 🍪"), h("span", "", "Biscotto ha preso nota di tutto."));
    return;
  }
  const open = h("button", "fn-fb-open");
  open.type = "button";
  open.append(h("strong", "", "Dicci la tua (1 minuto)"), h("span", "", "Com'è andata la partita?"));
  open.addEventListener("click", openFeedback);
  card.replaceChildren(open);
}
function segmented(name, options, label) {
  const g = h("div", "fn-seg");
  g.setAttribute("role", "radiogroup");
  g.setAttribute("aria-label", label);
  for (const [value, text] of options) {
    const l = h("label"), i = h("input");
    i.type = "radio";
    i.name = name;
    i.value = value;
    l.append(i, h("span", "", text));
    g.append(l);
  }
  return g;
}
function likeButtons(m) {
  const g = h("div", "fn-like");
  for (const [v, icon, label] of [[true, "👍", "Mi è piaciuta"], [false, "👎", "Non mi è piaciuta"]]) {
    const b = h("button", "", icon);
    b.type = "button";
    b.setAttribute("aria-label", `${m.name}: ${label}`);
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      const on = b.getAttribute("aria-pressed") !== "true";
      for (const x of g.children) x.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-pressed", String(on));
      g.dataset.value = on ? String(v) : "";
      vibrate(10);
    });
    g.append(b);
  }
  return g;
}
function openFeedback() {
  const d = dialog("fn-sheet", "Dicci la tua");
  const form = h("form", "fn-form");
  form.append(h("p", "fn-form-lead", "Un minuto, promesso da Biscotto. Rispondi solo a quello che vuoi."));
  for (const m of st.played) {
    const f = h("fieldset", "fn-q");
    f.dataset.id = m.id;
    const top = h("div", "fn-q-top");
    top.append(h("legend", "", m.name), likeButtons(m));
    f.append(top, h("span", "fn-q-label", "Durata"), segmented(`d-${m.id}`, [["tanto", "Tanto"], ["poco", "Poco"], ["giusto", "Il giusto"]], `${m.name}: durata`));
    form.append(f);
  }
  for (const [name, label, ph] of [["improve", "Cosa miglioreresti nel quiz?", "Es. più tempo per rispondere…"], ["propose", "Cosa proponi?", "Una manche nuova, un tema, un'idea folle…"]]) {
    const l = h("label", "fn-text");
    const ta = h("textarea");
    ta.name = name;
    ta.maxLength = 1000;
    ta.rows = 3;
    ta.placeholder = ph;
    l.append(h("span", "", label), ta);
    form.append(l);
  }
  const msg = h("p", "fn-form-msg");
  msg.setAttribute("role", "alert");
  const send = h("button", "fn-btn", "Invia");
  form.append(msg, send);
  form.addEventListener("submit", (e) => { e.preventDefault(); submitFeedback(form, msg, send, d); });
  d.append(form);
  root.append(d);
  d.showModal();
}
async function submitFeedback(form, msg, send, d) {
  const manche = {};
  for (const f of form.querySelectorAll(".fn-q")) {
    const dur = f.querySelector("input:checked")?.value, like = f.querySelector(".fn-like").dataset.value;
    if (like && !dur) { msg.textContent = `Scegli anche la durata di ${f.querySelector("legend").textContent}.`; return; }
    if (dur) manche[f.dataset.id] = { duration: dur, like: like ? like === "true" : null };
  }
  const improve = form.elements.improve.value.trim(), propose = form.elements.propose.value.trim();
  if (!Object.keys(manche).length && !improve && !propose) { msg.textContent = "Rispondi ad almeno una domanda."; return; }
  send.disabled = true;
  msg.textContent = "";
  try {
    await st.api.rpc("feedback", { room: st.roomId, manche, improve, propose });
    store.set(fbKey(), "1");
    vibrate([30, 40, 80]);
    d.close();
    paintFeedbackCard();
    confetti();
  } catch (e) {
    msg.textContent = e.message;
    send.disabled = false;
  }
}

/* ---------- Apertura e chiusura ---------- */
function open(snap, isHost, tools) {
  const room = snap.room, players = snap.players || [];
  const groups = groupsOf(players);
  st = {
    roomId: room.id, host: isHost, canControl: !!snap.can_control, me: tools?.me || null, snap, api: tools, players, groups,
    played: played(room), dom: {}, lastT: null, line: "", pose: "idle", phase: 0, typing: 0, offset: 0, start: 0, fbAt: null,
  };
  st.titles = titles(players, st.played);
  loadSelfies(tools?.rpc, room.id, players);
  Object.assign(st, schedule(groups, players.length));
  st.reveal = revealTimes();
  const firstGroup = groups[0];
  if (firstGroup) st.fbAt = st.reveal.get(firstGroup.players[0].user_id) + 5000;
  if (!root) {
    root = h("section");
    root.id = "finale";
    root.setAttribute("aria-label", "Gran finale");
    document.body.append(root);
  }
  root.hidden = false;
  document.documentElement.classList.add("finale-on");
  build();
  clearInterval(timer);
  cancelAnimationFrame(raf);
  timer = setInterval(tick, 120);
  raf = requestAnimationFrame(loop);
}
// localStorage può essere bloccato dal browser: in quel caso si va avanti senza ricordare
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};
function sync(snap) {
  st.snap = snap;
  st.offset = new Date(snap.server_now ?? Date.now()).getTime() - Date.now();
  const fin = snap.room.finished_at;
  // Senza finished_at (stanze finite prima di questa versione): parte dal primo momento in cui questo browser vede la fine
  let start = fin ? ms(fin) : Number(store.get(`goku-finale-${st.roomId}`));
  if (!start) { start = now(); store.set(`goku-finale-${st.roomId}`, String(start)); }
  st.start = start;
}
function close() {
  if (!st) return;
  clearInterval(timer);
  clearInterval(st.typing);
  cancelAnimationFrame(raf);
  st = null;
  document.documentElement.classList.remove("finale-on");
  homeConfetti();
  root.hidden = true;
  root.replaceChildren();
}
window.goFinale = (snap, isHost, tools) => {
  if (!snap || snap.room?.phase !== "finished") return close();
  if (!st || st.roomId !== snap.room.id) open(snap, !!isHost, tools);
  st.api = tools;
  sync(snap);
  tick();
};

/* ---------- Admin: risposte al sondaggio (dashboard) ---------- */
async function adminRpc(action, payload = {}) {
  const r = await fetch("/api/rpc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, payload }) });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data || data.error) throw Error(data?.error || "Servizio temporaneamente non disponibile. Riprova.");
  return data;
}
const DUR = { tanto: "Tanto", poco: "Poco", giusto: "Il giusto" };
function feedbackSummary(entries) {
  const tally = new Map();
  for (const e of entries) for (const [id, v] of Object.entries(e.manche || {})) {
    const t = tally.get(id) ?? { tanto: 0, poco: 0, giusto: 0, up: 0, down: 0 };
    if (t[v.duration] !== undefined) t[v.duration]++;
    if (v.like === true) t.up++;
    if (v.like === false) t.down++;
    tally.set(id, t);
  }
  const table = h("table", "fb-sum"), head = h("tr");
  for (const c of ["Manche", "Tanto", "Poco", "Il giusto", "👍", "👎"]) head.append(h("th", "", c));
  table.append(head);
  for (const id of IDS) {
    const t = tally.get(id);
    if (!t) continue;
    const tr = h("tr");
    tr.append(h("th", "", NAMES[IDS.indexOf(id)]), ...[t.tanto, t.poco, t.giusto, t.up, t.down].map((n) => h("td", "", String(n))));
    table.append(tr);
  }
  return table;
}
function feedbackEntry(e) {
  const card = h("article", "fb-entry");
  const when = new Date(e.created_at).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" });
  card.append(h("strong", "", `${e.nickname} · ${when}${e.room_code ? ` · stanza ${e.room_code}` : ""}`));
  const chips = h("p", "fb-chips");
  for (const [id, v] of Object.entries(e.manche || {})) chips.append(h("span", "fb-chip", `${NAMES[IDS.indexOf(id)] ?? id}: ${DUR[v.duration] ?? "?"}${v.like === true ? " 👍" : v.like === false ? " 👎" : ""}`));
  if (chips.childElementCount) card.append(chips);
  if (e.improve) card.append(h("p", "", `Migliorerei: ${e.improve}`));
  if (e.propose) card.append(h("p", "", `Propongo: ${e.propose}`));
  return card;
}
async function loadFeedback() {
  const box = document.getElementById("feedback-list"), count = document.getElementById("feedback-count");
  box.textContent = "Carico le risposte…";
  try {
    const entries = (await adminRpc("feedback_list")).feedback || [];
    count.textContent = String(entries.length);
    box.replaceChildren(...entries.length ? [feedbackSummary(entries), ...entries.map(feedbackEntry)] : [h("p", "", "Ancora nessuna risposta.")]);
  } catch (e) {
    box.textContent = e.message;
  }
}
document.getElementById("feedback-drop")?.addEventListener("toggle", (e) => { if (e.target.open) loadFeedback(); });
