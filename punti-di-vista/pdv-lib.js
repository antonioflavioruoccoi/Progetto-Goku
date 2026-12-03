/* Punti di vista: calcoli e disegno del palco, comuni alla prova locale (pdv.js) e alla manche 9 di Cultura generale (punti.js). */
(() => {
const SPAN = Math.log(64);

function scoreFor(guess, truth) {
  const delta = Math.abs(guess - truth) / truth;
  const bonus = delta <= 0.01;
  const pts = (delta >= 0.5 ? 0 : Math.round(200 * (1 - delta / 0.5))) + (bonus ? 50 : 0);
  const tier = bonus ? "Millimetrico!" : delta <= 0.1 ? "Occhio clinico" : delta <= 0.25 ? "Ci sei quasi" : delta < 0.5 ? "Di misura" : "Fuori scala";
  return { delta, pts, bonus, tier };
}

// Cursore logaritmico da 1/8 a 8 volte, con la misura vera in un punto a caso (mai al centro esatto né all'inizio)
function makeRange(truth, rnd = Math.random) {
  const u = 0.2 + rnd() * 0.6, min = truth * Math.exp(-u * SPAN);
  let start = 0.1 + rnd() * 0.8;
  if (Math.abs(start - u) < 0.15) start = u < 0.5 ? u + 0.3 : u - 0.3;
  return { min, max: min * Math.exp(SPAN), start };
}
const atPos = (r, p) => r.min * Math.exp(p * Math.log(r.max / r.min));
const posOf = (r, m) => Math.log(m / r.min) / Math.log(r.max / r.min);

function fmt(m) {
  const n = (v, d) => v.toLocaleString("it-IT", { maximumFractionDigits: d });
  if (m >= 1000) return `${n(m / 1000, 2)} km`;
  if (m >= 1) return `${n(m, m < 10 ? 2 : m < 100 ? 1 : 0)} m`;
  if (m >= 0.01) return `${n(m * 100, m < 0.1 ? 1 : 0)} cm`;
  return `${n(m * 1000, 1)} mm`;
}

// n paragoni a caso senza oggetti ripetuti; prima prova a evitare quelli già giocati nella sessione
function pickPairs(all, n, rnd = Math.random, played = new Set()) {
  for (let t = 0; t < 400; t++) {
    const pool = (t < 200 ? all.filter(p => !played.has(p.join())) : all).map(p => [rnd(), p]).sort((a, b) => a[0] - b[0]);
    const used = new Set(), out = [];
    for (const [, p] of pool) if (out.length < n && !p.some(k => used.has(k))) { out.push(p); p.forEach(k => used.add(k)); }
    if (out.length === n) return out;
  }
  throw new Error("Non ci sono abbastanza paragoni con oggetti tutti diversi");
}

const pure = { scoreFor, makeRange, atPos, posOf, fmt, pickPairs, SPAN };
if (typeof module !== "undefined") module.exports = pure;
if (typeof document === "undefined") return;

/* ---------- disegno ---------- */
const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text ?? "" });
let sagome = {};
const meta = k => sagome[k];

const shapes = new Map();
async function loadShape(key) {
  if (shapes.has(key)) return shapes.get(key);
  const txt = await fetch(`/punti-di-vista/sagome/${key}.svg`).then(r => r.text());
  const svg = document.importNode(new DOMParser().parseFromString(txt, "image/svg+xml").documentElement, true);
  svg.querySelectorAll('text, [id^="text"], title, desc, metadata').forEach(n => n.remove()); // scritte di scala nei file originali
  const box = el("div", "pv-measure");
  box.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;overflow:hidden";
  box.append(svg);
  document.body.append(box);
  const b = svg.getBBox(); // bordi veri del disegno: il ritaglio fa coincidere la sagoma con la misura reale
  box.remove();
  svg.setAttribute("viewBox", `${b.x} ${b.y} ${b.width} ${b.height}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  const s = { url: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}")`, aspect: b.width / b.height };
  shapes.set(key, s);
  return s;
}

const word = k => meta(k).parola || (meta(k).misura === "h" ? "altezza" : "lunghezza");

const dims = (key, m) => {
  const { aspect } = shapes.get(key);
  return meta(key).misura === "h" ? { w: m * aspect, h: m } : { w: m, h: m / aspect };
};

function niceBar(ppm, maxPx) {
  const raw = maxPx / ppm, p = 10 ** Math.floor(Math.log10(raw));
  const m = [5, 2, 1].map(k => k * p).find(v => v <= raw) || p;
  return { m, px: m * ppm };
}

function place(node, x, d, ppm) {
  node.style.cssText += `;left:${x}px;width:${Math.max(2, d.w * ppm)}px;height:${Math.max(2, d.h * ppm)}px`;
}

