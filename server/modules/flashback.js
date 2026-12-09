import { __name, pick, fail } from "./common.js";
var FLASHBACK_NEWS = [
  { date: "1789-07-14", title: "Il popolo di Parigi espugna la Bastiglia", subtitle: "La folla in armi assalta la fortezza-prigione simbolo del re Luigi XVI: ucciso il governatore de Launay" },
  { date: "1869-11-17", title: "Inaugurato il Canale di Suez: il Mediterraneo si unisce al Mar Rosso", subtitle: "A Ismailia sfilano le navi, tra cui «L'Aigle» con l'imperatrice Eugenia di Francia. L'opera è di Ferdinand de Lesseps" },
  { date: "1870-09-20", title: "I bersaglieri entrano a Roma dalla breccia di Porta Pia", subtitle: "Il generale Cadorna guida le truppe del Regno: Pio IX ordina la resa e si chiude in Vaticano" },
  { date: "1895-12-28", title: "A Parigi le fotografie si muovono: il cinematografo debutta davanti al pubblico", subtitle: "Al Grand Café i fratelli Lumière proiettano i loro film. Biglietto a un franco" },
  { date: "1900-07-29", title: "Il re Umberto I assassinato a Monza", subtitle: "L'anarchico Gaetano Bresci spara al sovrano dopo una festa ginnica. Sale al trono Vittorio Emanuele III" },
  { date: "1903-12-17", title: "Il Flyer dei fratelli Wright si stacca da terra: è il primo volo a motore", subtitle: "A Kitty Hawk, in Carolina del Nord, Orville resta in aria 12 secondi. Poi tocca a Wilbur" },
  { date: "1922-10-28", title: "Le camicie nere marciano su Roma", subtitle: "Il re Vittorio Emanuele III non firma lo stato d'assedio: Benito Mussolini atteso nella capitale" },
  { date: "1944-06-06", title: "Sbarco in Normandia: gli Alleati attaccano le spiagge francesi", subtitle: "È il «D-Day»: migliaia di navi e paracadutisti dell'operazione Overlord contro il Muro Atlantico" },
  { date: "1946-06-02", title: "Gli italiani alle urne: Repubblica o Monarchia?", subtitle: "Per la prima volta in un voto nazionale votano anche le donne. In bilico il trono di Umberto II" },
  { date: "1954-01-03", title: "Nasce la televisione italiana: iniziano le trasmissioni regolari della Rai", subtitle: "Un solo canale e pochi apparecchi nei bar: Fulvia Colombo annuncia il primo programma" },
  { date: "1957-07-04", title: "Arriva la Nuova 500: l'utilitaria per tutti", subtitle: "La Fiat la presenta a Torino: costa 490.000 lire, due posti e un motore da 13 cavalli" },
  { date: "1963-11-22", title: "Spari a Dallas: ucciso il presidente Kennedy", subtitle: "Colpito sull'auto scoperta accanto alla moglie Jacqueline. Arrestato Lee Harvey Oswald" },
  { date: "1973-12-02", title: "Prima domenica a piedi: auto ferme in tutta Italia", subtitle: "Austerity per la crisi del petrolio: strade piene di biciclette, pattini e carrozze a cavallo" },
  { date: "1982-07-11", title: "Campioni del mondo! L'Italia batte la Germania 3-1", subtitle: "A Madrid segnano Rossi, Tardelli e Altobelli. Il presidente Pertini esulta in tribuna" },
  { date: "1992-02-17", title: "Milano, arrestato con una tangente da 7 milioni di lire", subtitle: "Preso in flagrante Mario Chiesa, presidente del Pio Albergo Trivulzio. Indaga il pm Antonio Di Pietro" },
  { date: "1994-05-06", title: "Inaugurato l'Eurotunnel: sotto la Manica corre il treno tra Francia e Inghilterra", subtitle: "La regina Elisabetta II e il presidente Mitterrand tagliano il nastro a Calais" },
  { date: "1999-03-21", title: "Benigni salta sulle poltrone: Oscar a «La vita è bella»", subtitle: "Tre statuette a Los Angeles: film straniero, attore protagonista e la musica di Nicola Piovani" },
  { date: "2001-09-11", title: "Aerei contro le Torri Gemelle: crollano a New York", subtitle: "Attacco agli Stati Uniti, colpito anche il Pentagono. Il presidente George W. Bush parla alla nazione" },
  { date: "2002-01-01", title: "Addio alla lira: da oggi si paga in euro", subtitle: "Il cambio è fissato: un euro vale 1.936,27 lire. Code ai bancomat per le nuove banconote" },
  { date: "2003-12-27", title: "Parmalat dichiara l'insolvenza: un buco da miliardi nei conti", subtitle: "Il gruppo di Collecchio affidato al commissario Enrico Bondi. Arrestato Calisto Tanzi" },
  { date: "2007-01-09", title: "Apple presenta l'iPhone: telefono, iPod e Internet in uno", subtitle: "A San Francisco Steve Jobs mostra uno schermo da toccare con le dita: niente tastiera" },
  { date: "2013-03-13", title: "Habemus Papam: fumata bianca, è il cardinale Bergoglio", subtitle: "Il primo Papa venuto dall'America si affaccia in piazza San Pietro e sceglie il nome Francesco" },
  { date: "2015-05-01", title: "Aperta l'Expo di Milano: «Nutrire il pianeta, energia per la vita»", subtitle: "Il Padiglione Italia e l'Albero della vita aprono ai visitatori da tutto il mondo" },
  { date: "2020-03-09", title: "Tutta l'Italia diventa zona protetta: si resta a casa", subtitle: "Il premier Giuseppe Conte annuncia in tv le nuove misure contro il coronavirus" }
];
var flashbackNews = /* @__PURE__ */ __name(() => FLASHBACK_NEWS, "flashbackNews");
var FLASHBACK_ROUNDS = 8;
var FLASHBACK_DURATION = 3e4;
var FLASHBACK_INTRO_FIRST = 7e3;
var FLASHBACK_INTRO = 2500;
var FLASHBACK_MIN_YEAR = 1600;
var FLASHBACK_MAX = 200;
var flashbackYear = /* @__PURE__ */ __name((item) => +item.date.slice(0, 4), "flashbackYear");
// 1 notizia prima del 1900, 3 dal 1900 al 1969, 4 dal 1970 a oggi, in ordine casuale
var drawFlashback = /* @__PURE__ */ __name(() => {
  const era = /* @__PURE__ */ __name((from, to) => FLASHBACK_NEWS.map((_, i) => i).filter((i) => flashbackYear(FLASHBACK_NEWS[i]) >= from && flashbackYear(FLASHBACK_NEWS[i]) < to), "era");
  return pick([...pick(era(0, 1900), 1), ...pick(era(1900, 1970), 3), ...pick(era(1970, 1e4), 4)], FLASHBACK_ROUNDS);
}, "drawFlashback");
// 150 punti con l'anno giusto, -3 per ogni anno di errore (0 da 50 anni in su), +50 se l'anno e' esatto
function flashbackScore(guess, year) {
  const diff = Math.abs(guess - year);
  return Math.max(0, 150 - 3 * diff) + (diff === 0 ? FLASHBACK_MAX - 150 : 0);
}
__name(flashbackScore, "flashbackScore");
var validYear = /* @__PURE__ */ __name((y) => Number.isInteger(y) && y >= FLASHBACK_MIN_YEAR && y <= (/* @__PURE__ */ new Date()).getUTCFullYear(), "validYear");
var FLASHBACK_MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
var FLASHBACK_WEEKDAYS = ["domenica", "luned\xEC", "marted\xEC", "mercoled\xEC", "gioved\xEC", "venerd\xEC", "sabato"];
// Durante la domanda solo giorno e mese (il giorno della settimana tradirebbe l'anno); alla soluzione la data intera
var flashbackDay = /* @__PURE__ */ __name((date) => `${+date.slice(8)} ${FLASHBACK_MONTHS[+date.slice(5, 7) - 1]}`, "flashbackDay");
var flashbackFullDate = /* @__PURE__ */ __name((date) => `${FLASHBACK_WEEKDAYS[new Date(date + "T12:00:00Z").getUTCDay()]} ${flashbackDay(date)} ${date.slice(0, 4)}`, "flashbackFullDate");

