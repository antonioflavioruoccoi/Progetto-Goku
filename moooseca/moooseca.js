/* Moooseca! · prova locale. Host: ?host (computer, suona la musica). Giocatori: telefono. */
const PLAY_MS = 10000, WRITE_MS = 5000, RESULT_MS = 2000, COUNT_MS = 3000, SONGS_PER_GAME = 6;
const MEDALS = ["Orecchio assoluto", "On fire", "Ci sei", "Di misura"];

const pointsFor = step => 300 - 50 * (step - 1);
const medalFor = (step, nLayers) => (step === nLayers ? "Salvato dalla voce" : MEDALS[step - 1]);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function normTitle(t) {
  return String(t).toLowerCase()
    .replace(/\s*[([].*?[)\]]/g, "").replace(/\s+-\s+.*$/, "").replace(/\s+(feat|ft)\.?\s.*$/, "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
const titleOk = (guess, answer) => normTitle(guess) !== "" && normTitle(guess) === normTitle(answer);
// Si risponde mentre suona lo strumento (play) e nei 5 s dopo, a musica ferma (write)
const canGuess = phase => phase === "play" || phase === "write";

function fireText(step, n, next) {
  if (!n) return `Nessuno ancora. Ora entra: ${next}`;
  if (step === 1) return plural(n, "persona ha l'orecchio assoluto", "persone hanno l'orecchio assoluto");
  if (step === 2) return plural(n, "persona è on fire", "persone sono on fire");
  if (step === 3) return plural(n, "persona ci è arrivata", "persone ci sono arrivate");
  return plural(n, "persona l'ha presa per un pelo", "persone l'hanno presa per un pelo");
}

if (typeof module !== "undefined") module.exports = { normTitle, titleOk, canGuess, pointsFor, medalFor, fireText, PLAY_MS, WRITE_MS };

/* ---------- comuni ---------- */
const $ = s => document.querySelector(s);
const send = msg => fetch("/moooseca/send", { method: "POST", body: JSON.stringify(msg) }).catch(() => {});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const buzz = p => navigator.vibrate && navigator.vibrate(p);

function setCover(tt, url) {
  const label = tt.querySelector(".tt-label");
  (label.querySelector("img") || label.appendChild(Object.assign(new Image(), { alt: "" }))).src = url;
}

function mountTurntable(slot) {
  slot.append($("#tt-tpl").content.cloneNode(true));
  return slot.querySelector(".tt");
}

const timers = new Map();
function runTimer(el, ms, total = PLAY_MS, write = false) {
  cancelAnimationFrame(timers.get(el));
  const end = performance.now() + ms;
  el.classList.toggle("live", ms > 0);
  el.classList.toggle("write", write && ms > 0);
  const frame = () => {
    const left = Math.max(0, end - performance.now());
    el.style.setProperty("--p", ms ? 1 - left / total : 0);
    el.querySelector("span").textContent = `0:${String(Math.ceil(left / 1000)).padStart(2, "0")}`;
    if (left > 0) timers.set(el, requestAnimationFrame(frame));
  };
  frame();
}

function renderLayers(list, names, total, live) {
  list.replaceChildren(...Array.from({ length: total }, (_, i) => {
    const li = document.createElement("li");
    li.textContent = names[i] || "In arrivo";
    li.className = !names[i] ? "locked" : i === names.length - 1 ? `now${live ? "" : " still"}` : "done";
    return li;
  }));
}

/* ---------- suoni (solo host) ---------- */
let ctx;
function tone(freq, start, dur, type = "sine", vol = 0.25) {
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
  tick: () => { tone(880, 0, 0.12, "square", 0.12); tone(440, 0, 0.18, "sine", 0.2); },
  go: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.06, 0.6, "triangle", 0.18)),
  fire: () => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.09, 0.35, "sine", 0.15)),
};

/* ================= HOST ================= */
const H = { players: new Map(), songs: [], idx: -1, step: 0, phase: "lobby", stepEnd: 0, timer: 0, audio: [] };
let hostTT;

const song = () => H.songs[H.idx];
const everyoneRight = () => H.players.size > 0 && [...H.players.values()].every(p => p.right);

function hostBroadcast(extra = {}) {
  const s = song();
  send({
    t: "state", phase: H.phase, idx: H.idx, total: H.songs.length, step: H.step,
    layers: s ? s.layers.slice(0, H.step) : [], nLayers: s ? s.layers.length : 0,
    remaining: canGuess(H.phase) ? Math.max(0, H.stepEnd - Date.now()) : 0,
    players: [...H.players].map(([id, p]) => ({ id, name: p.name, score: p.score })), ...extra,
  });
}

