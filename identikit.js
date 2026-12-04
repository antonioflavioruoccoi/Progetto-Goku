// Manche 6 di Cultura generale: "Identikit". 6 sospettati in sagoma nera, 5 indizi ogni 15 s, Biscotto presenta.
// app.js chiama window.goIdentikit (a ogni aggiornamento dello stato) e window.goIdentikitTick (10 volte al secondo).
// Tutti i tempi vengono dal server (remaining/untilStart calcolati da app.js con server_now): schermo e telefoni vanno insieme.
import { createSprite } from "./mascot.js";

const stage = document.getElementById("identikit-stage");
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const vibrate = (pattern) => { try { navigator.vibrate?.(pattern); } catch {} };
const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const worth = (clues) => (6 - Math.min(5, Math.max(1, clues))) * 50;
const HEART = '<svg viewBox="0 0 10 9" aria-hidden="true"><path d="M1 0h3v1h2V0h3v1h1v3H9v1H8v1H7v1H6v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg>';
const BADGES = [["hawk", "Occhio di falco", "un VIP preso al 1° indizio"], ["hound", "Fiuto da segugio", "almeno 3 VIP presi"], ["breath", "Ultimo respiro", "preso con 1 sola vita"]];

/* ---------- Suoni 8 bit (WebAudio, niente file), col volume del progetto: 0 = muto ---------- */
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
  tick: () => tone(1320, .05, { vol: .035 }),
  clang: () => { tone(220, .35, { type: "sawtooth", vol: .06, to: 70 }); tone(660, .12, { vol: .04 }); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? .45 : .14, { at: i * .13, vol: .05 })),
};
const played = new Set();
const once = (key, fn) => { if (!played.has(key)) { played.add(key); fn(); } };

/* ---------- Schermo grande (host) ---------- */
const screen = h("div", "ik-screen");
const meter = h("div", "ik-meter");
for (let cm = 200; cm >= 140; cm -= 10) meter.append(h("span", "", String(cm)));
const tape = h("div", "ik-tape");
tape.append(h("span", "", "IDENTIKIT"));
const progress = h("div", "ik-progress");
progress.append(h("span", "ik-label", "Sospettati"));
const top = h("div", "ik-top");
const step = h("div", "ik-step"), worthNode = h("div", "ik-worth");
top.append(step, worthNode);
const cone = h("div", "ik-cone"), pool = h("div", "ik-pool");
const motes = [0, 1, 2, 3].map((i) => { const m = h("i", "ik-mote"); m.style.setProperty("--i", i); return m; });
const suspect = h("div", "ik-suspect");
const shadowImg = h("img", "ik-shadow"), colorImg = h("img", "ik-color");
shadowImg.alt = "Sagoma nera del sospettato";
colorImg.alt = "";
const tag = h("div", "ik-tag");
const tagNum = h("strong"), tagDate = h("small", "", new Date().toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "2-digit" }).replaceAll("/", " · "));
tag.append(tagNum, tagDate);
const stamp = h("div", "ik-stamp", "IDENTIFICATO");
suspect.append(shadowImg, colorImg, tag, stamp);
const queue = h("div", "ik-queue");
const queueLabel = h("p", "ik-queue-label");
const nameBox = h("div", "ik-name");
const nameLead = h("p"), nameBig = h("strong");
nameBox.append(nameLead, nameBig);
const bis = h("div", "ik-biscotto");
const bubble = h("p", "ik-bubble");
bubble.setAttribute("aria-live", "polite");
const sprite = createSprite("biscotto");
sprite.canvas.className = "ik-sprite";
sprite.canvas.setAttribute("role", "img");
sprite.canvas.setAttribute("aria-label", "Biscotto, il detective");
bis.append(bubble, sprite.canvas);
const panel = h("div", "ik-panel");
const clueList = h("ol", "ik-clues");
clueList.setAttribute("aria-live", "polite");
const side = h("div", "ik-side");
const barLabel = h("p", "", "Prossimo indizio");
const bar = h("div", "ik-bar");
bar.append(h("i"));
const foundLabel = h("p", "", "L'hanno già preso");
const foundNode = h("strong", "ik-found");
const bonusNote = h("small", "", "Il più veloce: +50 pt");
side.append(barLabel, bar, foundLabel, foundNode, bonusNote);
panel.append(clueList, side);
const finders = h("div", "ik-finders");
const recap = h("div", "ik-recap");
const recapText = h("ol"), nextNode = h("p", "ik-next");
recap.append(h("p", "ik-label", "Gli indizi erano"), recapText, nextNode);
const callout = h("div", "ik-callout"), calloutTitle = h("strong"), countNode = h("b");
callout.append(calloutTitle, countNode);
const flash = h("div", "ik-flash");
const album = h("div", "ik-album");
screen.append(meter, cone, pool, ...motes, tape, progress, top, queue, queueLabel, suspect, nameBox, bis, panel, finders, recap, album, callout, flash);