// worker/punti.js (manche 9 "Punti di vista"): si ingrandisce la sagoma rosa finché, in scala, è grande quanto quella vera.
// Dati copiati da punti-di-vista/paragoni.json (server/punti-score.test.mjs controlla che coincidano). Sagome in punti-di-vista/sagome/.
export { flashbackNews, FLASHBACK_ROUNDS, FLASHBACK_DURATION, drawFlashback, flashbackScore };

var flashbackPicks = (r) => Object.entries(r.answers).filter(([id, a]) => a.choice && r.players[id]).map(([id, a]) => ({ user_id: id, nickname: r.players[id].nickname, year: a.choice, points: a.points })).sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname));

export var flashbackRound = {
  question: (r) => FLASHBACK_NEWS[r.flashbackOrder[r.round - 1]],
  intro: (round) => round === 1 ? FLASHBACK_INTRO_FIRST : FLASHBACK_INTRO,
  reveal: () => null,
  presence: true,
  secretPoints: true,
  answer({ r, p, id, answer, q }) {
    if (!validYear(p.answer)) fail(`Scegli un anno dal ${FLASHBACK_MIN_YEAR} a oggi`);
    const points = flashbackScore(p.answer, flashbackYear(q));
    const result = { done: true };
    r.answers[id] = { ...answer, done: true, choice: p.answer, points, requests: { [p.request_id]: result } };
    return result;
  },
  snapshot: (r, q, view) => ({
    flashback: {
      total: FLASHBACK_ROUNDS,
      title: q.title,
      subtitle: q.subtitle,
      day: flashbackDay(q.date),
      min_year: FLASHBACK_MIN_YEAR,
      max_year: (/* @__PURE__ */ new Date()).getUTCFullYear(),
      max: FLASHBACK_MAX,
      ...view.revealed ? { year: flashbackYear(q), date: flashbackFullDate(q.date), picks: flashbackPicks(r) } : {}
    }
  }),
  me: (a) => ({ choice: a?.choice || null })
};
