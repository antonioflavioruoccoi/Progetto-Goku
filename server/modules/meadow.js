// Prato fiorito: sei voci, una è la mina
import { __name, shuffle3, pick, fail } from "./common.js";

var categories2 = [
  [
    "Hanno presentato Sanremo",
    ["Pippo Baudo", "Mike Bongiorno", "Nunzio Filogamo", "Amadeus", "Carlo Conti", "Fabio Fazio", "Corrado", "Raffaella Carr\xE0", "Antonella Clerici", "Claudio Baglioni", "Claudio Cecchetto", "Rosita Celentano", "Loretta Goggi", "Paolo Bonolis", "Simona Ventura", "Giorgio Panariello", "Gianni Morandi", "Raimondo Vianello"],
    ["Gerry Scotti", "Massimo Giletti", "Vanessa Incontrada", "Marco Liorni", "Silvia Toffanin", "Barbara d\u2019Urso"]
  ],
  [
    "Ha scritto un libro",
    ["Fabio Volo", "Cicciogamer89", "Donato Carrisi", "Elena Ferrante", "Alberto Moravia", "Primo Levi", "Luigi Pirandello", "Levante", "Chiara Ferragni", "Luciano Ligabue", "Elsa Morante", "Alex Zanardi", "Carlo Verdone", "Valentino Rossi", "Checco Zalone", "Luca Argentero", "Giorgia Meloni", "Bruno Barbieri"],
    ["Lucio Battisti", "Belen Rodriguez", "Pierfrancesco Favino", "Paolo Maldini", "Federico Fellini", "Maria De Filippi"]
  ],
  [
    "Programmi Mediaset",
    ["C\u2019\xE8 Posta per te", "Verissimo", "Mistero", "Ok il prezzo \xE8 giusto", "The Cube", "La Fattoria", "Io canto", "Chi ha incastrato Peter Pan?", "I menu di Giallo Zafferano", "La ruota della fortuna", "La sai l\u2019ultima?", "Dritto e Rovescio", "Forum", "\xC8 sempre Cartabianca", "Radio Belva", "Quarto Grado", "La pupa e il secchione", "Buona Domenica"],
    ["Cartabianca", "Chi l\u2019ha visto?", "The Floor", "Vita da Cani", "Voyager", "Scanzonissima"]
  ],
  [
    "Attori/attrici sopra i 50 anni",
    ["Edoardo Leo", "George Clooney", "Raoul Bova", "Pierfrancesco Favino", "Alessandro Gassmann", "Brad Pitt", "Stefano Accorsi", "Alessandro Siani", "Monica Bellucci", "Sabrina Ferilli", "Elena Sofia Ricci", "Claudia Gerini", "Claudia Pandolfi", "Paola Cortellesi", "Angelina Jolie", "Nicole Kidman"],
    ["Luca Argentero", "Riccardo Scamarcio", "James Franco", "Zoe Saldana", "Elisabetta Canalis", "Valentina Lodovini"]
  ],
  [
    "Ha dei tatuaggi",
    ["Fedez", "Damiano David", "Francesco Totti", "Michele Morrone", "Kendall Jenner", "Emma Stone", "Carlo Calenda", "Zendaya", "Elodie", "Marcell Jacobs", "Lorenzo Musetti", "Mario Balotelli", "Stefano De Martino", "Charlize Theron", "Anne Hathaway", "Ringo Starr", "Jim Carrey", "Luciano Spalletti"],
    ["Timoth\xE9e Chalamet", "Cristiano Ronaldo", "Jannik Sinner", "Kourtney Kardashian", "Elon Musk", "Paul McCartney"]
  ],
  [
    "\xC8 una citazione vera",
    ["\u201CSe puoi sognarlo, puoi farlo.\u201D \u2014 Walt Disney", "\u201CUn giorno senza sorriso \xE8 un giorno perso.\u201D \u2014 Charlie Chaplin", "\u201CLa violenza \xE8 l\u2019ultimo rifugio degli incapaci.\u201D \u2014 Isaac Asimov", "\u201CFare! O non fare! Non c\u2019\xE8 provare!\u201D \u2014 Yoda", "\u201CNon preoccuparti di fallire. Preoccupati di non averci provato.\u201D \u2014 Michael Jordan", "\u201CLa gente \xE8 il pi\xF9 grande spettacolo del mondo. E non si paga il biglietto.\u201D \u2014 Charles Bukowski", "\u201CIl tuo tempo \xE8 limitato, quindi non sprecarlo vivendo la vita di qualcun altro.\u201D \u2014 Steve Jobs", "\u201COgni persona che incontri sta combattendo una battaglia di cui non sai nulla. Sii gentile. Sempre.\u201D \u2014 Platone", "\u201CUna bugia, ripetuta a sufficienza, diventa verit\xE0.\u201D \u2014 Lenin", "\u201CColoro che sognano di giorno sanno molte cose che sfuggono a chi sogna soltanto di notte.\u201D \u2014 Edgar Allan Poe", "\u201CMira alla luna. Anche se sbagli, atterrerai tra le stelle.\u201D \u2014 Les Brown", "\u201CAnche un viaggio di mille miglia inizia con un singolo passo.\u201D \u2014 Lao Tzu", "\u201CSii il cambiamento che vuoi vedere nel mondo.\u201D \u2014 Gandhi", "\u201CCi\xF2 che non ti uccide ti rende pi\xF9 forte.\u201D \u2014 Friedrich Nietzsche", "\u201CIl paradiso lo preferisco per il clima, l\u2019inferno per la compagnia.\u201D \u2014 Mark Twain", "\u201CDio \xE8 morto, Marx \xE8 morto, e anche io non mi sento molto bene.\u201D \u2014 Woody Allen"],
    ["\u201CHouston, abbiamo un problema.\u201D \u2014 Astronauti dell\u2019Apollo 13", "\u201CFollia \xE8 fare sempre la stessa cosa e aspettarsi ogni volta un risultato diverso.\u201D \u2014 Albert Einstein", "\u201CTu quoque, Brute, fili mi!\u201D \u2014 Giulio Cesare", "\u201CPer me un White Russian, grazie.\u201D \u2014 Barack Obama", "\u201CIo rispetto gli omosessuali.\u201D \u2014 Francesco Totti", "\u201CFatta l\u2019Italia, bisogna fare gli italiani.\u201D \u2014 Benito Mussolini", "\u201CPanta rei.\u201D \u2014 Aristotele"]
  ],
  [
    "Fa parte delle meraviglie del mondo (antiche o moderne)",
    ["Piramide di Cheope", "Giardini pensili di Babilonia", "Statua di Zeus", "Tempio di Artemide", "Mausoleo di Alicarnasso", "Colosso di Rodi", "Faro di Alessandria", "Colosseo", "Grande Muraglia Cinese", "Machu Picchu", "Petra", "Cristo Redentore", "Taj Mahal", "Chich\xE9n Itz\xE1"],
    ["Grand Canyon", "Torre Eiffel", "Torre di Pisa", "Stonehenge", "Angkor Wat", "Cascate del Niagara"]
  ],
  [
    "\xC8 una capitale",
    ["Canberra", "Tokyo", "Tbilisi", "Riga", "Vilnius", "Ankara", "Ottawa", "Dublino", "Atene", "Baku", "Varsavia", "Praga", "Nairobi", "Helsinki", "Copenaghen", "Bogot\xE0"],
    ["Barcellona", "New York", "Toronto", "Sydney", "Istanbul", "Shanghai"]
  ],
  [
    "\xC8 un film tratto da un libro",
    ["Il Signore degli Anelli", "Il Padrino", "Jurassic Park", "Dune", "Il silenzio degli innocenti", "Via col vento", "Harry Potter", "Gomorra", "Fight Club", "Colazione da Tiffany", "Forrest Gump", "Blade Runner", "Il curioso caso di Benjamin Button", "Povere creature!", "American Psycho", "Le pagine della nostra vita", "Hugo Cabret", "L\u2019arte di vincere"],
    ["Nuovo Cinema Paradiso", "La grande bellezza", "Star Wars", "Perfetti sconosciuti", "Interstellar", "C\u2019era una volta a Hollywood"]
  ],
  [
    "\xC8 un film ispirato a una storia vera",
    ["Schindler\u2019s List", "A Beautiful Mind", "12 anni schiavo", "Oppenheimer", "Zodiac", "The Wolf of Wall Street", "Prova a prendermi", "Into the Wild", "I cento passi", "Il caso Spotlight", "Green Book", "La ricerca della felicit\xE0", "Balto", "Una tomba per le lucciole", "Sulla mia pelle", "Il divo", "Quasi amici", "The Imitation Game"],
    ["Salvate il soldato Ryan", "Fargo", "Il labirinto del fauno", "La leggenda del pianista sull\u2019oceano", "The Prestige", "2001: Odissea nello spazio"]
  ],
  [
    "Costa pi\xF9 di un milione",
    ["Spada laser di Luke Skywalker", "Animatronic di E.T.", "Aston Martin DB5 di James Bond", "Fender Stratocaster di David Gilmour", "Patek Philippe Grandmaster Chime", "Ferrari 250 GTO", "Spada d\u2019oro di Napoleone (Marengo)", "Copia della Magna Carta del 1297", "Air Jordan XIII firmate da Michael Jordan", "Computer Apple-1 (1976)", "Maglia di Maradona dei Mondiali 1986", "Action Comics #1 (1938)", "Carta Pok\xE9mon \u201CPikachu Illustrator\u201D", "Abito bianco di Marilyn Monroe", "Manoscritto della Costituzione USA", "Buckingham Palace", "\u201CSalvator Mundi\u201D di Leonardo da Vinci", "Bibbia di Gutenberg"],
    ["Ferrari SF90 XX Spider", "Primo violino di Albert Einstein", "Casco originale di Darth Vader", "DeLorean DMC-12 di Ritorno al futuro", "Nike Air Yeezy 1 \u201CPrototype\u201D", "Prima edizione di Harry Potter e la pietra filosofale"]
  ],
  [
    "Ha vinto il Mondiale 1982 con l\u2019Italia",
    ["Dino Zoff", "Franco Baresi", "Giuseppe Bergomi", "Antonio Cabrini", "Fulvio Collovati", "Gaetano Scirea", "Gabriele Oriali", "Bruno Conti", "Alessandro Altobelli", "Ciccio Graziani", "Paolo Rossi", "Marco Tardelli", "Giancarlo Antognoni", "Ivano Bordon", "Daniele Massaro", "Franco Causio"],
    ["Gigi Riva", "Roberto Bettega", "Evaristo Beccalossi", "Roberto Pruzzo", "Agostino Di Bartolomei", "Franco Tancredi"]
  ]
];
var MEADOW_ROUNDS = 5;
var MEADOW_OPTIONS = 6;
var MEADOW_POINTS = 40;
var MEADOW_FASTEST_BONUS = 40;
var MEADOW_CATEGORIES = categories2.length;
function drawMeadow() {
  return pick(categories2, MEADOW_ROUNDS).map(([category, safe, bombs]) => {
    const names = shuffle3([...pick(safe, MEADOW_OPTIONS - 1).map((name) => ({ name, bomb: false })), { name: pick(bombs, 1)[0], bomb: true }]);
    const items = names.map((item, id) => ({ id, ...item }));
    if (items.length !== MEADOW_OPTIONS || items.filter((item) => item.bomb).length !== 1 || new Set(items.map((item) => item.name)).size !== MEADOW_OPTIONS)
      throw new Error(`Prato fiorito: round non valido per ${category}`);
    return { category, items };
  });
}
__name(drawMeadow, "drawMeadow");
var meadowPerfect = /* @__PURE__ */ __name((items, choice) => choice.length === items.length - 1 && !items.some((item) => item.bomb && choice.includes(item.id)), "meadowPerfect");
var meadowPoints = /* @__PURE__ */ __name((items, choice) => items.some((item) => item.bomb && choice.includes(item.id)) ? 0 : choice.length * MEADOW_POINTS, "meadowPoints");
// 6 gradoni che escono uno al secondo (prato.js) + assestamento, poi parte il timer
var MEADOW_INTRO = 65e2;
var MEADOW_REVEAL = 15e3;

