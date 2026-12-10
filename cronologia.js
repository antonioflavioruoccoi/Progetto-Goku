// Cronologia "CHRONO CORE": nucleo temporale di Biscotto, guidato da #chronology-stage[data-phase].
import { createPresenter } from './presenter.js';
import { calm, reduce as still, tone, vibrate } from './round-kit.js';

const stage = document.getElementById("chronology-stage");
const machine = stage?.querySelector(".chrono-machine");
const gsap = window.gsap;

if (stage && machine && gsap) {
  const reduce = calm();
  const STEP = 26; // altezza di una cifra nel rullo
  const O = "100 96"; // centro del nucleo
  const q = (s) => machine.querySelector(s);
  const drums = [...machine.querySelectorAll(".cm-drum")];
  const spin = (el, turn, dur) => gsap.to(el, { rotation: turn, svgOrigin: O, duration: dur, ease: "none", repeat: -1 });
  const spins = reduce ? [] : [
    spin(q(".cm-ring-a"), 360, 60), spin(q(".cm-ring-b"), -360, 40), spin(q(".cm-ring-c"), 360, 30),
    spin(q(".cm-hand-long"), 360, 12), spin(q(".cm-hand-short"), 360, 90),
  ];
  const speed = (v, d = 0.8) => spins.forEach((t) => gsap.to(t, { timeScale: v, duration: d, overwrite: true }));
  let rolls = [];
  const stopRolls = () => { rolls.forEach((t) => t.kill()); rolls = []; };
  const setDigits = (digits) => drums.forEach((d, i) => gsap.set(d, { y: -STEP * digits[i] }));

  // Anno della carta più antica (quella con --reveal 0), a 4 cifre.
  const earliest = () => {
    const card = [...stage.querySelectorAll(".chronology-card")].find((c) => c.style.getPropertyValue("--reveal").trim() === "0");
    const year = card?.querySelector(".chronology-year")?.textContent.match(/\d{1,4}/)?.[0];
    return year ? year.padStart(4, "0").split("").map(Number) : null;
  };

  const reveal = () => {
    stopRolls();
    const digits = earliest();
    if (reduce) { if (digits) setDigits(digits); return; }
    gsap.fromTo(q(".cm-flash"), { opacity: 0.9, scale: 0.4, svgOrigin: O }, { opacity: 0, scale: 1.6, duration: 0.9, ease: "power2.out" });
    openPortal();
    speed(10, 0.2);
    gsap.delayedCall(0.4, () => speed(0.2, 1.6));
    if (!digits) return;
    rolls = drums.map((d, i) => {
      const p = { v: 0 };
      return gsap.to(p, {
        v: 20 + digits[i], duration: 1.1 + i * 0.35, ease: "power3.out",
        onUpdate: () => gsap.set(d, { y: -STEP * (p.v % 10) }),
      });
    });
  };

  // portale: un anello che si apre dal nucleo e attraversa la scena, una volta sola
  const openPortal = () => {
    const box = machine.getBoundingClientRect();
    if (!box.width) return;
    const ring = Object.assign(document.createElement("div"), { className: "chrono-portal" });
    ring.style.left = `${box.left + box.width / 2}px`;
    ring.style.top = `${box.top + box.width * 0.4}px`;
    document.body.append(ring);
    gsap.timeline({ onComplete: () => ring.remove() })
      .fromTo(ring, { scale: 0.05, opacity: 1 }, { scale: 1, duration: 0.8, ease: "expo.out" })
      .to(ring, { opacity: 0, duration: 0.5, ease: "power1.in" }, 0.35);
  };

  let lastPhase = "";
  const apply = () => {
    if (stage.hidden) { spins.forEach((t) => t.pause()); stopRolls(); lastPhase = ""; return; }
    spins.forEach((t) => t.play());
    const phase = stage.dataset.phase, before = lastPhase;
    lastPhase = phase;
    if (phase === "reveal") { if (before !== "reveal") requestAnimationFrame(reveal); return; }
    stopRolls();
    if (phase === "waiting" && !reduce) {
      speed(5);
      rolls = drums.map((d, i) => gsap.fromTo(d, { y: 0 }, { y: -STEP * 10, duration: 0.5 + i * 0.18, ease: "none", repeat: -1 }));
    } else {
      setDigits([0, 0, 0, 0]);
      if (phase === "question" && before !== "question" && !reduce) {
        // accensione: i giri partono da fermi e il nucleo si gonfia
        speed(0, 0); speed(1, 1.4);
        gsap.fromTo(q(".cm-face"), { scale: 0.2, opacity: 0, svgOrigin: O }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)" });
      } else speed(1);
    }
  };

  new MutationObserver(apply).observe(stage, { attributes: true, attributeFilter: ["data-phase", "hidden"] });
  apply();

}

