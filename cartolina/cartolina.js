/* Cartolina dal passato · prova locale. Host: ?host (computer). Giocatori: telefono in orizzontale.
   shortcut: senza stanze né password, il server di prova inoltra i messaggi a tutti; nel Worker la soluzione va tenuta nel server. */
const PLAY_MS = 75000, INTRO_MS = 3000, CLOSE_MS = 1500, ROUNDS = 6, Z0 = 14, START_YEAR = 1950;
const { YEAR_MIN, YEAR_MAX, scoreGuess, pickPhotos, eraLabel, fmtKm } = CART;

/* ---------- comuni ---------- */
const $ = s => document.querySelector(s);
const send = msg => fetch("/cartolina/send", { method: "POST", body: JSON.stringify(msg) }).catch(() => {});
const buzz = p => navigator.vibrate && navigator.vibrate(p);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hue = id => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const color = id => `hsl(${hue(id)} 85% 64%)`;
const el = (tag, cls = "", text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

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

function countUp(node, to, prefix = "", ms = 900) {
  if (document.hidden || RM) return void (node.textContent = `${prefix}${to}`); // senza animazioni il numero arriva subito
  const t0 = performance.now();
  const frame = now => {
    const k = Math.min(1, (now - t0) / ms);
    node.textContent = `${prefix}${Math.round(to * (1 - (1 - k) ** 3))}`;
    if (k < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function countdown(node, done) {
  let n = 3;
  clearTimeout(node._t);
  node.hidden = false;
  const step = () => {
    if (!n) { node.hidden = true; return done(); }
    node.textContent = n;
    restart(node, "pulse");
    sfx.tick();
    n--;
    node._t = setTimeout(step, INTRO_MS / 3);
  };
  step();
}

// Pioggia di francobolli (combo e podio)
function stampRain(box, n) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const s = el("i", "rain");
    s.style.cssText = `left:${Math.random() * 100}%;--h:${Math.floor(Math.random() * 360)};--r:${Math.random() * 60 - 30}deg;animation-delay:${Math.random() * 0.9}s;animation-duration:${1.8 + Math.random() * 1.4}s`;
    box.append(s);
    setTimeout(() => s.remove(), 4500);
  }
}

/* ---------- suoni (generati dal browser) ---------- */
let ctx, noiseBuf;
function tone(freq, start, dur, type = "sine", vol = 0.2, to) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}
function noise(start, dur, vol, f0, f1 = f0, q = 1) {
  if (!ctx) return;
  noiseBuf ||= (() => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + start;
  s.buffer = noiseBuf;
  s.loop = true;
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(dur * 0.4, 0.6));
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t);
  s.stop(t + dur);
}
const sfx = {
  tick: () => tone(1200, 0, 0.05, "square", 0.07),
  tic: () => tone(2400, 0, 0.025, "square", 0.04),
  tok: () => { tone(900, 0, 0.12, "sine", 0.25, 260); noise(0, 0.06, 0.15, 3000); },
  slap: () => { noise(0, 0.09, 0.5, 900, 300, 0.8); tone(150, 0, 0.12, "sine", 0.3, 80); },
  thunk: () => { noise(0, 0.18, 0.8, 600, 120, 0.7); tone(110, 0, 0.3, "sine", 0.5, 50); },
  whoosh: dur => noise(0, dur, 0.22, 2600, 160, 0.9),
  fwip: () => noise(0, 0.35, 0.3, 500, 4000, 1.2),
  go: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.4, "triangle", 0.16)),
  chime: () => [659, 988].forEach((f, i) => tone(f, i * 0.09, 0.5, "sine", 0.16)),
  bonus: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, "triangle", 0.15)),
};
const audioOn = () => { ctx ||= new AudioContext(); ctx.resume?.(); };

/* ================= HOST ================= */
const H = { players: new Map(), played: new Set(), photos: [], idx: -1, phase: "lobby", end: 0, results: [], paused: 0, map: null, marks: [], seq: null };
let FOTO = [];
const truthOf = () => H.photos[H.idx];

