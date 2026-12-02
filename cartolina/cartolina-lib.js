/* Cartolina dal passato: punti, distanze e scelta delle foto (usato dal gioco e dai test). */
(() => {
const YEAR_MIN = 1880, YEAR_MAX = 2026;

// Anno: 200 se esatto, −10 per anno di errore, 0 da 20 anni in su
const yearScore = (guess, truth) => Math.max(0, 200 - 10 * Math.abs(guess - truth));

// Distanza sul globo (formula dell'emisenoverso), in km
function distKm(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Luogo: 200 entro 1 km, poi a tratti dritti fra i punti scelti (500 km = 150, 2.000 = 75, 5.000 = 20, 10.000 = 0)
const PLACE_CURVE = [[1, 200], [500, 150], [2000, 75], [5000, 20], [10000, 0]];
function placeScore(km) {
  if (km == null || !Number.isFinite(km)) return 0;
  if (km <= 1) return 200;
  for (let i = 1; i < PLACE_CURVE.length; i++) {
    const [k0, p0] = PLACE_CURVE[i - 1], [k1, p1] = PLACE_CURVE[i];
    if (km <= k1) return Math.round(p0 + (p1 - p0) * (km - k0) / (k1 - k0));
  }
  return 0;
}

// Punti totali di una risposta, con i timbri da mostrare
function scoreGuess(guess, truth) {
  const km = guess.lat == null ? null : distKm(guess, truth);
  const yDelta = Math.abs(guess.year - truth.anno);
  const yPts = yearScore(guess.year, truth.anno), pPts = placeScore(km);
  const bonus = yDelta === 0 && km != null && km <= 25;
  const stamps = [];
  if (km != null && km <= 25) stamps.push("Centro!");
  else if (km != null && km <= 300) stamps.push("Nei paraggi");
  else if (km == null || km >= 5000) stamps.push("Altro continente");
  if (yDelta === 0) stamps.push("Anno esatto!");
  else if (yDelta <= 3) stamps.push("Quasi");
  return { km, yDelta, yPts, pPts, bonus, pts: yPts + pPts + (bonus ? 50 : 0), stamps };
}

const era = y => (y < 1940 ? 0 : y < 1980 ? 1 : 2);

// 6 foto: 2 per epoca (prima del 1940, 1940-1979, dal 1980), Europa 2-3 e America 1-2; evita quelle già uscite se si può
function pickPhotos(list, rnd = Math.random, played = new Set()) {
  const fresh = list.filter(f => !played.has(f.id));
  const ok = s => [0, 1, 2].every(e => s.filter(f => era(f.anno) === e).length === 2)
    && [["EU", 2, 3], ["AM", 1, 2]].every(([c, min, max]) => { const n = s.filter(f => f.continente === c).length; return n >= min && n <= max; });
  for (const pool of [fresh, list]) {
    for (let t = 0; t < 2000; t++) {
      const pick = [0, 1, 2].flatMap(e => shuffle(pool.filter(f => era(f.anno) === e), rnd).slice(0, 2));
      if (ok(pick)) return shuffle(pick, rnd);
    }
  }
  throw new Error("Foto insufficienti per una partita equilibrata");
}

function shuffle(a, rnd) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// Etichetta d'epoca sotto la rotella degli anni
const ERAS = [[1914, "Belle Époque"], [1918, "Grande Guerra"], [1929, "Anni ruggenti"], [1938, "Anni '30"], [1945, "Seconda guerra mondiale"],
  [1957, "Dopoguerra"], [1963, "Boom economico"], [1969, "Anni '60"], [1979, "Anni '70"], [1989, "Anni '80"], [1999, "Anni '90"],
  [2009, "Anni 2000"], [2019, "Anni '10"], [9999, "Oggi"]];
const eraLabel = y => ERAS.find(([end]) => y <= end)[1];

const fmtKm = km => (km == null ? "nessun pin" : km < 1 ? "meno di 1 km" : `${Math.round(km).toLocaleString("it-IT")} km`);

const pure = { YEAR_MIN, YEAR_MAX, yearScore, distKm, placeScore, scoreGuess, pickPhotos, era, eraLabel, fmtKm };
if (typeof module !== "undefined") module.exports = pure;
else window.CART = pure;
})();
