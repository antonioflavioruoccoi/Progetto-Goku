// Manche 8 di Cultura generale: "Flashback: Edizione Straordinaria". Si legge una notizia e si indovina l'anno.
// app.js chiama window.goFlashback (a ogni aggiornamento dello stato) e window.goFlashbackTick (10 volte al secondo).
import { calm, el, h as make, pad2, sendAnswer, setText, tone, vibrate } from "./round-kit.js";
import { createPresenter } from "./presenter.js";
import { flashbackVerdict } from "./flashback-verdict.js";
const stage = el("flashback-stage");
const range = el("fb-range");
const OPENING_MS = 7000; // durata dell'intro della prima notizia (FLASHBACK_INTRO_FIRST nel server)
const INKS = ["#b3261e", "#1f4e79", "#2e6b3a", "#8a4b0f", "#5b3a8c", "#0f6b6b", "#9c2f6b", "#4a4a4a"];

let state = null, api = null, roundKey = "", touched = false, sending = false, pending = null, autoSent = "", shownKey = "", verdictKey = "";

// Biscotto conduttore del TG dentro una vecchia TV: posto fisso, solo micro-reazioni
const TV = '<span class="fb-crt-ant"></span><div class="fb-crt-cab"><div class="fb-crt-screen"><div class="fb-crt-studio"></div><div class="fb-crt-desk"></div>'
  + '<p class="fb-crt-lower"><b>TG Biscotto</b><span>Edizione straordinaria</span></p><i class="fb-crt-line"></i></div><div class="fb-crt-panel"><i></i><i></i><u></u></div></div>';
const biscotto = createPresenter({
  outfit: "anchor", boxClass: "fb-host", sayClass: "fb-say",
  layout: (parent, box, canvas, bubble) => {
    const tv = make("div", "fb-crt");
    tv.setAttribute("aria-hidden", "true");
    tv.innerHTML = TV;
    tv.querySelector(".fb-crt-studio").append(canvas);
    box.append(tv, bubble);
  },
});
const gsapOn = () => window.gsap && !calm() && biscotto.box?.isConnected;
// Cambio notizia: la TV si riaccende con la riga bianca
function tvFlash() {
  if (!gsapOn()) return;
  const box = biscotto.box;
  window.gsap.timeline()
    .fromTo(box.querySelector(".fb-crt-line"), { opacity: 1, scaleX: .05 }, { scaleX: 1, duration: .18, ease: "power2.out" })
    .fromTo(box.querySelector(".fb-crt-studio"), { scaleY: .02 }, { scaleY: 1, duration: .45, ease: "expo.out" }, ">-.04")
    .to(box.querySelector(".fb-crt-line"), { opacity: 0, duration: .25 }, "<");
}
// Scoop: annuisce sorridendo. Bufala: scuote la testa.
function react(kind) {
  if (!kind) return;
  biscotto.begin(`${roundKey}/${kind}`, kind === "scoop" ? "wave" : "land", 1800);
  if (!gsapOn()) return;
  const head = biscotto.sprite.canvas;
  window.gsap.killTweensOf(head);
  if (kind === "scoop") window.gsap.fromTo(head, { y: 0 }, { y: 3, duration: .16, repeat: 5, yoyo: true, ease: "sine.inOut" });
  else window.gsap.fromTo(head, { rotation: 0 }, { keyframes: { rotation: [-6, 6, -5, 5, -2, 0] }, duration: .7, ease: "none", transformOrigin: "50% 40%" });
}
const ASKS = ["In diretta dalla redazione: che anno era?", "Occhio alla data, colleghi.", "Le fonti tacciono. Andate a naso.", "Si va in stampa: mi serve l'anno!"];

const year = () => +range.value;
function showYear() {
  setText(el("fb-year"), String(year()));
  range.style.setProperty("--fill", `${(year() - range.min) / (range.max - range.min) * 100}%`);
}

