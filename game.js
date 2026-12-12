// "50 Sfumature" in solitaria (home del sito): una zona del disegno e' bianca, ricrea il colore originale.
// Tutto nel browser: i disegni e i colori giusti stanno in sfumature.json (lo scrive server/build-sfumature.py).
const el = (id) => document.getElementById(id);
const ROUNDS = 6, DURATION = 60000, INTRO = 3000, MAX = 200, BEST_KEY = "goku-sfumature-best";
const PAINTS = ["#e4572e", "#f2a541", "#f3d34a", "#5bb36a", "#2fb8a6", "#3d8fd1", "#6a5fd6", "#c64ca3"];
const NAMES = { h: "Tinta", s: "Intensità", v: "Luce" };
const game = el("game");
const bars = { h: el("bar-h"), s: el("bar-s"), v: el("bar-v") };
const mixer = el("mixer");
const vibrate = (pattern) => { try { navigator.vibrate?.(pattern); } catch {} };
const pick = (list, n) => [...list].sort(() => Math.random() - .5).slice(0, n);

// score:start (copia di shadesScore del server: server/solo-score.test.mjs controlla che restino uguali)
const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function hsvRgb({ h, s, v }) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round(v / 100 * (1 - s / 100 * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return [f(5), f(3), f(1)];
}
function rgbHsv([r, g, b]) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max * 100 : 0, v: max / 2.55 };
}
function rgbLab(rgb) {
  const [r, g, b] = rgb.map((c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const xyz = [(r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, r * 0.2126 + g * 0.7152 + b * 0.0722, (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883];
  const [x, y, z] = xyz.map((t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function ciede2000([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const p1 = a1 * (1 + G), p2 = a2 * (1 + G), c1 = Math.hypot(p1, b1), c2 = Math.hypot(p2, b2);
  const h1 = (Math.atan2(b1, p1) / rad + 360) % 360, h2 = (Math.atan2(b2, p2) / rad + 360) % 360;
  let dh = c1 * c2 ? h2 - h1 : 0;
  if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * rad), Lm = (L1 + L2) / 2, cm = (c1 + c2) / 2;
  const hm = !(c1 * c2) ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * cm, SH = 1 + 0.015 * cm * T;
  const RT = -2 * Math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt(((L2 - L1) / SL) ** 2 + ((c2 - c1) / SC) ** 2 + (dH / SH) ** 2 + RT * ((c2 - c1) / SC) * (dH / SH));
}
function shadesScore(guess, targetHex) {
  const target = hexRgb(targetHex), t = rgbHsv(target);
  const dE = ciede2000(rgbLab(hsvRgb(guess)), rgbLab(target));
  const base = 10 / (1 + (dE / 25.25) ** 1.55);
  const hueDiff = Math.min(Math.abs(guess.h - t.h), 360 - Math.abs(guess.h - t.h));
  const sat = Math.min(guess.s * guess.v, t.s * t.v) / 100;
  const recovery = (10 - base) * Math.max(0, 1 - (hueDiff / 25) ** 1.5) * Math.min(1, sat / 30) * 0.25;
  const penalty = base * Math.max(0, (hueDiff - 30) / 150) * Math.min(1, sat / 40) * 0.15;
  const score = Math.min(10, Math.max(0, base + recovery - penalty));
  return { accuracy: Math.round(score * 10), points: Math.round(score / 10 * MAX) };
}
// score:end

const hsvToHex = (c) => "#" + hsvRgb(c).map((n) => n.toString(16).padStart(2, "0")).join("");
const current = () => ({ h: +bars.h.value, s: +bars.s.value, v: +bars.v.value });

let items = [], order = [], round = 0, total = 0, results = [], startedAt = 0, timer = 0, touched = false, done = true;

// Titolo con ogni lettera di un colore diverso
for (const node of document.querySelectorAll(".rainbow")) {
  node.setAttribute("aria-label", node.textContent);
  node.replaceChildren(...[...node.textContent].map((ch, i) => {
    const span = document.createElement("span");
    span.textContent = ch === " " ? " " : ch;
    span.setAttribute("aria-hidden", "true");
    if (ch.trim()) span.style.cssText = `color:${PAINTS[i % PAINTS.length]};--i:${i}`;
    return span;
  }));
}

function show(screen) {
  for (const id of ["home", "game", "final"]) el(id).hidden = id !== screen;
  document.body.dataset.screen = screen;
}

function paintBars() {
  const c = current();
  const set = (k, v) => game.style.setProperty(k, v);
  set("--pick", hsvToHex(c));
  set("--pick-full", hsvToHex({ h: c.h, s: 100, v: c.v }));
  set("--pick-bright", hsvToHex({ h: c.h, s: c.s, v: 100 }));
  set("--pick-gray", hsvToHex({ h: c.h, s: 0, v: c.v }));
  set("--pick-h", c.h / 359);
  set("--pick-s", c.s / 100);
  set("--pick-v", c.v / 100);
  // La striscia Tinta mostra le tinte con l'Intensità e la Luce scelte (mai del tutto spenta, per orientarsi)
  const hue = (h) => hsvToHex({ h, s: Math.max(c.s, 35), v: Math.max(c.v, 40) });
  set("--hues", `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 359].map(hue).join(", ")})`);
  set("--hue-end", hue(0));
  for (const k of "hsv") {
    const text = `${c[k]}${k === "h" ? "°" : "%"}`;
    bars[k].setAttribute("aria-valuetext", `${NAMES[k]} ${text}`);
    el(`val-${k}`).textContent = text;
  }
}

// Ogni partita: 2 disegni per categoria (loghi, cartoni, bandiere), in ordine sparso
function draw() {
  const cats = [...new Set(items.map((x) => x.category))];
  const per = ROUNDS / cats.length;
  const ok = Number.isInteger(per) && cats.every((c) => items.filter((x) => x.category === c).length >= per);
  return pick(ok ? cats.flatMap((c) => pick(items.filter((x) => x.category === c), per)) : items, ROUNDS);
}

function startGame() {
  order = draw();
  round = 0;
  total = 0;
  results = [];
  el("g-score").textContent = "0";
  show("game");
  nextRound();
}

function nextRound() {
  const x = order[round];
  round += 1;
  el("g-round").textContent = `${round}/${ROUNDS}`;
  game.style.setProperty("--ratio", x.ratio);
  el("g-img").src = x.image;
  el("g-img").alt = `${x.name}: ${x.part} da colorare`;
  el("g-fill").style.maskImage = el("g-fill").style.webkitMaskImage = `url("${x.mask}")`;
  el("g-category").textContent = x.category;
  el("g-name").textContent = x.name;
  el("g-part").textContent = `Colora ${x.part}`;
  el("g-result").textContent = el("g-hint").textContent = "";
  // Si parte da un colore a caso: nessun vantaggio per chi non tocca nulla
  bars.h.value = Math.floor(Math.random() * 360);
  bars.s.value = 35 + Math.floor(Math.random() * 50);
  bars.v.value = 35 + Math.floor(Math.random() * 50);
  touched = false;
  done = false;
  paintBars();
  game.dataset.phase = "question";
  el("send").hidden = false;
  el("next").hidden = true;
  startedAt = performance.now() + INTRO;
  clearInterval(timer);
  timer = setInterval(tick, 100);
  tick();
}

function tick() {
  const now = performance.now();
  const intro = now < startedAt;
  const remaining = Math.max(0, DURATION - (now - startedAt));
  const seconds = Math.ceil((intro ? startedAt - now : remaining) / 1000);
  game.toggleAttribute("data-intro", intro);
  game.toggleAttribute("data-urgent", !intro && seconds <= 10);
  el("g-seconds").textContent = String(seconds).padStart(2, "0");
  const count = intro ? String(seconds) : "";
  if (el("g-count").textContent !== count) {
    el("g-count").textContent = count;
    if (count) vibrate(15);
  }
  el("g-phase").textContent = intro ? "Prepara i pennelli…" : "Ricrea il colore originale";
  el("g-progress").firstElementChild.style.transform = `scaleX(${intro ? 1 : remaining / DURATION})`;
  setEnabled(!intro);
  if (!intro && remaining <= 0) finishRound();
}

function setEnabled(on) {
  for (const bar of Object.values(bars)) bar.disabled = !on;
  mixer.toggleAttribute("data-disabled", !on);
  el("send").disabled = !on;
}

// Consiglio sul colore consegnato, rispetto all'originale (stesso testo della manche multiplayer)
function hint(mine, target) {
  const a = rgbHsv(hexRgb(mine)), b = rgbHsv(hexRgb(target));
  const hue = Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h));
  if (hue >= 25 && a.s >= 15 && b.s >= 15) return "Tinta sbagliata: il colore era in un altro punto della striscia Tinta.";
  if (Math.abs(a.v - b.v) >= 8) return a.v > b.v ? "Un po' troppo chiaro: serviva meno Luce." : "Un po' troppo scuro: serviva più Luce.";
  if (Math.abs(a.s - b.s) >= 8) return a.s > b.s ? "Troppo acceso: serviva meno Intensità." : "Troppo spento: serviva più Intensità.";
  if (hue >= 8) return "Luce e Intensità giuste: ritocca appena la Tinta.";
  return "Occhio da pittore!";
}

const stars = (acc) => acc >= 90 ? 3 : acc >= 75 ? 2 : acc >= 50 ? 1 : 0;

function finishRound() {
  if (done) return;
  done = true;
  clearInterval(timer);
  setEnabled(false);
  const x = order[round - 1];
  // Tempo scaduto senza toccare i cursori: niente punti (come nel multiplayer)
  const mine = touched ? hsvToHex(current()) : null;
  const { accuracy, points } = mine ? shadesScore(current(), x.color) : { accuracy: 0, points: 0 };
  results.push({ ...x, mine, accuracy, points });
  game.dataset.phase = "reveal";
  game.removeAttribute("data-urgent");
  game.style.setProperty("--answer", x.color);
  game.style.setProperty("--mine", mine || "transparent");
  el("g-mine").toggleAttribute("data-empty", !mine);
  el("g-hex").textContent = x.color.toUpperCase();
  el("g-mine-hex").textContent = mine ? mine.toUpperCase() : "";
  el("g-phase").textContent = "Ecco il colore giusto";
  const s = stars(accuracy);
  // Stelle disegnate una per una (piene e vuote), poi precisione e punti
  const starRow = document.createElement("span");
  starRow.className = "stars";
  starRow.setAttribute("aria-label", `${s} stelle su 3`);
  starRow.append(...[0, 1, 2].map((i) => { const b = document.createElement("i"); if (i < s) b.dataset.on = ""; b.style.setProperty("--i", i); return b; }));
  el("g-result").replaceChildren(...(mine ? [starRow, `Precisione ${accuracy}% · +${points}`] : ["Tempo scaduto · 0 punti"]));
  el("g-hint").textContent = mine ? hint(mine, x.color) : "La prossima volta premi Consegna prima dello scadere.";
  el("g-result").dataset.stars = s;
  addPoints(points);
  vibrate(s === 3 ? [40, 60, 140] : s ? 40 : [20, 40, 20]);
  if (s === 3) setTimeout(() => confetti([x.color, mine]), 700);
  el("send").hidden = true;
  el("next").hidden = false;
  el("next").textContent = round < ROUNDS ? "Prossimo disegno" : "Vedi il risultato";
  setTimeout(() => el("next").focus({ preventScroll: true }), 50);
}

// Punteggio che sale a scatti, con il "+N" che vola via
function addPoints(points) {
  const from = total;
  total += points;
  if (!points) return;
  const pop = el("g-pop");
  pop.textContent = `+${points}`;
  pop.classList.remove("go");
  void pop.offsetWidth;
  pop.classList.add("go");
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 900);
    el("g-score").textContent = Math.round(from + points * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const TITLES = [
  [1080, "Maestro del colore", "🎨"],
  [900, "Occhio da pittore", "🖌️"],
  [700, "Pennello sicuro", "✏️"],
  [450, "Apprendista colorista", "🖍️"],
  [0, "Daltonico in incognito", "🙈"],
];

function finishGame() {
  show("final");
  const [, title, icon] = TITLES.find(([min]) => total >= min);
  el("f-badge").textContent = icon;
  el("f-title").textContent = title;
  const best = +localStorage.getItem(BEST_KEY) || 0;
  const record = total > best;
  if (record) localStorage.setItem(BEST_KEY, total);
  el("f-record").hidden = !record;
  el("f-palette").replaceChildren(...results.map((r, i) => {
    const li = document.createElement("li");
    li.style.setProperty("--i", i);
    li.style.setProperty("--a", r.color);
    li.style.setProperty("--m", r.mine || "transparent");
    if (!r.mine) li.dataset.empty = "";
    const name = document.createElement("span");
    name.textContent = r.name;
    const pts = document.createElement("b");
    pts.textContent = `${r.accuracy}%`;
    li.append(document.createElement("i"), name, pts);
    return li;
  }));
  // Il totale conta da 0 al punteggio finale
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 1400);
    el("f-score").textContent = Math.round(total * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  vibrate(record ? [60, 80, 60, 80, 200] : 60);
  if (record || total >= 900) setTimeout(() => confetti(results.map((r) => r.color)), 500);
}

// Coriandoli fatti di gocce di colore
function confetti(colors) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = el("confetti"), ctx = canvas.getContext("2d");
  const dpr = devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.scale(dpr, dpr);
  const palette = [...colors.filter(Boolean), ...PAINTS];
  const drops = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2, y: innerHeight * .45,
    vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 10,
    r: 4 + Math.random() * 6, c: palette[Math.floor(Math.random() * palette.length)],
  }));
  const t0 = performance.now();
  const frame = (t) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const d of drops) {
      d.vy += .45; d.x += d.vx; d.y += d.vy; d.vx *= .99;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r, d.r * 1.25, Math.atan2(d.vy, d.vx), 0, Math.PI * 2);
      ctx.fill();
    }
    if (t - t0 < 2400) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, innerWidth, innerHeight);
  };
  requestAnimationFrame(frame);
}