function hostBroadcast() {
  const t = truthOf();
  send({
    t: "state", phase: H.phase, idx: H.idx, total: H.photos.length, paused: !!H.paused, remaining: H.paused || Math.max(0, H.end - Date.now()),
    players: [...H.players].map(([id, p]) => ({ id, name: p.name, score: p.score, sent: p.sent })),
    reveal: H.phase === "reveal" ? { truth: { lat: t.lat, lon: t.lon, anno: t.anno, luogo: t.luogo, paese: t.paese }, results: H.results } : null,
  });
}

function renderLobby() {
  const rows = [...H.players].sort((a, b) => b[1].score - a[1].score);
  $("#h-lobby-list").replaceChildren(...rows.map(([id, p]) => {
    const li = el("li", "", p.name);
    li.style.setProperty("--c", color(id));
    return li;
  }));
  $("#h-start").disabled = !H.players.size;
  $("#h-count").textContent = H.players.size === 1 ? "1 giocatore" : `${H.players.size} giocatori`;
}

// Chi ha inviato attacca il suo francobollo sotto la cartolina
function renderMailbox() {
  const box = $("#h-mailbox"), have = new Set([...box.children].map(li => li.dataset.id));
  const sent = [...H.players].filter(([, p]) => p.sent);
  [...box.children].forEach(li => !sent.some(([id]) => id === li.dataset.id) && li.remove());
  sent.forEach(([id, p]) => {
    if (have.has(id)) return;
    const li = el("li", "mini-stamp slap");
    li.dataset.id = id;
    li.style.setProperty("--c", color(id));
    li.style.setProperty("--r", `${Math.random() * 12 - 6}deg`);
    li.append(el("b", "", p.name.slice(0, 1).toUpperCase()), el("span", "", p.name));
    box.append(li);
    sfx.slap();
  });
}

function onHostMsg(m) {
  if (m.t === "join" && m.id && m.name) {
    const old = H.players.get(m.id);
    H.players.set(m.id, { score: 0, sent: false, guess: null, ...old, name: String(m.name).slice(0, 16) });
    if (!old) sfx.slap();
    renderLobby();
    hostBroadcast();
  }
  if (m.t === "guess") onGuess(m);
}

function validGuess(m) {
  const year = Math.round(Number(m.year));
  if (!Number.isFinite(year)) return null;
  const hasPin = Number.isFinite(m.lat) && Number.isFinite(m.lon) && Math.abs(m.lat) <= 90 && Math.abs(m.lon) <= 540;
  return { year: Math.min(YEAR_MAX, Math.max(YEAR_MIN, year)), lat: hasPin ? m.lat : null, lon: hasPin ? ((m.lon + 540) % 360) - 180 : null };
}

function onGuess(m) {
  const p = H.players.get(m.id), g = validGuess(m);
  if (!p || !g || m.idx !== H.idx || !["play", "closing"].includes(H.phase) || H.paused) return;
  if (H.phase === "closing" && p.sent) return; // a tempo scaduto vale l'ultima risposta inviata
  p.guess = g;
  p.sent = !!m.sent;
  renderMailbox();
  hostBroadcast();
  if (H.phase === "play" && [...H.players.values()].every(x => x.sent)) closeRound();
}

function startGame() {
  audioOn();
  H.photos = pickPhotos(FOTO, Math.random, H.played);
  H.photos.forEach(f => H.played.add(f.id));
  H.players.forEach(p => Object.assign(p, { score: 0 }));
  H.idx = -1;
  $("#h-lobby").hidden = true;
  $("#h-final").hidden = true;
  $("#h-game").hidden = false;
  $("#h-timer").hidden = false;
  document.body.classList.add("playing");
  nextRound();
}

async function nextRound() {
  if (H.idx + 1 >= H.photos.length) return finalScreen();
  H.idx++;
  const t = truthOf(), img = $("#h-photo");
  img.src = `foto/${t.id}.jpg`;
  // in una scheda nascosta decode() può non finire mai: al massimo 1,5 s di attesa
  await Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  H.players.forEach(p => Object.assign(p, { sent: false, guess: null }));
  Object.assign(H, { results: [], phase: "intro", end: Date.now() + INTRO_MS, paused: 0, seq: null });
  clearTimeout(H.timer);
  clearTimeout(H.closeT);
  resetStage(t);
  $("#h-round").textContent = `Cartolina ${H.idx + 1} di ${H.photos.length}`;
  renderMailbox();
  setPauseBtn();
  hostBroadcast();
  const idx = H.idx;
  countdown($("#h-count3"), () => H.idx === idx && H.phase === "intro" && playRound());
}

