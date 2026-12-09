// Colonna sonora delle manche a tempo (loop fatti in Ableton): segue timer, risposte e fasi della partita.
// Host (schermo grande): loop → 1ª accelerazione (ultimi 15 s) → 2ª (ultimi 5 s), cambi a fine battuta;
// stop con il suono di risposta + coda di delay; tappeto di drone/ambient sotto la soluzione.
// Giocatore: solo il suono della propria risposta. Lo stato arriva da window.gokuMusica (src/10-partita-fasi.js).
import { h } from './round-kit.js';

const DIR = new URL('./audio/musica/', import.meta.url);
// shortcut: battuta fissa di 2 s (loop da 16 s = 8 battute a 120 bpm); se il BPM del brano è diverso, cambia qui
const BAR = 2;
const LIVELLI = ['loop', 'accel1', 'accel2'];
const LUNGHEZZA = { loop: 16, accel1: 16, accel2: 8, drone: 40, ambient: 40 }; // secondi esatti dei loop
// Senza colonna sonora: Moooseca! (ha la sua musica) e Per un pelo (suono proprio)
const SILENZIO = ['music', 'vault'];
const KEY_MUTO = 'goku-musica-muta';

let ac = null, master = null, pausaNostra = false;
const bufs = {}, caricati = {};
let muto = localStorage.getItem(KEY_MUTO) === '1';
let cur = null, pad = null, ultimaChiave, ricevute = 0, chiuso = false;

function ctx() {
  if (!ac) {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!C) return null;
    ac = new C();
    master = ac.createGain();
    master.gain.value = muto ? 0 : 1;
    master.connect(ac.destination);
  }
  return ac;
}

function carica(nomi) {
  if (!ctx()) return;
  for (const n of nomi) {
    caricati[n] ??= fetch(new URL(n + '.m4a', DIR))
      .then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); })
      .then((b) => ac.decodeAudioData(b))
      .then((b) => { bufs[n] = b; })
      .catch((e) => { console.warn('Musica non caricata', e); delete caricati[n]; });
  }
}

function suona(nome, quando, { loop = false, vol = 1 } = {}) {
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = bufs[nome];
  if (loop) { s.loop = true; s.loopEnd = Math.min(LUNGHEZZA[nome], s.buffer.duration); }
  g.gain.value = vol;
  s.connect(g).connect(master);
  s.start(quando);
  return { s, g };
}

function sfuma(v, quando, durata) {
  v.g.gain.cancelScheduledValues(quando);
  v.g.gain.setTargetAtTime(0, quando, durata / 3);
  v.s.stop(quando + durata * 2);
}

// Suono di risposta; con coda = eco in delay che si spegne (fine del tempo o tutti hanno risposto)
function risposta(vol, coda = false) {
  if (!bufs.risposta) return;
  const t = ac.currentTime, v = suona('risposta', t, { vol });
  if (!coda) return;
  const d = ac.createDelay(1), fb = ac.createGain(), out = ac.createGain();
  d.delayTime.value = BAR / 4;
  fb.gain.value = 0.45;
  out.gain.value = 0.6;
  v.g.connect(d); d.connect(fb).connect(d); d.connect(out).connect(master);
  out.gain.setTargetAtTime(0, t + 1.2, 0.5);
  setTimeout(() => { out.disconnect(); fb.disconnect(); d.disconnect(); }, 5000);
}

// Cambio di loop agganciato alla prossima battuta di quello in corso
function livello(l) {
  const nome = LIVELLI[l];
  if (cur?.nome === nome || !bufs[nome]) return;
  let t = ac.currentTime + 0.05;
  if (cur) {
    t = cur.t0 + Math.ceil((t - cur.t0) / BAR) * BAR;
    sfuma(cur.v, t, 0.03);
  }
  cur = { nome, v: suona(nome, t, { loop: true }), t0: t };
}

function fermaMusica() { if (cur) sfuma(cur.v, ac.currentTime, 0.08); cur = null; }

function tappeto(acceso) {
  if (acceso && !pad && bufs.drone && bufs.ambient) {
    const t = ac.currentTime;
    pad = ['drone', 'ambient'].map((n) => {
      const v = suona(n, t, { loop: true, vol: 0 });
      v.g.gain.setTargetAtTime(0.25, t, 0.7);
      return v;
    });
  } else if (!acceso && pad) {
    pad.forEach((v) => sfuma(v, ac.currentTime, 1));
    pad = null;
  }
}

const bottone = h('button', 'musica-muto');
bottone.type = 'button';
bottone.hidden = true;
function aggiornaBottone() {
  bottone.textContent = muto ? '🔇' : '🔊';
  bottone.setAttribute('aria-pressed', String(muto));
  bottone.setAttribute('aria-label', muto ? 'Attiva la musica' : 'Togli la musica');
}
bottone.addEventListener('click', () => {
  muto = !muto;
  localStorage.setItem(KEY_MUTO, muto ? '1' : '0');
  if (ctx()) master.gain.setTargetAtTime(muto ? 0 : 1, ac.currentTime, 0.05);
  aggiornaBottone();
});
aggiornaBottone();
document.body.append(bottone);

// Il browser fa partire l'audio solo dopo un tocco
document.addEventListener('pointerdown', () => { if (ctx() && !pausaNostra) ac.resume(); }, { capture: true });

function host(s) {
  carica([...LIVELLI, 'risposta', 'drone', 'ambient']);
  if (s.phase === 'paused') {
    if (ac.state === 'running') { pausaNostra = true; ac.suspend(); }
    return;
  }
  if (pausaNostra) { pausaNostra = false; ac.resume(); }
  if (s.key !== ultimaChiave) { ultimaChiave = s.key; chiuso = false; ricevute = s.received; }
  if (s.phase === 'question' && !chiuso) {
    if (s.leftMs <= 0 || (s.total > 0 && s.received >= s.total)) {
      chiuso = true; fermaMusica(); risposta(1, true);
      return;
    }
    if (s.received > ricevute) risposta(0.35);
    ricevute = s.received;
    tappeto(false);
    let l = s.leftMs <= 5000 ? 2 : s.leftMs <= 15000 ? 1 : 0;
    if (s.durationMs < 20000) l = Math.max(l, 1);
    livello(l);
  } else if (s.phase === 'reveal' || chiuso) {
    if (cur) { fermaMusica(); if (!chiuso) risposta(1, true); chiuso = true; }
    tappeto(true);
  } else spegni();
}

function spegni() { if (!ac) return; fermaMusica(); tappeto(false); }

setInterval(() => {
  const s = window.gokuMusica?.();
  const attiva = !!s && s.host && !!s.manche && !SILENZIO.includes(s.manche);
  bottone.hidden = !attiva;
  if (attiva && ctx()) host(s);
  else spegni();
}, 200);

// Giocatore: suono della propria risposta quando la Cronologia esce da "question"
let faseGiocatore = '';
new MutationObserver(() => {
  const stage = document.getElementById('chronology-stage');
  if (!stage || document.body.classList.contains('host')) return;
  const fase = stage.hidden ? '' : stage.dataset.phase;
  if (fase === 'question') carica(['risposta']);
  // da "question" a "waiting" (inviata) o "reveal" (ultimo a rispondere / tempo scaduto): stesso suono
  if (faseGiocatore === 'question' && (fase === 'waiting' || fase === 'reveal') && ctx()) risposta(0.8);
  faseGiocatore = fase;
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-phase', 'hidden'] });
