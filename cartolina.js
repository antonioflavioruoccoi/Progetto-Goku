// Manche 11 di Cultura generale: "Cartolina dal passato". Da dove e da quando arriva la foto? Pin sulla cartina e anno con la rotella.
// app.js chiama window.goCartolina (a ogni aggiornamento dello stato) e window.goCartolinaTick (10 volte al secondo).
// Punti, foto e soluzione arrivano dal server; cartina (MapLibre) e testi d'epoca sono i file della prova locale in cartolina/, caricati solo qui.
import { bqReward, calm, el, h as make, pad2, sendAnswer, setText, vibrate } from "./round-kit.js";
import { createSprite } from "./mascot.js";
const BASE = "/cartolina/", Z0 = 14, START_YEAR = 1950;
const stage = el("cartolina-stage"), board = el("ct-board"), card = el("ct-card"), range = el("ct-range"), sendBtn = el("ct-send");
const color = (id) => `hsl(${[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 85% 64%)`;
const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

let state = null, api = null, host = false, roundKey = "", sending = false, autoSent = "", revealedKey = "", lastSec = -1, intro = true;
let libs = null, map = null, marks = [], seq = null, follow = null;
let year = START_YEAR, pin = null, marker = null;

const q = () => state.cartolina;
const player = () => !host && !!state?.me;

/* ---------- MapLibre e calcoli della prova locale: caricati solo quando serve ---------- */
function loadLibs() {
  const script = (src) => new Promise((ok, ko) => document.head.append(Object.assign(document.createElement("script"), { src: BASE + src, onload: ok, onerror: ko })));
  libs ||= (async () => {
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: BASE + "vendor/maplibre-gl.css" }));
    await script("vendor/maplibre-gl.js");
    await Promise.all([script("cartolina-lib.js"), script("cartolina-map.js")]);
  })();
  return libs;
}

/* ---------- suoni (generati dal browser, come nella prova locale) ---------- */
let ctx, noiseBuf;
function tone(freq, start, dur, type = "sine", vol = 0.2, to) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}
function noise(start, dur, vol, f0, f1 = f0, qf = 1) {
  if (!ctx) return;
  noiseBuf ||= (() => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + start;
  s.buffer = noiseBuf;
  s.loop = true;
  f.type = "bandpass";
  f.Q.value = qf;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(dur * 0.4, 0.6));
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t);
  s.stop(t + dur);
}
const sfx = {
  tick: () => tone(1200, 0, 0.05, "square", 0.07),
  tic: () => tone(2400, 0, 0.025, "square", 0.04),
  tok: () => { tone(900, 0, 0.12, "sine", 0.25, 260); noise(0, 0.06, 0.15, 3000); },
  slap: () => { noise(0, 0.09, 0.5, 900, 300, 0.8); tone(150, 0, 0.12, "sine", 0.3, 80); },
  thunk: () => { noise(0, 0.18, 0.8, 600, 120, 0.7); tone(110, 0, 0.3, "sine", 0.5, 50); },
  whoosh: (dur) => noise(0, dur, 0.22, 2600, 160, 0.9),
  fwip: () => noise(0, 0.35, 0.3, 500, 4000, 1.2),
  go: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.4, "triangle", 0.16)),
  chime: () => [659, 988].forEach((f, i) => tone(f, i * 0.09, 0.5, "sine", 0.16)),
  bonus: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, "triangle", 0.15)),
};
// Il browser fa partire l'audio solo dopo un tocco: sul maxischermo c'è già stato (Avanti), sul telefono al primo tocco
const audioOn = () => { try { ctx ||= (window.bqAC ||= new AudioContext()); ctx.resume?.(); } catch {} };
addEventListener("pointerdown", () => !stage.hidden && audioOn(), { passive: true });

