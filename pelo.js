// Per un pelo: Biscotto sarto commenta la soluzione. app.js chiama window.goPeloTick (10 volte al secondo) durante la manche.
import { createPresenter } from "./presenter.js";
import { peloVerdict } from "./pelo-verdict.js";

const SOLUTION_AT = 3000; // la soluzione compare a 3 s dall'inizio della rivelazione (VAULT_SOLUTION_AT nel server)
const sarto = createPresenter({ outfit: "tailor", boxClass: "pelo-sarto", sayClass: "pelo-say" });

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

window.goPeloTick = (s, remaining) => {
  const stage = document.getElementById("vault-stage");
  const answer = document.getElementById("vault-answer");
  if (!s.vault || !stage || !answer) return;
  if (!s.vault_result || s.duration_ms - remaining < SOLUTION_AT) return sarto.hide();
  const host = stage.dataset.role === "host";
  const line = verdict(s, host);
  if (!line) return sarto.hide();
  sarto.show(answer);
  if (sarto.begin(`${s.room.id}/${s.room.round}`, "cheer", 1800)) sarto.say(line);
};
