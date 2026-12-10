// Colonna sonora della sigla "Bisquiz": swing anni '30 sintetizzato con WebAudio, nessun file audio.
let ac = null, comp = null, buf = null; // contesto unico, compressore, rumore bianco
let out = null, nodes = []; // volume e nodi della riproduzione in corso

const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

function ctx() {
  if (!ac) {
    try {
      const C = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!C) return null;
      const c = new C(), k = c.createDynamicsCompressor();
      k.threshold.value = -14; k.ratio.value = 3;
      k.connect(c.destination);
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ac = c; comp = k; buf = b;
    } catch { return null; }
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}

// Inviluppo: salita rapida, discesa esponenziale
function env(g, t, d, v, att) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(att, d / 2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
}

// Nota: o.to (glissando), o.curve (frequenze), o.lp (passa-basso), o.vib (vibrato), o.att
function tone(type, f, t, d, v, o = {}) {
  const s = ac.createOscillator(), g = ac.createGain();
  s.type = type;
  if (o.curve) s.frequency.setValueCurveAtTime(o.curve, t, d);
  else s.frequency.setValueAtTime(f, t);
  if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
  let end = s;
  if (o.lp) {
    const l = ac.createBiquadFilter();
    l.type = "lowpass"; l.frequency.value = o.lp;
    s.connect(l); end = l;
  }
  if (o.vib) {
    const l = ac.createOscillator(), lg = ac.createGain();
    l.frequency.value = 5.5; lg.gain.value = 18;
    l.connect(lg).connect(s.detune); l.start(t); l.stop(t + d + 0.05);
    nodes.push(l);
  }
  env(g, t, d, v, o.att ?? 0.005);
  end.connect(g).connect(out);
  s.start(t); s.stop(t + d + 0.03); nodes.push(s);
}

// Rumore filtrato con sweep di frequenza f0 -> f1
function noise(t, d, type, f0, f1, v, att = 0.01, q = 1) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + d);
  env(g, t, d, v, att);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); nodes.push(s);
}

const brass = (m, t, d, v) => tone("sawtooth", mtof(m), t, d, v, { lp: 2200, att: 0.015 });
const cymbal = (t, d = 1.2) => { noise(t, d, "highpass", 6000, 6500, 0.3, 0.005); noise(t, d * 0.8, "bandpass", 9000, 7000, 0.15, 0.005, 0.7); };
const timpani = (t) => tone("sine", 110, t, 0.28, 0.55, { to: 68 });

// Effetti: ognuno riceve il tempo assoluto del contesto
const SFX = {
  swoosh: (t) => noise(t, 0.5, "bandpass", 300, 4000, 0.35, 0.25, 2),
  pop: (t) => tone("sine", 900, t, 0.06, 0.3, { to: 380 }),
  boing: (t) => {
    const c = new Float32Array(24).map((_, i) => { const x = i / 23; return 200 + 500 * Math.min(1, x * 3) + 60 * Math.sin(x * 45) * (1 - x); });
    tone("triangle", 0, t, 0.45, 0.35, { curve: c });
  },
  thud: (t) => tone("sine", 120, t, 0.2, 0.55, { to: 50 }),
  cymbal: (t) => cymbal(t),
  mumble: (t, c) => {
    for (let x = 0; x < c.dur;) {
      if (Math.random() > 1 / 6) {
        const f = 260 + Math.random() * 160;
        tone("square", f, t + x, 0.07, 0.1, { to: f * (0.9 + Math.random() * 0.25), lp: 1100 });
      }
      x += 0.085 + Math.random() * 0.025;
    }
  },
  flip: (t) => { noise(t, 0.02, "highpass", 2500, 3000, 0.3, 0.002); noise(t, 0.12, "bandpass", 1000, 3000, 0.15, 0.04); },
  count: (t, c) => {
    timpani(t);
    brass({ 3: 60, 2: 64, 1: 67 }[c.n] ?? 60, t, 0.35, 0.2);
    if (c.n === 1) for (let i = 0; i < 14; i++) noise(t + 0.05 + i * 0.05, 0.04, "bandpass", 2000, 2500, 0.05 + 0.25 * (i / 13));
  },
  go: (t) => {
    cymbal(t);
    [65, 69, 72].forEach((m, i) => brass(m, t + i * 0.1, 0.12, 0.14));
    [53, 65, 69, 72, 77].forEach((m) => brass(m, t + 0.3, 0.9, 0.1));
  },
  iris: (t) => tone("sine", 1800, t, 0.5, 0.2, { to: 500, vib: true }),
  // il proiettore parte: scatti di pellicola che rallentano e si spengono
  projector: (t) => { for (let i = 0; i < 22; i++) noise(t + i * 0.042, 0.018, "highpass", 2500, 2500, 0.14 * (1 - i / 26), 0.002); },
  // applauso: tanti battiti di mani brevi, sparsi e sempre più radi
  applause: (t) => {
    for (let i = 0; i < 90; i++) {
      const x = Math.random();
      noise(t + x * 1.8, 0.03, "bandpass", 1200 + Math.random() * 2600, 1500 + Math.random() * 2000, 0.09 * (1 - x) ** 1.5, 0.002, 2);
    }
  },
  // occhio di bue: il "clonk" dell'interruttore e il ronzio della lampada
  spot: (t) => { noise(t, 0.05, "bandpass", 900, 600, 0.35, 0.002, 3); tone("sine", 60, t, 0.8, 0.06); },
  // rullo di tamburi sempre più forte
  roll: (t, c) => {
    const n = Math.round(c.dur / 0.035);
    for (let i = 0; i < n; i++) noise(t + i * 0.035, 0.04, "bandpass", 1800, 2200, 0.04 + 0.16 * (i / n), 0.002);
  },
};

