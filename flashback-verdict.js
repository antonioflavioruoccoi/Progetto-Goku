// Il commento di Biscotto alla soluzione di Flashback: premia il più vicino e sfotte la bufala (da 50 anni in su).
const names = (list) => list.length === 1 ? list[0].nickname : list.length === 2 ? `${list[0].nickname} e ${list[1].nickname}` : `${list[0].nickname} e altri ${list.length - 1}`;
const years = (n) => `${n} ${n === 1 ? "anno" : "anni"}`;

export function flashbackVerdict(picks, year) {
  if (!picks.length) return "Nessun anno? Esce il giornale in bianco!";
  const off = (p) => Math.abs(p.year - year);
  const best = Math.min(...picks.map(off)), worst = Math.max(...picks.map(off));
  const winners = picks.filter((p) => off(p) === best);
  const head = best === 0 ? `SCOOP di ${names(winners)}: anno in pieno!`
    : `Più vicino: ${names(winners)}, a ${years(best)}.`;
  if (worst < 50 || worst === best) return head;
  return `${head} ${names(picks.filter((p) => off(p) === worst))}: ${years(worst)} fuori, bufala!`;
}