/* ---------- Biscotto scienziato: accanto a Invia sul telefono, accanto all'asse sull'host ---------- */
const $ = (s) => document.querySelector(s);
const body = document.body;

// true = giusta, 'quasi' = in parte, false = sbagliata, null = niente risposta, undefined = non ancora rivelata
export function chronoVerdict() {
  if (!stage || stage.hidden || stage.dataset.phase !== "reveal") return undefined;
  const cards = [...document.querySelectorAll("#chronology-board .chronology-card[data-result]")];
  if (!cards.length) return null;
  const ok = cards.filter((c) => c.dataset.result === "correct").length;
  return ok === cards.length ? true : ok ? "quasi" : false;
}

const lab = createPresenter({ outfit: "scientist", boxClass: "chrono-biscotto", sayClass: "chrono-say" });

// Battute di Biscotto: mai indizi su anni o ordine prima della rivelazione.
const LINES = {
  question: ['Allaccia le cinture: si parte per il passato!', 'Ogni secolo al suo posto, mi raccomando.', 'La macchina del tempo è carica: tocca a te!'],
  waiting: ['Calibro i flussi temporali…', 'Spedisco la tua risposta nel passato…', 'Controllo i calendari di tutti i secoli…'],
  hostQuestion: ['Vediamo chi ha i riflessi di un viaggiatore del tempo…', 'Silenzio in sala: si viaggia nei secoli!', 'Chi rimette in fila la storia?'],
  hostWaiting: ['Le risposte stanno attraversando i secoli…', 'Calibro i flussi temporali… quasi pronti!'],
  all: ['In orario al secondo: sei un orologio atomico!', 'Tutto in fila! La storia ti ringrazia.', 'Perfetto! Ti assumo nel mio laboratorio.'],
  some: ['Quasi! Un paio di secoli fuori posto.', 'Buona parte giusta: la macchina regge!', 'Qualche salto temporale di troppo, ma ci sei.'],
  none: ['Ops, la macchina del tempo ha fatto le bizze!', 'Fuori tempo massimo… rifatti al prossimo giro!', 'Paradosso temporale! Si riparte.'],
};
const years = n => `${n} ${n === 1 ? 'anno' : 'anni'}`;

function funFacts() {
  const cards = [...document.querySelectorAll('#chronology-board .chronology-card')]
    .map(c => ({ name: c.querySelector('.chronology-name')?.textContent.trim(), year: parseInt(c.querySelector('.chronology-year')?.textContent, 10) }))
    .filter(c => c.name && Number.isFinite(c.year))
    .sort((a, b) => a.year - b.year);
  if (cards.length < 2) return [];
  const first = cards[0], last = cards.at(-1), span = last.year - first.year;
  const between = `Tra ${first.name} e ${last.name} passano ${years(span)}!`;
  const shortest = Math.min(...cards.slice(1).map((c, i) => c.year - cards[i].year));
  return [
    between.length <= 70 ? between : `Dal più antico al più recente: ${years(span)}!`,
    `Il più antico ha ${years(new Date().getFullYear() - first.year)}!`,
    shortest === 0 ? 'Due eventi nello stesso anno!' : shortest <= 50 ? `Due eventi a soli ${years(shortest)} di distanza!` : `Il salto più corto è di ${years(shortest)}.`,
  ];
}