/* ---------- Telefono (giocatore) ---------- */
const phone = h("div", "ik-phone");
const phTop = h("div", "ik-ph-top");
const phRound = h("span"), hearts = h("div", "ik-hearts");
hearts.setAttribute("role", "img");
hearts.innerHTML = HEART + HEART + HEART;
phTop.append(phRound, hearts);
const phClue = h("div", "ik-ph-clue");
const phClueHead = h("small"), phClueText = h("p");
phClue.append(phClueHead, phClueText);
const phFig = h("figure", "ik-ph-fig");
const phImg = h("img");
phImg.alt = "Sagoma nera del sospettato";
const phCaption = h("figcaption");
phFig.append(phImg, phCaption);
const phMsg = h("p", "ik-ph-msg");
phMsg.setAttribute("role", "status");
const form = h("form", "ik-form");
const label = h("label", "", "Chi è?");
const input = h("input");
Object.assign(input, { id: "identikit-input", maxLength: 80, autocomplete: "off", spellcheck: false, placeholder: "Scrivi il nome", enterKeyHint: "send" });
input.setAttribute("autocapitalize", "words");
label.htmlFor = input.id;
const send = h("button", "", "Invia");
form.append(label, input, send);
const phBadges = h("ul", "ik-ph-badges");
phone.append(phTop, phClue, phFig, phMsg, form, phBadges);
stage.append(screen, phone);

/* ---------- Stato ---------- */
let state = null, api = null, host = false, roundKey = "", feedbackKey = "", sending = false, pending = null, entered = "", fresh = "";

/* Biscotto parla come nelle altre manche: fumetto che compare, lettere una alla volta, saluta mentre parla */
let typing = 0, talkUntil = 0, said = "";
function say(text) {
  if (!text || text === said) return;
  said = text;
  clearInterval(typing);
  bubble.classList.remove("is-on");
  void bubble.offsetWidth;
  bubble.classList.add("is-on");
  talkUntil = performance.now() + Math.min(6000, 1200 + text.length * 35);
  if (calm()) { bubble.textContent = text; return; }
  let i = 0;
  bubble.textContent = "";
  typing = setInterval(() => {
    bubble.textContent = text.slice(0, ++i);
    if (i >= text.length) clearInterval(typing);
  }, 28);
}

