// Manche 3 di Cultura generale: "Il Museo". Un quadro famoso si scopre una tessera ogni 2 secondi (girano come carte).
// app.js chiama window.goPuzzle (a ogni aggiornamento dello stato) e window.goPuzzleTick (10 volte al secondo).
// Schermo: sala con cornice dorata, faretto, targa e Biscotto guida. Telefono: biglietteria con timbri, medaglia, grado e collezione.
import { createSprite } from "./mascot.js";
import { calm, el, h as make, pad2, sendAnswer, setText, vibrate } from "./round-kit.js";

const stage = el("puzzle-stage");
const board = el("puzzle-board");
const image = el("puzzle-image");
const plaque = el("puzzle-plaque");
const form = el("puzzle-form");
const input = el("puzzle-input");
const RANKS = ["Visitatore", "Critico", "Curatore", "Direttore del museo"];

const choices = make("div", "puzzle-choices");
choices.hidden = true;
form.after(choices);

let state = null, api = null, roundKey = "", opened = 0, sending = false, rewarded = "", lastPoll = 0, lastFeedback = "", shownRank = -1, said = "";

/* ---------- Biscotto, la guida del museo (solo schermo principale) ---------- */
const guide = { sprite: null, bubble: null, typing: 0, talkUntil: 0 };
function buildGuide() {
  if (guide.sprite) return;
  guide.sprite = createSprite("biscotto", { outfit: "critic" });
  guide.bubble = make("p", "puzzle-bubble");
  el("puzzle-guide").append(guide.bubble, guide.sprite.canvas);
}
function say(text) {
  if (!guide.sprite || !text) return;
  const bubble = guide.bubble;
  clearInterval(guide.typing);
  bubble.classList.remove("is-on");
  void bubble.offsetWidth;
  bubble.classList.add("is-on");
  guide.talkUntil = performance.now() + Math.min(6000, 1200 + text.length * 35);
  if (calm()) { bubble.textContent = text; return; }
  let i = 0;
  bubble.textContent = "";
  guide.typing = setInterval(() => {
    bubble.textContent = text.slice(0, ++i);
    if (i >= text.length) clearInterval(guide.typing);
  }, 28);
}
function drawGuide() {
  const now = performance.now();
  guide.sprite?.draw({ state: now < guide.talkUntil ? "wave" : "idle", time: calm() ? 0 : now / 1000, blink: now % 3700 < 140 });
}

/* ---------- Tessere: una per casella, si girano come carte ---------- */
function buildTiles(p) {
  board.querySelectorAll(".puzzle-tile").forEach((tile) => tile.remove());
  board.style.setProperty("--src", `url("/${p.image}")`);
  board.style.setProperty("--size", `${p.cols * 100}% ${p.rows * 100}%`);
  image.after(...Array.from({ length: p.cols * p.rows }, (_, cell) => {
    const r = Math.floor(cell / p.cols), c = cell % p.cols, tile = make("i", "puzzle-tile");
    tile.style.cssText = `left:${(c / p.cols) * 100}%;top:${(r / p.rows) * 100}%;width:calc(${100 / p.cols}% + 1px);height:calc(${100 / p.rows}% + 1px)`;
    tile.style.setProperty("--pos", `${p.cols > 1 ? (c / (p.cols - 1)) * 100 : 0}% ${p.rows > 1 ? (r / (p.rows - 1)) * 100 : 0}%`);
    return tile;
  }));
}
const flip = (tile) => tile?.animate([
  { transform: "perspective(700px) rotateY(0deg)", zIndex: 3 },
  { transform: "perspective(700px) rotateY(90deg) scale(1.18)", zIndex: 3, offset: .45 },
  { transform: "perspective(700px) rotateY(180deg)", zIndex: 3 }
], { duration: 750, easing: "cubic-bezier(.3, .7, .3, 1)" });

function openTiles(count, all) {
  if (all) {
    board.toggleAttribute("data-done", true);
    stage.toggleAttribute("data-lit", true);
    return;
  }
  if (count === opened) return;
  const order = state.puzzle.order, tiles = board.getElementsByClassName("puzzle-tile");
  if (count < opened) { [...tiles].forEach((tile) => tile.removeAttribute("data-open")); opened = 0; }
  for (let step = opened; step < count; step++) tiles[order[step]]?.setAttribute("data-open", "");
  // Solo la tessera appena girata si anima: dopo un ricaricamento le altre compaiono gia' aperte
  if (count === opened + 1 && !calm()) flip(tiles[order[count - 1]]);
  stage.toggleAttribute("data-lit", count > 0);
  opened = count;
}

