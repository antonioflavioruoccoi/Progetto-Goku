// Per un pelo, banco del sarto: metro sull'asse, spilli per le stime, filo sulla soluzione, Biscotto sarto.
// app.js chiama window.goPeloTick (10 volte al secondo) durante la manche; lo stile è in pelo.css.
import { createPresenter } from "./presenter.js";
import { peloVerdict, peloCentimetri, peloCmLabel, peloRatio } from "./pelo-verdict.js";
import { bqReward, calm, tone, vibrateIfActive } from "./round-kit.js";

const SOLUTION_AT = 3000; // la soluzione compare a 3 s dall'inizio della rivelazione (VAULT_SOLUTION_AT nel server)
let rewarded = "";
const sarto = createPresenter({ outfit: "tailor", boxClass: "pelo-sarto", sayClass: "pelo-say" });

const svg = (tag, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

// Maxischermo: parla del più vicino del gruppo. Telefono: parla della tua stima.
function verdict(s, host) {
  const { solution, podium } = s.vault_result;
  const seed = s.room.round;
  if (!host) return s.me?.done ? peloVerdict(s.me.choice, solution, seed) : "";
  const best = podium?.[0];
  if (!best) return peloVerdict(NaN, solution);
  const [first] = best.players;
  return peloVerdict(first.choice, solution, seed, best.players.length > 1 ? `${first.nickname} e altri ${best.players.length - 1}` : first.nickname);
}

// L'asse disegnato da app.js diventa un metro: graduazioni, ago sotto ogni spillo, filo e bottone sulla soluzione.
// app.js ridisegna l'asse quando cambia larghezza o fase: qui si riaggiunge solo ciò che manca.
function dressAxis() {
  const axis = document.getElementById("vault-axis");
  const tape = axis?.querySelector(".vault-ticks > path");
  if (!tape) return;
  if (!axis.querySelector(".pelo-grad")) {
    const d = tape.getAttribute("d");
    tape.after(svg("path", { class: "pelo-grad", d }), svg("path", { class: "pelo-grad pelo-grad-10", d }));
  }
  for (const pin of axis.querySelectorAll(".vault-position")) {
    const head = pin.firstElementChild;
    let needle = head.querySelector(".pelo-needle");
    if (!needle) {
      needle = svg("line", { class: "pelo-needle", x1: 0, y1: 0, x2: 0 });
      head.prepend(needle);
      head.append(svg("circle", { class: "pelo-shine", cx: -2.2, cy: -2.4, r: 1.9 }));
    }
    // la testa sta 8 px sopra (pelo.css): l'ago arriva a metà metro (y 70)
    const y = parseFloat(pin.style.transform.split(",")[1]) || 60;
    const length = String(Math.round(78 - y));
    if (needle.getAttribute("y2") !== length) needle.setAttribute("y2", length);
  }
  const thread = axis.querySelector(".vault-true path");
  if (thread && !thread.hasAttribute("pathLength")) thread.setAttribute("pathLength", "1");
  const button = axis.querySelector(".vault-true circle:not(.pelo-hole)");
  if (button && !axis.querySelector(".pelo-hole")) {
    const cx = Number(button.getAttribute("cx"));
    button.after(...[-2, 2].map((dx) => svg("circle", { class: "pelo-hole", cx: cx + dx, cy: 70, r: 1 })));
  }
}

const TAPE_NUMBERS = [0, 20, 40, 60, 80, 100].map((n) => `<span style="--n:${n}">${n}</span>`).join("");

// Telefono: un metro da 1 m che si srotola, lo spillo si pianta a tanti cm quanto sei lontano (1% = 1 cm).
function gapTape(answer, cm, key) {
  let box = answer.querySelector(".pelo-gap");
  if (!box) {
    box = document.createElement("div");
    box.className = "pelo-gap";
    box.innerHTML = `<p class="pelo-gap-label"></p><div class="pelo-gap-tape" aria-hidden="true"><span class="pelo-gap-thread"></span>${TAPE_NUMBERS}<span class="pelo-gap-pin"></span></div>`;
    (document.getElementById("vault-personal") ?? answer.lastElementChild).after(box);
  }
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.toggleAttribute("data-exact", cm === 0);
  box.style.setProperty("--at", String(Math.min(cm, 100)));
  box.firstElementChild.textContent = peloCmLabel(cm);
  const gsap = window.gsap;
  if (!gsap || calm()) return;
  const [label, tape] = box.children;
  const plant = () => { tone(1400, .05, { type: "triangle", vol: .06 }); tone(520, .09, { type: "triangle", vol: .05, at: .03 }); vibrateIfActive(18); };
  tone(240, .45, { type: "sawtooth", vol: .012, to: 720 });
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .fromTo(tape, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .7, ease: "power2.inOut" })
    .from(tape.querySelector(".pelo-gap-pin"), { y: -38, opacity: 0, duration: .42, ease: "back.out(2.6)", onComplete: plant }, "-=.05")
    .from(tape.querySelector(".pelo-gap-thread"), { scaleX: 0, duration: .55 }, "<.25")
    .fromTo(label, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .6, ease: "power1.inOut" }, "<.1");
}

window.goPeloTick = (s, remaining) => {
  const stage = document.getElementById("vault-stage");
  const answer = document.getElementById("vault-answer");
  if (!s.vault || !stage || !answer) return;
  dressAxis();
  if (!s.vault_result || s.duration_ms - remaining < SOLUTION_AT) {
    answer.querySelector(".pelo-gap")?.remove();
    return sarto.hide();
  }
  const host = stage.dataset.role === "host";
  const key = `${s.room.id}/${s.room.round}`;
  const cm = host || !s.me?.done ? NaN : peloCentimetri(s.me.choice, s.vault_result.solution);
  if (Number.isFinite(cm)) gapTape(answer, cm, key);
  if (!host && rewarded !== key) {
    rewarded = key; // premio comune: entro il 5% esatto, entro il 25% quasi (come le fasce del sarto)
    const ratio = s.me?.done ? peloRatio(s.me.choice, s.vault_result.solution) : NaN;
    bqReward({ kind: ratio <= 1.05 ? "esatto" : ratio <= 1.25 ? "quasi" : "mancato" });
  }
  else answer.querySelector(".pelo-gap")?.remove();
  const line = verdict(s, host);
  if (!line) return sarto.hide();
  sarto.show(answer);
  if (sarto.begin(key, "cheer", 1800)) sarto.say(line);
};