function countUp(node, to, prefix = "", ms = 900) {
  if (document.hidden || calm()) return void (node.textContent = `${prefix}${to}`);
  const t0 = performance.now();
  const frame = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    node.textContent = `${prefix}${Math.round(to * (1 - (1 - k) ** 3))}`;
    if (k < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Pioggia di francobolli (combo e risultati migliori)
function stampRain(n) {
  if (calm()) return;
  for (let i = 0; i < n; i++) {
    const s = make("i", "ct-rain");
    s.style.cssText = `left:${Math.random() * 100}%;--h:${Math.floor(Math.random() * 360)};--r:${Math.random() * 60 - 30}deg;animation-delay:${Math.random() * 0.9}s;animation-duration:${1.8 + Math.random() * 1.4}s`;
    el("ct-fx").append(s);
    setTimeout(() => s.remove(), 4500);
  }
}

/* ---------- Biscotto postino: consegna la cartolina (solo maxischermo) ---------- */
const LINES = ["Cartolina per voi! Firmato: il passato.", "Posta in arrivo, niente bollette!", "Consegna espressa dal secolo scorso.", "Una cartolina, francobollo già pagato."];
const postino = (() => {
  let box, sprite, say, tl;
  const dress = (ctx) => {
    const px = (x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); };
    // cappello da postino: calotta blu, fascia e visiera, stemma giallo
    px(17, 14, 15, 1, "#542812"); px(15, 15, 19, 5, "#542812");
    px(18, 15, 13, 5, "#2d4a8a"); px(16, 17, 17, 3, "#2d4a8a"); px(16, 19, 17, 1, "#e8cb77");
    px(14, 20, 21, 2, "#542812"); px(15, 20, 19, 1, "#1d2f5c"); px(22, 16, 5, 2, "#f5c542");
    // tracolla e borsa di cuoio sul fianco sinistro
    for (let k = 0; k < 18; k++) px(32 - k, 38 + (k * 0.5 | 0), 2, 1, "#7a4a1e");
    px(3, 43, 12, 10, "#542812"); px(4, 44, 10, 8, "#a8662a"); px(4, 44, 10, 3, "#c98a45"); px(8, 46, 2, 2, "#f5c542");
  };
  const draw = (o) => { if (sprite.draw(o)) dress(sprite.canvas.getContext("2d")); };
  const unhide = () => { card.style.visibility = ""; };
  return {
    stop() { tl?.kill(); tl = null; if (box) box.hidden = true; unhide(); },
    // true se parte la scenetta (la cartolina arriva con lui), false con "riduci movimento"
    start() {
      this.stop();
      if (calm() || !window.gsap) return false;
      if (!box) {
        box = make("div", "ct-postino");
        sprite = createSprite("biscotto");
        sprite.canvas.setAttribute("aria-hidden", "true");
        say = make("p", "ct-say");
        say.setAttribute("aria-hidden", "true");
        box.append(say, sprite.canvas);
        el("ct-board").append(box);
      }
      const gs = window.gsap, o = { ph: 0, t: 0 };
      box.hidden = false;
      say.textContent = LINES[Math.floor(Math.random() * LINES.length)];
      card.style.visibility = "hidden";
      gs.set(say, { opacity: 0 });
      tl = gs.timeline({ onComplete: () => { box.hidden = true; } });
      tl.fromTo(box, { xPercent: -320 }, { xPercent: 0, duration: 1, ease: "power1.out" })
        .fromTo(o, { ph: 0 }, { ph: 16, duration: 1, ease: "none", onUpdate: () => draw({ state: "walk", phase: o.ph }) }, 0)
        .call(() => { unhide(); restart(card, "arrive"); sfx.slap(); draw({ state: "point" }); }, null, 1)
        .fromTo(say, { scale: .6, opacity: 0, transformOrigin: "30% 100%" }, { scale: 1, opacity: 1, duration: .4, ease: "back.out(2)" }, 1.05)
        .fromTo(o, { t: 0 }, { t: 1.6, duration: 1.6, ease: "none", onUpdate: () => draw({ state: "wave", time: o.t }) }, 1.5)
        .to(say, { opacity: 0, duration: .25 }, 3)
        .fromTo(o, { ph: 0 }, { ph: 14, duration: 1, ease: "none", onUpdate: () => draw({ state: "walk", phase: o.ph }) }, 3.1)
        .to(box, { xPercent: -320, duration: 1, ease: "power1.in" }, 3.1);
      draw({ state: "walk", phase: 0 });
      return true;
    },
  };
})();

/* ---------- Telefono: "Guarda la foto" a schermo intero (solo domanda e soluzione, mai durante il 3-2-1) ---------- */
const photoBtn = make("button", "ct-photo-btn");
photoBtn.type = "button";
photoBtn.hidden = true;
photoBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/></svg>Guarda la foto';
const zoom = make("div", "ct-zoom"), zoomImg = make("img");
zoom.hidden = true;
zoom.setAttribute("role", "dialog");
zoom.setAttribute("aria-label", "Foto della cartolina");
zoomImg.alt = "Foto della cartolina da indovinare";
zoom.append(zoomImg, Object.assign(make("button", "ct-zoom-x", "Chiudi"), { type: "button" }));
el("ct-board").append(photoBtn);
stage.append(zoom);
const closeZoom = () => { zoom.hidden = true; };
photoBtn.addEventListener("click", () => {
  zoomImg.src = `${BASE}foto/${q().photo}.jpg`;
  zoom.hidden = false;
  if (!calm() && window.gsap) window.gsap.fromTo(zoomImg, { scale: .8, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: "back.out(1.4)", clearProps: "transform,opacity" });
});
zoom.addEventListener("click", closeZoom);

/* ---------- nuova cartolina ---------- */
async function setupRound(s) {
  const key = `${s.room.id}/${s.room.round}`;
  roundKey = key;
  seq = null;
  intro = true;
  stage.dataset.phase = "question";
  try {
    await loadLibs();
  } catch {
    return api?.error("Cartina non caricata: ricarica la pagina");
  }
  if (roundKey !== key) return;
  if (!map) {
    map = CMAP.make(el("ct-map"), host ? { detail: true, center: [12, 25], zoom: 1.6 } : { interactive: true, zoom: 1.2 });
    if (!host) map.on("click", (e) => placePin(e.lngLat));
  }
  map.resize();
  clearMap();
  if (host) resetHost(s);
  else resetPhone(s);
  update();
}

function clearMap() {
  if (follow) map.off("move", follow);
  follow = null;
  marks.forEach((m) => m.remove());
  marks = [];
  map.getSource("mail")?.setData({ type: "FeatureCollection", features: [] });
  map.stop();
}

/* ================= MAXISCHERMO ================= */
function resetHost(s) {
  const img = el("ct-photo");
  img.src = `${BASE}foto/${q().photo}.jpg`;
  card.querySelector(".postmark")?.remove();
  card.removeAttribute("style");
  card.className = "postcard";
  if (!postino.start()) restart(card, "arrive");
  el("ct-place").textContent = "?";
  el("ct-place").classList.remove("write");
  el("ct-table").classList.remove("clear");
  el("ct-results").hidden = true;
  el("ct-mailbox").replaceChildren();
  el("ct-mailbox").classList.remove("done");
  lastSec = -1;
}

// Chi ha inviato attacca il suo francobollo sotto la cartolina (chi annulla lo stacca)
function renderMailbox(s) {
  const box = el("ct-mailbox"), sent = new Set(s.cartolina.sent || []);
  [...box.children].forEach((li) => !sent.has(li.dataset.id) && li.remove());
  const have = new Set([...box.children].map((li) => li.dataset.id));
  for (const p of s.players) {
    if (!sent.has(p.user_id) || have.has(p.user_id)) continue;
    const li = make("li", "mini-stamp slap");
    li.dataset.id = p.user_id;
    li.style.setProperty("--c", color(p.user_id));
    li.style.setProperty("--r", `${Math.random() * 12 - 6}deg`);
    li.append(make("b", "", p.nickname.slice(0, 1).toUpperCase()), make("span", "", p.nickname));
    box.append(li);
    sfx.slap();
  }
}

// Rivelazione: timbro postale, zoom out dalla foto al globo, pin dei giocatori con linee di posta aerea, punti, classifica
function hostReveal(s) {
  postino.stop();
  const t = s.cartolina.truth, picks = s.cartolina.picks, mine = (seq = {});
  const at = (ms, fn) => setTimeout(() => seq === mine && roundKey === `${s.room.id}/${s.room.round}` && fn(), calm() ? Math.min(ms, 300) : ms);
  map.jumpTo({ center: [t.lon, t.lat], zoom: Z0, bearing: 0 });
  postmark(t);
  at(1700, () => zoomOut(t));
  at(5400, () => fitAll(t, picks));
  const withPin = picks.filter((r) => r.lat != null);
  withPin.forEach((r, i) => at(7600 + i * 420, () => dropGuess(r, t, withPin.slice(0, i + 1))));
  const done = 7600 + withPin.length * 420 + 300;
  at(done, () => showResults(t, picks));
  at(done + 4500 + picks.length * 250, () => showStandings(state));
}

function postmark(t) {
  const pm = el("ct-postmark-tpl").content.firstElementChild.cloneNode(true);
  pm.querySelector(".pm-year").textContent = t.anno;
  pm.querySelector(".pm-city").textContent = t.luogo.toUpperCase();
  card.classList.remove("paused");
  card.append(pm);
  restart(card, "thud");
  sfx.thunk();
  setTimeout(() => { el("ct-place").textContent = t.luogo; restart(el("ct-place"), "write"); }, 450);
}

// La foto resta "inchiodata" al suo punto sulla cartina: più la camera sale, più si rimpicciolisce, poi diventa il pin oro
function zoomOut(t) {
  let pinned = false;
  card.classList.add("track");
  el("ct-table").classList.add("clear");
  follow = () => {
    const p = map.project([t.lon, t.lat]), k = 2 ** (map.getZoom() - Z0);
    Object.assign(card.style, { left: `${p.x}px`, top: `${p.y}px`, scale: `${k}`, opacity: k < 0.12 ? Math.max(0, (k - 0.04) / 0.08) : 1 });
    if (k < 0.07 && !pinned) {
      pinned = true;
      marks.push(new maplibregl.Marker({ element: CMAP.pin("truth drop", CMAP.COLORS.gold, "★"), anchor: "bottom" }).setLngLat([t.lon, t.lat]).addTo(map));
      sfx.tok();
    }
  };
  map.on("move", follow);
  follow();
  sfx.whoosh(3.4);
  map.easeTo({ zoom: 4, duration: 3500, easing: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2) });
}