function setupRound(s) {
  const p = s.puzzle;
  roundKey = `${s.room.id}/${s.room.round}`;
  image.src = "/" + p.image;
  board.style.setProperty("--ratio", p.ratio);
  buildTiles(p);
  board.removeAttribute("data-done");
  ["data-lit", "data-got", "data-first"].forEach((name) => stage.removeAttribute(name));
  el("puzzle-rank").removeAttribute("data-up");
  plaque.removeAttribute("data-open");
  plaque.replaceChildren(make("strong", "", "???"));
  opened = 0;
  input.value = "";
  lastFeedback = "";
  setText(el("puzzle-feedback"), "");
  el("puzzle-burst").replaceChildren();
}

// Targa: a fine quadro si gira e mostra titolo, autore, anno e museo.
function showPlaque(p) {
  if (plaque.hasAttribute("data-open")) return;
  plaque.setAttribute("data-open", "");
  const line = (tag, text) => (text ? [make(tag, "", String(text))] : []);
  plaque.replaceChildren(...line("strong", p.answer), ...line("span", [p.artist, p.year].filter(Boolean).join(", ")), ...line("small", p.museum));
  if (!calm()) plaque.animate([{ transform: "perspective(600px) rotateX(-90deg)" }, { transform: "perspective(600px) rotateX(14deg)", offset: .7 }, { transform: "none" }], { duration: 800, easing: "ease-out" });
}

/* ---------- Biglietteria del telefono: collezione e grado restano nella scheda (sessionStorage) ---------- */
function remember(s, got) {
  const key = `museo:${s.room.id}`, round = s.room.round;
  let book = {};
  try { book = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
  const old = book[round] || {};
  const page = { image: s.puzzle.image, got: got || old.got || "", title: s.puzzle.answer ?? old.title ?? "" };
  if (page.got !== old.got || page.title !== old.title) {
    book[round] = page;
    try { sessionStorage.setItem(key, JSON.stringify(book)); } catch {}
  }
  return book;
}
// Serie di titoli indovinati di fila in questa manche (il quadro in corso conta solo se gia' indovinato o finito).
function streakOf(book, round, closed) {
  let count = 0;
  for (let r = closed ? round : round - 1; book[r]?.got === "correct"; r--) count++;
  return count;
}
function showRank(level) {
  if (level === shownRank) return;
  const node = el("puzzle-rank");
  setText(el("puzzle-rank-name"), RANKS[level]);
  node.removeAttribute("data-up");
  if (shownRank >= 0 && level > shownRank) {
    void node.offsetWidth;
    node.setAttribute("data-up", "");
    vibrate([20, 40, 20]);
  }
  shownRank = level;
}
function showCollection(book, total) {
  const list = el("puzzle-collection"), signature = JSON.stringify(book);
  list.hidden = false;
  if (list.dataset.signature === signature) return;
  list.dataset.signature = signature;
  list.replaceChildren(...Array.from({ length: total }, (_, i) => {
    const page = book[i + 1], item = make("li");
    item.style.setProperty("--i", i);
    if (page?.got) {
      item.dataset.got = page.got;
      item.append(Object.assign(make("img"), { src: "/" + page.image, alt: page.title || `Quadro ${i + 1}` }));
    } else item.textContent = "?";
    return item;
  }));
}

// Titolo giusto: flash da macchina fotografica, timbro "Autenticato" (CSS), vibrazione; il primo prende medaglia e coriandoli d'oro.
function reward(got, first) {
  if (got === "artist") { vibrate([30, 40, 30]); return; }
  vibrate(first ? [40, 50, 40, 50, 160] : [40, 60, 120]);
  if (calm()) return;
  const flash = make("div", "puzzle-flash");
  document.body.append(flash);
  flash.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 520, easing: "ease-out" }).onfinish = () => flash.remove();
  const colors = first ? ["#f6dc84", "#fff3bf", "#e2b84a", "#b8862b"] : ["#e8cb77", "#f1f5ff", "#c62b3d", "#52cc8d"];
  const count = first ? 36 : 20;
  el("puzzle-burst").replaceChildren(...Array.from({ length: count }, (_, i) => {
    const piece = make("i");
    piece.style.setProperty("--a", `${Math.round((360 / count) * i + Math.random() * 10)}deg`);
    piece.style.setProperty("--d", `${Math.round(100 + Math.random() * 110)}px`);
    piece.style.setProperty("--c", colors[i % colors.length]);
    return piece;
  }));
}

