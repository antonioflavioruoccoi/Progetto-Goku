// Cronologia "CHRONO CORE": nucleo temporale di Biscotto, guidato da #chronology-stage[data-phase].
// shortcut: ?nucleo=sfondo|alto sceglie il nucleo sul telefono (resta salvato); togliere quando si decide.
const coreParam = new URLSearchParams(location.search).get("nucleo");
if (coreParam) localStorage.setItem("chrono-core", coreParam);
document.documentElement.dataset.core = localStorage.getItem("chrono-core") === "sfondo" ? "sfondo" : "alto";
const stage = document.getElementById("chronology-stage");
const machine = stage?.querySelector(".chrono-machine");
const gsap = window.gsap;

if (stage && machine && gsap) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  // Piccolo "pop" del fumetto di Biscotto quando cambia la frase.
  if (!reduce) {
    let last = "";
    new MutationObserver(() => {
      const say = stage.querySelector(".chrono-say");
      const text = say?.textContent.trim() ?? "";
      if (!say || !text || text === last) return;
      last = text;
      gsap.fromTo(say, { scale: 0.85, transformOrigin: "0% 50%" }, { scale: 1, duration: 0.45, ease: "back.out(2)" });
    }).observe(stage, { childList: true, subtree: true, characterData: true });
  }
}