function setupRound(s) {
  const x = s.flashback, sameRoom = roundKey.startsWith(`${s.room.id}/`);
  // Dalla seconda notizia la pagina vecchia si gira e sotto c'e' la nuova
  if (sameRoom && s.room.round > 1 && !calm()) {
    const leaf = el("fb-paper").cloneNode(true);
    leaf.removeAttribute("id");
    for (const node of leaf.querySelectorAll("[id]")) node.removeAttribute("id");
    leaf.classList.add("fb-leaf");
    leaf.setAttribute("aria-hidden", "true");
    leaf.addEventListener("animationend", () => leaf.remove(), { once: true });
    el("fb-desk").append(leaf);
  }
  roundKey = `${s.room.id}/${s.room.round}`;
  setText(el("fb-headline"), x.title);
  setText(el("fb-sub"), x.subtitle);
  setText(el("fb-day"), x.day);
  setText(el("fb-year-slot"), "????");
  setText(el("fb-date"), "");
  el("fb-stamp").hidden = true;
  range.min = x.min_year;
  range.max = x.max_year;
  // Si parte sempre dal 1900: nessun vantaggio per chi non tocca nulla
  range.value = 1900;
  touched = false;
  pending = null;
  stage.removeAttribute("data-revealed");
  el("fb-board").replaceChildren();
  el("fb-board").dataset.signature = "";
  el("fb-axis").replaceChildren();
  setText(el("fb-result"), "");
  showYear();
}

function stamp(kind, text) {
  const node = el("fb-stamp");
  node.dataset.kind = kind;
  node.textContent = text;
  node.hidden = false;
}