// Ultimi 5 secondi: 4 titoli (li manda il server solo ora), se ne sceglie uno; chi indovina prende pochi punti fissi.
function showChoices(p, on) {
  const key = on ? `${roundKey}:${p.options.join("|")}` : "";
  choices.hidden = !on;
  if (choices.dataset.key === key) return;
  choices.dataset.key = key;
  if (!on) { choices.replaceChildren(); return; }
  const buttons = p.options.map((title, i) => Object.assign(make("button", "puzzle-choice", title), { type: "button", onclick: () => pickChoice(i) }));
  choices.replaceChildren(make("p", "puzzle-choices-title", `Ultima occasione: scegli · vale ${p.choice_points} punti`), ...buttons);
  vibrate(40);
  if (window.gsap && !calm()) gsap.from(buttons, { y: 28, scale: .85, opacity: 0, duration: .45, ease: "back.out(1.6)", stagger: .08, clearProps: "transform,opacity" });
}
async function pickChoice(index) {
  if (sending || !state || !api) return;
  sending = true;
  vibrate(30);
  choices.querySelectorAll("button").forEach((b, i) => { b.disabled = true; b.toggleAttribute("data-picked", i === index); });
  try {
    await sendAnswer(api, state.room, { choice: index });
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
  }
}

function feedback(text, tone = "") {
  const node = el("puzzle-feedback");
  node.dataset.tone = tone;
  setText(node, text);
}

function playerView(s, revealed) {
  const p = s.puzzle, room = s.room, me = s.me;
  const got = ["correct", "artist"].includes(me.result) ? me.result : "";
  stage.dataset.got = got;
  stage.toggleAttribute("data-first", !!me.first);
  const mine = `${roundKey}:${me.result}:${me.attempts}`;
  if (got && rewarded !== `${roundKey}:${got}`) { rewarded = `${roundKey}:${got}`; reward(got, me.first); }
  else if (mine !== lastFeedback && me.attempts && !revealed && got !== "correct") {
    form.classList.remove("puzzle-shake");
    void form.offsetWidth;
    form.classList.add("puzzle-shake");
    vibrate(90);
  }
  lastFeedback = mine;

  const left = p.attempts - (me.attempts || 0), tries = `${left} ${left === 1 ? "tentativo rimasto" : "tentativi rimasti"}`;
  if (got === "correct") feedback(`Esatto! +${me.points} punti${me.first ? ` (bonus primo +${p.first_bonus})` : ""}`, "good");
  else if (got && (revealed || me.done)) feedback(`Solo il pittore · +${me.points} punti`, "silver");
  else if (me.picked) feedback(revealed ? "Scelta sbagliata · 0 punti" : "Scelta sbagliata. Aspetta la soluzione…", "bad");
  else if (me.done) feedback(revealed ? "Tentativi finiti · 0 punti" : "Tentativi finiti. Aspetta la soluzione…", "bad");
  else if (revealed) feedback("Nessuna risposta giusta · 0 punti", "bad");
  else if (got) feedback(`Pittore giusto! Ora il titolo vale i punti pieni · ${tries}`, "silver");
  else if (me.result === "wrong") feedback(`No, non è giusto · ${tries}`, "bad");
  else feedback("");
  input.placeholder = got === "artist" ? "Ora il titolo…" : "Titolo del quadro o pittore";

  // Biglietto: grado, timbro, punti o soluzione; dopo l'ultimo quadro, la collezione.
  const book = remember(s, got), final = revealed && room.round === p.total;
  showRank(Math.min(RANKS.length - 1, streakOf(book, room.round, revealed || got === "correct")));
  setText(el("puzzle-stamp"), got === "correct" ? "Autenticato" : "Hai riconosciuto l'artista!");
  setText(el("puzzle-ticket-no"), `Sala ${room.manche} · N° ${room.round}/${p.total}`);
  const text = el("puzzle-ticket-text");
  const collected = Object.values(book).filter((page) => page.got).length;
  text.dataset.tone = final ? "" : revealed ? "answer" : got ? "points" : "";
  setText(text, final ? `La tua collezione: ${collected} ${collected === 1 ? "quadro" : "quadri"} su ${p.total}`
    : revealed ? `${p.answer}${p.artist ? ` · ${p.artist}` : ""}`
    : got === "correct" ? `+${me.points} punti` : got ? `+${me.points} · metà punti`
    : me.done ? "Tentativi finiti" : "Guarda il quadro sullo schermo grande");
  if (final) showCollection(book, p.total);
  else el("puzzle-collection").hidden = true;
}