// Cartolina di nuovo al centro del tavolo, cartina pronta (nascosta) sul punto giusto
function resetStage(t) {
  const card = $("#h-card");
  if (H.follow) H.map.off("move", H.follow);
  H.marks.forEach(m => m.remove());
  H.marks = [];
  H.map.getSource("mail")?.setData({ type: "FeatureCollection", features: [] });
  H.map.stop();
  H.map.jumpTo({ center: [t.lon, t.lat], zoom: Z0, bearing: 0 });
  card.querySelector(".postmark")?.remove();
  card.removeAttribute("style");
  card.className = "postcard";
  restart(card, "arrive");
  $("#h-place").textContent = "?";
  $("#h-place").classList.remove("write");
  $("#h-table").classList.remove("clear");
  $("#h-results").hidden = true;
  $("#h-mailbox").classList.remove("done");
}

function playRound() {
  $("#h-timer").hidden = false;
  Object.assign(H, { phase: "play", end: Date.now() + PLAY_MS });
  sfx.go();
  hostBroadcast();
  runTimer($("#h-timer"), PLAY_MS, s => s <= 10 && s > 0 && sfx.tick());
  clearTimeout(H.timer);
  H.timer = setTimeout(closeRound, PLAY_MS);
  setPauseBtn();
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
    runTimer($("#h-timer"), H.paused, s => s <= 10 && s > 0 && sfx.tick());
    H.paused = 0;
  } else {
    H.paused = Math.max(1, H.end - Date.now());
    clearTimeout(H.timer);
    cancelAnimationFrame($("#h-timer")._raf);
  }
  $("#h-card").classList.toggle("paused", !!H.paused);
  setPauseBtn();
  hostBroadcast();
}

function setPauseBtn() {
  const b = $("#h-pause");
  b.hidden = H.phase !== "play";
  b.innerHTML = H.paused ? '<svg class="ico"><use href="#i-play"/></svg>Riprendi' : '<svg class="ico"><use href="#i-pause"/></svg>Pausa';
}

// Shift+N: salta la cartolina in corso (senza punti) o, a rivelazione finita, passa alla successiva
function skipRound() {
  if (!["intro", "play", "closing", "reveal"].includes(H.phase)) return;
  clearTimeout(H.timer);
  clearTimeout(H.closeT);
  clearTimeout($("#h-count3")._t);
  $("#h-count3").hidden = true;
  $("#h-card").classList.remove("paused");
  nextRound();
}

function reveal() {
  const t = truthOf();
  H.results = [...H.players].filter(([, p]) => p.guess)
    .map(([id, p]) => ({ id, name: p.name, ...p.guess, ...scoreGuess(p.guess, t) }))
    .sort((a, b) => b.pts - a.pts);
  H.results.forEach(r => (H.players.get(r.id).score += r.pts));
  H.phase = "reveal";
  hostBroadcast();
  hostReveal(t);
}

/* ---- rivelazione: timbro, zoom out, pin, punti ---- */
function hostReveal(t) {
  $("#h-timer").hidden = true;
  const seq = (H.seq = {}), at = (ms, fn) => setTimeout(() => H.seq === seq && fn(), RM ? Math.min(ms, 300) : ms);
  postmark(t);
  at(1700, () => zoomOut(t));
  at(5400, () => fitAll(t));
  const withPin = H.results.filter(r => r.lat != null);
  withPin.forEach((r, i) => at(7600 + i * 420, () => dropGuess(r, t, withPin.slice(0, i + 1))));
  const done = 7600 + withPin.length * 420 + 300;
  at(done, () => showResults(t));
  at(done + 4500 + H.results.length * 250, showStandings); // tempo per leggere timbri e punti della cartolina
}

