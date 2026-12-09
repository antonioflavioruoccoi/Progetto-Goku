// Per un pelo: stima un numero, vince chi si avvicina di più
import { __name, min, max, fail, rankings } from "./common.js";

var catalog = [
  {
    id: "Q01",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quanti mattoncini ha una torre Jenga classica?",
    mobile: "Mattoncini di una torre Jenga?",
    unit: "mattoncini",
    effect: "jenga-tower",
    solution: 54,
    popup: "NON FAR CADERE IL CERVELLO!",
    explanation: "Il set classico contiene 54 blocchi, disposti in 18 strati da 3.",
    source: "https://instructions.hasbro.com/it-it/instruction/classic-jenga"
  },
  {
    id: "Q02",
    category: "Architettura",
    difficulty: "facile",
    prompt: "Quanto \xE8 alta la Torre Eiffel con l\u2019antenna del 2022?",
    mobile: "Torre Eiffel con antenna: quanti metri?",
    unit: "metri",
    effect: "eiffel",
    solution: 330,
    popup: "UNA RISPOSTA DA ALTA QUOTA!",
    explanation: "Dal 2022, con la nuova antenna, la torre misura 330 metri.",
    source: "https://www.toureiffel.paris/it/il-monumento/in-cifre"
  },
  {
    id: "Q03",
    category: "Cinema",
    difficulty: "media",
    prompt: "Quanti minuti dura l\u2019intera saga di Harry Potter?",
    mobile: "Saga di Harry Potter: quanti minuti?",
    unit: "minuti",
    effect: "film-saga",
    solution: 1179,
    popup: "UNA STIMA MAGICA!",
    explanation: "Gli otto film, nelle versioni uscite al cinema, sommano 1179 minuti: quasi 20 ore.",
    source: "https://en.wikipedia.org/wiki/Harry_Potter_(film_series)"
  },
  {
    id: "Q04",
    category: "Sport",
    difficulty: "media",
    prompt: "Quanti metri misura una maratona ufficiale?",
    mobile: "Una maratona, in metri?",
    unit: "metri",
    effect: "marathon",
    solution: 42195,
    popup: "IL TUO CERVELLO CORRE!",
    explanation: "La distanza regolamentare \xE8 42,195 chilometri.",
    source: "https://worldathletics.org/disciplines/road-running-event/marathon"
  },
  {
    id: "Q05",
    category: "Storia",
    difficulty: "media",
    prompt: "Quanti chilometri \xE8 lunga la Grande Muraglia cinese?",
    mobile: "Grande Muraglia: quanti km?",
    unit: "chilometri",
    effect: "great-wall",
    solution: 21196,
    popup: "UN MURO DI PRECISIONE!",
    explanation: "Il rilevamento cinese del 2012 ha misurato 21.196 km, sommando i tratti di tutte le dinastie.",
    source: "https://www.bbc.com/news/world-asia-china-18530553"
  },
  {
    id: "Q06",
    category: "Astronomia",
    difficulty: "media",
    prompt: "Quanti chilometri separano in media la Terra dalla Luna, secondo la NASA?",
    mobile: "Terra\u2013Luna in media: quanti km?",
    unit: "chilometri",
    effect: "lunar",
    solution: 384400,
    popup: "UNA RISPOSTA SPAZIALE!",
    explanation: "La distanza media di riferimento \xE8 384.400 km. Quella reale varia lungo l\u2019orbita.",
    source: "https://science.nasa.gov/moon/by-the-numbers/"
  },
  {
    id: "Q07",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quante caselle ha il tabellone del Monopoly, angoli inclusi?",
    mobile: "Caselle del Monopoly, angoli inclusi?",
    unit: "caselle",
    effect: "board-game",
    solution: 40,
    popup: "PASSA DAL VIA!",
    explanation: "Nove caselle per lato pi\xF9 i quattro angoli: 4 \xD7 9 + 4 = 40.",
    source: "https://www.monopolyland.com/monopoly-uk-quiz-questions/"
  },
  {
    id: "Q08",
    category: "Musica",
    difficulty: "facile",
    prompt: "Quanti tasti ha un pianoforte standard?",
    mobile: "Tasti di un pianoforte standard?",
    unit: "tasti",
    effect: "piano",
    solution: 88,
    popup: "HAI TROVATO LA NOTA GIUSTA!",
    explanation: "La tastiera standard ha 52 tasti bianchi e 36 neri.",
    source: "https://usa.yamaha.com/musical-instruments/pianos/products/arius/"
  },
  {
    id: "Q09",
    category: "Serie TV",
    difficulty: "media",
    prompt: "Quanti episodi ha Friends nelle sue 10 stagioni?",
    mobile: "Friends: quanti episodi in 10 stagioni?",
    unit: "episodi",
    effect: "tv-series",
    solution: 236,
    popup: "THE ONE WITH THE PERFECT GUESS!",
    explanation: "Le dieci stagioni contano 236 episodi. La reunion \xE8 uno speciale a parte.",
    source: "https://press.wbd.com/us/media-release/one-where-they-got-back-together"
  },
  {
    id: "Q10",
    category: "Chimica",
    difficulty: "media",
    prompt: "Quanti elementi conta la tavola periodica IUPAC del 2022?",
    mobile: "Elementi nella tavola IUPAC 2022?",
    unit: "elementi",
    effect: "periodic",
    solution: 118,
    popup: "REAZIONE GENIALE!",
    explanation: "La tavola IUPAC del 2022 arriva al numero atomico 118, l\u2019oganesson.",
    source: "https://iupac.org/what-we-do/periodic-table-of-elements/"
  },
  {
    id: "Q11",
    category: "Anatomia",
    difficulty: "facile",
    prompt: "Quante ossa ha il corpo umano adulto?",
    mobile: "Ossa del corpo umano adulto?",
    unit: "ossa",
    effect: "skeleton",
    solution: 206,
    popup: "RISPOSTA DA OSSO DURO!",
    explanation: "Lo scheletro adulto ha 206 ossa. Alla nascita sono circa 270: con la crescita alcune si fondono.",
    source: "https://www.britannica.com/science/human-skeleton"
  },
  {
    id: "Q12",
    category: "Storia",
    difficulty: "media",
    prompt: "Quanti guerrieri conta, secondo le stime, l\u2019Esercito di Terracotta?",
    mobile: "Esercito di Terracotta: quanti guerrieri?",
    unit: "statue",
    effect: "terracotta-army",
    solution: 8e3,
    popup: "L'IMPERATORE APPROVA!",
    explanation: "Le statue a grandezza naturale del primo imperatore Qin Shi Huang sono circa 8.000: \xE8 una stima, non un conteggio esatto.",
    source: "https://www.smithsonianmag.com/history/what-you-need-know-about-chinas-terra-cotta-warriors-first-qin-emperor-30942673/"
  },
  {
    id: "Q13",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quante caselle ha una scacchiera?",
    mobile: "Scacchiera: quante caselle?",
    unit: "caselle",
    effect: "board-game",
    solution: 64,
    popup: "MOSSA DA GRANDE MAESTRO!",
    explanation: "Sono 8 file per 8 colonne: 32 chiare e 32 scure.",
    source: "https://it.wikipedia.org/wiki/Scacchiera"
  },
  {
    id: "Q14",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quante carte ha un mazzo francese con i due jolly?",
    mobile: "Mazzo francese con jolly: quante carte?",
    unit: "carte",
    effect: "board-game",
    solution: 54,
    popup: "TI SEI GIOCATO BENE LE CARTE!",
    explanation: "52 carte dei quattro semi più i due jolly.",
    source: "https://it.wikipedia.org/wiki/Carte_da_gioco"
  },
  {
    id: "Q15",
    category: "Corpo umano",
    difficulty: "facile",
    prompt: "Quanti denti ha un adulto, compresi quelli del giudizio?",
    mobile: "Denti di un adulto, giudizio compreso?",
    unit: "denti",
    effect: "skeleton",
    solution: 32,
    popup: "CHE SORRISO COMPLETO!",
    explanation: "La dentatura permanente completa conta 32 denti.",
    source: "https://it.wikipedia.org/wiki/Dente"
  },
  {
    id: "Q16",
    category: "Calendario",
    difficulty: "facile",
    prompt: "Quanti giorni ha un anno bisestile?",
    mobile: "Anno bisestile: quanti giorni?",
    unit: "giorni",
    effect: "lunar",
    solution: 366,
    popup: "UN GIORNO IN PIÙ DI BISCOTTO!",
    explanation: "Febbraio ha 29 giorni invece di 28.",
    source: "https://it.wikipedia.org/wiki/Anno_bisestile"
  },
  {
    id: "Q17",
    category: "Sport",
    difficulty: "facile",
    prompt: "Quanti metri misura un giro di pista di atletica?",
    mobile: "Un giro di pista, in metri?",
    unit: "metri",
    effect: "marathon",
    solution: 400,
    popup: "GIRO DI PISTA SUPERATO!",
    explanation: "La pista di atletica regolamentare misura 400 metri nella corsia interna.",
    source: "https://it.wikipedia.org/wiki/Pista_di_atletica_leggera"
  },
  {
    id: "Q18",
    category: "Sport",
    difficulty: "facile",
    prompt: "Quante squadre partecipano ai Mondiali di calcio del 2026?",
    mobile: "Mondiali 2026: quante squadre?",
    unit: "squadre",
    effect: "marathon",
    solution: 48,
    popup: "UN MONDIALE DI SQUADRE!",
    explanation: "L'edizione 2026 (Stati Uniti, Canada, Messico) passa da 32 a 48 squadre.",
    source: "https://it.wikipedia.org/wiki/Campionato_mondiale_di_calcio_2026"
  },
  {
    id: "Q19",
    category: "Lingua",
    difficulty: "facile",
    prompt: "Quante lettere ha l’alfabeto italiano?",
    mobile: "Alfabeto italiano: quante lettere?",
    unit: "lettere",
    effect: "periodic",
    solution: 21,
    popup: "ABC DA CAMPIONE!",
    explanation: "Sono 21, più le cinque straniere J, K, W, X, Y usate in parole importate.",
    source: "https://it.wikipedia.org/wiki/Alfabeto_italiano"
  },
  {
    id: "Q20",
    category: "Sport",
    difficulty: "facile",
    prompt: "Quanti minuti dura una partita di calcio nei tempi regolamentari?",
    mobile: "Partita di calcio: quanti minuti?",
    unit: "minuti",
    effect: "marathon",
    solution: 90,
    popup: "FISCHIO FINALE!",
    explanation: "Due tempi da 45 minuti, recuperi esclusi.",
    source: "https://it.wikipedia.org/wiki/Calcio_(sport)"
  },
  {
    id: "Q21",
    category: "Musica",
    difficulty: "facile",
    prompt: "Quanti tasti neri ha un pianoforte standard?",
    mobile: "Pianoforte: quanti tasti neri?",
    unit: "tasti",
    effect: "piano",
    solution: 36,
    popup: "NOTA BEMOLLE E DIESIS!",
    explanation: "Degli 88 tasti, 52 sono bianchi e 36 neri.",
    source: "https://it.wikipedia.org/wiki/Pianoforte"
  },
  {
    id: "Q22",
    category: "Scienza",
    difficulty: "facile",
    prompt: "Quanti secondi ci sono in un’ora?",
    mobile: "Secondi in un’ora?",
    unit: "secondi",
    effect: "periodic",
    solution: 3600,
    popup: "TEMPISMO PERFETTO!",
    explanation: "60 minuti per 60 secondi.",
    source: "https://it.wikipedia.org/wiki/Secondo"
  },
  {
    id: "Q23",
    category: "Matematica",
    difficulty: "facile",
    prompt: "Quanti gradi misura un angolo giro?",
    mobile: "Angolo giro: quanti gradi?",
    unit: "gradi",
    effect: "lunar",
    solution: 360,
    popup: "GIRO COMPLETO!",
    explanation: "L'angolo giro misura 360 gradi.",
    source: "https://it.wikipedia.org/wiki/Angolo"
  },
  {
    id: "Q24",
    category: "Sport",
    difficulty: "facile",
    prompt: "Quanti metri è lunga una piscina olimpica?",
    mobile: "Piscina olimpica: quanti metri?",
    unit: "metri",
    effect: "marathon",
    solution: 50,
    popup: "TUFFO NELLA RISPOSTA!",
    explanation: "La vasca olimpica è lunga 50 metri.",
    source: "https://it.wikipedia.org/wiki/Nuoto"
  },
  {
    id: "Q25",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quante tessere ha un domino classico doppio sei?",
    mobile: "Domino doppio sei: quante tessere?",
    unit: "tessere",
    effect: "board-game",
    solution: 28,
    popup: "TESSERA DOPO TESSERA!",
    explanation: "Tutte le combinazioni di due numeri da 0 a 6: 28 tessere.",
    source: "https://it.wikipedia.org/wiki/Domino_(gioco)"
  },
  {
    id: "Q26",
    category: "Storia",
    difficulty: "facile",
    prompt: "Per quanti anni ha regnato Elisabetta II?",
    mobile: "Elisabetta II: anni di regno?",
    unit: "anni",
    effect: "terracotta-army",
    solution: 70,
    popup: "UN REGNO DI RECORD!",
    explanation: "Dal 1952 al 2022: 70 anni, il regno più lungo della storia britannica.",
    source: "https://it.wikipedia.org/wiki/Elisabetta_II_del_Regno_Unito"
  },
  {
    id: "Q27",
    category: "Letteratura",
    difficulty: "facile",
    prompt: "Quanti canti ha la Divina Commedia?",
    mobile: "Divina Commedia: quanti canti?",
    unit: "canti",
    effect: "film-saga",
    solution: 100,
    popup: "UN CAPOLAVORO IN CENTO CANTI!",
    explanation: "34 nell’Inferno, 33 nel Purgatorio e 33 nel Paradiso.",
    source: "https://it.wikipedia.org/wiki/Divina_Commedia"
  },
  {
    id: "Q28",
    category: "Corpo umano",
    difficulty: "facile",
    prompt: "Quante costole ha un essere umano adulto?",
    mobile: "Costole di un adulto?",
    unit: "costole",
    effect: "skeleton",
    solution: 24,
    popup: "GABBIA PERFETTA!",
    explanation: "Dodici paia di costole.",
    source: "https://it.wikipedia.org/wiki/Costola"
  },
  {
    id: "Q29",
    category: "Informatica",
    difficulty: "facile",
    prompt: "Quanti byte ci sono in un kibibyte (KiB)?",
    mobile: "Un kibibyte: quanti byte?",
    unit: "byte",
    effect: "periodic",
    solution: 1024,
    popup: "BYTE DOPO BYTE!",
    explanation: "1 KiB vale 2 alla decima: 1024 byte.",
    source: "https://it.wikipedia.org/wiki/Kibibyte"
  },
  {
    id: "Q30",
    category: "Geografia",
    difficulty: "media",
    prompt: "Quanto è alto il Monte Everest secondo la misura ufficiale del 2020?",
    mobile: "Everest (misura 2020): quanti metri?",
    unit: "metri",
    effect: "great-wall",
    solution: 8849,
    popup: "UNA VETTA DI RISPOSTA!",
    explanation: "Nel 2020 Cina e Nepal hanno stabilito 8848,86 metri sul livello del mare.",
    source: "https://it.wikipedia.org/wiki/Monte_Everest"
  },
  {
    id: "Q31",
    category: "Geografia",
    difficulty: "media",
    prompt: "Quanti Stati membri ha l’ONU?",
    mobile: "Stati membri dell’ONU?",
    unit: "Stati",
    effect: "great-wall",
    solution: 193,
    popup: "RISPOSTA DA CASCHI BLU!",
    explanation: "Sono 193, più due osservatori: Santa Sede e Palestina.",
    source: "https://it.wikipedia.org/wiki/Organizzazione_delle_Nazioni_Unite"
  },
  {
    id: "Q32",
    category: "Geografia",
    difficulty: "media",
    prompt: "Quanti chilometri misura l’equatore terrestre?",
    mobile: "Equatore: quanti chilometri?",
    unit: "km",
    effect: "lunar",
    solution: 40075,
    popup: "GIRO DEL MONDO COMPLETATO!",
    explanation: "La circonferenza equatoriale della Terra è di circa 40.075 km.",
    source: "https://it.wikipedia.org/wiki/Equatore"
  },
  {
    id: "Q33",
    category: "Fisica",
    difficulty: "media",
    prompt: "Quanti chilometri al secondo percorre la luce nel vuoto?",
    mobile: "Luce nel vuoto: km al secondo?",
    unit: "km/s",
    effect: "lunar",
    solution: 299792,
    popup: "VELOCE COME LA LUCE!",
    explanation: "Il valore esatto è 299.792,458 km/s.",
    source: "https://it.wikipedia.org/wiki/Velocit%C3%A0_della_luce"
  },
  {
    id: "Q34",
    category: "Storia",
    difficulty: "media",
    prompt: "Quanti anni è durata la guerra dei Cent’anni, dal 1337 al 1453?",
    mobile: "Guerra dei Cent’anni: durata reale?",
    unit: "anni",
    effect: "terracotta-army",
    solution: 116,
    popup: "NON ERANO CENTO, ERANO DI PIÙ!",
    explanation: "Dal 1337 al 1453 passano 116 anni.",
    source: "https://it.wikipedia.org/wiki/Guerra_dei_cent%27anni"
  },
  {
    id: "Q35",
    category: "Architettura",
    difficulty: "media",
    prompt: "Quanto è alto il Burj Khalifa di Dubai?",
    mobile: "Burj Khalifa: quanti metri?",
    unit: "metri",
    effect: "eiffel",
    solution: 828,
    popup: "UNA STIMA DA GRATTACIELO!",
    explanation: "Con i suoi 828 metri è l’edificio più alto del mondo.",
    source: "https://it.wikipedia.org/wiki/Burj_Khalifa"
  },
  {
    id: "Q36",
    category: "Serie TV",
    difficulty: "media",
    prompt: "Quanti episodi in totale ha Breaking Bad?",
    mobile: "Breaking Bad: quanti episodi?",
    unit: "episodi",
    effect: "tv-series",
    solution: 62,
    popup: "CHIMICA PERFETTA!",
    explanation: "Cinque stagioni, dal 2008 al 2013: 62 episodi.",
    source: "https://it.wikipedia.org/wiki/Breaking_Bad"
  },
  {
    id: "Q37",
    category: "Serie TV",
    difficulty: "media",
    prompt: "Quanti episodi in totale ha Game of Thrones?",
    mobile: "Game of Thrones: quanti episodi?",
    unit: "episodi",
    effect: "tv-series",
    solution: 73,
    popup: "L’INVERNO È ARRIVATO!",
    explanation: "Otto stagioni, dal 2011 al 2019: 73 episodi.",
    source: "https://it.wikipedia.org/wiki/Il_Trono_di_Spade_(serie_televisiva)"
  },
  {
    id: "Q38",
    category: "Letteratura",
    difficulty: "media",
    prompt: "Quanti versi ha la Divina Commedia?",
    mobile: "Divina Commedia: quanti versi?",
    unit: "versi",
    effect: "film-saga",
    solution: 14233,
    popup: "UN POEMETTO NIENTE MALE!",
    explanation: "14.233 endecasillabi in terzine incatenate.",
    source: "https://it.wikipedia.org/wiki/Divina_Commedia"
  },
  {
    id: "Q39",
    category: "Ingegneria",
    difficulty: "media",
    prompt: "Quanto è lungo il Canale di Panama?",
    mobile: "Canale di Panama: quanti km?",
    unit: "km",
    effect: "great-wall",
    solution: 82,
    popup: "ATTRAVERSATO DA OCEANO A OCEANO!",
    explanation: "Collega Atlantico e Pacifico in circa 82 chilometri.",
    source: "https://it.wikipedia.org/wiki/Canale_di_Panama"
  },
  {
    id: "Q40",
    category: "Chimica",
    difficulty: "media",
    prompt: "Qual è il numero atomico dell’oro?",
    mobile: "Oro: numero atomico?",
    unit: "protoni",
    effect: "periodic",
    solution: 79,
    popup: "ORO COLATO!",
    explanation: "L’oro (Au) ha 79 protoni nel nucleo.",
    source: "https://it.wikipedia.org/wiki/Oro"
  },
  {
    id: "Q41",
    category: "Fisica",
    difficulty: "media",
    prompt: "Quanti metri al secondo percorre il suono nell’aria a 20 gradi?",
    mobile: "Suono nell’aria: metri al secondo?",
    unit: "m/s",
    effect: "lunar",
    solution: 343,
    popup: "ONDA SONORA CENTRATA!",
    explanation: "A 20 °C il suono viaggia a circa 343 m/s.",
    source: "https://it.wikipedia.org/wiki/Velocit%C3%A0_del_suono"
  },
  {
    id: "Q42",
    category: "Storia",
    difficulty: "media",
    prompt: "Per quanti anni è rimasto in piedi il Muro di Berlino?",
    mobile: "Muro di Berlino: quanti anni in piedi?",
    unit: "anni",
    effect: "terracotta-army",
    solution: 28,
    popup: "UN MURO ABBATTUTO!",
    explanation: "Dal 13 agosto 1961 al 9 novembre 1989: 28 anni.",
    source: "https://it.wikipedia.org/wiki/Muro_di_Berlino"
  },
  {
    id: "Q43",
    category: "Geografia",
    difficulty: "media",
    prompt: "Quanti chilometri è lunga la ferrovia Transiberiana?",
    mobile: "Transiberiana: quanti chilometri?",
    unit: "km",
    effect: "great-wall",
    solution: 9289,
    popup: "TRENO IN CORSA VERSO L’EST!",
    explanation: "Da Mosca a Vladivostok: circa 9.289 km.",
    source: "https://it.wikipedia.org/wiki/Ferrovia_Transiberiana"
  },
  {
    id: "Q44",
    category: "Corpo umano",
    difficulty: "media",
    prompt: "Quante ossa ha un piede umano adulto?",
    mobile: "Un piede: quante ossa?",
    unit: "ossa",
    effect: "skeleton",
    solution: 26,
    popup: "UN PASSO ALLA VOLTA!",
    explanation: "Ogni piede ha 26 ossa: 7 del tarso, 5 del metatarso e 14 falangi.",
    source: "https://it.wikipedia.org/wiki/Piede"
  }
];
var VAULT_ROUNDS = 6;
var VAULT_DURATION = 2e4;
var VAULT_REVEAL = 8e3;
var VAULT_SOLUTION_AT = 3e3;
var VAULT_NEXT = 7500;
var VAULT_MAX_POINTS = 200;
var ANNOUNCEMENT_MS = 0;
var preview = /* @__PURE__ */ __name((round) => round === 1 ? 1e3 : 800, "preview");
var vaultIntro = /* @__PURE__ */ __name((round) => (round === 1 ? ANNOUNCEMENT_MS : 0) + preview(round), "vaultIntro");
var vaultQuestion = /* @__PURE__ */ __name((id) => catalog.find((question) => question.id === id), "vaultQuestion");
var validGuess = /* @__PURE__ */ __name((value) => Number.isSafeInteger(value) && value >= min && value <= max, "validGuess");
function vaultPoints(guess, solution) {
  const ratio = Math.max(guess, solution) / Math.min(guess, solution);
  const base = Math.max(0, Math.min(100, Math.round(100 * (1 - Math.log10(ratio)))));
  return base * (VAULT_MAX_POINTS / 100);
}
__name(vaultPoints, "vaultPoints");
function shuffle2(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
__name(shuffle2, "shuffle");
function drawVault() {
  const ids = /* @__PURE__ */ __name((difficulty) => shuffle2(catalog.filter((q) => q.difficulty === difficulty).map((q) => q.id)), "ids");
  return shuffle2([...ids("facile").slice(0, 2), ...ids("media").slice(0, 4)]);
}
__name(drawVault, "drawVault");
function publicVault({ id, category, difficulty, prompt, mobile, unit, effect }, round) {
  return {
    id,
    category,
    difficulty,
    prompt,
    mobile,
    unit,
    effect,
    min,
    max,
    intro_ms: vaultIntro(round),
    preview_ms: preview(round),
    max_points: VAULT_MAX_POINTS
  };
}
__name(publicVault, "publicVault");
function settleVault(r, { solution, explanation, source, popup }, early = false, addPoints2 = (room, id, points) => {
  room.players[id].score += points;
}) {
  const entries = Object.entries(r.answers);
  const spread = /* @__PURE__ */ new Map();
  const byDistance = /* @__PURE__ */ __name(([, a], [, b]) => {
    const left = BigInt(Math.max(a.choice, solution)) * BigInt(Math.min(b.choice, solution));
    const right = BigInt(Math.max(b.choice, solution)) * BigInt(Math.min(a.choice, solution));
    return (left > right) - (left < right);
  }, "byDistance");
  entries.sort((a, b) => byDistance(a, b) || r.players[a[0]].nickname.localeCompare(r.players[b[0]].nickname));
  const podium = [];
  let rank = 0;
  entries.forEach(([id, answer], i) => {
    if (!i || byDistance(entries[i - 1], entries[i])) rank = i + 1;
    const { choice } = answer;
    const points = vaultPoints(choice, solution);
    Object.assign(answer, { rank, points });
    addPoints2(r, id, points);
    spread.set(choice, (spread.get(choice) || 0) + 1);
    if (rank <= 3) {
      if (podium.at(-1)?.rank !== rank) podium.push({ rank, points, players: [] });
      podium.at(-1).players.push({ nickname: r.players[id].nickname, choice });
    }
  });
  r.vaultResult = {
    solution,
    explanation,
    source,
    popup,
    podium,
    early,
    max_points: VAULT_MAX_POINTS,
    distribution: [...spread].sort(([a], [b]) => a - b)
  };
}
__name(settleVault, "settleVault");

export var vaultRound = {
  question: (r) => vaultQuestion(r.vaultOrder[r.round - 1]),
  start: (r) => {
    delete r.vaultResult;
  },
  intro: vaultIntro,
  reveal: (r, allAnswered) => VAULT_REVEAL - (allAnswered ? VAULT_SOLUTION_AT : 0),
  rewinds: () => true,
  // la rivelazione non si salta prima di VAULT_NEXT
  holdNext: (r, now) => r.phase !== "intro" && (r.phase !== "reveal" || r.deadline - now > VAULT_REVEAL - VAULT_NEXT),
  // "Termina" prima della soluzione: le stime in corso non valgono
  end(r) {
    delete r.paused_from;
    if (r.vaultResult) return false;
    r.answers = {};
    r.settled = r.round;
    return true;
  },
  replay(p, answer) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.request_id))
      fail("Identificativo richiesta non valido");
    if (!validGuess(p.answer)) fail("Inserisci un intero da 1 a 99.999.999", 400);
    const receipt = answer.requests[p.request_id];
    if (receipt && receipt.choice !== p.answer) fail("La richiesta contiene una stima diversa");
    if (!receipt && answer.done) fail("Risposta gi\xE0 bloccata");
    return receipt;
  },
  answer({ r, p, id }) {
    const result = { done: true, choice: p.answer };
    r.answers[id] = { ...result, requests: { [p.request_id]: result } };
    return result;
  },
  quietSettle: true,
  score: settleVault,
  // Parte uguale per tutti (calcolata una volta per invio), poi la vista di chi guarda
  shared(game, r) {
    const connected = game.connectedPlayers(r);
    const server_now = Date.now();
    const duration_ms = r.vaultResult ? VAULT_REVEAL : VAULT_DURATION;
    return {
      room: game.publicRoom(r),
      server_now,
      duration_ms,
      remaining_ms: r.phase === "paused" ? r.remaining_ms : Math.max(0, Math.min(duration_ms, r.deadline - server_now)),
      received: Object.keys(r.answers).length,
      active: game.chronologyParticipants(r, connected).length,
      vault: publicVault(vaultRound.question(r), r.round),
      players: r.vaultResult || r.phase === "finished" ? rankings(r, connected) : []
    };
  },
  view(game, s, r, common) {
    const answer = r.answers[s.id];
    const can_control = game.control(s, r);
    const { distribution, podium, ...solution } = r.vaultResult ?? {};
    const me = r.players[s.id];
    return {
      ...common,
      can_control,
      me: me ? {
        ...me,
        done: !!answer?.done,
        choice: answer?.choice ?? null,
        ...r.vaultResult ? { points: answer?.points ?? 0, rank: answer?.rank ?? null } : {}
      } : null,
      ...r.vaultResult ? { vault_result: can_control ? { ...solution, distribution, podium } : solution } : {}
    };
  }
};
export { VAULT_ROUNDS, VAULT_DURATION, drawVault };