function setupRound(s) {
  const k = s.identikit, round = s.room.round;
  roundKey = `${s.room.id}/${round}`;
  shadowImg.src = phImg.src = "/" + k.shadow;
  colorImg.removeAttribute("src");
  stage.removeAttribute("data-revealed");
  stage.removeAttribute("data-album");
  phone.removeAttribute("data-state");
  setText(tagNum, `N. ${round}`);
  setText(calloutTitle, `Sospettato n. ${round}`);
  clueList.replaceChildren(...Array.from({ length: k.clue_total }, (_, i) => {
    const li = h("li");
    li.append(h("b", "", String(i + 1)), h("span", "", `??? · vale ${worth(i + 1)} pt`));
    li.dataset.locked = "";
    return li;
  }));
  progress.replaceChildren(progress.firstChild, ...Array.from({ length: k.total }, (_, i) => {
    const sq = h("i");
    sq.dataset.state = i + 1 < round ? "done" : i + 1 === round ? "now" : "next";
    return sq;
  }));
  const waiting = Array.from({ length: k.total - round }, (_, i) => round + 1 + i);
  queue.replaceChildren(...waiting.slice(0, 3).map((n, i) => { const f = h("i", "ik-figure"); f.style.setProperty("--i", i); return f; }));
  setText(queueLabel, waiting.length ? `In attesa: ${waiting.join(" · ")}` : "Ultimo sospettato");
  finders.replaceChildren();
  recapText.replaceChildren();
  album.replaceChildren();
  phBadges.replaceChildren();
  input.value = "";
  feedbackKey = "";
  pending = null;
  [...hearts.children].forEach((x) => x.removeAttribute("data-lost"));
}

function showClues(clues) {
  [...clueList.children].forEach((li, i) => {
    if (i >= clues.length || !li.hasAttribute("data-locked")) return;
    li.removeAttribute("data-locked");
    li.lastChild.textContent = clues[i];
  });
  [...clueList.children].forEach((li, i) => li.toggleAttribute("data-new", i === clues.length - 1 && !stage.hasAttribute("data-revealed")));
}

function renderReveal(s) {
  const k = s.identikit;
  if (colorImg.getAttribute("src") !== "/" + k.color) colorImg.src = "/" + k.color;
  colorImg.alt = `${k.name} in pixel art, a colori`;
  setText(nameLead, `Il sospettato numero ${s.room.round} è`);
  setText(nameBig, k.name.toUpperCase());
  if (!recapText.childElementCount) recapText.replaceChildren(...k.clues.map((c) => h("li", "", c)));
  const sig = JSON.stringify(k.finders);
  if (finders.dataset.sig !== sig) {
    finders.dataset.sig = sig;
    // Al massimo 6 nomi: il riquadro non scende mai sul riepilogo degli indizi
    const rows = k.finders.slice(0, 6).map((f, i) => {
      const row = h("div", "ik-row");
      row.style.setProperty("--i", i);
      const who = h("span", "", f.nickname);
      row.append(who);
      if (f.fastest) row.append(h("em", "", "PIÙ VELOCE"));
      row.append(h("b", "", `+${f.points}`));
      return row;
    });
    if (k.finders.length > 6) { const row = h("div", "ik-row ik-missed"); row.style.setProperty("--i", 6); row.append(h("span", "", `e altri ${k.finders.length - 6}`)); rows.push(row); }
    const missed = s.players.length - k.finders.length;
    if (missed > 0) { const row = h("div", "ik-row ik-missed"); row.style.setProperty("--i", rows.length); row.append(h("span", "", missed === 1 ? "1 non l'ha preso" : `${missed} non l'hanno preso`), h("b", "", "0")); rows.push(row); }
    finders.replaceChildren(h("p", "ik-label", "Chi l'ha preso"), ...(rows.length ? rows : [h("p", "ik-empty", "Nessuno: era imprendibile!")]));
  }
  if (k.album && !album.childElementCount) {
    const cards = h("div", "ik-cards");
    cards.append(...k.album.map((v, i) => {
      const card = h("figure", "ik-card");
      card.style.setProperty("--i", i);
      const img = h("img");
      img.src = "/" + v.color;
      img.alt = v.name;
      card.append(img, h("figcaption", "", v.name));
      return card;
    }));
    const list = h("div", "ik-badges");
    list.append(...BADGES.map(([key, title, why]) => {
      const b = h("div", "ik-badge");
      b.dataset.kind = key;
      const names = k.badges[key].map((x) => x.nickname).join(", ");
      b.append(h("strong", "", title), h("small", "", why), h("span", "", names || "Nessuno"));
      return b;
    }));
    album.append(h("p", "ik-album-title", "Album dei sospettati"), cards, list);
  }
}