function renderBoard() {
  const rows = [...H.players.values()].sort((a, b) => b.score - a.score);
  $("#h-board").replaceChildren(...rows.map(p => {
    const li = document.createElement("li");
    const dot = document.createElement("i");
    dot.className = `dot${p.right && !canGuess(H.phase) ? " ok" : p.sent === H.step && canGuess(H.phase) ? " sent" : ""}`;
    li.append(dot, p.name);
    if (H.phase === "reveal" && p.gain) li.insertAdjacentHTML("beforeend", `<span class="gain">+${p.gain}</span>`);
    li.insertAdjacentHTML("beforeend", `<b>${p.score}</b>`);
    return li;
  }));
  $("#h-lobby-list").replaceChildren(...rows.map(p => Object.assign(document.createElement("li"), { textContent: p.name })));
  $("#h-start").disabled = !H.players.size || !H.all;
}

function onHostMsg(m) {
  if (m.t === "join" && m.id && m.name) {
    const p = H.players.get(m.id) || { score: 0, right: false, sent: 0, gain: 0 };
    H.players.set(m.id, { ...p, name: String(m.name).slice(0, 16) });
    renderBoard();
    hostBroadcast(H.phase === "reveal" || H.phase === "pause" ? H.lastExtra : {});
  }
  if (m.t === "guess") onGuess(m);
}

function onGuess(m) {
  const p = H.players.get(m.id);
  if (!p || !(canGuess(H.phase) || H.phase === "closing") || m.step !== H.step || p.right || p.sent === H.step) return;
  p.sent = H.step;
  if (titleOk(m.title, song().title)) Object.assign(p, { right: true, rightStep: H.step, gain: pointsFor(H.step) });
  renderBoard();
  if (everyoneRight() && canGuess(H.phase)) endStep();
}

function stepResults(step) {
  const results = {};
  for (const [id, p] of H.players) {
    if (p.sent !== step) continue;
    results[id] = p.rightStep === step
      ? { ok: true, pts: p.gain, medal: medalFor(step, song().layers.length) } : { ok: false };
  }
  return results;
}

async function countdown() {
  for (const n of [3, 2, 1, 0]) {
    send({ t: "count", n });
    const b = document.createElement("b");
    b.textContent = n || "VIA!";
    b.className = n ? "" : "go";
    $("#h-count").hidden = false;
    $("#h-count").replaceChildren(b);
    (n ? sfx.tick : sfx.go)();
    if (n) await sleep(1000);
  }
  setTimeout(() => ($("#h-count").hidden = true), 900);
}

function playStep(step) {
  H.phase = "play";
  H.step = step;
  H.stepEnd = Date.now() + PLAY_MS;
  for (const p of H.players.values()) p.sent = p.right ? p.sent : 0;
  $("#h-pause").hidden = true;
  renderLayers($("#h-layers"), song().layers.slice(0, step), song().layers.length, true);
  runTimer($("#h-time"), PLAY_MS);
  const a = H.audio[step - 1];
  a.currentTime = 0;
  a.play();
  hostTT.classList.add("on");
  renderBoard();
  hostBroadcast();
  H.timer = setTimeout(writeStep, PLAY_MS);
}

// Musica ferma: altri 5 s per cercare e scrivere la canzone esatta
function writeStep() {
  stopMusic();
  H.phase = "write";
  H.stepEnd = Date.now() + WRITE_MS;
  runTimer($("#h-time"), WRITE_MS, WRITE_MS, true);
  renderBoard();
  hostBroadcast();
  H.timer = setTimeout(endStep, WRITE_MS);
}

function stopMusic() {
  clearTimeout(H.timer);
  H.audio.forEach(a => a.pause());
  hostTT.classList.remove("on");
  renderLayers($("#h-layers"), song().layers.slice(0, H.step), song().layers.length, false);
}

async function endStep() {
  stopMusic();
  H.phase = "closing";
  await sleep(400); // accetta le risposte partite proprio allo scadere
  if (everyoneRight() || H.step === song().layers.length) return reveal();
  await pauseStep(H.step);
}

async function pauseStep(step) {
  H.phase = "pause";
  runTimer($("#h-time"), 0);
  const fresh = [...H.players.values()].filter(p => p.rightStep === step).length;
  const total = [...H.players.values()].filter(p => p.right).length;
  H.lastExtra = { results: stepResults(step) };
  hostBroadcast(H.lastExtra);
  renderBoard();
  $("#h-pause").hidden = false;
  $(".h-pause-big").textContent = `${total} su ${H.players.size} hanno indovinato`;
  $(".h-pause-sub").textContent = `Tra poco entra: ${song().layers[step]}`;
  const fire = $("#h-fire");
  fire.innerHTML = `<svg><use href="#i-note"/></svg>${fireText(step, fresh, song().layers[step])}`;
  fire.classList.toggle("cold", !fresh);
  fire.classList.add("show");
  if (fresh) sfx.fire();
  await sleep(RESULT_MS);
  fire.classList.remove("show");
  await countdown();
  playStep(step + 1);
}

