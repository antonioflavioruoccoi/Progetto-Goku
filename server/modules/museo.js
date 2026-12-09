import { __name, pick, fail } from "./common.js";
var PUZZLE_IMAGES = [{"name": "La Gioconda (Monna Lisa)", "answers": ["Gioconda", "La Gioconda", "Monna Lisa", "Mona Lisa"], "keywords": ["gioconda", "monalisa", "monnalisa", "monlisa"], "artist": ["Leonardo da Vinci", "Leonardo", "Da Vinci"], "year": "1503", "museum": "Louvre, Parigi", "hint": "Il sorriso più famoso del mondo ha un nome doppio…", "fact": "Fu rubata dal Louvre nel 1911 e ritrovata due anni dopo in Italia.", "image": "assets/puzzle/03e26b10eb4d588cc5c6.webp", "ratio": 0.6713, "cols": 6, "rows": 6, "order": [0, 5, 11, 6, 12, 17, 18, 23, 29, 24, 35, 30, 1, 4, 10, 7, 19, 22, 28, 25, 20, 21, 14, 15, 9, 8]}, {"name": "La notte stellata", "answers": ["Notte stellata", "La notte stellata", "Starry Night", "The Starry Night"], "keywords": ["stellat", "starry"], "artist": ["Van Gogh", "Vincent van Gogh", "Vincent"], "year": "1889", "museum": "MoMA, New York", "hint": "Nel cielo di questo quadro girano vortici di luce…", "fact": "Van Gogh la dipinse dalla finestra del manicomio di Saint-Rémy.", "image": "assets/puzzle/0de1621df33100f52f51.webp", "ratio": 1.2628, "cols": 6, "rows": 6, "order": [31, 25, 32, 19, 30, 24, 13, 33, 34, 35, 27, 28, 29, 23, 26, 18, 12, 17, 22, 21, 16, 6, 14, 15, 9, 11]}, {"name": "L'Urlo", "answers": ["L'urlo", "Urlo", "The Scream", "Scream"], "keywords": ["urlo", "scream"], "artist": ["Munch", "Edvard Munch"], "year": "1893", "museum": "Nasjonalmuseet, Oslo", "hint": "Il titolo è un suono forte, e la figura si tiene la testa…", "fact": "Ne esistono quattro versioni: due dipinte e due su carta, rubate più volte.", "image": "assets/puzzle/07e1f818ad4e0295b09a.webp", "ratio": 0.8056, "cols": 6, "rows": 6, "order": [5, 11, 17, 23, 29, 35, 0, 4, 1, 3, 6, 10, 30, 34, 31, 24, 28, 22, 16, 12, 26, 27, 20, 21]}, {"name": "Il bacio", "answers": ["Il bacio", "Bacio", "The Kiss", "Il bacio di Klimt"], "keywords": ["bacio", "kiss"], "artist": ["Klimt", "Gustav Klimt"], "year": "1908", "museum": "Belvedere, Vienna", "hint": "Due innamorati avvolti dall'oro: il titolo è un gesto d'amore…", "fact": "Klimt usò vere foglie d'oro applicate sulla tela.", "image": "assets/puzzle/affe3165aac335cb41e3.webp", "ratio": 0.9962, "cols": 6, "rows": 6, "order": [0, 5, 6, 11, 12, 17, 18, 23, 29, 35, 30, 31, 1, 4, 10, 16, 22, 34, 32, 28, 21, 20, 14, 8, 3, 2]}, {"name": "Ragazza con l'orecchino di perla", "answers": ["Ragazza con l'orecchino di perla", "Ragazza con orecchino di perla", "Girl with a Pearl Earring"], "keywords": ["perla", "pearl", "orecchino"], "artist": ["Vermeer", "Johannes Vermeer", "Jan Vermeer"], "year": "1665", "museum": "Mauritshuis, L'Aia", "hint": "Una giovane guarda indietro, con un gioiello al lobo…", "fact": "La chiamano la Gioconda del Nord; la modella è ignota.", "image": "assets/puzzle/01e9fab9594f8db3d5d8.webp", "ratio": 0.8444, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 6, 11, 12, 17, 30, 35, 31, 34, 24, 29, 25, 32, 26, 27, 10, 22, 16, 9, 14, 15, 20, 21]}, {"name": "La grande onda di Kanagawa", "answers": ["La grande onda di Kanagawa", "Grande onda", "La grande onda", "The Great Wave off Kanagawa", "Great Wave"], "keywords": ["kanagawa", "onda", "wave"], "artist": ["Hokusai", "Katsushika Hokusai"], "year": "1831", "museum": "Metropolitan Museum, New York", "hint": "Un'enorme massa d'acqua minaccia tre barche, e il Fuji è piccolo…", "fact": "È una xilografia: ne furono stampate migliaia di copie.", "image": "assets/puzzle/0df0de80e3846f327849.webp", "ratio": 1.487, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 3, 10, 11, 16, 17, 12, 6, 30, 35, 34, 29, 23, 24, 22, 21, 27, 28, 13, 14, 9, 8, 15]}, {"name": "I girasoli", "answers": ["I girasoli", "Girasoli", "Sunflowers"], "keywords": ["girasol", "sunflower"], "artist": ["Van Gogh", "Vincent van Gogh", "Vincent"], "year": "1888", "museum": "National Gallery, Londra", "hint": "Fiori gialli in un vaso: il titolo li nomina al plurale…", "fact": "Van Gogh ne dipinse sette versioni per decorare la camera di Gauguin.", "image": "assets/puzzle/ac36b124d33e1ebeb225.webp", "ratio": 0.7869, "cols": 6, "rows": 6, "order": [30, 35, 31, 34, 5, 11, 17, 23, 29, 0, 1, 18, 19, 24, 25, 32, 33, 22, 28, 26, 27, 20, 14, 15, 9, 3]}, {"name": "La Libertà che guida il popolo", "answers": ["La Libertà che guida il popolo", "Libertà che guida il popolo", "Liberty Leading the People"], "keywords": ["liberta", "liberty"], "artist": ["Delacroix", "Eugène Delacroix", "Eugene Delacroix"], "year": "1830", "museum": "Louvre, Parigi", "hint": "Una donna con la bandiera guida la folla: il titolo la nomina…", "fact": "Celebra la rivoluzione di luglio 1830 a Parigi.", "image": "assets/puzzle/653dc94c652264d363ce.webp", "ratio": 1.25, "cols": 6, "rows": 6, "order": [0, 1, 4, 5, 11, 17, 23, 6, 7, 12, 18, 24, 29, 35, 30, 31, 32, 33, 34, 27, 19, 20, 13, 8, 2, 3]}, {"name": "La dama con l'ermellino", "answers": ["La dama con l'ermellino", "Dama con l'ermellino", "Dama con ermellino", "Lady with an Ermine"], "keywords": ["ermellin", "ermine", "ermelin"], "artist": ["Leonardo da Vinci", "Leonardo", "Da Vinci"], "year": "1490", "museum": "Museo Czartoryski, Cracovia", "hint": "Nel titolo c'è un piccolo animale dal manto bianco…", "fact": "La dama è Cecilia Gallerani, amata da Ludovico il Moro.", "image": "assets/puzzle/0471da0c3c830161b4aa.webp", "ratio": 0.7438, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 6, 11, 7, 12, 17, 13, 18, 23, 19, 30, 35, 31, 29, 24, 25, 32, 26, 21, 27, 15, 9, 8]}, {"name": "Ninfee", "answers": ["Ninfee", "Le ninfee", "Water Lilies", "Nymphéas"], "keywords": ["ninfe", "waterlil", "nympheas"], "artist": ["Monet", "Claude Monet"], "year": "1906", "museum": "Art Institute of Chicago", "hint": "Fiori galleggianti su uno stagno: il titolo è il loro nome…", "fact": "Monet ne dipinse circa 250, nel suo giardino di Giverny.", "image": "assets/puzzle/c87d60a13d4d6008b778.webp", "ratio": 1.0403, "cols": 6, "rows": 6, "order": [7, 8, 13, 14, 19, 20, 21, 22, 12, 6, 18, 5, 11, 4, 10, 1, 0, 23, 17, 9, 24, 25, 26, 27, 28]}, {"name": "Viandante sul mare di nebbia", "answers": ["Viandante sul mare di nebbia", "Il viandante sul mare di nebbia", "Wanderer above the Sea of Fog"], "keywords": ["viandante", "nebbia", "wanderer"], "artist": ["Friedrich", "Caspar David Friedrich", "Caspar Friedrich"], "year": "1818", "museum": "Kunsthalle, Amburgo", "hint": "Un uomo di spalle domina le vette: il titolo parla di foschia…", "fact": "È il simbolo del Romanticismo: l'uomo davanti all'infinito.", "image": "assets/puzzle/9bff55c83c273d4d72a0.webp", "ratio": 0.7794, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 2, 3, 6, 11, 7, 12, 17, 23, 29, 35, 30, 34, 24, 28, 22, 18, 19, 26, 20, 21, 15, 14]}, {"name": "Autoritratto con l'orecchio bendato", "answers": ["Autoritratto con l'orecchio bendato", "Autoritratto con orecchio bendato", "Self-Portrait with Bandaged Ear"], "keywords": ["bendat", "orecchio", "bandaged", "autoritratto"], "artist": ["Van Gogh", "Vincent van Gogh", "Vincent"], "year": "1889", "museum": "Courtauld Gallery, Londra", "hint": "Il pittore ritrae sé stesso con una fasciatura sul capo…", "fact": "Lo dipinse poche settimane dopo essersi tagliato l'orecchio.", "image": "assets/puzzle/8b9c5d0e07129776a9f3.webp", "ratio": 0.8225, "cols": 6, "rows": 6, "order": [5, 11, 17, 23, 29, 35, 30, 31, 32, 24, 18, 12, 6, 0, 19, 25, 26, 27, 33, 28, 22, 16, 10, 14, 15, 20]}, {"name": "Impressione, levar del sole", "answers": ["Impressione, levar del sole", "Impressione levar del sole", "Impression, Sunrise", "Impressione sole nascente"], "keywords": ["impression", "levar", "sunrise"], "artist": ["Monet", "Claude Monet"], "year": "1872", "museum": "Musée Marmottan, Parigi", "hint": "Un porto nella foschia all'alba: il titolo dà il nome a un movimento…", "fact": "Da questo quadro nacque il nome «Impressionismo».", "image": "assets/puzzle/8932ca9291c376741a83.webp", "ratio": 1.2893, "cols": 6, "rows": 6, "order": [30, 35, 31, 34, 24, 29, 23, 18, 17, 11, 5, 0, 6, 12, 1, 4, 2, 10, 16, 22, 28, 26, 15, 21, 27, 9]}, {"name": "La lezione di danza", "answers": ["La lezione di danza", "Lezione di danza", "The Dance Class", "Dance Class"], "keywords": ["lezione", "danceclass", "dancelesson"], "artist": ["Degas", "Edgar Degas"], "year": "1874", "museum": "Metropolitan Museum, New York", "hint": "Ballerine con un maestro che batte il tempo: è una classe…", "fact": "Degas amava ritrarre le ballerine dietro le quinte.", "image": "assets/puzzle/3d46dfb19b81fc14cda5.webp", "ratio": 0.9237, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 2, 3, 6, 24, 30, 35, 31, 34, 29, 33, 28, 22, 27, 26, 25, 18, 8, 9, 12, 20, 14, 15]}, {"name": "La colazione sull'erba", "answers": ["La colazione sull'erba", "Colazione sull'erba", "Le déjeuner sur l'herbe", "The Luncheon on the Grass"], "keywords": ["colazione", "dejeuner", "luncheon"], "artist": ["Manet", "Édouard Manet", "Edouard Manet"], "year": "1863", "museum": "Musée d'Orsay, Parigi", "hint": "Un pasto all'aperto con una donna nuda tra uomini vestiti…", "fact": "Nel 1863 scandalizzò Parigi e fu rifiutato dal Salon.", "image": "assets/puzzle/4cbd5197cd2f0d8c6b96.webp", "ratio": 1.2872, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 2, 3, 6, 11, 7, 10, 12, 17, 18, 24, 30, 35, 31, 33, 29, 28, 22, 27, 15, 21, 26, 20]}, {"name": "La zattera della Medusa", "answers": ["La zattera della Medusa", "Zattera della Medusa", "The Raft of the Medusa"], "keywords": ["medusa", "zattera", "raft"], "artist": ["Géricault", "Gericault", "Théodore Géricault", "Theodore Gericault"], "year": "1819", "museum": "Louvre, Parigi", "hint": "Naufraghi su un relitto: il titolo cita una creatura marina…", "fact": "Racconta un vero naufragio del 1816: in 15 sopravvissero su 147.", "image": "assets/puzzle/daff88b214f54285eebb.webp", "ratio": 1.4639, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 3, 6, 11, 12, 17, 13, 18, 24, 30, 35, 31, 29, 23, 19, 25, 32, 33, 34, 26, 27, 10, 16]}, {"name": "La danza", "answers": ["La danza", "Danza", "Dance"], "keywords": ["danza", "dance"], "artist": ["Matisse", "Henri Matisse"], "year": "1910", "museum": "Ermitage, San Pietroburgo", "hint": "Cinque figure rosse girano in cerchio su fondo blu e verde…", "fact": "Matisse usò solo tre colori: rosso, blu e verde.", "image": "assets/puzzle/11f7c9835508199e2a4d.webp", "ratio": 1.4911, "cols": 6, "rows": 6, "order": [25, 26, 31, 32, 13, 19, 7, 35, 29, 5, 11, 17, 10, 16, 22, 28, 34, 33, 27, 21, 20, 14, 15, 9, 3, 2], "exclude": ["lezione", "class", "lesson"]}, {"name": "Saturno che divora i suoi figli", "answers": ["Saturno che divora i suoi figli", "Saturno che divora il figlio", "Saturno", "Saturn Devouring His Son"], "keywords": ["saturn", "devouring"], "artist": ["Goya", "Francisco Goya", "Francisco de Goya"], "year": "1823", "museum": "Museo del Prado, Madrid", "hint": "Nel quadro c'è un dio romano molto affamato…", "fact": "Faceva parte delle «Pitture nere» sui muri della casa di Goya.", "image": "assets/puzzle/31a0ebd9e3282c8823a2.webp", "ratio": 0.5444, "cols": 6, "rows": 6, "order": [0, 5, 1, 4, 2, 3, 11, 10, 17, 23, 29, 35, 30, 34, 31, 33, 25, 26, 27, 18, 12, 13, 19, 15, 9, 8]}];
var PUZZLE_ROUNDS = 5;
var PUZZLE_TILE_MS = 2e3;
var PUZZLE_POINTS_PER_SECOND = 3;
var PUZZLE_FIRST_BONUS = 30;
var PUZZLE_INTRO = 3e3;
var PUZZLE_REVEAL = 1e4;
var PUZZLE_ATTEMPTS = 3;
var PUZZLE_CHOICE_MS = 5e3;
var PUZZLE_CHOICE_POINTS = 20;
var puzzleKey = /* @__PURE__ */ __name((s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/^(il|lo|la|l|i|gli|le|the) /, "").replace(/ /g, ""), "puzzleKey");
function puzzleDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
__name(puzzleDistance, "puzzleDistance");
var puzzleMatch = /* @__PURE__ */ __name((answer, accepted) => {
  const guess = puzzleKey(answer);
  if (!guess) return false;
  return accepted.some((name) => {
    const target = puzzleKey(name);
    const tolerance = target.length <= 3 ? 0 : target.length <= 6 ? 1 : 2;
    return puzzleDistance(guess, target) <= tolerance;
  });
}, "puzzleMatch");
// Il Museo: titolo molto permissivo (parole chiave), artista severo (Monet != Manet)
var museoWords = /* @__PURE__ */ __name((s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean), "museoWords");
// Parola chiave = inizio di una parola (o di due parole unite): "gioconda" non contiene la chiave "onda"
var museoHit = /* @__PURE__ */ __name((words, item) => !(item.exclude || []).some((e) => words.some((w) => w.startsWith(e))) && item.keywords.some((k) => words.some((w, i) => w.startsWith(k) || (w + (words[i + 1] || "")).startsWith(k))), "museoHit");
// Una frase con le chiavi di piu' quadri non vale: niente "elenchi" di titoli
var museoTitle = /* @__PURE__ */ __name((guess, item) => {
  if (puzzleMatch(guess, item.answers)) return true;
  const words = museoWords(guess);
  return museoHit(words, item) && !PUZZLE_IMAGES.some((other) => other.name !== item.name && museoHit(words, other));
}, "museoTitle");
// Vince il pittore piu' vicino tra tutti quelli del museo: "Claude Manet" resta Manet, non Monet
var museoArtist = /* @__PURE__ */ __name((guess, item) => {
  const key = puzzleKey(guess);
  if (!key) return false;
  const dist = (p) => Math.min(...p.artist.map((name) => {
    const target = puzzleKey(name);
    return target.length >= 5 && key.includes(target) ? 0 : puzzleDistance(key, target) > (target.length <= 6 ? 0 : 1) ? 99 : puzzleDistance(key, target);
  }));
  const mine = dist(item);
  return mine < 99 && !PUZZLE_IMAGES.some((other) => other.artist[0] !== item.artist[0] && dist(other) <= mine);
}, "museoArtist");
// Esito di una risposta: titolo = punti pieni (+bonus se primo); solo artista = meta' punti, usa un tentativo
var puzzleAnswer = /* @__PURE__ */ __name((text, item, remainingMs, firstTaken, prev = {}) => {
  const full = Math.ceil(Math.max(0, remainingMs) / 1e3) * PUZZLE_POINTS_PER_SECOND;
  const attempts = (prev.attempts || 0) + 1;
  if (museoTitle(text, item)) {
    const first = !firstTaken;
    return { result: "correct", points: Math.max(full + (first ? PUZZLE_FIRST_BONUS : 0), prev.points || 0), attempts: prev.attempts || 0, done: true, first };
  }
  const done = attempts >= PUZZLE_ATTEMPTS;
  if (prev.result === "artist") return { result: "artist", points: prev.points, attempts, done, first: false };
  if (museoArtist(text, item)) return { result: "artist", points: Math.ceil(full / 2), attempts, done, first: false };
  return { result: "wrong", points: 0, attempts, done, first: false };
}, "puzzleAnswer");
var drawPuzzle = /* @__PURE__ */ __name(() => pick(PUZZLE_IMAGES.map((_, i) => i), PUZZLE_ROUNDS), "drawPuzzle");
var puzzleDuration = /* @__PURE__ */ __name((item) => item.order.length * PUZZLE_TILE_MS, "puzzleDuration");