function phoneView(s) {
  const k = s.identikit, me = s.me, revealed = !!k.revealed;
  const player = !host && !!me;
  phone.hidden = !player;
  if (!player) return;
  const lives = me.lives ?? k.lives;
  setText(phRound, `Sospettato ${s.room.round}/${k.total}`);
  hearts.setAttribute("aria-label", `${lives} vite su ${k.lives}`);
  [...hearts.children].forEach((x, i) => x.toggleAttribute("data-lost", i >= lives));
  const n = k.clues.length;
  setText(phClueHead, revealed ? "Caso chiuso" : n ? `Indizio ${n}/${k.clue_total} · vale ${worth(n)} pt` : "Il sospettato entra…");
  setText(phClueText, revealed ? "" : k.clues[n - 1] || "");
  const got = me.result === "correct", out = !got && me.done;
  const view = got ? "got" : out ? "out" : revealed ? "missed" : "asking";
  phone.dataset.state = view;
  const src = "/" + (k.color || k.shadow);
  if (phImg.getAttribute("src") !== src) phImg.src = src;
  phImg.alt = k.name ? `${k.name}, a colori` : "Sagoma nera del sospettato";
  setText(phCaption, k.name || "");
  form.hidden = revealed || me.done || !["question", "paused"].includes(s.room.phase);
  const key = `${roundKey}:${me.result}:${me.attempts}:${me.quasi}:${revealed}`;
  if (key === feedbackKey) return;
  const first = !feedbackKey.startsWith(roundKey);
  feedbackKey = key;
  let msg = "", tone = "";
  if (got) {
    msg = `PRESO! +${me.points}${me.first ? " (il più veloce!)" : ""}${revealed ? "" : " · Nascondi la sua identità agli altri fino alla fine del round"}`;
    tone = "good";
    if (!first && !revealed) vibrate([60, 40, 260]);
  } else if (out) {
    msg = revealed ? `Era ${k.name} · questa volta 0 punti` : "Fuori per questo sospettato. Guarda lo schermo…";
    tone = "bad";
    if (!first && !revealed) vibrate(90);
  } else if (revealed) {
    msg = `Era ${k.name} · questa volta 0 punti`;
    tone = "bad";
  } else if (me.result === "quasi") {
    msg = "Quasi! Controlla come si scrive · nessuna vita persa";
    tone = "warn";
    if (!first) vibrate([30, 40, 30]);
  } else if (me.result === "wrong") {
    msg = `Sbagliato! Ti ${lives === 1 ? "resta 1 vita" : `restano ${lives} vite`}`;
    tone = "bad";
    if (!first) {
      vibrate(90);
      hearts.children[lives]?.setAttribute("data-break", "");
      form.classList.remove("ik-shake");
      void form.offsetWidth;
      form.classList.add("ik-shake");
    }
  }
  phMsg.dataset.tone = tone;
  setText(phMsg, msg);
  if (k.badges) phBadges.replaceChildren(...BADGES.filter(([key]) => k.badges[key].some((x) => x.user_id === me.user_id)).map(([, title, why]) => h("li", "", `${title} · ${why}`)));
}

window.goIdentikit = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  const k = s.identikit;
  if (`${s.room.id}/${s.room.round}` !== roundKey) setupRound(s);
  stage.toggleAttribute("data-host", host);
  stage.toggleAttribute("data-paused", s.room.phase === "paused");
  stage.toggleAttribute("data-revealed", !!k.revealed);
  setText(step, `Manche ${s.room.manche} di ${s.room.manche_total}`);
  setText(foundNode, `${k.found} / ${s.players.length}`);
  showClues(k.clues);
  say(k.revealed ? k.quip : k.intro);
  if (k.revealed) renderReveal(s);
  phoneView(s);
};