window.goPuzzle = (s, host, tools) => {
  state = s;
  api = tools;
  const p = s.puzzle, room = s.room, me = s.me;
  if (`${room.id}/${room.round}` !== roundKey) setupRound(s);
  const revealed = p.answer !== undefined;
  const asking = ["question", "paused"].includes(room.phase) && !revealed;
  stage.dataset.phase = revealed ? "reveal" : "question";
  stage.toggleAttribute("data-paused", room.phase === "paused");
  setText(el("puzzle-round"), `${room.round}/${p.total}`);
  setText(el("puzzle-sign"), `Sala ${room.manche}`);
  if (revealed) showPlaque(p);

  if (host) {
    buildGuide();
    if (!said.startsWith(`${roundKey}:`)) {
      said = `${roundKey}:intro`;
      say(room.round === 1 ? "Benvenuti al Museo! Sono Biscotto, la vostra guida: scrivete il titolo del quadro. Anche solo il pittore vale metà punti." : `Quadro ${room.round} di ${p.total}: luci in sala!`);
    }
    if (revealed && said !== `${roundKey}:fact`) { said = `${roundKey}:fact`; say(p.fact); }
  }

  const player = !host && !!me;
  const choosing = player && asking && room.phase === "question" && !!p.options && !me.picked && me.result !== "correct";
  showChoices(p, choosing);
  form.hidden = !player || !asking || !!me.done || choosing;
  const tries = el("puzzle-tries");
  tries.hidden = !player || revealed || me.result === "correct";
  [...tries.children].forEach((dot, i) => dot.toggleAttribute("data-used", i < (me?.attempts || 0)));
  tries.setAttribute("aria-label", `Tentativi rimasti: ${p.attempts - (me?.attempts || 0)} di ${p.attempts}`);
  if (player) playerView(s, revealed);

  const first = el("puzzle-first");
  first.hidden = !p.first || (player && me.first);
  if (p.first) setText(el("puzzle-first-text"), `Il primo a indovinare: ${p.first} · +${p.first_bonus}`);
  setText(el("puzzle-count"), `${p.found}/${s.players.length} hanno indovinato`);

  const ranking = el("puzzle-ranking");
  ranking.hidden = !revealed;
  if (revealed) {
    const signature = JSON.stringify(s.players.slice(0, 5).map((x) => [x.user_id, x.score, x.rank]));
    if (ranking.dataset.signature !== signature) {
      ranking.dataset.signature = signature;
      ranking.replaceChildren(...s.players.slice(0, 5).map((x, i) => {
        const row = make("li");
        row.style.setProperty("--i", i);
        if (x.user_id === me?.user_id) row.setAttribute("aria-current", "true");
        row.append(make("span", "", `${x.rank}. ${x.nickname}`), make("strong", "", `${x.score} pt`));
        return row;
      }));
    }
  }
};

window.goPuzzleTick = (s, remaining, untilStart) => {
  if (!s.puzzle || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const p = s.puzzle, revealed = p.answer !== undefined;
  const intro = !revealed && untilStart > 0;
  const elapsed = Math.max(0, s.duration_ms - remaining);
  const tile = Math.min(p.order.length, Math.floor(elapsed / p.tile_ms) + 1);
  openTiles(intro ? 0 : tile, revealed);
  // A meta' del tempo Biscotto da' l'indizio.
  if (guide.sprite && !revealed && !intro && elapsed >= s.duration_ms / 2 && said === `${roundKey}:intro`) { said = `${roundKey}:hint`; say(p.hint); }
  drawGuide();
  stage.toggleAttribute("data-intro", intro);
  const seconds = Math.ceil((revealed ? 0 : remaining) / 1000);
  const value = pad2(seconds);
  if (el("puzzle-seconds").textContent !== value) el("puzzle-seconds").replaceChildren(make("span", "", value));
  stage.toggleAttribute("data-urgent", !intro && !revealed && seconds <= 5 && s.room.phase === "question");
  el("puzzle-progress").firstElementChild.style.transform = `scaleX(${revealed ? 0 : Math.min(1, remaining / s.duration_ms)})`;
  setText(el("puzzle-phase"), s.room.phase === "paused" ? "In pausa" : revealed ? (s.room.round === p.total ? (s.room.manche < s.room.manche_total ? "Soluzione · poi la prossima manche" : "Soluzione · poi il podio") : "Soluzione · prossimo quadro") : intro ? "Si spengono le luci…" : `Tessera ${tile} di ${p.order.length} · vale ${seconds * p.points_per_second} punti`);
  // Le opzioni compaiono nel telefono quando il server le manda: se tardano, richiedo lo stato ogni secondo
  if (s.me && !p.options && !revealed && s.room.phase === "question" && remaining <= 5000 && !s.me.picked && s.me.result !== "correct" && performance.now() - lastPoll > 1000) { lastPoll = performance.now(); api?.refresh(); }
  const canType = !intro && s.room.phase === "question" && remaining > 0 && !s.me?.done;
  input.disabled = el("puzzle-send").disabled = !canType || sending;
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const answer = input.value.trim();
  if (!answer || sending || !state || !api) return;
  sending = true;
  input.disabled = el("puzzle-send").disabled = true;
  const { room } = state;
  try {
    const result = await sendAnswer(api, room, { answer });
    // Dopo "solo il pittore" il campo si svuota e resta attivo: si puo' ancora scrivere il titolo.
    if (result.result !== "correct") input.value = "";
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
    if (!state?.me?.done) input.focus({ preventScroll: true });
  }
});