// Coriandoli di carta di giornale per l'anno esatto
function paperConfetti() {
  if (calm()) return;
  const box = make("div", "fb-confetti");
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 46; i++) {
    const bit = make("i");
    bit.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`);
    bit.style.setProperty("--d", `${(Math.random() * .9).toFixed(2)}s`);
    bit.style.setProperty("--t", `${(2.2 + Math.random() * 1.6).toFixed(2)}s`);
    bit.style.setProperty("--r", `${Math.round(Math.random() * 900 - 450)}deg`);
    bit.style.setProperty("--w", `${10 + Math.round(Math.random() * 16)}px`);
    box.append(bit);
  }
  stage.append(box);
  setTimeout(() => box.remove(), 4500);
}

// Tempi in ms della soluzione a puntate, uguali su telefono e maxischermo
const FIRST_DOT = 500;
const beat = (n) => Math.min(800, Math.round(4000 / Math.max(1, n)));
const showMs = (n) => calm() ? 0 : FIRST_DOT + n * beat(n) + 400;

// Linea del tempo: l'anno giusto e un pallino per ogni giocatore
function renderTimeline(x, s) {
  const years = [x.year, ...x.picks.map((p) => p.year)];
  const pad = Math.max(4, (Math.max(...years) - Math.min(...years)) * .08);
  const lo = Math.max(x.min_year, Math.floor(Math.min(...years) - pad)), hi = Math.min(x.max_year, Math.ceil(Math.max(...years) + pad));
  const span = Math.max(1, hi - lo), at = (y) => `${(y - lo) / span * 100}%`;
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find((n) => span / n <= 9) || 100;
  const ticks = [];
  for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) {
    const tick = make("span", "fb-tick", String(y));
    tick.style.left = at(y);
    ticks.push(tick);
  }
  const answer = make("b", "fb-answer-mark", String(x.year));
  answer.style.left = at(x.year);
  answer.style.animationDelay = `${Math.max(0, showMs(x.picks.length) - 300)}ms`;
  // Entrano dal più lontano al più vicino
  const order = [...x.picks].sort((a, b) => Math.abs(b.year - x.year) - Math.abs(a.year - x.year));
  // Pallini vicini vanno su righe diverse per non coprirsi
  const lanes = [];
  const dots = [...x.picks].sort((a, b) => a.year - b.year).map((p) => {
    const pos = (p.year - lo) / span;
    let lane = lanes.findIndex((last) => pos - last > .09);
    if (lane < 0) lane = lanes.length < 4 ? lanes.length : lanes.indexOf(Math.min(...lanes));
    lanes[lane] = pos;
    const dot = make("span", "fb-dot");
    dot.style.left = at(p.year);
    dot.style.setProperty("--lane", lane);
    dot.style.setProperty("--ink", INKS[[...p.user_id].reduce((n, c) => n + c.charCodeAt(0), 0) % INKS.length]);
    dot.style.animationDelay = `${FIRST_DOT + order.indexOf(p) * beat(x.picks.length)}ms`;
    if (p.user_id === s.me?.user_id) dot.setAttribute("aria-current", "true");
    dot.append(make("i"), make("small", "", `${p.nickname} · ${p.year}`));
    return dot;
  });
  el("fb-axis").replaceChildren(...ticks, answer, ...dots);
  el("fb-axis").setAttribute("aria-label", `Anno giusto ${x.year}. ` + x.picks.map((p) => `${p.nickname}: ${p.year}`).join(", "));
}

function renderBoard(s) {
  const board = el("fb-board");
  const picks = new Map(s.flashback.picks.map((p) => [p.user_id, p]));
  const rows = s.players.slice(0, 6);
  const signature = JSON.stringify(rows.map((p) => [p.user_id, p.score, p.rank, picks.get(p.user_id)?.points]));
  if (board.dataset.signature === signature) return;
  board.dataset.signature = signature;
  board.replaceChildren(...rows.map((p, i) => {
    const pick = picks.get(p.user_id);
    const row = make("li");
    row.style.setProperty("--i", i);
    if (p.user_id === s.me?.user_id) row.setAttribute("aria-current", "true");
    row.append(make("span", "", `${p.rank}. ${p.nickname}`), make("small", "", pick ? `${pick.year} · +${pick.points}` : "nessun anno"), make("strong", "", `${p.score} pt`));
    return row;
  }));
}

function drumroll(n, x) {
  for (let i = 0; i < n; i++) tone(300 + i * 70, .09, { at: (FIRST_DOT + i * beat(n)) / 1000 });
  const end = Math.max(0, showMs(n) - 300) / 1000;
  tone(180, .3, { at: end, to: 60, type: "sawtooth" });
  if (x.picks.some((p) => Math.abs(p.year - x.year) <= 5)) [523, 659, 784].forEach((f, i) => tone(f, .18, { at: end + .35 + i * .12 }));
}

// Il momento della verità: anno sul giornale, classifica, Biscotto e, sul telefono, il proprio timbro
function verdict(s, player) {
  const x = s.flashback, me = s.me;
  setText(el("fb-year-slot"), String(x.year));
  setText(el("fb-date"), x.date);
  if (!player) {
    const offs = x.picks.map((p) => Math.abs(p.year - x.year));
    biscotto.say(flashbackVerdict(x.picks, x.year));
    react(Math.min(...offs) <= 5 ? "scoop" : Math.max(...offs) >= 50 ? "fake" : "");
    return renderBoard(s);
  }
  const mine = me.choice;
  const diff = mine ? Math.abs(mine - x.year) : null;
  if (diff === 0) {
    stamp("scoop", "SCOOP!");
    vibrate(700);
    paperConfetti();
  } else if (diff !== null && diff <= 5) {
    stamp("ok", "Notizia verificata");
    vibrate([40, 60, 120]);
  } else if (diff !== null && diff >= 50) {
    stamp("fake", "Bufala");
    vibrate([80, 50, 80]);
  } else vibrate(40);
  biscotto.say(diff === null ? "Niente anno? Linea alla pubblicità." : diff === 0 ? "Scoop! Anno in pieno." : diff <= 5 ? "Notizia verificata, bravo." : diff >= 50 ? "Bufala! Smentita in diretta." : "Fonte così così…");
  react(diff !== null && diff <= 5 ? "scoop" : diff === null || diff >= 50 ? "fake" : "");
  setText(el("fb-result"), mine === null || mine === undefined ? `Era il ${x.year}. Nessun anno inviato · 0 punti`
    : diff === 0 ? `Era proprio il ${x.year}! +${me.points} punti`
    : `Era il ${x.year}, tu hai detto ${mine}: ${diff} ${diff === 1 ? "anno" : "anni"} di scarto · +${me.points} punti`);
}

function reveal(s, player) {
  if (verdictKey === roundKey) return player ? undefined : renderBoard(s);
  if (shownKey === roundKey) return;
  const key = shownKey = roundKey, x = s.flashback, n = x.picks.length;
  biscotto.begin(`${key}/reveal`, "point", showMs(n));
  biscotto.say("Controllo le fonti…");
  if (player) setText(el("fb-result"), "Controllo le fonti…");
  else {
    renderTimeline(x, s);
    drumroll(n, x);
  }
  setTimeout(() => {
    if (key !== roundKey || !state.flashback) return;
    verdictKey = key;
    verdict(state, player);
  }, showMs(n));
}

window.goFlashback = (s, host, tools) => {
  state = s;
  api = tools;
  const x = s.flashback, room = s.room, me = s.me;
  if (`${room.id}/${room.round}` !== roundKey) setupRound(s);
  const revealed = x.year !== undefined;
  const player = !host && !!me;
  stage.dataset.phase = revealed ? "reveal" : "question";
  stage.toggleAttribute("data-done", !!me?.done);
  setText(el("fb-round"), `${room.round}/${x.total}`);
  const count = `${s.received}/${s.players.length}`;
  if (el("fb-count").dataset.count !== count) {
    el("fb-count").dataset.count = count;
    el("fb-count").replaceChildren(make("b", "", count), s.players.length === 1 ? " ha risposto" : " hanno risposto");
  }
  biscotto.show(stage);
  if (!revealed && biscotto.begin(`${roundKey}/question`, "idle", 0)) {
    biscotto.say(biscotto.pick(ASKS));
    tvFlash();
  }
  if (revealed) {
    stage.setAttribute("data-revealed", "");
    reveal(s, player);
  } else if (player && me.done && me.choice) setText(el("fb-sent-year"), String(me.choice));
};

window.goFlashbackTick = (s, remaining, untilStart) => {
  if (!s.flashback || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const revealed = s.flashback.year !== undefined;
  const intro = !revealed && untilStart > 0;
  // Prima notizia: "Edizione straordinaria" anni '80, filtro vintage e giornale che cade (chi entra tardi salta avanti)
  const opening = intro && s.room.round === 1 && !calm();
  if (opening && !stage.hasAttribute("data-opening")) stage.style.setProperty("--fb-skip", `${Math.max(0, OPENING_MS - untilStart)}ms`);
  stage.toggleAttribute("data-opening", opening);
  stage.toggleAttribute("data-intro", intro);
  const seconds = Math.ceil((revealed ? 0 : intro ? untilStart : remaining) / 1000);
  setText(el("fb-seconds"), pad2(seconds));
  stage.toggleAttribute("data-urgent", !intro && !revealed && seconds <= 10 && s.room.phase === "question");
  el("fb-progress").firstElementChild.style.transform = `scaleX(${revealed ? 0 : Math.min(1, remaining / s.duration_ms)})`;
  const last = s.room.round === s.flashback.total;
  setText(el("fb-phase"), s.room.phase === "paused" ? "In pausa"
    : revealed ? (!s.can_control ? "Ecco l'anno giusto" : last ? "Ecco l'anno giusto. Poi il podio." : "Ecco l'anno giusto. Premi Avanti.")
    : intro ? (s.room.round === 1 ? "Edizione straordinaria in arrivo…" : "Si gira pagina…")
    : s.me?.done ? "Anno inviato: guarda lo schermo"
    : s.can_control ? "Indovinate l'anno sul telefono" : "In che anno è successo?");
  const canPlay = !intro && s.room.phase === "question" && remaining > 0 && !!s.me && !s.me.done && !s.can_control;
  range.disabled = !canPlay || sending;
  for (const button of el("fb-steps").children) button.disabled = !canPlay || sending;
  el("fb-send").disabled = !canPlay || sending;
  // Se il tempo sta per finire e hai gia' scelto un anno, la risposta parte da sola (margine per reti lente)
  if (canPlay && touched && remaining < 2500 && autoSent !== roundKey) {
    autoSent = roundKey;
    send();
  }
};

function nudge(value) {
  range.value = Math.min(+range.max, Math.max(+range.min, value));
  touched = true;
  showYear();
}
range.addEventListener("input", () => nudge(year()));
range.addEventListener("change", () => vibrate(8));
for (const button of el("fb-steps").children) button.addEventListener("click", () => {
  nudge(year() + +button.dataset.step);
  vibrate(8);
});

// La risposta vola via come un aeroplanino di carta
function plane() {
  if (calm()) return;
  const node = make("div", "fb-plane");
  node.setAttribute("aria-hidden", "true");
  node.innerHTML = '<svg viewBox="0 0 64 64"><path d="M4 30 60 6 44 58 32 38Z" fill="#f4ecd8" stroke="#3a2f22" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 6 32 38l-4 18 10-13" fill="#dccfb2" stroke="#3a2f22" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  node.append(make("b", "", String(year())));
  // Parte dal numero dell'anno ma vive nella manche: se la soluzione arriva subito e il selettore sparisce, continua a volare
  const from = el("fb-year").getBoundingClientRect(), box = stage.getBoundingClientRect();
  node.style.left = `${from.left + from.width / 2 - box.left}px`;
  node.style.top = `${from.top - box.top}px`;
  stage.append(node);
  node.addEventListener("animationend", () => node.remove(), { once: true });
}

async function send() {
  if (sending || !state || !api) return;
  sending = true;
  const { room } = state;
  const answer = year();
  plane();
  vibrate([30, 40, 30]);
  try {
    // Se la rete perde la risposta, il nuovo invio dello stesso anno riusa lo stesso id
    if (pending?.round !== room.round || pending.year !== answer) pending = { round: room.round, year: answer, id: crypto.randomUUID() };
    await sendAnswer(api, room, { answer }, pending.id);
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
  }
}
el("fb-send").addEventListener("click", send);