window.goIdentikitTick = (s, remaining, untilStart) => {
  if (!s.identikit || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const k = s.identikit, now = performance.now() / 1000;
  const intro = !k.revealed && untilStart > 0;
  stage.toggleAttribute("data-intro", intro);
  // Primo tick del round: la sagoma entra a scatti solo se siamo davvero all'inizio (dopo un ricaricamento resta ferma)
  if (entered !== roundKey) { entered = roundKey; stage.toggleAttribute("data-enter", intro && untilStart > 1500 && !calm()); }
  const count = intro && untilStart <= 3000 ? String(Math.ceil(untilStart / 1000)) : "";
  if (countNode.textContent !== count) { countNode.textContent = count; countNode.style.animation = "none"; void countNode.offsetWidth; countNode.style.animation = ""; }
  sprite.draw({ state: performance.now() < talkUntil ? "wave" : "idle", time: calm() ? 0 : now, blink: performance.now() % 3700 < 140 });
  if (k.revealed) {
    const total = k.reveal_ms + k.album_ms, since = total - remaining;
    if (fresh !== roundKey) { fresh = roundKey; stage.toggleAttribute("data-fresh", since < 1500 && !calm()); }
    if (host && since < 2500) once(`fan:${roundKey}`, SFX.fanfare);
    const showAlbum = !!k.album && remaining <= k.album_ms && s.room.phase !== "paused";
    stage.toggleAttribute("data-album", showAlbum || (!!k.album && since >= k.reveal_ms));
    const left = Math.max(0, Math.ceil((remaining - k.album_ms) / 1000));
    setText(nextNode, s.room.phase === "paused" ? "In pausa" : k.album ? (left ? `Album dei sospettati tra ${left} s` : "") : left <= 5 ? `Prossimo sospettato tra ${left} s` : "Prossimo sospettato tra poco");
    setText(worthNode, "Caso chiuso");
  } else {
    const elapsed = s.duration_ms - remaining;
    const n = k.clues.length;
    const toNext = intro ? k.clue_ms : n < k.clue_total ? Math.max(0, n * k.clue_ms - elapsed) : remaining;
    bar.firstChild.style.transform = `scaleX(${intro ? 1 : Math.min(1, toNext / k.clue_ms)})`;
    setText(barLabel, n < k.clue_total ? "Prossimo indizio" : "Tempo rimasto");
    setText(worthNode, s.room.phase === "paused" ? "In pausa" : intro ? "Pronti…" : `Vale ${worth(n)} pt`);
    const sec = Math.ceil(toNext / 1000);
    if (host && !intro && s.room.phase === "question" && sec >= 1 && sec <= 3) once(`tick:${roundKey}:${n}:${sec}`, SFX.tick);
    if (host && intro && untilStart <= 5600 && untilStart > 4500) once(`clang:${roundKey}`, SFX.clang);
  }
  const canType = !intro && s.room.phase === "question" && remaining > 0 && !s.me?.done && !k.revealed;
  input.disabled = send.disabled = !canType || sending;
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const answer = input.value.trim();
  if (!answer || sending || !state || !api) return;
  sending = true;
  input.disabled = send.disabled = true;
  const { room } = state;
  try {
    // Se la rete perde la risposta, il nuovo invio della stessa parola riusa lo stesso id: niente vita sprecata
    if (pending?.answer !== answer || pending.round !== room.round) pending = { answer, round: room.round, id: crypto.randomUUID() };
    const result = await api.rpc("answer", { room_id: room.id, manche: room.manche, round: room.round, answer, request_id: pending.id });
    pending = null;
    if (result.result === "wrong") input.value = "";
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
    if (!state?.me?.done) input.focus({ preventScroll: true });
  }
});