function postmark(t) {
  const card = $("#h-card"), pm = $("#postmark-tpl").content.firstElementChild.cloneNode(true);
  pm.querySelector(".pm-year").textContent = t.anno;
  pm.querySelector(".pm-city").textContent = t.luogo.toUpperCase();
  card.append(pm);
  restart(card, "thud");
  sfx.thunk();
  setTimeout(() => {
    $("#h-place").textContent = t.luogo;
    restart($("#h-place"), "write");
  }, 450);
}

// La foto resta "inchiodata" al suo punto sulla cartina: più la camera sale, più si rimpicciolisce, poi diventa il pin oro
function zoomOut(t) {
  const card = $("#h-card"), map = H.map;
  let pinned = false;
  card.classList.add("track");
  $("#h-table").classList.add("clear");
  H.follow = () => {
    const p = map.project([t.lon, t.lat]), s = 2 ** (map.getZoom() - Z0);
    Object.assign(card.style, { left: `${p.x}px`, top: `${p.y}px`, scale: `${s}`, opacity: s < 0.12 ? Math.max(0, (s - 0.04) / 0.08) : 1 });
    if (s < 0.07 && !pinned) { pinned = true; addTruthPin(t); }
  };
  map.on("move", H.follow);
  H.follow();
  sfx.whoosh(3.4);
  map.easeTo({ zoom: 4, duration: 3500, easing: k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2) });
}

function addTruthPin(t) {
  const m = new maplibregl.Marker({ element: CMAP.pin("truth drop", CMAP.COLORS.gold, "★"), anchor: "bottom" }).setLngLat([t.lon, t.lat]).addTo(H.map);
  H.marks.push(m);
  sfx.tok();
}

function fitAll(t) {
  if (H.follow) H.map.off("move", H.follow);
  $("#h-card").classList.add("gone");
  const pts = [t, ...H.results.filter(r => r.lat != null)];
  const pad = { top: 130, bottom: 110, left: 110, right: Math.min(430, innerWidth * 0.34) + 120 }; // lascia libero il pannello dei risultati
  if (pts.length === 1) return H.map.easeTo({ zoom: 3, bearing: 0, duration: 2000, padding: pad });
  H.map.fitBounds(CMAP.bounds(pts), { padding: pad, maxZoom: 7, duration: 2200 });
}

function dropGuess(r, t, done) {
  const c = color(r.id), m = new maplibregl.Marker({ element: CMAP.pin("guess drop", c, r.name.slice(0, 1).toUpperCase()), anchor: "bottom" })
    .setLngLat([r.lon, r.lat]).addTo(H.map);
  const tag = el("span", "pin-tag", `${r.name} · `), km = el("b", "", "0");
  tag.append(km, " km");
  m.getElement().append(tag);
  countUp(km, Math.round(r.km), "", 700);
  H.marks.push(m);
  CMAP.drawLines(H.map, done.map((x, i) => ({ pts: CMAP.arc(x, t), color: color(x.id), grow: i === done.length - 1 })));
  sfx.tok();
}

function resultRow(r) {
  const li = el("li", "row");
  li.dataset.id = r.id;
  li.style.setProperty("--c", color(r.id));
  const who = el("div", "who");
  who.append(el("i", "dot"), el("b", "", r.name), el("small", "", `${fmtKm(r.km)} · ${r.year}`));
  const stamps = el("div", "chips");
  r.stamps.forEach((s, i) => { const c = el("span", `chip-stamp ${r.bonus ? "gold" : ""}`, s); c.style.animationDelay = `${0.5 + i * 0.25}s`; stamps.append(c); });
  li.append(who, stamps, el("em", "gain", "+0"));
  return li;
}

function showResults(t) {
  const box = $("#h-results");
  $("#h-res-title").innerHTML = `<b>${t.luogo}, ${t.paese}</b> · ${t.anno}<span>${t.nota}</span>`;
  $("#h-res-list").replaceChildren(...(H.results.length ? H.results.map(resultRow) : [el("li", "empty", "Nessuno ha risposto")]));
  $("#h-credits").textContent = `Foto: ${t.autore} · ${t.licenza} · Wikimedia Commons`;
  $("#h-next").textContent = H.idx + 1 < H.photos.length ? "Prossima cartolina" : "Classifica finale";
  box.hidden = false;
  restart(box, "slide");
  $("#h-mailbox").classList.add("done");
  [...$("#h-res-list").children].forEach((li, i) => setTimeout(() => {
    const r = H.results[i];
    if (!r) return;
    countUp(li.querySelector(".gain"), r.pts, "+");
    sfx.slap();
  }, 250 + i * 180));
  if (H.results.some(r => r.bonus)) setTimeout(() => { sfx.bonus(); stampRain($("#h-fx"), 50); }, 900);
}