// Ultimi 5 s: 4 titoli (1 giusto + 3 di altri quadri) in ordine fisso per stanza e quadro, cosi' ogni snapshot da' le stesse opzioni
var museoOptions = /* @__PURE__ */ __name((q, seed) => {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => (h = Math.imul(h ^ h >>> 15, h | 1) >>> 0, (h = (h + Math.imul(h ^ h >>> 7, h | 61)) >>> 0) / 4294967296);
  const mix = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const others = mix(PUZZLE_IMAGES.filter((o) => o.name !== q.name && !museoTitle(o.name, q)).map((o) => o.name));
  return mix([q.name, ...others.slice(0, 3)]);
}, "museoOptions");
// Scelta tra le 4 opzioni: giusta = 20 punti fissi (mai meno di quelli gia' presi), sbagliata = nessun punto in piu'; una sola scelta
var puzzleChoice = /* @__PURE__ */ __name((options, index, correct, prev = {}) => {
  const ok = options[index] === correct;
  return { result: ok ? "correct" : prev.result === "artist" ? "artist" : "wrong", points: ok ? Math.max(PUZZLE_CHOICE_POINTS, prev.points || 0) : prev.points || 0, attempts: (prev.attempts || 0) + 1, done: true, first: false };
}, "puzzleChoice");