// Cursori trascinabili col dito: ognuno pilota la sua barra nascosta (che resta per tastiera e lettori di schermo)
const clamp01 = (n) => Math.min(1, Math.max(0, n));
for (const track of mixer.querySelectorAll(".track")) {
  const bar = bars[track.parentElement.dataset.bar];
  const at = (event) => {
    const r = track.getBoundingClientRect(), inset = r.height / 2;
    const value = Math.round(clamp01((event.clientX - r.left - inset) / (r.width - 2 * inset)) * +bar.max);
    if (+bar.value !== value) {
      // Piccolo scatto sotto il dito ogni dodicesimo di striscia: si sente quanto ci si sposta
      if (Math.floor(value / (+bar.max / 12)) !== Math.floor(+bar.value / (+bar.max / 12))) vibrate(4);
      bar.value = value;
      paintBars();
    }
    touched = true;
  };
  track.addEventListener("pointerdown", (event) => {
    if (mixer.hasAttribute("data-disabled")) return;
    event.preventDefault();
    track.setPointerCapture(event.pointerId);
    track.setAttribute("data-drag", "");
    at(event);
  });
  track.addEventListener("pointermove", (event) => { if (track.hasPointerCapture(event.pointerId)) at(event); });
  const end = () => { if (track.hasAttribute("data-drag")) { track.removeAttribute("data-drag"); vibrate(8); } };
  track.addEventListener("pointerup", end);
  track.addEventListener("pointercancel", end);
}
for (const bar of Object.values(bars)) bar.addEventListener("input", () => { touched = true; paintBars(); });

el("send").addEventListener("click", () => { touched = true; vibrate([30, 40, 30]); finishRound(); });
el("next").addEventListener("click", () => (round < ROUNDS ? nextRound() : finishGame()));
el("start").addEventListener("click", startGame);
el("replay").addEventListener("click", startGame);

const best = +localStorage.getItem(BEST_KEY) || 0;
if (best) {
  el("best").hidden = false;
  el("best").textContent = `Il tuo record: ${best} punti`;
}

fetch("sfumature.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((data) => {
    items = data;
    el("start").disabled = false;
    el("start").textContent = "Gioca";
  })
  .catch(() => { el("start").textContent = "Errore di caricamento: ricarica la pagina"; });