function fitAll(t, picks) {
  if (follow) map.off("move", follow);
  follow = null;
  card.classList.add("gone");
  const pts = [t, ...picks.filter((r) => r.lat != null)];
  const pad = { top: 60, bottom: 60, left: 60, right: Math.min(430, board.clientWidth * 0.34) + 60 }; // lascia libero il pannello dei risultati
  if (pts.length === 1) return map.easeTo({ zoom: 3, duration: 2000, padding: pad });
  map.fitBounds(CMAP.bounds(pts), { padding: pad, maxZoom: 7, duration: 2200 });
}

function dropGuess(r, t, done) {
  const m = new maplibregl.Marker({ element: CMAP.pin("guess drop", color(r.user_id), r.nickname.slice(0, 1).toUpperCase()), anchor: "bottom" }).setLngLat([r.lon, r.lat]).addTo(map);
  const tag = make("span", "pin-tag", `${r.nickname} · `), km = make("b", "", "0");
  tag.append(km, " km");
  m.getElement().append(tag);
  countUp(km, Math.round(r.km), "", 700);
  marks.push(m);
  CMAP.drawLines(map, done.map((x, i) => ({ pts: CMAP.arc(x, t), color: color(x.user_id), grow: i === done.length - 1 })));
  sfx.tok();
}

