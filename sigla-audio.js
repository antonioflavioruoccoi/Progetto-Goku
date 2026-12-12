// Colonna sonora della sigla "Bisquiz": swing anni '30 suonato da strumenti sintetizzati con Tone.js
// (assets/vendor/tone.min.js, caricato solo sull'host alla prima sigla). Nessun file audio.
export const SLOW = 1.18; // la sigla dura il 18% in più: musica più lenta, rumori spostati (sigla.js)

const TONE_URL = new URL('./assets/vendor/tone.min.js', import.meta.url).href;
let toneLoad = null; // promessa del caricamento di Tone.js
let bus = null; // catena finale condivisa: riverbero, compressore, limitatore (una per contesto audio)
let run = null; // riproduzione in corso: { ctx, out, rev, parts, b, x, timer }
let token = 0; // invalida un avvio ancora in caricamento se nel frattempo arriva uno stop

function loadTone() {
  if (globalThis.Tone) return Promise.resolve(globalThis.Tone);
  toneLoad ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = TONE_URL;
    s.onload = () => {
      // buffer audio più grande della latenza minima: sui PC/TV lenti l'audio non gracchia e non salta.
      // Le note sono programmate con 1 s di anticipo, quindi la latenza in più non sposta la sincronia.
      const T = globalThis.Tone, first = T.getContext();
      T.setContext(new T.Context({ latencyHint: 'playback' }));
      first.dispose(); // il contesto di serie non serve più
      // il browser accende l'audio solo dentro un gesto: riprovo a ogni tocco/clic/tasto finché non è acceso
      // (su iPhone/iPad il pointerdown non basta, serve pointerup/touchend; dopo una lunga attesa il browser può sospenderlo)
      const unlock = () => { const c = globalThis.Tone.getContext(); if (c.state !== 'running') c.resume(); };
      for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true });
      ok(globalThis.Tone);
    };
    s.onerror = () => { toneLoad = null; ko(new Error('tone.min.js non caricato')); };
    document.head.append(s);
  });
  return toneLoad;
}

// Sala: un po' di riverbero da teatro, compressione morbida e limitatore contro i picchi
function master(T) {
  if (bus?.ctx === T.getContext()) return bus;
  const lim = new T.Limiter(-1).toDestination();
  const comp = new T.Compressor({ threshold: -16, ratio: 3, attack: .01, release: .2 }).connect(lim);
  const reverb = new T.Reverb({ decay: 1.8, preDelay: .015, wet: 1 }).connect(comp);
  bus = { ctx: T.getContext(), comp, reverb };
  return bus;
}