function reveal() {
  H.phase = "reveal";
  runTimer($("#h-time"), 0);
  for (const p of H.players.values()) if (p.rightStep && !p.counted) Object.assign(p, { score: p.score + p.gain, counted: true });
  const s = song();
  setCover(hostTT, s.cover);
  hostTT.classList.add("cover", "on");
  renderLayers($("#h-layers"), s.layers, s.layers.length, false);
  const full = new Audio(`audio/${s.id}-full.mp3`);
  full.play();
  H.audio.push(full);
  $("#h-reveal").hidden = false;
  $(".reveal-title").textContent = s.title;
  $(".reveal-artist").textContent = s.artist;
  $("#h-next").textContent = H.idx === H.songs.length - 1 ? "Classifica finale" : "Prossima canzone";
  H.lastExtra = { results: stepResults(H.step), reveal: { title: s.title, artist: s.artist, cover: s.cover } };
  renderBoard();
  hostBroadcast(H.lastExtra);
}

async function nextSong() {
  H.audio.forEach(a => a.pause());
  H.idx++;
  if (H.idx >= H.songs.length) return finalBoard();
  const s = song();
  H.audio = s.layers.map((_, i) => Object.assign(new Audio(`audio/${s.id}-${i + 1}.mp3`), { preload: "auto" }));
  for (const p of H.players.values()) Object.assign(p, { right: false, rightStep: 0, sent: 0, gain: 0, counted: false });
  Object.assign(H, { phase: "pause", step: 0 });
  hostTT.classList.remove("cover", "on");
  $("#h-reveal").hidden = true;
  $("#h-pause").hidden = true;
  $("#h-round").textContent = `Canzone ${H.idx + 1} di ${H.songs.length}`;
  renderLayers($("#h-layers"), [], s.layers.length, false);
  runTimer($("#h-time"), 0);
  renderBoard();
  hostBroadcast({ results: {} });
  await sleep(600);
  await countdown();
  playStep(1);
}

function finalBoard() {
  H.phase = "final";
  const rows = [...H.players].sort((a, b) => b[1].score - a[1].score);
  $("#h-stage").hidden = true;
  $("#h-final").hidden = false;
  $("#h-round").textContent = "";
  $("#h-podium").innerHTML = rows.slice(0, 3)
    .map(([, p], i) => `<li>${p.name}<small>${p.score} punti</small><div class="bar">${i + 1}</div></li>`).join("");
  hostBroadcast({ ranks: Object.fromEntries(rows.map(([id], i) => [id, i + 1])) });
}

function startGame() {
  ctx = ctx || new AudioContext();
  ctx.resume();
  H.songs = [...H.all].sort(() => Math.random() - 0.5).slice(0, SONGS_PER_GAME);
  H.idx = -1;
  for (const p of H.players.values()) p.score = 0;
  $("#h-lobby").hidden = true;
  $("#h-final").hidden = true;
  $("#h-stage").hidden = false;
  nextSong();
}

async function initHost() {
  $("#host").hidden = false;
  hostTT = mountTurntable($("#h-tt"));
  $("#h-start").onclick = startGame;
  $("#h-next").onclick = nextSong;
  $("#h-again").onclick = startGame;
  new EventSource("/moooseca/events").onmessage = e => onHostMsg(JSON.parse(e.data));
  fetch("info").then(r => r.json()).then(i => ($("#h-url").textContent = i.url.replace("http://", "")))
    .catch(() => ($("#h-url").textContent = "Avvia moooseca/server.py"));
  H.all = await fetch("songs.json").then(r => r.json()).catch(() => []);
  renderBoard();
}

/* ================= TELEFONO ================= */
const P = { id: "", name: "", step: 0, phase: "", sent: 0, right: false, pick: null, idx: -1, pending: 0 };
let phoneTT, searchAbort, searchTimer;

function say(html) { $("#p-msg").innerHTML = html; }

function setInput(enabled) {
  $("#p-q").disabled = !enabled;
  $("#p-send").disabled = !enabled || !P.pick;
  if (!enabled) closeSuggest();
}

