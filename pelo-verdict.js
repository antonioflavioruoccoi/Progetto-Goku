// Il commento di Biscotto sarto alla soluzione di Per un pelo: più la stima è vicina, più il taglio è perfetto.
// Lo scarto è un rapporto (come nei punti del server): 1 = esatto, 1,05 = 5% fuori.
const pick = (list, seed) => list[Math.abs(seed) % list.length];

const BANDS = [
  [1, ["Taglio perfetto! Neanche un filo fuori.", "Millimetrico! Il metro non mente."]],
  [1.05, ["Ci manca un pelo! Il metro trema.", "Un pelo, solo un pelo: quasi su misura!"]],
  [1.25, ["Ci manca un centimetro: ritocchiamo l'orlo.", "Misuriamo… quasi! Una spuntatina e ci siamo."]],
  [2, ["Da riprendere l'orlo: qui si accorcia parecchio.", "Misuriamo… eh, la manica è lunga."]],
  [Infinity, ["Hai misurato a occhio? Qui serve altra stoffa!", "Questo non è un taglio, è uno strappo!"]]
];

export function peloRatio(guess, solution) {
  return Math.max(guess, solution) / Math.min(guess, solution);
}

// guess: la stima (di chi guarda, o del più vicino del gruppo); who: chi è il più vicino quando parla il maxischermo
export function peloVerdict(guess, solution, seed = 0, who = "") {
  if (!Number.isFinite(guess) || !Number.isFinite(solution) || guess < 1 || solution < 1) return "Nessuna stima? Il sarto resta col metro in mano.";
  const ratio = peloRatio(guess, solution);
  const line = pick(BANDS.find(([limit]) => ratio <= limit)[1], seed);
  return who ? `${who}: ${line}` : line;
}