function speak() {
  const host = body.classList.contains('host'), phase = stage.dataset.phase;
  let line;
  if (phase === 'reveal') {
    const v = host ? null : chronoVerdict();
    const comment = v == null ? [] : [lab.pick(v === true ? LINES.all : v ? LINES.some : LINES.none)];
    const lines = lab.step ? [...comment, ...funFacts()] : comment.length ? comment : funFacts();
    line = lines.length ? lines[lab.step % lines.length] : '';
  } else if (phase === 'waiting') line = lab.pick(host ? LINES.hostWaiting : LINES.waiting);
  else {
    const cat = $('#chronology-category')?.textContent.trim();
    const base = host ? LINES.hostQuestion : LINES.question;
    line = lab.pick(cat && cat.length <= 30 ? [...base, `${cat}? Ne ho un archivio in laboratorio!`] : base);
  }
  lab.say(line);
}

function placeScientist() {
  const parent = stage && !stage.hidden && body.classList.contains("atlas")
    && $(body.classList.contains("host") ? "#chronology-board" : "#chronology-actions");
  if (!parent) return lab.hide();
  lab.show(parent);
  const phase = stage.dataset.phase, v = chronoVerdict();
  lab.state = v === false ? "fall" : v ? "wave" : "idle";
  // operatore della macchina: accende il nucleo a inizio domanda, tira la leva quando arriva la risposta
  const pose = phase === "question" ? "wake" : phase === "waiting" ? "land" : "";
  const key = `${$("#room-code")?.textContent}|${$("#chronology-round")?.textContent}|${phase}`;
  if (!lab.begin(key, pose, phase === "question" ? 1600 : 700)) return;
  if (pose && !still.matches) lab.sprite.canvas.animate(
    phase === "waiting" ? [{ transform: "none" }, { transform: "translateY(4px) scaleY(.9)" }, { transform: "none" }]
      : [{ transform: "translateY(6px)", opacity: 0 }, { transform: "translateY(-4px)", opacity: 1 }, { transform: "none" }],
    { duration: phase === "waiting" ? 320 : 520, easing: "cubic-bezier(.2, 0, 0, 1)" });
  lab.chat(speak, 6000);
}

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; placeScientist(); });
}).observe(body, { subtree: true, attributes: true, attributeFilter: ["class", "data-phase", "data-result"] });

// Soluzione a passi: ogni carta che riceve data-shown fa un piccolo balzo e un tick (la tempistica la dà src/03-cronologia.js)
if (stage && gsap) {
  const shown = new WeakSet();
  let step = 0;
  new MutationObserver((list) => {
    for (const { target } of list) {
      if (!target.hasAttribute("data-shown") || shown.has(target)) continue;
      shown.add(target);
      if (still.matches) continue;
      tone(660 + 90 * step++ % 360, .07, { type: "triangle" });
      vibrate(8);
      gsap.fromTo(target, { scale: 1.06, y: -4 }, { scale: 1, y: 0, duration: .4, ease: "back.out(2)", clearProps: "transform" });
    }
  }).observe(stage, { subtree: true, attributes: true, attributeFilter: ["data-shown"] });
  // nuova domanda: le carte vengono ricreate, il contatore dei tick riparte
  new MutationObserver(() => { if (stage.dataset.phase === "question") step = 0; }).observe(stage, { attributes: true, attributeFilter: ["data-phase"] });
}

// "Ci scommetto": src/03 aggiorna aria-pressed solo al rendering successivo, quindi lo accendo subito (spia, etichetta, tick) e lascio la vibrazione a src
if (stage) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".chronology-bet");
    if (!b || b.disabled) return;
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    if (!still.matches) tone(on ? 740 : 440, .08, { type: "triangle" });
  });
  new MutationObserver(() => {
    const b = $(".chronology-bet"), text = b?.getAttribute("aria-pressed") === "true" ? "Piazzata x2" : "Ci scommetto x2";
    if (b && b.textContent !== text) b.textContent = text;
  }).observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed"] });
}