function showResults(t, picks) {
  const title = el("ct-res-title");
  title.replaceChildren(make("b", "", `${t.luogo}, ${t.paese}`), ` · ${t.anno}`, make("span", "", t.nota));
  el("ct-res-list").replaceChildren(...(picks.length ? picks.map((r) => {
    const li = make("li", "row");
    li.dataset.id = r.user_id;
    li.style.setProperty("--c", color(r.user_id));
    const who = make("div", "who"), chips = make("div", "chips");
    who.append(make("i", "dot"), make("b", "", r.nickname), make("small", "", `${CART.fmtKm(r.km)} · ${r.year}`));
    r.stamps.forEach((txt, i) => { const c = make("span", `chip-stamp ${r.bonus ? "gold" : ""}`, txt); c.style.animationDelay = `${0.5 + i * 0.25}s`; chips.append(c); });
    li.append(who, chips, make("em", "gain", "+0"));
    return li;
  }) : [make("li", "empty", "Nessuno ha risposto")]));
  el("ct-credits").textContent = `Foto: ${t.autore} · ${t.licenza} · Wikimedia Commons`;
  el("ct-results").hidden = false;
  restart(el("ct-results"), "slide");
  el("ct-mailbox").classList.add("done");
  [...el("ct-res-list").children].forEach((li, i) => setTimeout(() => {
    if (!picks[i]) return;
    countUp(li.querySelector(".gain"), picks[i].pts, "+");
    sfx.slap();
  }, 250 + i * 180));
  if (picks.some((r) => r.bonus)) setTimeout(() => { sfx.bonus(); stampRain(50); }, 900);
}