// Sedi dei 4 battuti: accordi di 2 tempi, 8 per frase (F D7 Gm C7 F Bb C7 F)
const F = { b: [41, 45], s: [60, 65, 69] }, D7 = { b: [38, 42], s: [60, 66, 69] }, Gm = { b: [43, 46], s: [62, 67, 70] };
const C7 = { b: [36, 43], s: [58, 64, 67] }, Bb = { b: [46, 50], s: [62, 65, 70] };
const CH = [F, D7, Gm, C7, F, Bb, C7, F];
// Melodia [ottavo, nota midi, durata in ottavi]; A = frase base, B = finale variato
const MA = [[0, 72, 1], [1, 76, 1], [2, 77, 2], [4, 74, 1], [5, 72, 1], [6, 69, 2], [8, 70, 1], [9, 74, 1], [10, 79, 2], [12, 76, 1], [13, 72, 1], [14, 70, 2]];
const MEND_A = [[16, 69, 1], [17, 72, 1], [18, 77, 2], [20, 74, 1], [21, 70, 1], [22, 74, 2], [24, 72, 1], [25, 70, 1], [26, 69, 1], [27, 67, 1], [28, 69, 2], [30, 65, 2]];
const MEND_B = [[16, 77, 1], [17, 76, 1], [18, 77, 1], [19, 81, 1], [20, 79, 2], [22, 77, 2], [24, 76, 1], [25, 74, 1], [26, 72, 1], [27, 70, 1], [28, 72, 4]];

export const SLOW = 1.18; // la sigla dura il 18% in più: musica più lenta, rumori spostati (sigla.js)
const B = 0.4 * SLOW; // un movimento (150 bpm ÷ SLOW)
// Tempo (s) dall'inizio dell'ottavo e, con swing 2:1
const et = (e) => (e >> 1) * B + (e % 2 ? (B * 2) / 3 : 0);

function music(cue, from, now) {
  const L = cue.until - cue.t;
  // pianifica solo ciò che cade dopo `from` e prima della fine
  const at = (e, len, fn) => {
    const rel = et(e);
    if (cue.t + rel >= from && rel < L - 0.05) fn(cue.t + rel - from + now, Math.min(et(e + len) - rel - 0.03, L - 0.04 - rel));
  };
  for (let e = 0; et(e) < L; e++) {
    const ch = CH[(e % 32) >> 2], beat = e >> 1;
    at(e, 1, (t) => noise(t, 0.04, "highpass", 7000, 7000, e % 2 ? 0.05 : 0.03));
    if (e % 2) continue;
    at(e, 2, (t, d) => tone("triangle", mtof(ch.b[beat % 2]), t, d, 0.16));
    if (beat % 2 === 0) {
      at(e, 1, (t) => { tone("sine", 110, t, 0.12, 0.18, { to: 45 }); tone("square", mtof(ch.b[0] + 12), t, 0.09, 0.05, { lp: 2500 }); });
    } else {
      at(e, 1, (t) => ch.s.forEach((m) => { tone("square", mtof(m), t, 0.09, 0.028, { lp: 2500 }); tone("triangle", mtof(m), t, 0.09, 0.05); }));
    }
  }
  for (let e = 7; et(e) < L; e += 8) at(e, 1, (t, d) => CH[((e % 32) >> 2)].s.forEach((m) => brass(m, t, d, 0.05)));
  for (let p = 0; et(p * 32) < L; p++) {
    for (const [e, m, n] of [...MA, ...(p % 2 ? MEND_B : MEND_A)]) {
      at(p * 32 + e, n, (t, d) => tone("sawtooth", mtof(m), t, d, 0.07, { lp: 1800, vib: true, att: 0.02 }));
    }
  }
  // bottone finale: accordo di Fa e poi silenzio
  if (cue.until >= from) {
    const t = cue.until - from + now;
    [53, 65, 69, 72].forEach((m) => brass(m, t, 0.45, 0.09));
    tone("triangle", mtof(41), t, 0.45, 0.2);
    tone("sine", 110, t, 0.12, 0.25, { to: 45 });
  }
}

export function stopSigla() {
  if (!out) return;
  const o = out, n = nodes, t = ac.currentTime;
  out = null; nodes = [];
  o.gain.cancelScheduledValues(t);
  o.gain.setValueAtTime(o.gain.value, t);
  o.gain.linearRampToValueAtTime(0, t + 0.08);
  setTimeout(() => { n.forEach((x) => { try { x.stop(); } catch { /* già fermo */ } }); o.disconnect(); }, 120);
}

export function playSigla(cues, from = 0) {
  const vol = Number(globalThis.document?.getElementById("volume")?.value ?? 70) / 100;
  if (!(vol > 0) || !ctx()) return;
  stopSigla();
  out = ac.createGain(); out.gain.value = vol; out.connect(comp);
  const now = ac.currentTime + 0.06;
  for (const c of cues) {
    if (c.kind === "music") { if (from < c.until) music(c, from, now); }
    else if (c.t >= from && SFX[c.kind]) SFX[c.kind](c.t - from + now, c);
  }
}
