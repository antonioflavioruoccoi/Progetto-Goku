import { shuffle3, max, fail } from "./common.js";
var CARTOLINA_PHOTOS = [{"id": "c01", "anno": 1949, "lat": 52.3707, "lon": 4.8917, "luogo": "Amsterdam", "paese": "Paesi Bassi", "continente": "EU", "nota": "Kalverstraat, la via dello shopping, il 9 novembre 1949", "autore": "Ben van Meerendonk / IISG", "licenza": "CC BY-SA 2.0", "fonte": "https://commons.wikimedia.org/wiki/File:11-09-1949_06802_Kalverstraat_(4071355265).jpg"}, {"id": "c02", "anno": 1955, "lat": 45.539, "lon": 10.234, "luogo": "Brescia", "paese": "Italia", "continente": "EU", "nota": "Le Maserati alla partenza della Mille Miglia", "autore": "Fotografo sconosciuto", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:1955-04-30_Mille_Miglia_Maserati_group.jpg"}, {"id": "c03", "anno": 1978, "lat": 6.3156, "lon": -10.8074, "luogo": "Monrovia", "paese": "Liberia", "continente": "AF", "nota": "Jimmy Carter e il presidente William Tolbert in corteo", "autore": "U.S. National Archives", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Jimmy_Carter_and_President_William_Tobert_of_Liberia_wave_from_their_motorcade_during_a_visit_to_Monrovia,_Liberia._-_NARA_-_178696.tif"}, {"id": "c04", "anno": 1973, "lat": 40.7081, "lon": -74.012, "luogo": "New York", "paese": "Stati Uniti", "continente": "AM", "nota": "La Trinity Church e le Torri Gemelle appena costruite", "autore": "Wil Blanche, U.S. National Archives", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Historic_Trinity_Church_on_Lower_Broadway_and_the_World_Trade_Center_(29396993546).jpg"}, {"id": "c05", "anno": 1930, "lat": 43.7397, "lon": 7.427, "luogo": "Monte Carlo", "paese": "Monaco", "continente": "EU", "nota": "Veduta del Principato durante il Rally di Monte Carlo", "autore": "Agence Rol", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Monte-Carlo_(vue_g%C3%A9n%C3%A9rale)_-_btv1b53226764c.jpg"}, {"id": "c06", "anno": 1934, "lat": 43.599, "lon": 1.437, "luogo": "Tolosa", "paese": "Francia", "continente": "EU", "nota": "Il funerale di Victor Roussel all'uscita dell'Hôtel-Dieu", "autore": "Marius Bergé", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Obs%C3%A8ques_de_Victor_Roussel_le_22_juin_1934_%C3%A0_Toulouse.jpg"}, {"id": "c07", "anno": 2001, "lat": 41.8933, "lon": 12.4829, "luogo": "Roma", "paese": "Italia", "continente": "EU", "nota": "Lo scudetto della Roma al Campidoglio, 17 giugno 2001", "autore": "Lalupa", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:AS_ROMA_scudetto_2000-2001_a_campidoglio.png"}, {"id": "c08", "anno": 1989, "lat": 52.5143, "lon": 13.3774, "luogo": "Berlino", "paese": "Germania", "continente": "EU", "nota": "Un giocoliere sul Muro, una settimana dopo la sua caduta", "autore": "Yann Forget (ritocco di Durova)", "licenza": "CC BY-SA 3.0", "fonte": "https://commons.wikimedia.org/wiki/File:Juggling_on_the_Berlin_Wall_1a.jpg"}, {"id": "c09", "anno": 1974, "lat": 35.0142, "lon": 135.7482, "luogo": "Kyoto", "paese": "Giappone", "continente": "AS", "nota": "Gerald Ford e Henry Kissinger si rimettono le scarpe al castello Nijō", "autore": "U.S. National Archives", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Photograph_of_President_Gerald_R._Ford_and_Henry_A._Kissinger_Putting_Their_Shoes_Back_On_After_Taking_a_Tour_of_Nijo_Castle_in_Kyoto,_Japan_-_NARA_-_7518994.jpg"}, {"id": "c10", "anno": 1945, "lat": 48.2567, "lon": 14.5014, "luogo": "Mauthausen", "paese": "Austria", "continente": "EU", "nota": "I prigionieri liberati accolgono la cavalleria americana", "autore": "Esercito degli Stati Uniti", "licenza": "Public domain", "fonte": "https://it.wikipedia.org/wiki/File:28-1433a_Mauthausen.gif"}, {"id": "c11", "anno": 1974, "lat": 51.4952, "lon": -0.1441, "luogo": "Londra", "paese": "Regno Unito", "continente": "EU", "nota": "Un bobby e un ragazzo vicino a Victoria Station", "autore": "Madre di Infrogmation", "licenza": "CC BY-SA 2.0", "fonte": "https://commons.wikimedia.org/wiki/File:London,_1974,_a_Bobby_and_a_lad.jpg"}, {"id": "c12", "anno": 2014, "lat": 48.8823, "lon": 2.3382, "luogo": "Parigi", "paese": "Francia", "continente": "EU", "nota": "La stazione della metro Pigalle", "autore": "Dietmar Rabich", "licenza": "CC BY-SA 4.0", "fonte": "https://commons.wikimedia.org/wiki/File:Paris,_Metro-Station_--_2014_--_1218.jpg"}, {"id": "c13", "anno": 1944, "lat": 48.8698, "lon": 2.3075, "luogo": "Parigi", "paese": "Francia", "continente": "EU", "nota": "Churchill e de Gaulle sugli Champs-Élysées, 11 novembre 1944", "autore": "Major Horton, Army Film & Photographic Unit", "licenza": "Public domain", "fonte": "https://it.wikipedia.org/wiki/File:Winston_Churchill_and_General_Charles_de_Gaulle_walk_down_the_Avenue_des_Champs-Elysee_duirng_the_French_Armistice_Day_parade_in_Paris,_11_November_1944._BU1292.jpg"}, {"id": "c14", "anno": 2023, "lat": -33.8688, "lon": 151.2093, "luogo": "Sydney", "paese": "Australia", "continente": "OC", "nota": "Un uomo con la cartellina controlla chi attraversa col rosso", "autore": "Zo2398", "licenza": "CC BY-SA 4.0", "fonte": "https://commons.wikimedia.org/wiki/File:Concerned_Man_in_Sydney_with_clipboard.jpg"}, {"id": "c15", "anno": 1952, "lat": 52.364, "lon": 4.8824, "luogo": "Amsterdam", "paese": "Paesi Bassi", "continente": "EU", "nota": "Il Leidseplein, 22 ottobre 1952", "autore": "Harry Pot / Anefo", "licenza": "CC0", "fonte": "https://commons.wikimedia.org/wiki/File:Opdracht_Droctone_(Hr._van_Leer)_Leidseplein,_Bestanddeelnr_905-3739.jpg"}, {"id": "c16", "anno": 1924, "lat": -27.4689, "lon": 153.0228, "luogo": "Brisbane", "paese": "Australia", "continente": "OC", "nota": "Una Studebaker di ritorno da 5.000 km di strade sterrate", "autore": "State Library of Queensland", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Studebaker_roadster_back_from_an_endurance_run,_Brisbane_to_Burketown_and_return,_1924.jpg"}, {"id": "c17", "anno": 2011, "lat": 39.8811, "lon": 116.407, "luogo": "Pechino", "paese": "Cina", "continente": "AS", "nota": "Il Tempio del Cielo", "autore": "Ermell", "licenza": "CC BY-SA 4.0", "fonte": "https://commons.wikimedia.org/wiki/File:Peking_Himmelstempel-20110103-RM-155538.jpg"}, {"id": "c18", "anno": 1905, "lat": 37.5665, "lon": 126.978, "luogo": "Seul", "paese": "Corea del Sud", "continente": "AS", "nota": "La città che si modernizza sotto l'Impero coreano", "autore": "Autore sconosciuto", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:Seoul-in-1905-2.gif"}, {"id": "c19", "anno": 1935, "lat": 38.707, "lon": -9.14, "luogo": "Lisbona", "paese": "Portogallo", "continente": "EU", "nota": "Barche da pesca nel porto", "autore": "Willem van de Poll", "licenza": "CC0", "fonte": "https://commons.wikimedia.org/wiki/File:Vissersboten_in_de_haven_van_Lissabon,_Bestanddeelnr_191-0214.jpg"}, {"id": "c20", "anno": 1971, "lat": 42.0476, "lon": 2.9573, "luogo": "Flaçà", "paese": "Spagna", "continente": "EU", "nota": "La vecchia stazione ferroviaria in Catalogna", "autore": "Robert Rynerson", "licenza": "CC BY 2.0", "fonte": "https://commons.wikimedia.org/wiki/File:Original_Fla%C3%A7%C3%A0_railway_station_building_and_platform_in_March_1971.jpg"}, {"id": "c21", "anno": 2019, "lat": 3.848, "lon": 11.5021, "luogo": "Yaoundé", "paese": "Camerun", "continente": "AF", "nota": "Un taxi giallo in una strada della capitale", "autore": "Minette Lontsie", "licenza": "CC BY-SA 4.0", "fonte": "https://commons.wikimedia.org/wiki/File:Taxi_%C3%A0_Yaound%C3%A9.jpg"}, {"id": "c22", "anno": 2006, "lat": 31.6271, "lon": -8.0022, "luogo": "Marrakech", "paese": "Marocco", "continente": "AF", "nota": "Un mercato berbero", "autore": "Francisco Restivo", "licenza": "CC BY 2.0", "fonte": "https://commons.wikimedia.org/wiki/File:Marrakech_(3778695365).jpg"}, {"id": "c23", "anno": 1943, "lat": 40.7536, "lon": 14.5269, "luogo": "Scafati", "paese": "Italia", "continente": "EU", "nota": "Un cannone anticarro britannico attraversa il paese", "autore": "Sgt. Bowman, Army Film & Photographic Unit", "licenza": "Public domain", "fonte": "https://commons.wikimedia.org/wiki/File:The_British_Army_in_Italy_1943_NA7455.jpg"}, {"id": "c24", "anno": 1965, "lat": 45.0339, "lon": 7.6683, "luogo": "Torino", "paese": "Italia", "continente": "EU", "nota": "La milionesima Fiat 850 prodotta", "autore": "Touring Club Italiano", "licenza": "CC BY-SA 4.0", "fonte": "https://commons.wikimedia.org/wiki/File:Photo_The_race_of_the_millionth_vehicle,_a_FIAT_850_model,_produced_by_the_Fabbrica_Italiana_Automobili_Torino_(FIAT)_in_1965_1965_-_Touring_Club_Italiano_06-5342.01.jpg"}, {"id": "c25", "anno": 2014, "lat": 59.336, "lon": 18.0787, "luogo": "Stoccolma", "paese": "Svezia", "continente": "EU", "nota": "Il mercato coperto Östermalms Saluhall", "autore": "Sharon Hahn Darlin", "licenza": "CC BY 2.0", "fonte": "https://commons.wikimedia.org/wiki/File:Stockholm,_Sweden_(April_9,_2014)_-_%C3%96stermalms_Saluhall.jpg"}, {"id": "c26", "anno": 1990, "lat": 40.7116, "lon": -74.0132, "luogo": "New York", "paese": "Stati Uniti", "continente": "AM", "nota": "Il World Trade Center visto dal fiume Hudson", "autore": "Alessio Nastro Siniscalchi", "licenza": "CC BY-SA 2.5 it", "fonte": "https://commons.wikimedia.org/wiki/File:Circle_Line.jpg"}, {"id": "c27", "anno": 2026, "lat": -34.5617, "lon": -58.4419, "luogo": "Buenos Aires", "paese": "Argentina", "continente": "AM", "nota": "L'ambasciata del Messico", "autore": "Aquintero82", "licenza": "CC0", "fonte": "https://commons.wikimedia.org/wiki/File:Embajada_de_M%C3%A9xico_en_Buenos_Aires.jpg"}, {"id": "c28", "anno": 2015, "lat": 61.4978, "lon": 23.761, "luogo": "Tampere", "paese": "Finlandia", "continente": "EU", "nota": "La piazza Keskustori", "autore": "Sailko", "licenza": "CC BY 3.0", "fonte": "https://commons.wikimedia.org/wiki/File:Tampere,_piazza_keskustori.JPG"}, {"id": "c29", "anno": 2008, "lat": 59.7151, "lon": 30.3986, "luogo": "Puškin (San Pietroburgo)", "paese": "Russia", "continente": "EU", "nota": "Il Palazzo di Caterina", "autore": "Carlo Pelagalli", "licenza": "CC BY-SA 3.0", "fonte": "https://commons.wikimedia.org/wiki/File:Pushkin_(San_Pietroburgo),_Palazzo_di_Caterina_-_panoramio_-_Carlo_Pelagalli_(2).jpg"}];
var CARTOLINA_ROUNDS = 6;
var CARTOLINA_DURATION = 75e3;
var CARTOLINA_INTRO = 3e3;
var CARTOLINA_MAX = 450;
var CARTOLINA_YEARS = [1880, 2026];
// Calcoli uguali a cartolina/cartolina-lib.js (il test li confronta): anno 200 -10 per anno, luogo a tratti dritti, +50 se anno esatto ed entro 25 km
var cartolinaYearScore = (guess, truth) => Math.max(0, 200 - 10 * Math.abs(guess - truth));
function cartolinaKm(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
var CARTOLINA_PLACE = [[1, 200], [500, 150], [2e3, 75], [5e3, 20], [1e4, 0]];
function cartolinaPlaceScore(km) {
  if (km == null || !Number.isFinite(km)) return 0;
  if (km <= 1) return 200;
  for (let i = 1; i < CARTOLINA_PLACE.length; i++) {
    const [k0, p0] = CARTOLINA_PLACE[i - 1], [k1, p1] = CARTOLINA_PLACE[i];
    if (km <= k1) return Math.round(p0 + (p1 - p0) * (km - k0) / (k1 - k0));
  }
  return 0;
}
function cartolinaScore(guess, truth) {
  const km = guess.lat == null ? null : cartolinaKm(guess, truth);
  const yDelta = Math.abs(guess.year - truth.anno);
  const yPts = cartolinaYearScore(guess.year, truth.anno), pPts = cartolinaPlaceScore(km);
  const bonus = yDelta === 0 && km != null && km <= 25;
  const stamps = [];
  if (km != null && km <= 25) stamps.push("Centro!");
  else if (km != null && km <= 300) stamps.push("Nei paraggi");
  else if (km == null || km >= 5e3) stamps.push("Altro continente");
  if (yDelta === 0) stamps.push("Anno esatto!");
  else if (yDelta <= 3) stamps.push("Quasi");
  return { km, yDelta, yPts, pPts, bonus, pts: yPts + pPts + (bonus ? 50 : 0), stamps };
}
var cartolinaEra = (y) => y < 1940 ? 0 : y < 1980 ? 1 : 2;
// 6 foto: 2 per epoca (prima del 1940, 1940-1979, dal 1980), Europa da 2 a 3 e America da 1 a 2
function drawCartolina() {
  const ids = CARTOLINA_PHOTOS.map((_, i) => i), count = (s, c) => s.filter((i) => CARTOLINA_PHOTOS[i].continente === c).length;
  for (let t = 0; t < 2e3; t++) {
    const s = [0, 1, 2].flatMap((e) => shuffle3(ids.filter((i) => cartolinaEra(CARTOLINA_PHOTOS[i].anno) === e)).slice(0, 2));
    const eu = count(s, "EU"), am = count(s, "AM");
    if (s.length === CARTOLINA_ROUNDS && eu >= 2 && eu <= 3 && am >= 1 && am <= 2) return shuffle3(s);
  }
  throw new Error("Cartolina dal passato: foto insufficienti per una partita equilibrata");
}
var cartolinaSnapshot = (r, f, revealed) => ({
  total: CARTOLINA_ROUNDS,
  max: CARTOLINA_MAX,
  photo: f.id,
  years: CARTOLINA_YEARS,
  sent: Object.entries(r.answers).filter(([id, a]) => a.done && r.players[id]).map(([id]) => id),
  ...revealed ? {
    truth: f,
    picks: Object.entries(r.answers).filter(([id, a]) => a.choice && r.players[id]).map(([id, a]) => ({ user_id: id, nickname: r.players[id].nickname, ...a.choice, ...cartolinaScore(a.choice, f) })).sort((a, b) => b.pts - a.pts || a.nickname.localeCompare(b.nickname))
  } : {}
});

// worker/bonus.js: round bonus "Imprevisto" dopo le manche 3, 6 e 9 di Cultura generale.
export { CARTOLINA_PHOTOS, CARTOLINA_ROUNDS, CARTOLINA_DURATION, cartolinaScore, drawCartolina };

export var cartolinaRound = {
  question: (r) => CARTOLINA_PHOTOS[r.cartolinaOrder[r.round - 1]],
  intro: () => CARTOLINA_INTRO,
  reveal: () => null,
  presence: true,
  secretPoints: true,
  reopen: true,
  answer({ r, p, id, answer, q }) {
    const g = p.answer || {};
    // Annulla: la risposta torna modificabile, ma resta valida se il tempo scade prima di un nuovo invio
    if (p.undo === true) r.answers[id] = { ...answer, done: false, requests: { ...answer.requests, [p.request_id]: { done: false } } };
    else {
      if (!Number.isInteger(g.year) || g.year < CARTOLINA_YEARS[0] || g.year > CARTOLINA_YEARS[1]) fail("Anno non valido");
      const pin = g.lat != null || g.lon != null;
      if (pin && !(Number.isFinite(g.lat) && Number.isFinite(g.lon) && Math.abs(g.lat) <= 90 && Math.abs(g.lon) <= 180)) fail("Pin non valido");
      const choice = { year: g.year, lat: pin ? g.lat : null, lon: pin ? g.lon : null };
      r.answers[id] = { ...answer, done: true, choice, points: cartolinaScore(choice, q).pts, requests: { ...answer.requests, [p.request_id]: { done: true } } };
    }
    return { done: r.answers[id].done };
  },
  snapshot: (r, q, view) => ({ cartolina: cartolinaSnapshot(r, q, view.revealed) }),
  me: (a) => ({ choice: a?.choice || null })
};