// Disegna riferimento e bersaglio sulla stessa scala, adattando lo zoom perché entrino entrambi
function drawStage(stage, pair, tgtM, fitAlso = [], gutter = 0) {
  const [rk, tk] = pair, W = stage.clientWidth - gutter, H = stage.clientHeight - stage.querySelector(".ground").offsetHeight;
  const r = dims(rk, meta(rk).m), t = dims(tk, tgtM);
  const big = [tgtM, ...fitAlso].map(m => dims(tk, m)).reduce((a, b) => (b.h > a.h ? b : a));
  const gap = W * 0.07, maxW = Math.max(t.w, big.w);
  const ppm = Math.min((H * 0.78) / Math.max(r.h, big.h), (W * 0.88 - gap) / (r.w + maxW));
  const x0 = (W - (r.w + maxW) * ppm - gap) / 2, tx = x0 + r.w * ppm + gap;
  place(stage.querySelector(".ref"), x0, r, ppm);
  place(stage.querySelector(".tgt"), tx, t, ppm);
  const bar = niceBar(ppm, W * 0.28);
  stage.querySelector(".bar").style.width = `${bar.px}px`;
  stage.querySelector(".bar span").textContent = fmt(bar.m);
  return { ppm, tx, gutter };
}

function setShapes(stage, pair) {
  const [rk, tk] = pair;
  stage.querySelector(".ref").style.setProperty("--m", shapes.get(rk).url);
  stage.querySelector(".tgt").style.setProperty("--m", shapes.get(tk).url);
  stage.querySelector(".ref-name").textContent = meta(rk).nome;
  stage.querySelector(".ref-size").textContent = `${word(rk)} ${fmt(meta(rk).m)}`;
  stage.querySelector(".tgt-name").textContent = meta(tk).nome;
  stage.querySelector(".tgt-q").textContent = "?";
  stage.querySelectorAll(".ghost, .mark").forEach(g => g.remove());
}

// Rivelazione: una sagoma fantasma per risposta, poi linee di misura con le etichette nel margine destro
function addGhosts(stage, pair, items) {
  items.forEach((g, i) => {
    const node = el("div", `ghost ${g.cls || ""}`);
    node.style.cssText = `--m:${shapes.get(pair[1]).url};--h:${g.h ?? 250};animation-delay:${i * 120}ms`;
    node.append(el("i", "sil"));
    stage.insertBefore(node, stage.querySelector(".tgt"));
  });
}

function layoutReveal(stage, pair, tgtM, items, gutter) {
  const out = drawStage(stage, pair, tgtM, [meta(pair[1]).m, ...items.map(g => g.m)], gutter);
  stage.querySelectorAll(".ghost").forEach((node, i) => place(node, out.tx, dims(pair[1], items[i].m), out.ppm));
  return out;
}

// Le linee finiscono dove inizia il margine e le etichette stanno nel margine, impilate: nessuna linea attraversa un'etichetta
function drawMarks(stage, tk, { ppm, tx, gutter }, items) {
  stage.querySelectorAll(".mark").forEach(n => n.remove());
  const gap = gutter > 120 ? 30 : 22; // altezza di un'etichetta più un po' d'aria
  const top = stage.clientHeight - stage.querySelector(".ground").offsetHeight - gap / 2;
  const rows = items.map(it => ({ ...it, y: dims(tk, it.m).h * ppm })).sort((a, b) => a.y - b.y);
  let last = -Infinity;
  rows.forEach(r => { r.ly = Math.max(r.y, last + gap); last = r.ly; });
  // Se la pila esce dall'alto la si fa scendere tutta, mantenendo le distanze
  for (let i = rows.length - 1, cap = top; i >= 0; i--, cap -= gap) rows[i].ly = Math.min(rows[i].ly, cap);
  rows.forEach((r, i) => {
    const mk = el("div", `mark ${r.cls || ""}`);
    mk.style.cssText = `left:${tx - 6}px;right:${gutter}px;--gut:${gutter}px;bottom:calc(var(--gh) + ${r.y}px);--h:${r.h ?? 250};--dy:${r.y - r.ly}px;animation-delay:${i * 90}ms`;
    mk.append(el("span", "", r.label));
    stage.append(mk);
  });
}

function confetti(box, n, x = "50%", y = "50%") {
  const colors = ["#ffc928", "#ff4f6d", "#3d5afe", "#12a26a", "#1b1a33"];
  for (let i = 0; i < n; i++) {
    const c = el("i", "bit");
    const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 220;
    c.style.cssText = `left:${x};top:${y};background:${colors[i % colors.length]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${(i % 6) * 25}ms`;
    box.append(c);
    setTimeout(() => c.remove(), 1600);
  }
}

function countUp(node, to, ms = 900) {
  const t0 = performance.now();
  const frame = now => {
    const k = Math.min(1, (now - t0) / ms);
    node.textContent = `+${Math.round(to * (1 - (1 - k) ** 3))}`;
    if (k < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const hue = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

// Sullo schermo grande la sagoma rosa resta alta più o meno come la blu (non svela la risposta)
const simM = pair => {
  const h = dims(pair[0], meta(pair[0]).m).h, { aspect } = shapes.get(pair[1]);
  return meta(pair[1]).misura === "h" ? h : h * aspect;
};

window.PDV = {
  ...pure, el, meta, setData: d => (sagome = d), loadShape, shapes, word, dims, place, drawStage, setShapes,
  addGhosts, layoutReveal, drawMarks, confetti, countUp, hue, simM, GUT_HOST: 170, GUT_PHONE: 96,
};
})();