// ---------- strumenti (nuovi a ogni riproduzione, così lo stop li butta via tutti) ----------
function band(T, out, rev) {
  const parts = [];
  // ogni strumento (passando per `via`: filtri, vibrato) va al mix secco con il pan e, in parte, al riverbero
  const add = (node, { pan = 0, send = .2, db = 0 } = {}, via = []) => {
    const p = new T.Panner(pan), s = new T.Gain(send);
    node.volume.value = db;
    node.chain(...via, p, out);
    (via.at(-1) ?? node).connect(s); s.connect(rev);
    parts.push(node, ...via, p, s);
    return node;
  };
  const brush = (f) => { const x = new T.Filter(f, 'bandpass', -12); x.Q.value = .8; return [x]; };
  const brassVoice = { oscillator: { type: 'sawtooth' }, filter: { type: 'lowpass', Q: 1.5, rolloff: -24 },
    envelope: { attack: .03, decay: .2, sustain: .75, release: .15 },
    filterEnvelope: { attack: .04, decay: .25, sustain: .55, release: .2, baseFrequency: 480, octaves: 2.8 } };
  const b = {
    // tromba solista con vibrato
    lead: add(new T.MonoSynth({ ...brassVoice, portamento: .015 }), { pan: .15, send: .28, db: -13 }, [new T.Vibrato(5.2, .09)]),
    // sezione di ottoni: stacchi e accordi finali
    brass: add(new T.PolySynth(T.MonoSynth, brassVoice), { pan: -.2, send: .25, db: -19 }),
    // sax che tengono gli accordi sotto la melodia
    sax: add(new T.PolySynth(T.Synth, { oscillator: { type: 'fatsawtooth', count: 2, spread: 14 },
      envelope: { attack: .09, decay: .3, sustain: .6, release: .25 } }), { pan: -.35, send: .3, db: -31 }),
    // pianoforte "stride": accordi sul 2 e sul 4
    piano: add(new T.PolySynth(T.FMSynth, { harmonicity: 3, modulationIndex: 2.5, oscillator: { type: 'sine' },
      modulation: { type: 'triangle' }, envelope: { attack: .002, decay: .7, sustain: 0, release: .4 },
      modulationEnvelope: { attack: .002, decay: .25, sustain: 0, release: .2 } }), { pan: .35, send: .22, db: -23 }),
    // contrabbasso pizzicato: corpo + schiocco della corda
    bass: add(new T.MonoSynth({ oscillator: { type: 'triangle' }, filter: { type: 'lowpass', Q: 1 },
      envelope: { attack: .004, decay: .45, sustain: .1, release: .15 },
      filterEnvelope: { attack: .002, decay: .14, sustain: .15, release: .1, baseFrequency: 110, octaves: 3.2 } }),
    { send: .08, db: -10 }),
    snap: add(new T.PluckSynth({ attackNoise: 1.4, dampening: 1800, resonance: .7 }), { send: .05, db: -14 }),
    // batteria a spazzole: strofinata, colpetto, piatto ride, charleston col piede, cassa felpata
    sweep: add(new T.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: .07, decay: .22, sustain: 0, release: .05 } }), { send: .12, db: -24 }, brush(2600)),
    tap: add(new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: .002, decay: .09, sustain: 0, release: .03 } }), { pan: -.05, send: .15, db: -22 }, brush(3800)),
    ride: add(new T.MetalSynth({ harmonicity: 5.1, modulationIndex: 24, resonance: 5200, octaves: 1.3,
      envelope: { attack: .001, decay: .7, release: .3 } }), { pan: .25, send: .2, db: -31 }),
    hat: add(new T.MetalSynth({ harmonicity: 5.1, modulationIndex: 32, resonance: 3800, octaves: 1,
      envelope: { attack: .001, decay: .05, release: .02 } }), { pan: .2, send: .05, db: -31 }),
    kick: add(new T.MembraneSynth({ pitchDecay: .03, octaves: 4, envelope: { attack: .002, decay: .25, sustain: 0, release: .1 } }), { send: 0, db: -19 }),
  };
  return { b, parts };
}

// ---------- effetti: voci proprie, ognuna con il suo filtro per gli sweep ----------
function fx(T, add) {
  const noiseV = (type, ftype, att, dec, db, q = 1) => {
    const n = new T.NoiseSynth({ noise: { type }, envelope: { attack: att, decay: dec, sustain: 0, release: .02 } });
    const f = new T.Filter(1000, ftype);
    f.Q.value = q;
    n.connect(f);
    add(f, n, db);
    return { n, f };
  };
  const tone = (type, db, o = {}) => add(null, new T.Synth({ oscillator: { type }, envelope: { attack: .005, decay: .1, sustain: .8, release: .05, ...o } }), db);
  return {
    swoosh: noiseV('pink', 'bandpass', .25, .3, -8, 2),
    flipN: noiseV('white', 'bandpass', .03, .1, -16),
    tick: noiseV('white', 'highpass', .002, .016, -16),
    claps: [0, 1, 2].map(() => noiseV('white', 'bandpass', .002, .03, -12, 2)),
    roll: noiseV('white', 'bandpass', .002, .04, -14, 1.5),
    clonk: noiseV('white', 'bandpass', .002, .05, -8, 3),
    crashN: noiseV('white', 'highpass', .005, 1.1, -14),
    crash: add(null, new T.MetalSynth({ harmonicity: 5.1, modulationIndex: 40, resonance: 6500, octaves: 1.6, envelope: { attack: .002, decay: 1.3, release: .6 } }), -24),
    timp: add(null, new T.MembraneSynth({ pitchDecay: .18, octaves: 1.4, envelope: { attack: .003, decay: .5, sustain: 0, release: .3 } }), -6),
    thud: add(null, new T.MembraneSynth({ pitchDecay: .08, octaves: 2.5, envelope: { attack: .002, decay: .22, sustain: 0, release: .1 } }), -4),
    pop: tone('sine', -12, { decay: .05, sustain: 0 }),
    boing: tone('triangle', -11),
    voice: add(null, new T.MonoSynth({ oscillator: { type: 'square' }, filter: { type: 'lowpass', Q: 2 }, filterEnvelope: { baseFrequency: 1100, octaves: 0 },
      envelope: { attack: .008, decay: .05, sustain: .6, release: .02 } }), -22),
    iris: tone('sine', -15),
    hum: tone('sine', -24, { attack: .05, release: .3 }),
  };
}

