// Manche 11 (l'ultima) di Cultura generale: "Moooseca!". Si indovina la canzone: a ogni giro entra uno strumento in più (l'ultimo è la voce).
// Ogni giro: 10 s di ascolto, 10 s per scrivere a musica ferma, 2 s di risultati e 3-2-1. Tempi e punti decisi dal server.
// app.js chiama window.goMusic (a ogni aggiornamento dello stato) e window.goMusicTick (10 volte al secondo).
// Solo il maxischermo suona: audio in assets/moooseca/<id>-<giro>.mp3 e <id>-full.mp3 per la rivelazione. Prova locale: moooseca/.
import { calm, el, h as make, pad2, sendAnswer, setText, tone, vibrate } from "./round-kit.js";
import { createSprite } from "./mascot.js";
const stage = el("music-stage"), tt = stage.querySelector(".mu-tt"), input = el("mu-q"), sendBtn = el("mu-send");
const AUDIO = new URL("../assets/moooseca/", document.baseURI);
const RESULT_MS = 2000, GO_MS = 800;
const MEDALS = ["Orecchio assoluto", "On fire", "Ci sei", "Di misura"];
const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 18.5a3 3 0 1 1-2-2.83V5.2a1 1 0 0 1 .76-.97l10-2.5A1 1 0 0 1 19 2.7v12.8a3 3 0 1 1-2-2.83V7.28l-8 2V18.5Z"/></svg>';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const medalFor = (step, n) => (step === n ? "Salvato dalla voce" : MEDALS[step - 1]);

let state = null, api = null, host = false, roundKey = "", moment = "", pick = null, items = [], sending = false;
let audio = [], full = null, wanted = null, searchAbort = null, searchTimer = 0;

const x = () => state.music;
const player = () => !host && !!state?.me;

/* ---------- Apertura: Biscotto direttore d'orchestra (solo maxischermo, solo al primo giro, durante il 3-2-1) ---------- */
let maestro = null;
function dressConductor(ctx) {
  const px = (x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, hh); };
  for (let k = 0; k < 9; k++) { // camicia bianca tra i risvolti neri del frac
    px(19 + k * .6, 38 + k, 10 - k * 1.2, 1, "#fbf8f2");
    px(16 + k * .6, 38 + k, 3, 1, "#1a1014");
    px(29 - k * .6, 38 + k, 3, 1, "#1a1014");
  }
  px(20, 38, 4, 3, "#c0392f"); px(25, 38, 4, 3, "#c0392f"); px(24, 39, 1, 1, "#7a1f18"); // papillon
}
function drawConductor(m, beat) {
  if (!m.sprite.draw({ state: "count", beat, time: 0 })) return; // disegno invariato: costume e bacchetta ci sono già
  const ctx = m.sprite.canvas.getContext("2d");
  dressConductor(ctx);
  const rad = (70 + 90 * beat) * Math.PI / 180, hx = Math.round(38 + Math.sin(rad) * 8), hy = Math.round(34 + Math.cos(rad) * 8);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i > 6 ? "#ffd84a" : "#fbf8f2"; ctx.fillRect(Math.min(47, hx + 1 + i * .7 | 0), hy - 2 - i, 1, 1); } // bacchetta
}
function conduct(round) {
  const gs = window.gsap;
  if (!host || round !== 1 || maestro || calm() || !gs) return;
  const box = make("div", "mu-maestro"), say = make("p", "mu-say", "Silenzio in sala: si comincia!");
  const sprite = createSprite("biscotto");
  sprite.canvas.setAttribute("aria-hidden", "true");
  box.setAttribute("aria-hidden", "true");
  box.append(say, sprite.canvas);
  stage.append(box);
  const m = maestro = { box, sprite, beat: 0 };
  drawConductor(m, 0);
  const tl = (m.tl = gs.timeline());
  tl.fromTo(sprite.canvas, { xPercent: -160 }, { xPercent: 0, duration: .6, ease: "back.out(1.4)" })
    .fromTo(say, { scale: .6, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: .4, ease: "back.out(2)" }, .3);
  const bar = gs.timeline({ repeat: 3 });
  bar.call(() => tone(660, .07, { type: "triangle", vol: .05 }))
    .to(m, { beat: 1, duration: .22, ease: "power2.out", onUpdate: () => drawConductor(m, m.beat) }, 0)
    .to(sprite.canvas, { y: -5, duration: .22, ease: "power2.out" }, 0)
    .to(m, { beat: 0, duration: .28, ease: "power3.in", onUpdate: () => drawConductor(m, m.beat) }, .22)
    .to(sprite.canvas, { y: 0, duration: .28, ease: "bounce.out" }, .22);
  tl.add(bar, .7);
}
function endConduct() {
  if (!maestro) return;
  const { box, tl } = maestro;
  maestro = null;
  tl.kill();
  window.gsap.to(box, { opacity: 0, duration: .25, onComplete: () => box.remove() });
}

