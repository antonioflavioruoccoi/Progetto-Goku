import { puzzleKey, puzzleDistance, puzzleMatch } from "./museo.js";
import { __name } from "./common.js";
var albumMatch = /* @__PURE__ */ __name((answer, accepted) => {
  const guess = String(answer).replace(/^\s*mi\s+chiamo\s*/i, "");
  const [full, ...surnames] = accepted;
  if (puzzleMatch(guess, [full])) return true;
  // Solo il cognome: nessun refuso se e' corto (Rossi, Conti, Hill), uno se e' lungo (Cannavacciuolo)
  const key = puzzleKey(guess);
  if (key && surnames.some((name) => puzzleDistance(key, puzzleKey(name)) <= (puzzleKey(name).length >= 8 ? 1 : 0))) return true;
  // Nome d'arte di una parola scritto con il nome di battesimo davanti ("Rosario Fiorello")
  const words = guess.trim().split(/\s+/);
  return !/\s/.test(full.trim()) && words.length > 1 && puzzleMatch(words.slice(1).join(" "), [full]);
}, "albumMatch");
// "Quasi!": a un paio di lettere da una risposta giusta, ma non abbastanza per albumMatch
export { albumMatch };
