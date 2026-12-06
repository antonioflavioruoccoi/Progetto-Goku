import { pick, max } from "./common.js";
// Domande e battute in bonus/domande.json, lette da GitHub (branch main); BONUS_FALLBACK è la copia di riserva.
var BONUS_AFTER = [3, 6, 9];
var BONUS_COSTS = [50, 100, 150, 200];
// intro: Imprevisto + regole (lunghe al 1° bonus, brevi al 2°, "lo sapete già" al 3°), con il tempo di leggere ogni fumetto;
// card: domanda 5 s + risposta 5 s per ogni carta comprata
var BONUS_T = { intro: [27e3, 15e3, 13e3], shop: 15e3, topic: 3e3, ask: 15e3, card: 10e3, final: 8e3, none: 6e3 };
var BONUS_RULES = ["regole", "regole_breve", "regole_ormai"];
var BONUS_FASTEST = 50;
var BONUS_URL = "https://raw.githubusercontent.com/antonioflavioruoccoi/Progetto-Goku/main/bonus/domande.json";
var BONUS_FALLBACK = {"domande": {"50": [{"argomento": "Geografia", "domanda": "Qual è la capitale della Spagna?", "giusta": "Madrid", "sbagliate": ["Barcellona", "Siviglia", "Valencia"]}, {"argomento": "Natura", "domanda": "Quante zampe ha un ragno?", "giusta": "8", "sbagliate": ["6", "10", "12"]}, {"argomento": "Storia", "domanda": "Chi arrivò in America nel 1492?", "giusta": "Cristoforo Colombo", "sbagliate": ["Amerigo Vespucci", "Marco Polo", "Ferdinando Magellano"]}, {"argomento": "Arte", "domanda": "Chi ha dipinto la Gioconda?", "giusta": "Leonardo da Vinci", "sbagliate": ["Michelangelo", "Raffaello", "Caravaggio"]}, {"argomento": "Sport", "domanda": "Quanti giocatori ha in campo una squadra di calcio?", "giusta": "11", "sbagliate": ["9", "10", "12"]}, {"argomento": "Musica", "domanda": "Quante corde ha una chitarra classica?", "giusta": "6", "sbagliate": ["4", "5", "7"]}, {"argomento": "Cinema", "domanda": "Come si chiama il leoncino protagonista de \"Il re leone\"?", "giusta": "Simba", "sbagliate": ["Mufasa", "Scar", "Nala"]}, {"argomento": "Cucina", "domanda": "Da quale paese arriva il sushi?", "giusta": "Giappone", "sbagliate": ["Cina", "Corea del Sud", "Thailandia"]}, {"argomento": "Spazio", "domanda": "Qual è il pianeta più vicino al Sole?", "giusta": "Mercurio", "sbagliate": ["Venere", "Marte", "Terra"]}, {"argomento": "Lingua italiana", "domanda": "Qual è il plurale di \"uovo\"?", "giusta": "Uova", "sbagliate": ["Uovi", "Uove", "Uovo"]}], "100": [{"argomento": "Geografia", "domanda": "Qual è il fiume più lungo d'Italia?", "giusta": "Po", "sbagliate": ["Tevere", "Adige", "Arno"]}, {"argomento": "Storia", "domanda": "In che anno è caduto il Muro di Berlino?", "giusta": "1989", "sbagliate": ["1979", "1985", "1991"]}, {"argomento": "Scienze", "domanda": "Qual è il simbolo chimico dell'oro?", "giusta": "Au", "sbagliate": ["Ag", "Or", "Go"]}, {"argomento": "Letteratura", "domanda": "Chi ha scritto \"I promessi sposi\"?", "giusta": "Alessandro Manzoni", "sbagliate": ["Giovanni Verga", "Ugo Foscolo", "Giacomo Leopardi"]}, {"argomento": "Sport", "domanda": "Quale città italiana ha ospitato le Olimpiadi invernali del 2006?", "giusta": "Torino", "sbagliate": ["Cortina d'Ampezzo", "Milano", "Bormio"]}, {"argomento": "Geografia", "domanda": "Qual è la capitale dell'Australia?", "giusta": "Canberra", "sbagliate": ["Sydney", "Melbourne", "Perth"]}, {"argomento": "Musica", "domanda": "Quale band ha cantato \"Bohemian Rhapsody\"?", "giusta": "Queen", "sbagliate": ["The Beatles", "Pink Floyd", "Led Zeppelin"]}, {"argomento": "Cinema", "domanda": "Chi ha diretto \"La vita è bella\"?", "giusta": "Roberto Benigni", "sbagliate": ["Giuseppe Tornatore", "Paolo Sorrentino", "Nanni Moretti"]}, {"argomento": "Tecnologia", "domanda": "Nella sigla WWW, cosa vuol dire la prima W?", "giusta": "World", "sbagliate": ["Web", "Wide", "Wireless"]}, {"argomento": "Arte", "domanda": "Dove si trova la Cappella Sistina?", "giusta": "Città del Vaticano", "sbagliate": ["Firenze", "Venezia", "Milano"]}], "150": [{"argomento": "Geografia", "domanda": "Qual è il lago più grande d'Italia?", "giusta": "Lago di Garda", "sbagliate": ["Lago Maggiore", "Lago di Como", "Lago Trasimeno"]}, {"argomento": "Storia", "domanda": "Chi fu il primo presidente della Repubblica Italiana?", "giusta": "Enrico De Nicola", "sbagliate": ["Luigi Einaudi", "Alcide De Gasperi", "Giovanni Gronchi"]}, {"argomento": "Corpo umano", "domanda": "Qual è l'osso più lungo del corpo umano?", "giusta": "Femore", "sbagliate": ["Tibia", "Omero", "Perone"]}, {"argomento": "Letteratura", "domanda": "In quale città è ambientato \"Romeo e Giulietta\"?", "giusta": "Verona", "sbagliate": ["Venezia", "Padova", "Mantova"]}, {"argomento": "Sport", "domanda": "Quale nazionale ha vinto più Mondiali di calcio maschili?", "giusta": "Brasile", "sbagliate": ["Germania", "Italia", "Argentina"]}, {"argomento": "Corpo umano", "domanda": "Quanti cromosomi ha una cellula umana?", "giusta": "46", "sbagliate": ["23", "44", "48"]}, {"argomento": "Musica", "domanda": "Chi ha composto \"Le quattro stagioni\"?", "giusta": "Antonio Vivaldi", "sbagliate": ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Gioachino Rossini"]}, {"argomento": "Cinema", "domanda": "Quanti Oscar ha vinto \"Titanic\"?", "giusta": "11", "sbagliate": ["7", "9", "13"]}, {"argomento": "Geografia", "domanda": "Qual è la capitale del Canada?", "giusta": "Ottawa", "sbagliate": ["Toronto", "Montréal", "Vancouver"]}, {"argomento": "Storia", "domanda": "In che anno ci fu lo sbarco in Normandia?", "giusta": "1944", "sbagliate": ["1942", "1943", "1945"]}], "200": [{"argomento": "Scienze", "domanda": "Qual è l'elemento più abbondante nell'universo?", "giusta": "Idrogeno", "sbagliate": ["Elio", "Ossigeno", "Carbonio"]}, {"argomento": "Storia", "domanda": "In che anno fu firmata la Magna Carta?", "giusta": "1215", "sbagliate": ["1066", "1315", "1492"]}, {"argomento": "Geografia", "domanda": "Qual è la capitale della Mongolia?", "giusta": "Ulan Bator", "sbagliate": ["Astana", "Biškek", "Taškent"]}, {"argomento": "Arte", "domanda": "Chi ha dipinto gli orologi molli de \"La persistenza della memoria\"?", "giusta": "Salvador Dalí", "sbagliate": ["René Magritte", "Joan Miró", "Pablo Picasso"]}, {"argomento": "Letteratura", "domanda": "Chi ha scritto \"Cent'anni di solitudine\"?", "giusta": "Gabriel García Márquez", "sbagliate": ["Jorge Luis Borges", "Isabel Allende", "Pablo Neruda"]}, {"argomento": "Fisica", "domanda": "Quanto è veloce la luce nel vuoto, più o meno?", "giusta": "300.000 km al secondo", "sbagliate": ["30.000 km al secondo", "150.000 km al secondo", "3.000.000 km al secondo"]}, {"argomento": "Sport", "domanda": "Dove si sono svolte le prime Olimpiadi moderne, nel 1896?", "giusta": "Atene", "sbagliate": ["Parigi", "Londra", "Roma"]}, {"argomento": "Musica", "domanda": "Di che nazionalità era il compositore Fryderyk Chopin?", "giusta": "Polacca", "sbagliate": ["Francese", "Austriaca", "Ungherese"]}, {"argomento": "Geografia", "domanda": "Qual è il paese più popoloso dell'Africa?", "giusta": "Nigeria", "sbagliate": ["Etiopia", "Egitto", "Sudafrica"]}, {"argomento": "Tecnologia", "domanda": "In che anno è uscito il primo iPhone?", "giusta": "2007", "sbagliate": ["2005", "2008", "2010"]}]}, "battute": {"imprevisto": ["Fermi tutti! Interrompiamo le trasmissioni!", "Scusate l'intrusione: è il momento più croccante della serata!", "Breaking news: è arrivato Biscotto, e ha portato le carte!"], "regole": ["Funziona così: ci sono quattro carte, da 50, 100, 150 e 200 punti.", "Ne compri una dal telefono, scopri l'argomento e hai 15 secondi per rispondere.", "Se indovini ti restituisco il doppio! E il più veloce di ogni carta prende 50 punti in più."], "negozio": ["Il negozio è aperto! Chi si fa avanti?", "Più costa la carta, più la domanda è tosta. Io dico solo questo.", "Fortuna aiuta gli audaci… e pure i biscotti!"], "nessuno": ["Nessuna carta venduta? Va bene, me le mangio io!", "Tutti prudenti stasera! Torniamo al quiz.", "Carte intatte! Le rimetto nel barattolo."], "attesa": ["Negozio chiuso! Girate le carte…", "Si chiude! Ora si fa sul serio.", "Rien ne va plus! Ora si gioca."], "domanda": ["Quindici secondi. Respirate. Ma non troppo!", "Occhi sul telefono: il tempo corre!", "Concentrazione massima: niente suggerimenti dal pubblico!"], "risposta": ["E la risposta giusta è…", "Rullo di tamburi…", "La busta, prego!"], "nessuno_giusto": ["Questa era tosta: nessuno l'ha presa!", "Domanda imbattuta! Applausi alla carta.", "Nessuno ci ha preso: punto alla carta!"], "fine": ["Fine dell'imprevisto: si torna al quiz!", "Linea allo studio! E tenetevi stretti i punti.", "Ultimo imprevisto della serata: ora si va dritti al gran finale!"], "regole_breve": ["Ripassino veloce: compri una carta, rispondi in 15 secondi e se indovini vale il doppio!"], "regole_ormai": ["Le regole ormai le sapete a memoria. Carte in tavola!"]}};
var bonusText = (v, max = 160) => typeof v === "string" && v.trim() && v.trim().length <= max ? v.trim() : null;
function bonusQuestion(q) {
  if (!q || typeof q !== "object" || !Array.isArray(q.sbagliate) || q.sbagliate.length !== 3) return null;
  const out = { argomento: bonusText(q.argomento, 40), domanda: bonusText(q.domanda, 200), giusta: bonusText(q.giusta, 60), sbagliate: q.sbagliate.map((s) => bonusText(s, 60)) };
  const all = [out.giusta, ...out.sbagliate];
  return out.argomento && out.domanda && all.every(Boolean) && new Set(all).size === 4 ? out : null;
}
// Le domande scritte male si saltano; un costo o una battuta senza voci valide usa la copia di riserva
function bonusDb(raw, fallback = BONUS_FALLBACK) {
  const questions = {}, lines = {};
  for (const c of BONUS_COSTS) {
    const list = Array.isArray(raw?.domande?.[c]) ? raw.domande[c].map(bonusQuestion).filter(Boolean) : [];
    questions[c] = list.length ? list : fallback.domande[c].map(bonusQuestion).filter(Boolean);
  }
  for (const [k, base] of Object.entries(fallback.battute)) {
    const list = Array.isArray(raw?.battute?.[k]) ? raw.battute[k].map((s) => bonusText(s)).filter(Boolean) : [];
    lines[k] = list.length ? list : base;
  }
  return { questions, lines };
}
var bonusCache = { db: bonusDb(BONUS_FALLBACK), at: 0, loading: null };
// Aggiorna le domande da GitHub al massimo ogni 10 minuti, senza far aspettare chi gioca
function refreshBonus(now = Date.now()) {
  if (bonusCache.loading || now - bonusCache.at < 6e5) return;
  bonusCache.at = now;
  bonusCache.loading = fetch(BONUS_URL, { cf: { cacheTtl: 60 } }).then((res) => res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))).then((raw) => {
    bonusCache.db = bonusDb(raw);
  }).catch((e) => console.warn("Goku: domande bonus da GitHub non disponibili, uso la copia interna", e.message)).finally(() => {
    bonusCache.loading = null;
  });
}
function drawBonus(db, used = [], number = 1) {
  const seen = new Set(used);
  const cards = {};
  for (const c of BONUS_COSTS) {
    const fresh = db.questions[c].filter((q) => !seen.has(q.domanda));
    const q = pick(fresh.length ? fresh : db.questions[c], 1)[0];
    const options = pick([q.giusta, ...q.sbagliate], 4);
    cards[c] = { topic: q.argomento, text: q.domanda, options, correct: options.indexOf(q.giusta) };
  }
  // regole: il gruppo giusto per il numero del bonus; le altre battute cambiano a ogni bonus della partita
  const lines = Object.fromEntries(Object.entries(db.lines).filter(([k]) => !BONUS_RULES.includes(k)).map(([k, l]) => [k, l[(number - 1) % l.length]]));
  lines.regole = db.lines[BONUS_RULES[number - 1]] ?? db.lines.regole;
  return { cards, lines };
}
// Chi indovina riceve il doppio del costo (la carta era già pagata); il più veloce di ogni carta +50
function bonusPayout(b) {
  const result = {}, fastest = {};
  for (const [id, cost] of Object.entries(b.picks)) {
    if (!cost) continue;
    const a = b.answers[id], ok = !!a && a.choice === b.cards[cost].correct;
    result[id] = { ok, gain: ok ? cost : -cost, back: ok ? 2 * cost : 0 };
    if (ok && (!fastest[cost] || a.at < b.answers[fastest[cost]].at)) fastest[cost] = id;
  }
  for (const id of Object.values(fastest)) {
    result[id].gain += BONUS_FASTEST;
    result[id].back += BONUS_FASTEST;
    result[id].fastest = true;
  }
  return { result, fastest };
}
var bonusAskStart = (b) => b.shop_end + BONUS_T.topic;
// Shift+N durante il bonus: chi ha comprato una carta senza risultato riprende i punti
var bonusRefunds = (b) => b.result ? [] : Object.entries(b.picks).filter(([, cost]) => cost);
var bonusNext = (b, now) => [b.shop_end, bonusAskStart(b), b.ask_end, b.end].filter((t) => t > now).sort((a, z) => a - z)[0] ?? null;

// worker/index.js
export { BONUS_AFTER, BONUS_COSTS, BONUS_T, BONUS_FASTEST, BONUS_FALLBACK, bonusDb, bonusCache, refreshBonus, drawBonus, bonusPayout, bonusAskStart, bonusRefunds, bonusNext };