/* ---------- Biscotto DJ: sempre dietro la consolle, balla a tempo e reagisce (host e telefono) ---------- */
const BEAT = 60 / 112; // shortcut: tempo fisso 112 BPM, le canzoni non dichiarano il loro; da cambiare se arriva un BPM per brano
const LINES = {
  cheer: ["Che orecchio!", "Hit centrata!", "Drop perfetto!", "Bis, bis!"],
  sad: ["Nota falsa…", "Fuori tempo!", "Stonati!", "Mi cadono le cuffie"],
  go: ["Si parte!", "Volume su!", "Dai il ritmo!"],
  reveal: ["Ecco il disco!", "Applausi al DJ!"],
};
const pickLine = (k) => LINES[k][Math.floor(Math.random() * LINES[k].length)];
let dj = null;

function djBuild() {
  const box = make("div", "mu-dj"), say = make("p", "mu-dj-say"), desk = make("div", "mu-desk");
  desk.innerHTML = '<i class="mu-dk"></i><span class="mu-mix"><b></b><b></b><b></b><b></b></span><i class="mu-dk"></i>';
  const sprite = createSprite("biscotto", { outfit: "dj" });
  box.setAttribute("aria-hidden", "true");
  box.append(say, sprite.canvas, desk);
  stage.append(box);
  const gs = window.gsap;
  dj = { box, say, sprite, cur: "", base: "idle", busy: false, tl: null, leds: desk.querySelectorAll(".mu-mix b"), spin: gs?.to(desk.querySelectorAll(".mu-dk"), { rotation: "+=360", duration: 1.8, ease: "none", repeat: -1, paused: true }) };
  new IntersectionObserver(([e]) => { // fuori schermo (altra manche): tutto fermo
    if (!e.isIntersecting) { dj.tl?.pause(); dj.spin?.pause(); } else if (dj.cur) djPlay(dj.cur);
  }).observe(stage);
}

function djSay(kind) {
  const gs = window.gsap, say = dj.say;
  say.textContent = pickLine(kind);
  if (!gs || calm()) { say.style.opacity = 1; setTimeout(() => (say.style.opacity = 0), 1800); return; }
  gs.killTweensOf(say);
  gs.timeline().fromTo(say, { scale: .5, opacity: 0, transformOrigin: "0% 100%" }, { scale: 1, opacity: 1, duration: .3, ease: "back.out(2.2)" })
    .to(say, { opacity: 0, duration: .25 }, "+=1.4");
}