function notes(count) {
  const box = $("#p-burst");
  for (let i = 0; i < count; i++) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    n.innerHTML = '<use href="#i-note"/>';
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 160;
    n.style.cssText = `--x:calc(-50% + ${Math.cos(a) * d}px);--y:calc(-50% + ${Math.sin(a) * d}px);--r:${Math.random() * 120 - 60}deg;animation-delay:${i * 30}ms`;
    box.append(n);
    setTimeout(() => n.remove(), 2200);
  }
}

function win(r) {
  Object.assign(P, { right: true, pending: r.pts, won: r });
  if (!P.best || r.pts > P.best.pts) P.best = r;
}

function showResult(r) {
  if (r?.ok) {
    win(r);
    say(`<p class="pts">+${r.pts}</p><p class="medal"><svg><use href="#i-check"/></svg>${r.medal}</p>`);
    notes(Math.round(r.pts / 25));
    buzz(r.pts >= 250 ? [60, 40, 60, 40, 160] : r.pts >= 200 ? [60, 40, 120] : [80]);
  } else if (r) {
    say(`<p class="big">Non è questa</p><p class="sub">Riprova col prossimo strumento</p>`);
    buzz(200);
  } else if (P.right) {
    say(`<p class="big">L'hai già indovinata</p><p class="sub">Goditi il resto</p>`);
  } else {
    say(`<p class="big">Arriva un nuovo strumento</p><p class="sub">Preparati a rispondere</p>`);
  }
}

function onPhoneState(m) {
  if (!m.players.some(p => p.id === P.id)) return send({ t: "join", id: P.id, name: P.name });
  if (m.idx !== P.idx) Object.assign(P, { idx: m.idx, right: false, sent: 0, pending: 0, won: null });
  if (m.idx === 0 && m.step === 0) P.best = null;
  const me = m.players.find(p => p.id === P.id);
  P.prev = P.phase;
  P.phase = m.phase;
  P.step = m.step;
  $("#p-round").textContent = m.total ? `Canzone ${m.idx + 1} di ${m.total}` : "";
  renderLayers($("#p-layers"), m.layers, m.nLayers, m.phase === "play");
  phoneTT.classList.toggle("on", m.phase === "play");
  phoneTT.classList.toggle("cover", !!m.reveal);
  runTimer($("#p-time"), m.remaining, m.phase === "write" ? WRITE_MS : PLAY_MS, m.phase === "write");
  setInput(canGuess(m.phase) && !P.right && P.sent !== m.step);
  const phase = { lobby: phoneLobby, play: phonePlay, write: phonePlay, pause: phonePause, reveal: phoneReveal, final: phoneFinal }[m.phase];
  phase(m, me);
  $("#p-score").textContent = me.score + (["play", "write", "pause"].includes(m.phase) ? P.pending : 0);
}

const phoneLobby = () => say(`<p class="big">Sei dentro</p><p class="sub">Aspetta che l'host faccia partire la musica</p>`);
function phonePlay(m) {
  clearTimeout(P.closeTimer);
  P.closeTimer = setTimeout(() => setInput(false), m.remaining);
  if (P.prev === "pause") {
    say(`<p class="countdown go">VIA!</p>`);
    buzz(90);
    P.prev = "play";
    return setTimeout(() => P.phase === "play" && phonePlay({ ...m, remaining: m.remaining - 800 }), 800);
  }
  if (P.right) return say(`<p class="big">L'hai già indovinata</p><p class="sub">Goditi il resto</p>`);
  if (P.sent === m.step) return say(`<p class="big">Risposta inviata</p>`);
  if (m.phase === "write") return say(`<p class="sub">Musica ferma</p><p class="big">Scrivi la canzone</p>`);
  say(`<p class="sub">Ascolta: entra</p><p class="big">${m.layers[m.layers.length - 1]}</p>`);
}
const phonePause = m => (m.step ? showResult(m.results?.[P.id]) : say(`<p class="big">Nuova canzone</p><p class="sub">Si parte tra poco</p>`));
function phoneReveal(m, me) {
  const r = m.results?.[P.id];
  if (r?.ok) {
    win(r);
    notes(Math.round(r.pts / 25));
    buzz(r.pts >= 250 ? [60, 40, 60, 40, 160] : [60, 40, 120]);
  }
  setCover(phoneTT, m.reveal.cover);
  say(`<img class="cover" src="${m.reveal.cover}" alt=""><p class="big"></p><p class="sub"></p><p class="medal"></p>`);
  $("#p-msg .big").textContent = m.reveal.title;
  $("#p-msg .sub").textContent = m.reveal.artist;
  $("#p-msg .medal").textContent = P.won ? `+${P.won.pts} · ${P.won.medal}` : "Questa ti è sfuggita";
}
function phoneFinal(m, me) {
  say(`<p class="sub">Posizione</p><p class="rank">${m.ranks[P.id]}°</p><p class="big">${me.score} punti</p>`
    + (P.best ? `<p class="medal"><svg><use href="#i-check"/></svg>${P.best.medal}</p>` : ""));
  if (m.ranks[P.id] === 1) { notes(16); buzz([80, 50, 80, 50, 300]); }
}