// I punti finiscono in classifica: le righe si riordinano scivolando (tecnica FLIP)
function showStandings() {
  const list = $("#h-res-list"), before = new Map([...list.children].map(li => [li.dataset.id, li.getBoundingClientRect().top]));
  const rows = [...H.players].sort((a, b) => b[1].score - a[1].score);
  $("#h-res-title").innerHTML = "<b>Classifica</b>";
  list.replaceChildren(...rows.map(([id, p], i) => {
    const li = el("li", "row standing");
    li.dataset.id = id;
    li.style.setProperty("--c", color(id));
    const who = el("div", "who");
    who.append(el("i", "dot", `${i + 1}`), el("b", "", p.name));
    li.append(who, el("em", "total", p.score));
    return li;
  }));
  [...list.children].forEach(li => {
    const y0 = before.get(li.dataset.id), dy = y0 == null ? 0 : y0 - li.getBoundingClientRect().top;
    if (!RM) li.animate([{ transform: `translateY(${dy}px)`, opacity: y0 == null ? 0 : 1 }, { transform: "none", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" });
  });
  sfx.chime();
}

function finalScreen() {
  H.phase = "final";
  hostBroadcast();
  resetStage(truthOf());
  H.map.jumpTo({ zoom: 1.6 });
  $("#h-table").classList.add("clear");
  $("#h-game").hidden = true;
  $("#h-timer").hidden = true;
  $("#h-round").textContent = "";
  $("#h-final").hidden = false;
  document.body.classList.remove("playing");
  const rows = [...H.players.values()].sort((a, b) => b.score - a.score);
  $("#h-podium").replaceChildren(...rows.slice(0, 3).map((p, i) => {
    const li = el("li", `pstep s${i + 1}`);
    li.append(el("span", "nm", p.name), el("b", "", p.score));
    return li;
  }));
  $("#h-rest").replaceChildren(...rows.slice(3).map((p, i) => el("li", "", `${i + 4}. ${p.name} · ${p.score}`)));
  sfx.bonus();
  stampRain($("#h-fx"), 90);
}

// In attesa (lobby e podio) il globo gira piano
function spin() {
  if (["lobby", "final"].includes(H.phase) && !RM && H.map.isStyleLoaded()) {
    const c = H.map.getCenter();
    H.map.setCenter([c.lng + 0.035, c.lat]);
  }
  requestAnimationFrame(spin);
}

async function initHost() {
  $("#host").hidden = false;
  document.body.classList.add("is-host");
  FOTO = await fetch("foto.json").then(r => r.json());
  H.map = CMAP.make("h-map", { detail: true, center: [12, 25], zoom: 1.6 });
  spin();
  $("#h-start").onclick = startGame;
  $("#h-again").onclick = startGame;
  $("#h-next").onclick = nextRound;
  $("#h-pause").onclick = togglePause;
  addEventListener("keydown", e => {
    if (!e.shiftKey || e.key.toLowerCase() !== "n" || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    e.preventDefault();
    skipRound();
  });
  new EventSource("/cartolina/events").onmessage = e => onHostMsg(JSON.parse(e.data));
  fetch("info").then(r => r.json()).then(i => ($("#h-url").textContent = i.url.replace("http://", "")))
    .catch(() => ($("#h-url").textContent = "Avvia cartolina/server.py"));
  renderLobby();
}

/* ================= TELEFONO ================= */
const P = { id: "", name: "", idx: -1, phase: "", sent: false, paused: false, year: START_YEAR, pin: null, marker: null, map: null, shown: -1, extra: [] };
const canEdit = () => P.phase === "play" && !P.sent && !P.paused;

/* ---- rotella degli anni ---- */
const rowH = () => $("#p-wheel").firstElementChild.offsetHeight;
function buildWheel() {
  const w = $("#p-wheel");
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    const o = el("div", y % 10 ? "yr" : "yr decade", y);
    o.setAttribute("role", "option");
    w.append(o);
  }
  // conta solo lo scorrimento fatto dal giocatore (anche l'inerzia dopo il dito), non quello causato dai cambi di misura
  let touchedAt = 0;
  ["pointerdown", "touchstart", "wheel"].forEach(t => w.addEventListener(t, () => (touchedAt = performance.now()), { passive: true }));
  w.addEventListener("scroll", () => {
    if (performance.now() - touchedAt > 1200) return;
    touchedAt = performance.now();
    const y = YEAR_MIN + Math.round(w.scrollTop / rowH());
    if (y !== P.year && y >= YEAR_MIN && y <= YEAR_MAX && canEdit()) setYear(y, true);
  }, { passive: true });
  // l'anno scelto sta sempre al centro della fascia, anche quando la rotella cambia altezza
  new ResizeObserver(() => {
    w.style.paddingBlock = `${Math.max(0, (w.clientHeight - rowH()) / 2)}px`;
    w.scrollTop = (P.year - YEAR_MIN) * rowH();
  }).observe(w);
  w.addEventListener("keydown", e => {
    if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    nudgeYear(e.key === "ArrowUp" ? -1 : 1);
  });
}
function setYear(y, haptic) {
  P.year = y;
  const w = $("#p-wheel");
  w.querySelector(".on")?.classList.remove("on");
  w.children[y - YEAR_MIN].classList.add("on");
  w.setAttribute("aria-valuetext", y);
  if (!P.sent) $("#p-era").textContent = eraLabel(y);
  if (haptic) { sfx.tic(); buzz(3); }
}
function scrollYear(y, smooth) {
  setYear(y, false);
  const w = $("#p-wheel");
  w.scrollTo({ top: (y - YEAR_MIN) * rowH(), behavior: smooth && !RM ? "smooth" : "auto" });
}
function nudgeYear(d) {
  if (!canEdit()) return;
  scrollYear(Math.min(YEAR_MAX, Math.max(YEAR_MIN, P.year + d)), true);
  sfx.tic();
  buzz(3);
}

/* ---- pin sulla cartina ---- */
function placePin(ll) {
  if (!canEdit()) return;
  P.pin = { lat: ll.lat, lon: ll.lng };
  if (!P.marker) {
    P.marker = new maplibregl.Marker({ element: CMAP.pin("mine", color(P.id), P.name.slice(0, 1).toUpperCase()), anchor: "bottom", draggable: true }).setLngLat(ll).addTo(P.map);
    P.marker.on("dragstart", () => { P.marker.getElement().classList.add("lift"); buzz(6); });
    P.marker.on("dragend", () => {
      const p = P.marker.getLngLat();
      P.pin = { lat: p.lat, lon: p.lng };
      P.marker.getElement().classList.remove("lift");
      sfx.tok();
      buzz(10);
    });
  } else P.marker.setLngLat(ll);
  restart(P.marker.getElement(), "drop");
  $("#p-hint").hidden = true;
  sfx.tok();
  buzz(12);
  setSent(false);
}

function setSent(sent, burst) {
  P.sent = sent;
  const btn = $("#p-send");
  btn.innerHTML = sent ? '<svg class="ico"><use href="#i-undo-2"/></svg>Annulla'
    : P.pin ? '<svg class="ico"><use href="#i-mail"/></svg>Invia' : '<svg class="ico"><use href="#i-pin"/></svg>Metti il pin';
  btn.classList.toggle("undo", sent);
  btn.disabled = P.phase !== "play" || P.paused || !P.pin;
  lockInput(!canEdit());
  $("#p-era").textContent = sent ? "Imbucata ✓ Puoi annullare fino allo scadere" : eraLabel(P.year);
  $("#p-era").classList.toggle("ok", sent);
  if (!burst) return;
  restart(btn, "boing");
  if (sent) { flyEnvelope(); sfx.fwip(); buzz([18, 40, 30]); } else buzz(12);
}

function lockInput(off) {
  $("#p-wheel").classList.toggle("locked", off);
  ["#p-up", "#p-down"].forEach(s => ($(s).disabled = off));
  P.marker?.setDraggable(!off);
}

// La busta vola via dal pulsante Invia
function flyEnvelope() {
  if (RM) return;
  const r = $("#p-send").getBoundingClientRect(), env = el("i", "envelope");
  env.innerHTML = '<svg class="ico"><use href="#i-mail"/></svg>';
  env.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
  $("#p-fx").append(env);
  setTimeout(() => env.remove(), 1000);
}

function phoneMsg(html, cls = "") {
  const o = $("#p-over");
  o.className = `over ${cls}`;
  o.innerHTML = html;
  o.hidden = !html;
}

function sendGuess(sent) {
  send({ t: "guess", id: P.id, idx: P.idx, year: P.year, lat: P.pin?.lat ?? null, lon: P.pin?.lon ?? null, sent });
}

function newRoundPhone() {
  Object.assign(P, { sent: false, pin: null, shown: -1 });
  P.marker?.remove();
  P.marker = null;
  P.extra.forEach(m => m.remove());
  P.extra = [];
  P.map.getSource("mail")?.setData({ type: "FeatureCollection", features: [] });
  P.map.easeTo({ center: [12, 30], zoom: 1.2, duration: RM ? 0 : 800 });
  scrollYear(START_YEAR, false);
}

function onPhoneState(m) {
  if (!m.players.some(p => p.id === P.id)) return send({ t: "join", id: P.id, name: P.name });
  const me = m.players.find(p => p.id === P.id), fresh = m.idx !== P.idx;
  $("#p-score").textContent = me.score;
  $("#p-round").textContent = m.idx >= 0 && m.phase !== "lobby" ? `${m.idx + 1}/${m.total}` : "";
  Object.assign(P, { phase: m.phase, idx: m.idx, paused: !!m.paused });
  if (m.phase === "lobby") return phoneMsg('<p class="big">Sei dentro!</p><p>Aspetta che parta la partita</p>', "wait");
  if (m.phase === "final") return phoneFinal(m);
  if (fresh) newRoundPhone();
  $("#p-hint").hidden = m.phase !== "play" || !!P.pin;
  if (m.phase === "intro") { phoneMsg(""); setSent(false); return countdown($("#p-count3"), () => {}); }
  if (m.phase === "play" && m.paused) {
    runTimer($("#p-timer"), m.remaining);
    cancelAnimationFrame($("#p-timer")._raf);
    phoneMsg('<p class="big">In pausa</p><p>Il conduttore ha fermato il tempo</p>', "wait");
    setSent(P.sent);
  } else if (m.phase === "play") {
    phoneMsg("");
    setSent(me.sent && P.sent);
    runTimer($("#p-timer"), m.remaining, s => s <= 10 && s > 0 && (sfx.tick(), buzz(s <= 5 ? 15 : 5)));
  }
  if (m.phase === "closing") {
    runTimer($("#p-timer"), 0);
    if (!P.sent) { sendGuess(true); setSent(true, !!P.pin); }
    lockInput(true);
    $("#p-send").disabled = true;
  }
  if (m.phase === "reveal" && P.shown !== m.idx) phoneReveal(m);
}

// Sul telefono: prima l'anno, poi la cartina con il punto giusto, poi il luogo e il totale
function phoneReveal(m) {
  P.shown = m.idx;
  const { truth: t, results } = m.reveal, r = results.find(x => x.id === P.id), idx = m.idx;
  const later = (ms, fn) => setTimeout(() => P.idx === idx && P.phase === "reveal" && fn(), RM ? 0 : ms);
  lockInput(true);
  $("#p-send").disabled = true;
  if (!r) phoneMsg(`<p class="big">Nessuna risposta</p><p>Era ${t.luogo}, ${t.anno}</p>`, "result");
  else {
    const yStamp = r.stamps.find(s => s === "Anno esatto!" || s === "Quasi");
    phoneMsg(`<p class="kicker">Anno</p><p class="truth">${t.anno}</p>${yStamp ? `<p class="stamp ${r.yDelta ? "" : "gold"}">${yStamp}</p>` : ""}<p>Hai detto ${r.year} <b class="ypts">+0</b></p>`, "result");
    countUp($("#p-over .ypts"), r.yPts, "+");
    sfx.slap();
    buzz(r.yDelta ? 40 : [30, 40, 60]);
  }
  later(1800, () => {
    const tp = new maplibregl.Marker({ element: CMAP.pin("truth drop", CMAP.COLORS.gold, "★"), anchor: "bottom" }).setLngLat([t.lon, t.lat]).addTo(P.map);
    P.extra.push(tp);
    if (r?.lat != null) {
      CMAP.drawLines(P.map, [{ pts: CMAP.arc(r, t), color: color(P.id), grow: true }], 900);
      P.map.fitBounds(CMAP.bounds([t, r]), { padding: 60, maxZoom: 8, duration: RM ? 0 : 1400 });
    } else P.map.easeTo({ center: [t.lon, t.lat], zoom: 4, duration: RM ? 0 : 1400 });
    sfx.tok();
  });
  if (r) later(3600, () => phonePlace(r, t));
}

function phonePlace(r, t) {
  const pStamp = r.stamps.find(s => !["Anno esatto!", "Quasi"].includes(s));
  phoneMsg(`<p class="kicker">${t.luogo}, ${t.paese}</p>${pStamp ? `<p class="stamp ${r.bonus ? "gold" : r.pPts ? "" : "miss"}">${pStamp}</p>` : ""}
    <p>${fmtKm(r.km)} · anno +${r.yPts} · luogo +${r.pPts}${r.bonus ? " · combo +50" : ""}</p><p class="pts">+0</p>`, "result");
  countUp($("#p-over .pts"), r.pts, "+");
  if (r.bonus) { sfx.bonus(); stampRain($("#p-fx"), 40); buzz([40, 40, 40, 40, 200]); }
  else if (r.pts >= 250) { sfx.chime(); buzz([30, 50, 80]); }
  else { sfx.slap(); buzz(r.pts ? 60 : [120, 60, 120]); }
}

function phoneFinal(m) {
  const rows = [...m.players].sort((a, b) => b.score - a.score), i = rows.findIndex(p => p.id === P.id);
  phoneMsg(`<p class="stamp ${i === 0 ? "gold" : ""}">${i === 0 ? "Globetrotter d'oro!" : `${i + 1}° posto`}</p><p class="pts">${rows[i].score}</p><p>punti in totale</p>`, "result final");
  if (i < 3) stampRain($("#p-fx"), 60);
  buzz(i === 0 ? [60, 40, 60, 40, 300] : 80);
}

async function goLandscape() {
  try {
    await document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
    await screen.orientation?.lock?.("landscape"); // solo Android: su iPhone non si può, resta il messaggio "Gira il telefono"
  } catch { /* il blocco non è obbligatorio */ }
}

function initPhone() {
  $("#player").hidden = false;
  P.id = localStorage.cartId ||= crypto.randomUUID?.() || String(Math.random()).slice(2);
  $("#p-name").value = localStorage.cartName || "";
  buildWheel();
  $("#p-join-form").onsubmit = e => {
    e.preventDefault();
    P.name = localStorage.cartName = $("#p-name").value.trim().slice(0, 16);
    if (!P.name) return;
    audioOn();
    goLandscape();
    $("#p-join").hidden = true;
    $("#p-game").hidden = false;
    document.body.classList.add("in-game");
    $("#p-me").textContent = P.name;
    P.map ||= CMAP.make("p-map", { interactive: true, zoom: 1.2 });
    P.map.on("click", e => placePin(e.lngLat));
    scrollYear(START_YEAR, false);
    phoneMsg('<p class="big">Collegamento…</p>', "wait");
    send({ t: "join", id: P.id, name: P.name });
  };
  $("#p-up").onclick = () => nudgeYear(-1);
  $("#p-down").onclick = () => nudgeYear(1);
  $("#p-send").onclick = () => {
    if (P.phase !== "play" || P.paused || !P.pin) return;
    sendGuess(!P.sent);
    setSent(!P.sent, true);
  };
  addEventListener("resize", () => P.map?.resize());
  new EventSource("/cartolina/events").onmessage = e => {
    const m = JSON.parse(e.data);
    if (!P.name || $("#p-game").hidden || m.t !== "state") return;
    onPhoneState(m);
  };
}

(new URLSearchParams(location.search).has("host") ? initHost : initPhone)();