// mood: idle | dance | cheer | sad. Solo transform: la tela si ridisegna ad ogni battito, non ad ogni fotogramma.
function djPlay(mood) {
  const gs = window.gsap, cv = dj.sprite.canvas, draw = (state, beat = 0, mouth) => dj.sprite.draw({ state, beat, time: 0, mouth });
  dj.cur = mood;
  dj.tl?.kill();
  if (!gs || calm()) { draw(mood === "cheer" ? "cheer" : mood === "sad" ? "land" : "idle", 0, mood === "sad" ? "o" : undefined); return; }
  gs.set(cv, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 100%" });
  const back = () => { dj.busy = false; djPlay(dj.base); };
  const tl = (dj.tl = gs.timeline());
  dj.spin?.paused(mood !== "dance");
  if (mood === "dance") {
    tl.repeat(-1).call(draw, ["count", 1]).to(cv, { y: -7, rotation: -3, duration: BEAT / 2, ease: "power2.out" }, 0)
      .to(dj.leds, { scaleY: 1, duration: BEAT / 2, stagger: .04, ease: "power2.out" }, 0)
      .call(draw, ["count", 0], null, BEAT / 2).to(cv, { y: 0, rotation: 3, duration: BEAT / 2, ease: "power2.in" }, BEAT / 2)
      .to(dj.leds, { scaleY: .3, duration: BEAT / 2, stagger: .04, ease: "power2.in" }, BEAT / 2);
  } else if (mood === "cheer") {
    tl.repeat(2).call(draw, ["cheer"]).to(cv, { y: -14, duration: .2, ease: "power2.out" }).to(cv, { y: 0, duration: .4, ease: "bounce.out" })
      .eventCallback("onComplete", back);
  } else if (mood === "sad") {
    tl.call(draw, ["land", 0, "o"]).fromTo(cv, { x: -4, rotation: -5 }, { x: 4, rotation: 5, duration: .13, ease: "sine.inOut", repeat: 7, yoyo: true })
      .to(cv, { x: 0, rotation: 0, duration: .15 }).eventCallback("onComplete", back);
  } else {
    tl.repeat(-1).call(draw, ["idle"]).to(cv, { y: -2, duration: 1, yoyo: true, repeat: 1, ease: "sine.inOut" });
  }
}

function djBase(mood) {
  if (!dj) djBuild();
  dj.base = mood;
  if (!dj.busy && dj.cur !== mood) djPlay(mood);
}

function djReact(mood, line) {
  if (!dj) return;
  dj.busy = mood === "cheer" || mood === "sad";
  if (dj.busy) djPlay(mood);
  djSay(line);
}

// Una volta per momento: chi ha indovinato dà la reazione (maxischermo: qualcuno ha preso lo strumento; telefono: il suo risultato)
function djOnMoment(w) {
  const me = state.me;
  if (w.kind === "play" && w.go) djReact("none", "go");
  else if (w.kind === "reveal") djReact(host || me?.step ? "cheer" : "sad", host || me?.step ? "reveal" : "sad");
  else if (w.kind === "result") {
    const ok = host || !me ? Object.values(x().answered).some((a) => a.step === w.step) : me.guesses?.[w.step];
    if (host || me) djReact(ok ? "cheer" : "sad", ok ? "cheer" : "sad");
  }
}

// Dove siamo nella canzone: giro, ascolto / scrittura / risultati / 3-2-1, millisecondi rimasti
function where(remaining, untilStart) {
  const m = x();
  if (m.title) return { kind: "reveal", step: m.layers.length };
  if (untilStart > 0) return { kind: "intro", step: 0, n: Math.ceil(untilStart / 1000) };
  const elapsed = state.duration_ms - remaining;
  const step = Math.min(m.layers.length, Math.floor(elapsed / m.step_ms) + 1), within = elapsed - (step - 1) * m.step_ms;
  if (remaining <= 0) return { kind: "closing", step };
  if (within < m.play_ms) return { kind: "play", step, left: m.play_ms - within, total: m.play_ms, go: within < GO_MS };
  if (within < m.play_ms + m.write_ms) return { kind: "write", step, left: m.play_ms + m.write_ms - within, total: m.write_ms };
  const gap = within - m.play_ms - m.write_ms;
  return gap < RESULT_MS ? { kind: "result", step } : { kind: "count", step, n: Math.max(1, 3 - Math.floor((gap - RESULT_MS) / 1000)) };
}

function renderLayers(step, live) {
  const m = x(), list = el("mu-layers");
  const sig = `${step}/${live}/${m.layers.length}`;
  if (list.dataset.sig === sig) return;
  list.dataset.sig = sig;
  list.replaceChildren(...m.layers.map((name, i) => {
    const li = document.createElement("li");
    li.textContent = i < step ? name : "In arrivo";
    li.className = i >= step ? "locked" : i === step - 1 ? `now${live ? "" : " still"}` : "done";
    return li;
  }));
}

function renderTime(w) {
  const bar = el("mu-time"), left = w.left || 0;
  bar.classList.toggle("live", left > 0);
  bar.classList.toggle("write", w.kind === "write");
  bar.style.setProperty("--p", left ? 1 - left / w.total : 0);
  setText(bar.querySelector("span"), `0:${pad2(Math.ceil(left / 1000))}`);
}

function countBig(text, go) {
  const box = el("mu-count");
  if (box.dataset.text === text) return;
  box.dataset.text = text;
  if (!text) return box.replaceChildren();
  const b = document.createElement("b");
  b.textContent = text;
  if (go) b.className = "go";
  box.replaceChildren(b);
}

function notes(count) {
  const box = el("mu-burst");
  for (let i = 0; i < count; i++) {
    const n = document.createElement("span");
    n.innerHTML = NOTE;
    const svg = n.firstChild, a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 160;
    svg.style.cssText = `--x:calc(-50% + ${Math.cos(a) * d}px);--y:calc(-50% + ${Math.sin(a) * d}px);--r:${Math.random() * 120 - 60}deg;animation-delay:${i * 30}ms`;
    box.append(svg);
    setTimeout(() => svg.remove(), 2200);
  }
}

function say(parts) {
  el("mu-msg").replaceChildren(...parts.map(([cls, text]) => Object.assign(document.createElement("p"), { className: cls, textContent: text })));
}

/* ---------- maxischermo ---------- */
function fireText(step, n, next) {
  if (!n) return `Nessuno ancora. Ora entra: ${next}`;
  if (step === 1) return plural(n, "persona ha l'orecchio assoluto", "persone hanno l'orecchio assoluto");
  if (step === 2) return plural(n, "persona è on fire", "persone sono on fire");
  if (step === 3) return plural(n, "persona ci è arrivata", "persone ci sono arrivate");
  return plural(n, "persona l'ha presa per un pelo", "persone l'hanno presa per un pelo");
}

function renderBoard(w) {
  const m = x(), open = w.kind === "play" || w.kind === "write";
  const rows = state.players.map((p) => {
    const a = m.answered[p.user_id] || { last: 0, step: 0 };
    const ok = a.step && (w.kind === "reveal" || a.step < w.step || (a.step === w.step && !open));
    return { p, a, ok, sent: open && a.last === w.step };
  });
  const sig = JSON.stringify(rows.map((r) => [r.p.user_id, r.p.score, r.ok, r.sent]));
  const board = el("mu-board");
  if (board.dataset.sig === sig) return;
  board.dataset.sig = sig;
  board.replaceChildren(...rows.map(({ p, a, ok, sent }) => {
    const li = document.createElement("li"), dot = document.createElement("i");
    dot.className = `dot${ok ? " ok" : sent ? " sent" : ""}`;
    li.append(dot, p.nickname);
    if (w.kind === "reveal" && a.step) li.append(Object.assign(document.createElement("span"), { className: "gain", textContent: `+${300 - 50 * (a.step - 1)}` }));
    li.append(Object.assign(document.createElement("b"), { textContent: String(p.score) }));
    return li;
  }));
}

function showFire(w) {
  const m = x(), all = Object.values(m.answered);
  const fresh = all.filter((a) => a.step === w.step).length, fire = el("mu-fire");
  fire.innerHTML = NOTE;
  fire.append(fireText(w.step, fresh, m.layers[w.step] || ""));
  fire.classList.toggle("cold", !fresh);
  fire.classList.add("show");
  setTimeout(() => fire.classList.remove("show"), RESULT_MS);
}

// L'audio si scarica per intero (blob): il sito non serve i file a pezzi e, senza, dopo una pausa non si può riprendere dal punto giusto
function track(file) {
  const url = new URL(file, AUDIO), a = Object.assign(new Audio(), { preload: "auto" });
  fetch(url).then((r) => { if (!r.ok) throw new Error(`Audio ${r.status}`); return r.blob(); })
    .then((blob) => (a.src = URL.createObjectURL(blob)))
    .catch((e) => { console.warn(e); a.src = url; });
  return a;
}

function stopAudio() {
  audio.forEach((a) => a.pause());
}

// Il maxischermo segue l'orologio del server: suona lo strumento giusto dal punto giusto, anche dopo una pausa
function syncAudio(w, paused) {
  if (!audio.length) return;
  if (w.kind === "reveal") {
    stopAudio();
    wanted = paused ? null : full;
    if (full?.src && full.dataset.started !== roundKey) {
      full.dataset.started = roundKey;
      full.currentTime = 0;
      play(full);
    }
    if (paused) full?.pause();
    return;
  }
  full?.pause();
  const want = !paused && w.kind === "play" ? audio[w.step - 1] : null;
  wanted = want;
  for (const a of audio) if (a !== want && !a.paused) a.pause();
  if (!want?.src) return;
  const at = (x().play_ms - w.left) / 1000;
  if (want.paused || Math.abs(want.currentTime - at) > 0.35) {
    want.currentTime = at;
    play(want);
  }
}

function play(a) {
  a.play().then(() => (el("mu-audio").hidden = true)).catch(() => (el("mu-audio").hidden = false));
}

/* ---------- telefono ---------- */
function phoneMessage(w, me) {
  const m = x(), mine = me.guesses?.[w.step];
  if (w.kind === "intro") return say([["countdown", String(w.n)]]);
  if (w.kind === "count") return say([["countdown", String(w.n)]]);
  if (w.kind === "play" && w.go) return say([["countdown go", "VIA!"]]);
  if (w.kind === "closing") return say([["big", "Tempo scaduto"], ["sub", "Ecco la canzone…"]]);
  if (me.step && me.step < w.step) return say([["big", "L'hai già indovinata"], ["sub", "Goditi il resto"]]);
  if (w.kind === "result") {
    if (mine === true) return say([["pts", `+${me.points}`], ["medal", medalFor(w.step, m.layers.length)]]);
    if (mine === false) return say([["big", "Non è questa"], ["sub", "Riprova col prossimo strumento"]]);
    return say([["big", "Arriva un nuovo strumento"], ["sub", "Preparati a rispondere"]]);
  }
  if (mine !== undefined) return say([["big", "Risposta inviata"]]);
  if (w.kind === "write") return say([["sub", "Musica ferma"], ["big", "Scrivi la canzone"]]);
  say([["sub", "Ascolta: entra"], ["big", m.layers[w.step - 1]]]);
}

function phoneReveal(me) {
  const m = x(), box = el("mu-msg"), img = Object.assign(new Image(), { className: "cover", alt: "", src: m.cover });
  say([["big", m.title], ["sub", m.artist], ["medal", me.step ? `+${me.points} · ${medalFor(me.step, m.layers.length)}` : "Questa ti è sfuggita"]]);
  box.prepend(img);
}

// Effetti una volta sola quando si entra in un momento nuovo (vibrazione, note che volano, popup)
function enter(w) {
  const me = state.me;
  djOnMoment(w);
  if (host) {
    if (w.kind === "result") showFire(w);
    return;
  }
  if (!me) return;
  if (w.kind === "intro" || w.kind === "count") vibrate(30);
  if (w.kind === "play" && w.go) vibrate(90);
  if (w.kind === "write") vibrate(40);
  if (w.kind === "result" && me.guesses?.[w.step] === true) {
    notes(Math.round(me.points / 25));
    vibrate(me.points >= 250 ? [60, 40, 60, 40, 160] : me.points >= 200 ? [60, 40, 120] : [80]);
  }
  if (w.kind === "result" && me.guesses?.[w.step] === false) vibrate(200);
  if (w.kind === "reveal") phoneReveal(me);
}

function canAnswer(w) {
  const me = state.me;
  return player() && state.room.phase === "question" && (w.kind === "play" || w.kind === "write") && !me.step && me.guesses?.[w.step] === undefined;
}

function setInput(enabled) {
  input.disabled = !enabled;
  sendBtn.disabled = !enabled || !pick || sending;
  if (!enabled) el("mu-suggest").hidden = true;
}

function clearPick() {
  pick = null;
  stage.querySelector(".mu-search").classList.remove("picked");
  sendBtn.disabled = true;
}

function choose(it) {
  pick = { title: it.trackName, artist: it.artistName };
  input.value = `${it.trackName} · ${it.artistName}`;
  stage.querySelector(".mu-search").classList.add("picked");
  el("mu-clear").hidden = false;
  el("mu-suggest").hidden = true;
  sendBtn.disabled = sending;
  input.blur();
}

function renderSuggest(list) {
  const box = el("mu-suggest");
  box.hidden = false;
  items = list;
  if (!list.length) return (box.innerHTML = '<li class="empty">Nessuna canzone trovata</li>');
  box.replaceChildren(...list.map((it) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.innerHTML = '<img alt="" loading="lazy"><div><b></b><span></span></div>';
    li.querySelector("img").src = it.artworkUrl60;
    li.querySelector("b").textContent = it.trackName;
    li.querySelector("span").textContent = it.artistName;
    li.onclick = () => choose(it);
    return li;
  }));
}