function onCount(n) {
  if (P.phase !== "pause" || !n) return;
  say(`<p class="countdown${n ? "" : " go"}">${n || "VIA!"}</p>`);
  buzz(n ? 30 : 90);
}

function closeSuggest() { $("#p-suggest").hidden = true; }

function renderSuggest(items) {
  const list = $("#p-suggest");
  list.hidden = false;
  if (!items.length) return (list.innerHTML = '<li class="empty">Nessuna canzone trovata</li>');
  list.replaceChildren(...items.map(it => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.innerHTML = '<img alt="" loading="lazy"><div><b></b><span></span></div>';
    li.querySelector("img").src = it.artworkUrl60;
    li.querySelector("b").textContent = it.trackName;
    li.querySelector("span").textContent = it.artistName;
    li.onclick = () => pick(it);
    return li;
  }));
  P.items = items;
}

function search(q) {
  searchAbort?.abort();
  if (q.trim().length < 2) return closeSuggest();
  searchAbort = new AbortController();
  const url = `https://itunes.apple.com/search?media=music&entity=song&limit=8&country=IT&term=${encodeURIComponent(q)}`;
  fetch(url, { signal: searchAbort.signal }).then(r => r.json())
    .then(d => renderSuggest(d.results || []))
    .catch(e => { if (e.name !== "AbortError") $("#p-suggest").innerHTML = '<li class="empty">Ricerca non disponibile: controlla la connessione</li>'; });
}

function pick(it) {
  P.pick = { title: it.trackName, artist: it.artistName };
  $("#p-q").value = `${it.trackName} · ${it.artistName}`;
  $(".search").classList.add("picked");
  $("#p-clear").hidden = false;
  $("#p-send").disabled = false;
  closeSuggest();
  $("#p-q").blur();
}

function clearPick() {
  P.pick = null;
  $(".search").classList.remove("picked");
  $("#p-send").disabled = true;
}

function submitGuess(e) {
  e.preventDefault();
  if (!P.pick && P.items?.length && !$("#p-suggest").hidden) return pick(P.items[0]);
  if (!P.pick || !canGuess(P.phase) || P.sent === P.step || P.right) return;
  send({ t: "guess", id: P.id, step: P.step, title: P.pick.title, artist: P.pick.artist });
  P.sent = P.step;
  const roll = $("#p-roll");
  roll.classList.remove("go");
  void roll.offsetWidth;
  roll.classList.add("go");
  $("#p-q").value = "";
  $("#p-clear").hidden = true;
  clearPick();
  setInput(false);
  say(`<p class="big">Risposta inviata</p>`);
  buzz(25);
}

function initPhone() {
  $("#player").hidden = false;
  phoneTT = mountTurntable($("#p-tt"));
  P.id = localStorage.mqId ||= crypto.randomUUID?.() || String(Math.random()).slice(2);
  $("#p-name").value = localStorage.mqName || "";
  $("#p-join-form").onsubmit = e => {
    e.preventDefault();
    P.name = localStorage.mqName = $("#p-name").value.trim().slice(0, 16);
    if (!P.name) return;
    $("#p-join").hidden = true;
    $("#p-game").hidden = false;
    $("#p-me").textContent = P.name;
    say(`<p class="big">Collegamento…</p>`);
    send({ t: "join", id: P.id, name: P.name });
  };
  $("#p-q").oninput = e => { clearPick(); $("#p-clear").hidden = !e.target.value; clearTimeout(searchTimer); searchTimer = setTimeout(() => search(e.target.value), 250); };
  $("#p-clear").onclick = () => { $("#p-q").value = ""; $("#p-clear").hidden = true; clearPick(); closeSuggest(); $("#p-q").focus(); };
  $("#p-answer").onsubmit = submitGuess;
  new EventSource("/moooseca/events").onmessage = e => {
    const m = JSON.parse(e.data);
    if (!P.name || $("#p-game").hidden) return;
    if (m.t === "state") onPhoneState(m);
    if (m.t === "count") onCount(m.n);
  };
}

if (typeof document !== "undefined") (new URLSearchParams(location.search).has("host") ? initHost : initPhone)();
