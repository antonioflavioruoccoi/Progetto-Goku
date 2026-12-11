// Attrezzi comuni agli script delle manche (e alle schermate che li accompagnano).
export const el = (id) => document.getElementById(id);
export const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
export const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };

// "Riduci movimento": reduce.matches, oppure calm()
export const reduce = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
export const calm = () => reduce?.matches;

export const vibrate = (pattern) => { try { navigator.vibrate?.(pattern); } catch {} };
// Classifica e podio compaiono da soli: vibra solo se il giocatore ha già toccato la pagina
export const vibrateIfActive = (pattern) => { if (navigator.userActivation?.hasBeenActive !== false) vibrate(pattern); };

export const pad2 = (n) => String(n).padStart(2, "0");

// Risposta di una manche; requestId si passa solo per ripetere lo stesso invio
export const sendAnswer = (api, room, body, requestId = crypto.randomUUID()) =>
  api.rpc("answer", { room_id: room.id, manche: room.manche, round: room.round, ...body, request_id: requestId });

// Suoni 8 bit (WebAudio, niente file) col volume del progetto: 0 = muto
let ac = null;
export function tone(freq, dur, { type = "square", vol = .05, at = 0, to } = {}) {
  const v = Number(el("volume")?.value ?? 70) / 100;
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

// Ogni manche ha il suo registro: le chiavi (es. "last:<stanza>/<round>") possono ripetersi tra manche
export function makeOnce() {
  const done = new Set();
  return (key, fn) => { if (!done.has(key)) { done.add(key); fn(); } };
}

// Tempi e curve del marchio per GSAP: si leggono da brand.css (--bq-dur-*, --bq-gsap-*), così basta cambiare quel file.
// Con "riduci movimento" brand.css mette le durate a 0.
const bqVar = (name, fallback) => (globalThis.getComputedStyle?.(document.documentElement).getPropertyValue(name) || "").trim() || fallback;
const bqSec = (name, fallback) => { const ms = parseFloat(bqVar(name, "")); return Number.isFinite(ms) ? ms / 1000 : fallback; };
export const BQ_MOTION = {
  ease: bqVar("--bq-gsap-ease", "power3.out"),
  pop: bqVar("--bq-gsap-pop", "back.out(1.8)"),
  fast: bqSec("--bq-dur-fast", .14),
  base: bqSec("--bq-dur-base", .24),
  slow: bqSec("--bq-dur-slow", .48),
};