// Ricerca nel catalogo Apple Music (iTunes Search API, gratuita e senza chiavi) per scrivere il titolo esatto
function search(q) {
  searchAbort?.abort();
  if (q.trim().length < 2) return (el("mu-suggest").hidden = true);
  searchAbort = new AbortController();
  const url = `https://itunes.apple.com/search?media=music&entity=song&limit=8&country=IT&term=${encodeURIComponent(q)}`;
  fetch(url, { signal: searchAbort.signal }).then((r) => r.json())
    .then((d) => !input.disabled && renderSuggest(d.results || []))
    .catch((e) => { if (e.name !== "AbortError") el("mu-suggest").innerHTML = '<li class="empty">Ricerca non disponibile: controlla la connessione</li>'; });
}

async function submit(e) {
  e.preventDefault();
  if (!pick && items.length && !el("mu-suggest").hidden) return choose(items[0]);
  if (!pick || sending || sendBtn.disabled || !state || !api) return;
  sending = true;
  const { room } = state, title = pick.title;
  input.value = "";
  el("mu-clear").hidden = true;
  clearPick();
  setInput(false);
  say([["big", "Risposta inviata"]]);
  vibrate(25);
  try {
    await sendAnswer(api, room, { answer: title });
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
  }
}

/* ---------- ganci per app.js ---------- */
function setupRound(s) {
  roundKey = `${s.room.id}/${s.room.round}`;
  moment = "";
  stopAudio();
  full?.pause();
  for (const a of [...audio, full]) if (a?.src.startsWith("blob:")) URL.revokeObjectURL(a.src);
  audio = [];
  full = null;
  tt.classList.remove("cover", "on");
  tt.querySelector(".mu-label img")?.remove();
  el("mu-reveal").hidden = true;
  el("mu-count").replaceChildren();
  el("mu-layers").dataset.sig = "";
  input.value = "";
  el("mu-clear").hidden = true;
  clearPick();
  if (host && s.music.audio) {
    const id = s.music.audio;
    audio = s.music.layers.map((_, i) => track(`${id}-${i + 1}.mp3`));
    full = track(`${id}-full.mp3`);
  }
}