// I punti finiscono in classifica: le righe si riordinano scivolando (tecnica FLIP)
function showStandings(s) {
  const list = el("ct-res-list"), before = new Map([...list.children].map((li) => [li.dataset.id, li.getBoundingClientRect().top]));
  el("ct-res-title").replaceChildren(make("b", "", "Classifica"));
  list.replaceChildren(...s.players.map((p) => {
    const li = make("li", "row standing"), who = make("div", "who");
    li.dataset.id = p.user_id;
    li.style.setProperty("--c", color(p.user_id));
    who.append(make("i", "dot", `${p.rank}`), make("b", "", p.nickname));
    li.append(who, make("em", "total", String(p.score)));
    return li;
  }));
  [...list.children].forEach((li) => {
    const y0 = before.get(li.dataset.id), dy = y0 == null ? 0 : y0 - li.getBoundingClientRect().top;
    if (!calm()) li.animate([{ transform: `translateY(${dy}px)`, opacity: y0 == null ? 0 : 1 }, { transform: "none", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" });
  });
  sfx.chime();
}

/* ================= TELEFONO ================= */
const canEdit = () => {
  const s = state;
  return player() && s.room.phase === "question" && !intro && !s.me.done && !sending && !s.cartolina.truth;
};

// Anno: barra e tasti −10 −1 +1 +10 come in Flashback (veloce da 1880 al 2026 anche su schermi bassi)
function setYear(y, haptic) {
  year = Math.min(CART.YEAR_MAX, Math.max(CART.YEAR_MIN, Math.round(y)));
  range.value = year;
  range.style.setProperty("--fill", `${((year - CART.YEAR_MIN) / (CART.YEAR_MAX - CART.YEAR_MIN)) * 100}%`);
  setText(el("ct-year"), String(year));
  if (!state?.me?.done) setText(el("ct-era"), CART.eraLabel(year));
  if (haptic) { sfx.tic(); vibrate(3); }
}

function setMarker(ll) {
  if (!marker) {
    marker = new maplibregl.Marker({ element: CMAP.pin("mine", color(state.me.user_id), state.me.nickname.slice(0, 1).toUpperCase()), anchor: "bottom", draggable: true }).setLngLat(ll).addTo(map);
    marker.on("dragstart", () => { marker.getElement().classList.add("lift"); vibrate(6); });
    marker.on("dragend", () => {
      const p = marker.getLngLat();
      pin = { lat: p.lat, lon: p.lng };
      marker.getElement().classList.remove("lift");
      sfx.tok();
      vibrate(10);
    });
  } else marker.setLngLat(ll);
}

function placePin(ll) {
  if (!canEdit()) return;
  pin = { lat: ll.lat, lon: ll.lng };
  setMarker(ll);
  restart(marker.getElement(), "drop");
  sfx.tok();
  vibrate(12);
  update();
}

function resetPhone(s) {
  marker?.remove();
  marker = null;
  pin = null;
  phoneMsg(null);
  el("ct-result").hidden = true;
  stage.removeAttribute("data-sent");
  // dopo un ricaricamento della pagina torna la risposta già inviata
  const c = s.me?.choice;
  if (c?.lat != null) { pin = { lat: c.lat, lon: c.lon }; setMarker([c.lon, c.lat]); }
  map.easeTo({ center: c?.lat != null ? [c.lon, c.lat] : [12, 30], zoom: c?.lat != null ? 3 : 1.2, duration: calm() ? 0 : 800 });
  setYear(c?.year || START_YEAR, false);
}

function phoneMsg(kind, ...nodes) {
  const o = el("ct-over");
  o.hidden = !kind;
  o.className = kind || "";
  o.replaceChildren(...nodes);
}

// Sul telefono: prima l'anno, poi la cartina con il punto giusto, poi il luogo e il totale
function phoneReveal(s) {
  const t = s.cartolina.truth, r = s.cartolina.picks.find((x) => x.user_id === s.me.user_id), key = roundKey, box = el("ct-result");
  const later = (ms, fn) => setTimeout(() => roundKey === key && fn(), calm() ? 0 : ms);
  box.hidden = false;
  if (!r) {
    box.replaceChildren(make("p", "big", "Nessuna risposta"), make("p", "", `Era ${t.luogo}, ${t.anno}`));
    bqReward({ kind: "mancato" });
  } else {
    const yStamp = r.stamps.find((x) => x === "Anno esatto!" || x === "Quasi"), ypts = make("b", "ypts", "+0"), said = make("p", "", `Hai detto ${r.year} `);
    said.append(ypts);
    box.replaceChildren(make("p", "kicker", "Anno"), make("p", "truth", String(t.anno)), ...(yStamp ? [make("p", `stamp ${r.yDelta ? "" : "gold"}`, yStamp)] : []), said);
    countUp(ypts, r.yPts, "+");
    sfx.slap();
    vibrate(r.yDelta ? 40 : [30, 40, 60]);
  }
  later(1800, () => {
    marks.push(new maplibregl.Marker({ element: CMAP.pin("truth drop", CMAP.COLORS.gold, "★"), anchor: "bottom" }).setLngLat([t.lon, t.lat]).addTo(map));
    if (r?.lat != null) {
      CMAP.drawLines(map, [{ pts: CMAP.arc(r, t), color: color(s.me.user_id), grow: true }], 900);
      map.fitBounds(CMAP.bounds([t, r]), { padding: 50, maxZoom: 8, duration: calm() ? 0 : 1400 });
    } else map.easeTo({ center: [t.lon, t.lat], zoom: 4, duration: calm() ? 0 : 1400 });
    sfx.tok();
  });
  if (r) later(3600, () => {
    const pStamp = r.stamps.find((x) => !["Anno esatto!", "Quasi"].includes(x)), pts = make("p", "pts", "+0");
    box.replaceChildren(make("p", "kicker", `${t.luogo}, ${t.paese}`), ...(pStamp ? [make("p", `stamp ${r.bonus ? "gold" : r.pPts ? "" : "miss"}`, pStamp)] : []),
      make("p", "", `${CART.fmtKm(r.km)} · anno +${r.yPts} · luogo +${r.pPts}${r.bonus ? " · combo +50" : ""}`), pts);
    countUp(pts, r.pts, "+");
    // premio comune (timbro, +punti, vibrazione, suono) al posto di pioggia di francobolli e suoni propri
    bqReward({ kind: r.bonus || r.pts >= 250 ? "esatto" : r.pts ? "quasi" : "mancato", points: r.pts });
  });
}

async function send() {
  if (sending || !state || !api || !player()) return;
  const { room, me } = state, undo = !!me.done;
  if (!undo && !canEdit()) return;
  sending = true;
  restart(sendBtn, "boing");
  if (undo) vibrate(12);
  else { flyEnvelope(); sfx.fwip(); vibrate([18, 40, 30]); }
  try {
    const answer = { year, lat: pin?.lat ?? null, lon: pin ? ((pin.lon + 540) % 360) - 180 : null };
    await sendAnswer(api, room, undo ? { undo: true } : { answer });
    await api.refresh();
  } catch (error) {
    api.error(error.message);
  } finally {
    sending = false;
  }
}

// La busta vola via dal pulsante Invia
function flyEnvelope() {
  if (calm()) return;
  const r = sendBtn.getBoundingClientRect(), env = make("i", "ct-envelope");
  env.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/></svg>';
  env.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
  el("ct-fx").append(env);
  setTimeout(() => env.remove(), 1000);
}

/* ---------- stato e orologio ---------- */
function update() {
  const s = state, c = s.cartolina, me = s.me, revealed = !!c.truth;
  stage.dataset.phase = revealed ? "reveal" : "question";
  setText(el("ct-round"), `${s.room.round}/${c.total}`);
  const count = `${s.received}/${s.players.length}`;
  if (el("ct-count").dataset.count !== count) {
    el("ct-count").dataset.count = count;
    el("ct-count").replaceChildren(make("b", "", count), s.players.length === 1 ? " ha risposto" : " hanno risposto");
  }
  if (!map) return;
  if (host) {
    renderMailbox(s);
    card.classList.toggle("paused", s.room.phase === "paused" && !revealed);
    if (revealed && revealedKey !== roundKey) { revealedKey = roundKey; hostReveal(s); }
    return;
  }
  if (!me) return;
  stage.toggleAttribute("data-sent", !!me.done);
  setText(el("ct-score"), String(me.score ?? 0));
  const edit = canEdit();
  range.disabled = !edit;
  for (const b of el("ct-steps").children) b.disabled = !edit;
  marker?.setDraggable(edit);
  el("ct-hint").hidden = !edit || !!pin;
  sendBtn.classList.toggle("undo", !!me.done);
  sendBtn.innerHTML = me.done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>Annulla'
    : pin ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/></svg>Invia'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>Metti il pin';
  sendBtn.disabled = sending || revealed || s.room.phase !== "question" || (!me.done && (!edit || !pin));
  setText(el("ct-era"), me.done && !revealed ? "Imbucata ✓ Puoi annullare fino allo scadere" : CART.eraLabel(year));
  el("ct-era").classList.toggle("ok", !!me.done && !revealed);
  if (s.room.phase === "paused" && !revealed) phoneMsg("wait", make("p", "big", "In pausa"), make("p", "", "Il conduttore ha fermato il tempo"));
  else phoneMsg(null);
  if (revealed && revealedKey !== roundKey) { revealedKey = roundKey; phoneReveal(s); }
}

window.goCartolina = (s, isHost, tools) => {
  state = s;
  api = tools;
  host = !!isHost;
  stage.classList.toggle("is-host", host);
  if (`${s.room.id}/${s.room.round}` !== roundKey) setupRound(s);
  else update();
};

window.goCartolinaTick = (s, remaining, untilStart) => {
  if (!s.cartolina || `${s.room.id}/${s.room.round}` !== roundKey) return;
  const revealed = !!s.cartolina.truth, paused = s.room.phase === "paused";
  intro = !revealed && untilStart > 0;
  stage.toggleAttribute("data-intro", intro);
  photoBtn.hidden = host || intro;
  if (intro) closeZoom();
  setText(el("ct-count3"), intro ? String(Math.ceil(untilStart / 1000)) : "");
  const sec = Math.ceil((revealed ? 0 : intro ? untilStart : remaining) / 1000);
  setText(el("ct-seconds"), pad2(sec));
  const urgent = !intro && !revealed && sec <= 10 && s.room.phase === "question";
  stage.toggleAttribute("data-urgent", urgent);
  el("ct-progress").firstElementChild.style.transform = `scaleX(${revealed ? 0 : Math.min(1, remaining / s.duration_ms)})`;
  if (sec !== lastSec && !paused) {
    if (intro) { sfx.tick(); restart(el("ct-count3"), "pulse"); }
    else if (lastSec > sec && sec > 0 && urgent) { sfx.tick(); if (player()) vibrate(sec <= 5 ? 15 : 5); }
  }
  // il "via" suona solo se la cartolina è appena partita (non dopo un ricaricamento a metà)
  if (!intro && !revealed && stage.dataset.started !== roundKey) { stage.dataset.started = roundKey; if (untilStart > -1000) sfx.go(); }
  lastSec = sec;
  const last = s.room.round === s.cartolina.total && s.room.manche === s.room.manche_total;
  setText(el("ct-phase"), paused ? "In pausa"
    : revealed ? (!s.can_control ? "Ecco da dove arrivava" : last ? "Ecco da dove arrivava. Poi il podio." : "Ecco da dove arrivava. Premi Avanti.")
    : intro ? "È arrivata una cartolina…"
    : s.can_control ? "Pin sulla cartina e anno sul telefono"
    : s.me?.done ? "Imbucata: puoi annullare fino allo scadere"
    : "Da dove e da quando arriva?");
  if (!host && s.me && map) {
    const edit = canEdit();
    if (range.disabled === edit) update();
    // A tempo scaduto valgono tutte le risposte: chi non ha inviato manda la sua da solo (margine per reti lente)
    if (edit && remaining < 2500 && autoSent !== roundKey) { autoSent = roundKey; send(); }
  }
};

range.addEventListener("input", () => canEdit() && setYear(+range.value, true));
for (const b of el("ct-steps").children) b.addEventListener("click", () => canEdit() && setYear(year + +b.dataset.step, true));
sendBtn.addEventListener("click", send);
addEventListener("resize", () => map?.resize());