const sweep = (p, t, a, b, d) => { p.setValueAtTime(a, t); p.exponentialRampToValueAtTime(b, t + d); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function sfx(T, x, b, kind, t, c) {
  const noise = (v, d, f0, f1, vel = 1) => { sweep(v.f.frequency, t, f0, f1, d); v.n.triggerAttackRelease(d, t, vel); };
  const glide = (s, f, to, d, vel = 1) => { s.triggerAttackRelease(f, d, t, vel); s.frequency.exponentialRampToValueAtTime(to, t + d); };
  const crash = (vel = 1) => { x.crash.triggerAttackRelease(300, 1.2, t, vel); x.crashN.f.frequency.setValueAtTime(6000, t); x.crashN.n.triggerAttackRelease(1, t, vel); };
  const at = (dt, fn) => fn(t + dt);
  switch (kind) {
    case 'swoosh': return noise(x.swoosh, .5, 300, 4000);
    case 'pop': return glide(x.pop, 900, 380, .06);
    case 'boing': {
      x.boing.triggerAttackRelease(200, .45, t);
      const curve = Array.from({ length: 24 }, (_, i) => { const k = i / 23; return 200 + 500 * Math.min(1, k * 3) + 60 * Math.sin(k * 45) * (1 - k); });
      return x.boing.frequency.setValueCurveAtTime(curve, t, .45);
    }
    case 'thud': return x.thud.triggerAttackRelease(65, .2, t);
    case 'cymbal': return crash();
    case 'mumble': // Biscotto parla: sillabe brevi a altezza variabile
      for (let k = 0; k < c.dur; k += .085 + Math.random() * .025) {
        if (Math.random() < 1 / 6) continue;
        const f = 260 + Math.random() * 160;
        x.voice.triggerAttackRelease(f, .065, t + k, .8);
        x.voice.frequency.exponentialRampToValueAtTime(f * (.9 + Math.random() * .25), t + k + .065);
      }
      return;
    case 'flip': noise(x.tick, .02, 2500, 3000); return at(0, (u) => { sweep(x.flipN.f.frequency, u, 1000, 3000, .12); x.flipN.n.triggerAttackRelease(.12, u, .6); });
    case 'count': {
      x.timp.triggerAttackRelease(110, .4, t);
      b.brass.triggerAttackRelease(hz({ 3: 60, 2: 64, 1: 67 }[c.n] ?? 60), .35, t, .9);
      if (c.n === 1) for (let i = 0; i < 14; i++) at(.05 + i * .05, (u) => { x.roll.f.frequency.setValueAtTime(2200, u); x.roll.n.triggerAttackRelease(.04, u, .2 + .8 * (i / 13)); });
      return;
    }
    case 'go': {
      crash();
      [65, 69, 72].forEach((m, i) => b.brass.triggerAttackRelease(hz(m), .12, t + i * .1, .8));
      b.brass.triggerAttackRelease([53, 65, 69, 72, 77].map(hz), .9, t + .3, .75);
      return x.timp.triggerAttackRelease(87, .6, t + .3);
    }
    case 'iris': { // l'iride si apre: fischio che scende, con vibrato
      x.iris.triggerAttackRelease(1800, .5, t);
      const curve = Array.from({ length: 32 }, (_, i) => 1800 * (500 / 1800) ** (i / 31) * (1 + .015 * Math.sin(i * 1.1)));
      return x.iris.frequency.setValueCurveAtTime(curve, t, .5);
    }
    case 'projector': // scatti di pellicola che rallentano e si spengono
      for (let i = 0; i < 22; i++) at(i * .042, (u) => { x.tick.f.frequency.setValueAtTime(2500, u); x.tick.n.triggerAttackRelease(.018, u, 1 - i / 26); });
      return;
    case 'applause': { // tante mani, sempre più rade
      const hits = Array.from({ length: 90 }, () => Math.random()).sort((p, q) => p - q);
      return hits.forEach((k, i) => at(k * 1.8, (u) => {
        const v = x.claps[i % 3];
        v.f.frequency.setValueAtTime(1200 + Math.random() * 2600, u);
        v.n.triggerAttackRelease(.03, u, .25 + .75 * (1 - k) ** 1.5);
      }));
    }
    case 'spot': // l'interruttore dell'occhio di bue e il ronzio della lampada
      noise(x.clonk, .05, 900, 600);
      return x.hum.triggerAttackRelease(60, .8, t, .7);
    // tutorial: il dito tocca, la risposta è giusta o sbagliata, i punti cadono
    case 'tap': return noise(x.clonk, .03, 1900, 1500, .7);
    case 'type': return noise(x.tick, .015, 3200, 2800, .5);
    case 'ding': return b.piano.triggerAttackRelease([hz(84), hz(91)], .4, t, .7);
    case 'coin': return [88, 93].forEach((m, i) => at(i * .07, (u) => x.pop.triggerAttackRelease(hz(m), .05, u, .8)));
    case 'buzz': // trombone che scende: wa-wa-waaa
      return [58, 57, 56, 55].forEach((m, i) => b.brass.triggerAttackRelease(hz(m - 12), i < 3 ? .16 : .5, t + i * .19, .6));
    case 'roll': { // rullo di tamburi sempre più forte
      const n = Math.round(c.dur / .035);
      for (let i = 0; i < n; i++) at(i * .035, (u) => { x.roll.f.frequency.setValueAtTime(2000, u); x.roll.n.triggerAttackRelease(.04, u, .2 + .8 * (i / n)); });
    }
  }
}

// ---------- musica: 8 accordi di 2 tempi per frase (F D7 Gm C7 F Bb C7 F) ----------
const F = { b: [41, 45], s: [60, 65, 69] }, D7 = { b: [38, 42], s: [60, 66, 69] }, Gm = { b: [43, 46], s: [62, 67, 70] };
const C7 = { b: [36, 43], s: [58, 64, 67] }, Bb = { b: [46, 50], s: [62, 65, 70] };
const CH = [F, D7, Gm, C7, F, Bb, C7, F];
// Melodia [ottavo, nota midi, durata in ottavi]; A = frase base, B = finale variato
const MA = [[0, 72, 1], [1, 76, 1], [2, 77, 2], [4, 74, 1], [5, 72, 1], [6, 69, 2], [8, 70, 1], [9, 74, 1], [10, 79, 2], [12, 76, 1], [13, 72, 1], [14, 70, 2]];
const MEND_A = [[16, 69, 1], [17, 72, 1], [18, 77, 2], [20, 74, 1], [21, 70, 1], [22, 74, 2], [24, 72, 1], [25, 70, 1], [26, 69, 1], [27, 67, 1], [28, 69, 2], [30, 65, 2]];
const MEND_B = [[16, 77, 1], [17, 76, 1], [18, 77, 1], [19, 81, 1], [20, 79, 2], [22, 77, 2], [24, 76, 1], [25, 74, 1], [26, 72, 1], [27, 70, 1], [28, 72, 4]];

const B = .4 * SLOW; // un movimento (150 bpm ÷ SLOW)
const et = (e) => (e >> 1) * B + (e % 2 ? (B * 2) / 3 : 0); // inizio dell'ottavo e, swing 2:1
const chordAt = (e) => CH[(e % 32) >> 2];

// contrabbasso "a passeggio": fondamentale, poi una nota di passaggio verso l'accordo dopo
function walk(e) {
  const ch = chordAt(e), beat = e >> 1;
  if (beat % 2 === 0) return ch.b[0];
  const next = chordAt(e + 2).b[0];
  return next === ch.b[0] ? ch.b[1] : next + (next > ch.b[0] ? -1 : 1);
}

function music(b, cue, from, now, push) {
  const L = cue.until - cue.t, lead = cue.lead ?? L; // lead: melodia e ottoni solo all'inizio (tutorial), poi tappeto ritmico
  // pianifica solo ciò che cade dopo `from` e prima della fine
  const at = (e, len, fn) => {
    const rel = et(e);
    if (cue.t + rel < from || rel >= L - .05) return;
    const t = cue.t + rel - from + now, d = Math.min(et(e + len) - rel - .03, L - .04 - rel);
    push(t, () => fn(t, d));
  };
  for (let e = 0; et(e) < L; e++) {
    const ch = chordAt(e), beat = e >> 1, back = beat % 2; // back: 2 e 4
    if (et(e) >= lead) { // dopo il jingle: tappeto leggero di spazzole e contrabbasso (meno note = meno lavoro sui PC lenti)
      if (!(e % 2)) {
        at(e, 2, (t) => (back ? b.tap.triggerAttackRelease(.09, t, .6) : b.sweep.triggerAttackRelease(.3, t, .55)));
        at(e, 2, (t, d) => b.bass.triggerAttackRelease(hz(walk(e)), d * .9, t, .8));
      }
      continue;
    }
    // spazzole: strofinata sull'1 e sul 3, colpetto sul 2 e sul 4, ghost note sugli "e" in swing
    if (e % 2) { at(e, 1, (t) => b.tap.triggerAttackRelease(.05, t, .25)); if (beat % 2) at(e, 1, (t) => b.ride.triggerAttackRelease(400, .5, t, .45)); continue; }
    at(e, 2, (t) => (back ? b.tap.triggerAttackRelease(.09, t, .85) : b.sweep.triggerAttackRelease(.3, t, .8)));
    at(e, 1, (t) => { b.ride.triggerAttackRelease(400, .7, t, back ? .7 : .55); b.kick.triggerAttackRelease(33, .2, t, .35); });
    if (back) at(e, 1, (t) => b.hat.triggerAttackRelease(300, .05, t, .6));
    // contrabbasso su ogni movimento
    at(e, 2, (t, d) => { b.bass.triggerAttackRelease(hz(walk(e)), d * .9, t, .9); b.snap.triggerAttackRelease(hz(walk(e) + 12), d, t); });
    // pianoforte: ottava bassa sull'1 e sul 3, accordo sul 2 e sul 4
    at(e, 1, (t) => b.piano.triggerAttackRelease(back ? ch.s.map(hz) : [hz(ch.b[0] + 12), hz(ch.b[0] + 24)], .25, t, back ? .55 : .5));
    // sax: l'accordo tenuto per i due tempi
    if (!back && e % 4 === 0) at(e, 4, (t, d) => b.sax.triggerAttackRelease(ch.s.map((m) => hz(m - 12)), d, t, .5));
  }
  // ottoni: stacco in anticipo sull'"e" del 4 (8 ottavi)
  for (let e = 7; et(e) < Math.min(L, lead); e += 8) at(e, 1, (t, d) => b.brass.triggerAttackRelease(chordAt(e + 1).s.map(hz), d, t, .7));
  for (let p = 0; et(p * 32) < L; p++) {
    for (const [e, m, n] of [...MA, ...(p % 2 ? MEND_B : MEND_A)]) {
      if (et(p * 32 + e) < lead) at(p * 32 + e, n, (t, d) => b.lead.triggerAttackRelease(hz(m), d, t, n > 1 ? .85 : .7));
    }
  }
  // bottone finale: accordo di Fa e poi silenzio
  if (cue.until >= from) {
    const t = cue.until - from + now;
    push(t, () => {
      b.brass.triggerAttackRelease([53, 65, 69, 72].map(hz), .45, t, .85);
      b.bass.triggerAttackRelease(hz(41), .45, t);
      b.kick.triggerAttackRelease(33, .2, t, .7);
    });
  }
}

// ---------- riproduzione ----------
// keep: la band non si butta, diventa quella pronta per il prossimo avvio (tutorial dopo la sigla)
export function stopSigla(keep) {
  token++;
  if (!run) return;
  const r = run, { ctx, out, rev, parts, timer } = r, T = globalThis.Tone;
  run = null;
  ctx.clearInterval(timer);
  for (const g of [out, rev]) { g.gain.cancelScheduledValues(T.immediate()); g.gain.rampTo(0, .08); }
  // si tiene solo una band senza note già programmate (es. sigla saltata a metà: suonerebbero sopra al tutorial)
  if (keep && !spare && !(r.last > T.immediate())) { spare = r; return; }
  setTimeout(() => [...parts, out, rev].forEach((n) => n.dispose()), 200);
}

// Strumenti pronti in anticipo: crearli all'avvio bloccava lo schermo quasi un secondo
function makeRun(T) {
  const { comp, reverb } = master(T);
  const out = new T.Gain(0).connect(comp), rev = new T.Gain(0).connect(reverb);
  const { b, parts } = band(T, out, rev);
  const addFx = (head, src, db) => { if ('volume' in src) src.volume.value = db; (head ?? src).connect(out); parts.push(src, ...(head ? [head] : [])); return src; };
  return { ctx: T.getContext(), out, rev, parts, b, x: fx(T, addFx), timer: 0 };
}
let spare = null; // band pronta per la prossima sigla

// Solo host, in sala d'attesa (sigla.js): scarica Tone.js e accorda la band prima che la sigla parta
export function prepareSigla() {
  if (run) return;
  loadTone().then((T) => {
    if (run || spare?.ctx === T.getContext()) return;
    spare = makeRun(T);
    // ogni strumento suona una volta a volume zero: voci e rumori si creano ora, non durante la sigla
    const t = T.immediate() + .05, chord = [220, 277, 330, 392, 440, 523];
    for (const n of spare.parts) {
      if (n instanceof T.NoiseSynth) n.triggerAttackRelease(.05, t);
      else if (n instanceof T.PolySynth) n.triggerAttackRelease(chord, .05, t);
      else if (n.triggerAttackRelease) n.triggerAttackRelease(220, .05, t);
    }
  }, (err) => console.warn(err.message));
}

// Avvio: cue in secondi reali dalla partenza della sigla; `from` = secondi già passati.
// Restituisce una promessa (Tone.js può essere ancora in caricamento): il ritardo viene recuperato.
export async function playSigla(cues, from = 0) {
  const vol = Number(globalThis.document?.getElementById('volume')?.value ?? 70) / 100;
  if (!(vol > 0)) return;
  stopSigla();
  const my = token, t0 = performance.now();
  let T;
  try { T = await loadTone(); } catch (err) { console.warn(err.message); return; }
  // senza band pronta (es. host che ricarica a metà sigla) aspetto il riverbero: è asincrono, non blocca lo schermo
  if (spare?.ctx !== T.getContext()) await master(T).reverb.ready;
  if (my !== token) return; // fermata mentre caricava
  T.getContext().resume();
  const r = spare?.ctx === T.getContext() ? spare : makeRun(T);
  spare = null;
  for (const g of [r.out, r.rev]) g.gain.value = vol * 2; // +6 dB: il limitatore tiene i picchi
  run = r;
  const { b, x } = r;
  const late = from + (performance.now() - t0) / 1000, now = T.immediate() + .1;
  // le ~3000 note si preparano a blocchi poco prima di suonare: tutte insieme bloccavano lo schermo per secondi
  const queue = [], push = (t, fn) => queue.push([t, fn]);
  for (const c of cues) {
    if (c.kind === 'music') { if (late < c.until) music(b, c, late, now, push); }
    else if (c.t >= late) push(c.t - late + now, () => sfx(T, x, b, c.kind, c.t - late + now, c));
  }
  queue.sort((p, q) => p[0] - q[0]);
  let i = 0;
  const pump = (until, max = Infinity) => {
    const skip = T.immediate(); // una nota già passata (scheda in pausa, blocco) si salta, non si accavalla
    for (let n = 0; i < queue.length && queue[i][0] < until && n < max; i++) if (queue[i][0] >= skip) { queue[i][1](); r.last = queue[i][0]; n++; }
  };
  if (T.getContext().isOffline) return pump(Infinity); // registrazione di prova: tutto subito
  // poche note per volta (al massimo 40 ogni 100 ms) con 1 s di anticipo: niente picchi che fanno scattare
  // l'animazione e niente buchi se il telefono/TV è lento. L'orologio di Tone gira in un worker: non rallenta
  // come setInterval quando la pagina è occupata o in secondo piano
  pump(T.immediate() + .4);
  run.timer = r.ctx.setInterval(() => pump(T.immediate() + 1, 40), .1);
}