function reveal() {
  const m = x();
  const img = tt.querySelector(".mu-label img") || tt.querySelector(".mu-label").appendChild(Object.assign(new Image(), { alt: "" }));
  if (img.getAttribute("src") !== m.cover) img.src = m.cover;
  tt.classList.add("cover");
  el("mu-reveal").hidden = false;
  setText(el("mu-reveal").querySelector(".t"), m.title);
  setText(el("mu-reveal").querySelector(".a"), m.artist);
}

window.goMusic = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  if (`${s.room.id}/${s.room.round}` !== roundKey) setupRound(s);
  if (s.music.title) reveal();
  setText(el("mu-round"), `${s.room.round}/${s.music.total}`);
  // Sul telefono, indovinata la canzone (o alla soluzione) il campo di ricerca sparisce e lascia spazio al risultato
  stage.toggleAttribute("data-done", !isHost && (!!s.me?.step || !!s.music.title));
  setText(el("mu-points"), String((s.me?.score || 0) + (s.music.title ? 0 : s.me?.points || 0)));
};

window.goMusicTick = (s, remaining, untilStart) => {
  if (!s.music || `${s.room.id}/${s.room.round}` !== roundKey) return;
  state = s;
  const paused = s.room.phase === "paused", w = where(remaining, untilStart);
  const key = `${roundKey}/${w.kind}/${w.step}/${w.n || ""}/${w.go ? 1 : ""}`;
  renderLayers(w.kind === "reveal" ? x().layers.length : w.step, w.kind === "play" && !paused);
  renderTime(w);
  tt.classList.toggle("on", (w.kind === "play" || w.kind === "reveal") && !paused);
  djBase((w.kind === "play" || w.kind === "reveal") && !paused ? "dance" : "idle");
  if (w.kind === "intro") conduct(s.room.round);
  else endConduct();
  countBig(host && w.kind === "intro" || host && w.kind === "count" ? String(w.n) : host && w.go ? "VIA!" : "", !!w.go);
  if (host) {
    renderBoard(w);
    syncAudio(w, paused);
  }
  const last = s.room.round === s.music.total && s.room.manche === s.room.manche_total;
  setText(el("mu-phase"), paused ? "In pausa"
    : w.kind === "reveal" ? (!s.can_control ? "Ecco la canzone" : last ? "Ecco la canzone. Poi il podio." : "Ecco la canzone. Premi Avanti.")
    : w.kind === "intro" ? "Pronti ad ascoltare…"
    : w.kind === "write" ? "Musica ferma: scrivete la canzone esatta"
    : w.kind === "play" ? `Entra: ${x().layers[w.step - 1]}`
    : w.kind === "closing" ? "Tempo scaduto"
    : `Tra poco entra: ${x().layers[w.step] || ""}`);
  if (key !== moment) {
    moment = key;
    enter(w);
    if (player() && w.kind !== "reveal") phoneMessage(w, s.me);
  }
  if (!host) setInput(canAnswer(w) && !paused && !sending);
};

input.addEventListener("input", () => {
  clearPick();
  el("mu-clear").hidden = !input.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => search(input.value), 250);
});
el("mu-clear").addEventListener("click", () => {
  input.value = "";
  el("mu-clear").hidden = true;
  clearPick();
  el("mu-suggest").hidden = true;
  input.focus();
});
el("mu-answer").addEventListener("submit", submit);
// Se il browser blocca l'audio, un tocco sul pulsante lo sblocca (da lì in poi suona da solo)
el("mu-audio").addEventListener("click", () => {
  el("mu-audio").hidden = true;
  if (wanted) play(wanted);
});