export var meadowRound = {
  question: (r) => r.meadowOrder[r.round - 1],
  intro: () => MEADOW_INTRO,
  reveal: () => MEADOW_REVEAL,
  presence: true,
  // timeline: l'Host non salta la rivelazione, le risposte mostrano i punti del round
  timeline: true,
  rewinds: (r, duration) => r.remaining_ms > duration,
  secretPoints: true,
  answer({ r, p, id, answer, q }) {
    const items = q.items;
    if (!Array.isArray(p.answer) || p.answer.length > items.length || new Set(p.answer).size !== p.answer.length || !p.answer.every((choice) => items.some((item) => item.id === choice))) fail("Selezione non valida");
    const result = { done: true, choice: p.answer };
    const fastest = meadowPerfect(items, p.answer) && !Object.values(r.answers).some((a) => a.fastest);
    r.answers[id] = {
      ...result,
      points: meadowPoints(items, p.answer) + (fastest ? MEADOW_FASTEST_BONUS : 0),
      ...fastest ? { fastest: true } : {},
      requests: { [p.request_id]: result }
    };
    return result;
  },
  snapshot: (r, q, view) => ({
    meadow: {
      category: q.category,
      total: MEADOW_ROUNDS,
      points_per_safe: MEADOW_POINTS,
      options: q.items.map(({ id, name }) => ({ id, name })),
      fastest_bonus: MEADOW_FASTEST_BONUS,
      ...view.revealed ? {
        bomb: q.items.find((item) => item.bomb).id,
        reveal_ms: MEADOW_REVEAL,
        fastest: r.players[Object.keys(r.answers).find((id) => r.answers[id].fastest)]?.nickname ?? null
      } : {},
      participants: view.participants()
    }
  }),
  me: (a, revealed) => ({ choice: a?.choice || null, ...revealed ? { fastest: !!a?.fastest } : {} })
};
export { MEADOW_ROUNDS, drawMeadow };