// worker/identikit.js (manche 6 "Identikit"). I dati li scrive server/build-identikit.py da identikit/indizi.json
export { PUZZLE_IMAGES, PUZZLE_ROUNDS, PUZZLE_CHOICE_POINTS, museoOptions, puzzleChoice, museoTitle, museoArtist, puzzleAnswer, drawPuzzle, puzzleKey, puzzleDistance, puzzleMatch };

export var puzzleRound = {
  question: (r) => PUZZLE_IMAGES[r.puzzleOrder[r.round - 1]],
  duration: puzzleDuration,
  intro: () => PUZZLE_INTRO,
  reveal: () => PUZZLE_REVEAL,
  presence: true,
  reopen: true,
  answer({ r, p, id, now, answer, q }) {
    if (answer.result === "correct" || answer.picked) fail("Hai gi\u00e0 completato questa domanda");
    if (p.choice !== undefined) {
      if (!Number.isInteger(p.choice) || p.choice < 0 || p.choice > 3) fail("Risposta non valida");
      if (r.deadline - now > PUZZLE_CHOICE_MS) fail("Le opzioni arrivano negli ultimi 5 secondi");
      const out = puzzleChoice(museoOptions(q, `${r.id}/${r.round}`), p.choice, q.name, answer);
      Object.assign(answer, out, { picked: true });
      const result = { result: out.result, points: out.points, attempts: out.attempts, done: true, picked: true };
      answer.requests[p.request_id] = result;
      r.answers[id] = answer;
      return result;
    }
    if (answer.done) fail("Hai gi\u00e0 completato questa domanda");
    if (typeof p.answer !== "string" || p.answer.trim().length < 1 || p.answer.length > 80) fail("Scrivi una risposta (massimo 80 caratteri)");
    if (answer.last && now - answer.last < 250) fail("Attendi prima di riprovare", 429);
    answer.last = now;
    const out = puzzleAnswer(p.answer, q, r.deadline - now, Object.values(r.answers).some((a) => a.first), answer);
    answer.result = out.result;
    answer.points = out.points;
    answer.attempts = out.attempts;
    answer.done = out.done;
    if (out.first) answer.first = true;
    const result = { result: answer.result, points: answer.points, attempts: answer.attempts, done: answer.done, ...answer.first ? { first: true } : {} };
    const keys = Object.keys(answer.requests);
    if (keys.length >= 20) delete answer.requests[keys[0]];
    answer.requests[p.request_id] = result;
    r.answers[id] = answer;
    return result;
  },
  snapshot: (r, q, view) => ({
    puzzle: {
      total: PUZZLE_ROUNDS,
      image: q.image,
      ratio: q.ratio,
      cols: q.cols,
      rows: q.rows,
      order: q.order,
      tile_ms: PUZZLE_TILE_MS,
      points_per_second: PUZZLE_POINTS_PER_SECOND,
      first_bonus: PUZZLE_FIRST_BONUS,
      attempts: PUZZLE_ATTEMPTS,
      found: Object.values(r.answers).filter((a) => a.result === "correct").length,
      first: r.players[Object.keys(r.answers).find((id) => r.answers[id].first)]?.nickname ?? null,
      hint: q.hint,
      ...!view.revealed && r.phase === "question" && view.remaining <= PUZZLE_CHOICE_MS && r.players[view.userId] && !r.answers[view.userId]?.picked && r.answers[view.userId]?.result !== "correct" ? { options: museoOptions(q, `${r.id}/${r.round}`), choice_points: PUZZLE_CHOICE_POINTS } : {},
      ...view.revealed ? { answer: q.name, artist: q.artist[0], year: q.year, museum: q.museum, fact: q.fact, reveal_ms: PUZZLE_REVEAL } : {}
    }
  }),
  me: (a) => ({ first: !!a?.first, picked: !!a?.picked })
};
