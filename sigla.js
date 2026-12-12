// Sigla "Bisquiz": Biscotto apre lo show prima della manche 1, stile cartoon anni '30.
// app.js chiama window.goSigla a ogni aggiornamento. Il tempo parte da room.sigla_at (orologio del server),
// così TV e telefoni vanno insieme e un ricaricamento riprende dal punto giusto. Audio solo sull'host.
import { createSprite } from './mascot.js';
import { BQ_MOTION, h, reduce, vibrateIfActive } from './round-kit.js';
import { playSigla, prepareSigla, stopSigla, SLOW } from './sigla-audio.js';

// durata in tempo-timeline (a schermo × SLOW): cresce con il numero di manche, una carta ogni .8
// (+.8 perché la prima e l'ultima carta durano 1,2)
const endOf = (n) => 23.8 + n * .8;
export const siglaSeconds = (n) => endOf(n) * SLOW; // durata a schermo: il tutorial della manche 1 parte qui
const st = { key: '', root: null, tl: null, raf: 0, t0: 0, drawn: -1, sprite: null, poses: [], talks: [], counts: [] };

// ---------- scena ----------
function build(manche, isHost, onSkip) {
  const root = h('div', 'sg');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Sigla di Bisquiz');
  const cam = h('div', 'sg-cam');
  const logo = h('h1', 'sg-logo');
  logo.setAttribute('aria-label', 'Bisquiz');
  for (const ch of 'Bisquiz') logo.append(h('span', 'sg-letter', ch));
  const host = h('div', 'sg-host');
  st.sprite = createSprite('biscotto');
  st.sprite.canvas.setAttribute('aria-hidden', 'true');
  host.append(h('span', 'sg-shadow'), st.sprite.canvas, h('span', 'sg-puff'));
  const cards = manche.map((m, i) => {
    const c = h('div', 'sg-card');
    const inner = h('div', 'sg-card-in');
    const face = h('div', 'sg-card-face');
    const img = h('img');
    img.src = `/assets/interface/${m.icon}.svg`;
    img.alt = '';
    face.append(h('b', 'sg-card-num', String(i + 1)), img);
    inner.append(h('div', 'sg-card-back'), face);
    c.append(inner);
    return c;
  });
  const banners = manche.map((m, i) => h('p', 'sg-banner', `${i + 1}. ${m.name}`));
  const count = [3, 2, 1].map(n => h('b', 'sg-num', String(n)));
  // conto alla rovescia da pellicola: disco con mirino e spicchio che gira
  const leader = h('div', 'sg-leader');
  leader.append(h('span', 'sg-sweep'), ...count);
  // effetti: luce di scena, onda e stelline del logo, briciole del decollo
  const spot = h('div', 'sg-spot');
  const pop = h('div', 'sg-pop');
  pop.append(h('span', 'sg-ring'), ...Array.from({ length: 8 }, () => h('span', 'sg-star')));
  const crumbs = h('div', 'sg-crumbs');
  crumbs.append(...Array.from({ length: 26 }, () => h('i')));
  cam.append(h('div', 'sg-paper'), h('div', 'sg-floor'), spot, logo, pop, ...cards, crumbs, host, ...banners, leader,
    h('div', 'sg-curtain sg-left'), h('div', 'sg-curtain sg-right'), h('div', 'sg-valance'));
  const say = h('div', 'sg-say');
  say.setAttribute('aria-live', 'polite');
  const flash = h('div', 'sg-flash');
  root.append(cam, say, h('div', 'sg-film'), flash, h('div', 'sg-iris'));
  if (isHost) {
    const skip = h('button', 'sg-skip', 'Salta sigla');
    skip.type = 'button';
    skip.addEventListener('click', onSkip);
    root.append(skip);
  }
  document.body.append(root);
  return { root, cam, logo, host, cards, banners, count, say, leader, spot, pop, crumbs, flash };
}

// Una battuta = un elemento con le parole in span: si anima con la timeline, quindi regge i salti di tempo.
// Una parola con * davanti è la parola chiave: evidenziata a miele e con un colpetto quando compare.
function line(d, text, shout) {
  const p = h('p', shout ? 'sg-line sg-shout' : 'sg-line');
  for (const w of text.split(' ')) {
    const key = w.startsWith('*');
    p.append(h('span', key ? 'sg-word sg-key' : 'sg-word', key ? w.slice(1) : w), ' ');
  }
  d.say.append(p);
  return p;
}

function talk(tl, d, t, text, dur, cue, shout) {
  const p = line(d, text, shout), words = [...p.querySelectorAll('.sg-word')];
  const each = Math.min(.12, dur * .6 / words.length);
  tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, t)
    .fromTo(words, { y: '0.5em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .22, ease: 'back.out(3)', stagger: each }, t)
    .to(p, { autoAlpha: 0, duration: .15 }, t + dur);
  words.forEach((w, i) => w.classList.contains('sg-key') &&
    tl.to(w, { scale: 1.22, rotation: -3, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out' }, t + i * each + .2));
  st.talks.push([t, t + dur * .85]);
  cue(t, 'mumble', { dur: dur * .85 });
}

// ---------- regia ----------
// Impatto del logo: le lettere si schiacciano, parte un'onda d'urto e otto stelline schizzano via.
function logoHit(tl, d, cue, L, t) {
  const R = Math.min(L.W * .46, L.H * .32), stars = d.pop.querySelectorAll('.sg-star');
  const ang = i => (i / stars.length) * Math.PI * 2 + .3;
  tl.to(d.logo.children, { scaleY: .78, scaleX: 1.14, transformOrigin: '50% 100%', duration: .06, ease: 'power2.out' }, t)
    .to(d.logo.children, { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1.1, .35)', stagger: { each: .03, from: 'center' } }, t + .06)
    .fromTo(d.pop.firstChild, { scale: .2, autoAlpha: 1 }, { scale: 2.4, autoAlpha: 0, duration: .6, ease: 'power3.out', immediateRender: false }, t)
    .fromTo(stars, { x: 0, y: 0, scale: 0, rotation: 0, autoAlpha: 1 },
      { x: i => Math.cos(ang(i)) * R, y: i => Math.sin(ang(i)) * R * .55, scale: i => (i % 3 ? .8 : 1.3), rotation: 220,
        duration: .6, ease: 'power3.out', immediateRender: false }, t)
    .to(stars, { scale: 0, duration: .25, ease: 'power2.in', stagger: { each: .03, from: 'random' } }, t + .5)
    .to(d.cam, { keyframes: { y: [10, -6, 3, 0] }, duration: .22, ease: 'none' }, t);
  cue(t, 'thud'); cue(t, 'applause');
}

function scene1(tl, d, cue, L) {
  // il proiettore si accende: l'iride si apre su un sipario ancora chiuso
  tl.fromTo(d.cam, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, ease: 'steps(5)' }, 0)
    .fromTo(d.root.querySelector('.sg-iris'), { '--r': '0vmax' }, { '--r': '120vmax', duration: .8, ease: 'power2.in' }, 0);
  cue(0, 'projector');
  tl.to('.sg-left', { xPercent: -88, scaleX: .35, duration: 1.1, ease: 'back.inOut(1.4)' }, .4)
    .to('.sg-right', { xPercent: 88, scaleX: .35, duration: 1.1, ease: 'back.inOut(1.4)' }, .4);
  cue(.4, 'swoosh');
  // le lettere cadono sempre più fitte (non a metronomo) e l'ultima fa il botto
  const letters = d.logo.children, n = letters.length, gap = gsap.parseEase('power2.out');
  tl.fromTo(letters, { y: -L.H * .4, rotation: i => (i % 2 ? 14 : -10), autoAlpha: 0 },
    { y: 0, rotation: 0, autoAlpha: 1, duration: .5, ease: 'back.out(2.4)', stagger: { amount: .5, ease: 'power2.out' } }, 1);
  [...letters].forEach((_, i) => cue(1.25 + .5 * gap(i / (n - 1)), 'pop'));
  logoHit(tl, d, cue, L, 1.85);
  // salto d'ingresso da destra: in aria allungato, all'atterraggio schiacciato, poi si ricompone
  tl.fromTo(d.host, { x: L.W * .7, y: -L.H * .35, scaleX: .85, scaleY: 1.2 }, { x: 0, duration: .6, ease: 'power1.out' }, 2.4)
    .to(d.host, { y: -L.H * .5, duration: .3, ease: 'power2.out' }, 2.4)
    .to(d.host, { y: 0, duration: .3, ease: 'power2.in' }, 2.7)
    .to(d.host, { scaleX: 1.3, scaleY: .7, duration: .08, ease: 'power2.out' }, 3.0)
    .to(d.host, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1.1, .35)' }, 3.08)
    .fromTo(d.host.querySelector('.sg-puff'), { scale: .2, autoAlpha: .9 }, { scale: 1.6, autoAlpha: 0, duration: .5, ease: 'power2.out', immediateRender: false }, 3.0)
    .to(d.host, { scaleY: 1.07, duration: .18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.4);
  cue(2.4, 'boing'); cue(3.0, 'thud'); cue(3.05, 'cymbal');
  st.poses.push([0, 'idle'], [2.4, 'cheer'], [3.0, 'land'], [3.3, 'idle']);
  talk(tl, d, 3.6, 'Signore e signori… benvenuti a *Bisquiz!', 2.8, cue);
  // alla parola "Bisquiz" indica il logo, che risponde con un'onda
  st.poses.push([4.8, 'point'], [5.7, 'idle']);
  tl.to(letters, { y: -L.H * .025, duration: .14, yoyo: true, repeat: 1, ease: 'power1.out', stagger: .05 }, 4.9);
}

function scene2(tl, d, cue, L) {
  // la sala si abbassa: resta un occhio di bue su Biscotto (luce = chi conta adesso)
  tl.set(d.spot, { x: 0, y: L.spotY, scale: 5, autoAlpha: 0 }, 0)
    .to(d.spot, { autoAlpha: 1, duration: .5, ease: 'power2.out' }, 6.4);
  cue(6.4, 'spot');
  if (L.logoZoom) tl.to(d.logo, { ...L.logoZoom, duration: .9, ease: 'power2.inOut' }, 6.4);
  tl.to(d.cam, { scale: 1.3, y: -L.H * .08, duration: .9, ease: 'power2.inOut' }, 6.4)
    .to(d.host, { y: -L.H * .06, duration: .16, yoyo: true, repeat: 1, ease: 'power1.out' }, 6.5);
  st.poses.push([6.5, 'wave'], [8.8, 'bow'], [9.5, 'idle']);
  talk(tl, d, 6.6, 'Io sono *Biscotto, il vostro presentatore…', 2.8, cue);
  // inchino: scende, si schiaccia, risale con un rimbalzo
  tl.to(d.host, { y: L.H * .03, scaleY: .84, scaleX: 1.08, duration: .28, ease: 'power2.out' }, 8.8)
    .to(d.host, { y: 0, scaleY: 1, scaleX: 1, duration: .5, ease: 'back.out(3)' }, 9.25);
  talk(tl, d, 9.6, '…e oggi ho preparato qualcosa di *speciale!', 3.2, cue);
  st.poses.push([10.4, 'point'], [11.2, 'idle']);
  // la camera si allarga, il logo sale e lascia il palco al mazzo; la luce segue Biscotto
  tl.to(d.cam, { scale: 1, y: 0, duration: .8, ease: 'power3.inOut' }, 11.6)
    .to(d.logo, { y: L.logoY, scale: L.logoZoom ? .5 : .55, duration: .6, ease: 'power3.inOut' }, 11.6)
    .to(d.host, { x: L.hostX, scale: L.hostS, duration: .6, ease: 'power3.inOut' }, 11.7)
    .to(d.spot, { x: L.hostX, y: L.spotY + L.H * .04, scale: 4, duration: .6, ease: 'power3.inOut' }, 11.7);
  tl.fromTo(d.cards, { x: L.W * 1.2, y: L.deckY, rotation: i => (i % 3 - 1) * 4, scale: L.deckS },
    { x: (i) => L.deckX - i * 1.5, duration: .5, ease: 'back.out(1.6)', stagger: .02 }, 12.8);
}

function scene3(tl, d, cue, L) {
  const n = d.cards.length, t0 = 15.2;
  talk(tl, d, 12.8, `Ci aspettano *${n} manche!`, 2.0, cue);
  tl.to(d.spot, { x: L.heroX, y: L.heroY, scale: 3.6, duration: .5, ease: 'power3.inOut' }, t0 - .4);
  const react = ['point', 'cheer', 'wave', 'land'];
  let t = t0;
  d.cards.forEach((c, i) => {
    // prima e ultima carta: 3 battiti invece di 2, con un'entrata tutta loro
    const first = i === 0, last = i === n - 1 && n > 1, dt = first || last ? 1.2 : .8;
    const inner = c.firstChild, b = d.banners[i], flipAt = t + (last ? .5 : dt * .1);
    tl.set(c, { zIndex: 10 + i }, t)
      .to(c, { x: L.heroX, y: L.heroY, scale: 1, rotation: (i % 2 ? 4 : -4), duration: dt * .45, ease: 'power3.out' }, t)
      .fromTo(inner, { rotationY: first ? 540 : 180 },
        { rotationY: 0, duration: first ? .8 : last ? .3 : dt * .5, ease: first ? 'power3.out' : 'back.out(1.7)' }, flipAt)
      .fromTo(b, { autoAlpha: 0, y: 12, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .16, ease: 'back.out(3)' }, flipAt + dt * .2)
      .to(b, { autoAlpha: 0, duration: .1 }, t + dt * 1.15)
      .to(c, { x: L.fanX(i), y: L.fanY(i), scale: L.fanS, rotation: L.fanR(i), duration: dt * .7, ease: 'power2.inOut' }, t + dt * 1.1)
      .to(d.host, { y: -L.H * .03, rotation: i % 2 ? 5 : -5, duration: dt * .25, yoyo: true, repeat: 1, ease: 'power1.out' }, t + dt * .2);
    if (last) { // rullo di tamburi: la carta trema, poi si gira di colpo
      tl.to(c, { keyframes: { rotation: [-7, 6, -5, 4, -2, 0] }, duration: .4, ease: 'none' }, t + .1)
        .to(d.cam, { keyframes: { x: [9, -7, 4, 0] }, duration: .22, ease: 'none' }, flipAt + .05);
      cue(t, 'roll', { dur: .5 });
      cue(flipAt, 'cymbal');
    }
    cue(flipAt, first ? 'swoosh' : 'flip');
    st.poses.push([t + dt * .15, react[i % react.length]], [t + dt * .9, 'idle']);
    t += dt;
  });
  return t + 1.6; // ventaglio completo fermo un attimo
}

function scene4(tl, d, cue, L, t) {
  // silenzio: la musica si chiude, Biscotto torna al centro e guarda il pubblico
  tl.to([...d.cards, d.logo], { autoAlpha: 0, y: '-=30', duration: .4, ease: 'power2.in' }, t) // palco vuoto per il 3-2-1
    .to(d.host, { x: 0, scale: 1.08, rotation: 0, duration: .5, ease: 'power3.inOut' }, t)
    .to(d.cam, { scale: 1.12, duration: 1, ease: 'power2.inOut' }, t)
    .to(d.spot, { autoAlpha: 0, duration: .4 }, t);
  talk(tl, d, t + .25, 'Ci siamo?', 1.3, cue);
  st.poses.push([t, 'idle']);
  // conto alla rovescia da inizio pellicola: il disco cade giù, lo spicchio fa un giro per numero
  const sweep = d.leader.firstChild;
  tl.fromTo(d.leader, { autoAlpha: 1, y: -L.H * .7, rotation: -12 },
    { y: 0, rotation: 0, duration: .45, ease: 'back.out(1.6)', immediateRender: false }, t + 1.1);
  cue(t + 1.1, 'swoosh');
  const enter = [ // ogni numero entra a modo suo: cade, sbatte, gira
    { from: { y: -L.H * .3, scale: 1 }, ease: 'bounce.out', dur: .45 },
    { from: { scale: 3.2, autoAlpha: 0 }, ease: 'back.out(2.6)', dur: .32 },
    { from: { rotation: -200, scale: .2 }, ease: 'back.out(2)', dur: .38 },
  ];
  d.count.forEach((num, i) => {
    const at = t + 1.6 + i * .8, e = enter[i];
    tl.fromTo(num, { autoAlpha: 1, ...e.from }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: e.dur, ease: e.ease, immediateRender: false }, at)
      .fromTo(sweep, { '--a': '0deg' }, { '--a': '360deg', duration: .8, ease: 'none', immediateRender: false }, at)
      .to(d.cam, { keyframes: { x: [8, -7, 4, 0] }, duration: .24, ease: 'none' }, at + .05)
      .set(num, { autoAlpha: 0 }, at + .78); // stacco netto, come una pellicola
    cue(at, 'count', { n: 3 - i });
    st.counts.push(at);
    st.poses.push([at, 'count']);
  });
  tl.set(d.leader, { autoAlpha: 0 }, t + 4.0);
  return t + 4.0;
}

function scene5(tl, d, cue, L, t) {
  talk(tl, d, t, 'SI COMINCIA!', 1.0, cue, true);
  cue(t, 'go');
  st.poses.push([t, 'cheer']);
  // l'unico lampo bianco della sigla: è il momento "wow"
  tl.fromTo(d.flash, { autoAlpha: .9 }, { autoAlpha: 0, duration: .35, ease: 'power2.out', immediateRender: false }, t);
  // al decollo esplode una pioggia di briciole: ognuna con la sua strada e la sua altezza
  const rnd = gsap.utils.random, crumbs = d.crumbs.children;
  tl.fromTo(crumbs, { x: 0, y: 0, rotation: 0, autoAlpha: 1 },
    { x: () => rnd(-L.W * .5, L.W * .5), rotation: () => rnd(-540, 540), duration: 1.1, ease: 'power1.out', immediateRender: false }, t + .3)
    .fromTo(crumbs, { y: 0 }, { y: () => -rnd(L.H * .15, L.H * .5), duration: .4, ease: 'power2.out', immediateRender: false }, t + .3)
    .to(crumbs, { y: L.H * .4, duration: .7, ease: 'power2.in' }, t + .7);
  // carica (si schiaccia) e schizza fuori dall'alto
  tl.to(d.host, { scaleY: .72, scaleX: 1.2, duration: .16, ease: 'power2.out' }, t + .1)
    .to(d.host, { y: -L.H * 1.3, scaleY: 1.5, scaleX: .8, duration: .45, ease: 'power3.in' }, t + .28)
    .fromTo(d.host.querySelector('.sg-puff'), { scale: .2, autoAlpha: .9 }, { scale: 2, autoAlpha: 0, duration: .5, immediateRender: false }, t + .3);
  cue(t + .3, 'boing');
  // iride che si chiude sulla scena e si riapre sulla prima manche
  const iris = d.root.querySelector('.sg-iris');
  tl.fromTo(iris, { '--r': '120vmax' }, { '--r': '0vmax', duration: .55, ease: 'power2.in', immediateRender: false }, t + .75)
    .set([d.cam, d.say, '.sg-film'], { autoAlpha: 0 }, t + 1.32)
    .set(d.root, { backgroundColor: 'transparent' }, t + 1.32)
    .to(iris, { '--r': '120vmax', duration: .6, ease: 'power2.out' }, t + 1.4);
  cue(t + .75, 'iris');
}

// ---------- misure: tutto in px dalla finestra, verticale o orizzontale ----------
function measure(n) {
  const W = innerWidth, H = innerHeight, tall = H > W;
  const fanS = .42, card = Math.min(Math.max(96, Math.min(W, H) * .26), 220) * fanS;
  const gap = Math.min(card * 1.08, (W * .92) / n);
  return {
    W, H,
    logoY: tall ? 0 : -H * .015, // sempre sotto la mantovana, mai tagliato
    // orizzontale: durante il primo piano il logo scende e rimpicciolisce per restare intero in alto
    logoZoom: tall ? null : { y: H * .118, scale: .6 },
    hostX: -W * (tall ? .3 : .32), hostS: tall ? .7 : .85,
    deckX: W * (tall ? .32 : .3), deckY: H * .12, deckS: .55,
    heroX: tall ? W * .1 : 0, heroY: -H * (tall ? .02 : .04),
    spotY: H * (tall ? .22 : .15), // centro di Biscotto rispetto al centro dello schermo
    fanS,
    fanX: i => (i - (n - 1) / 2) * gap,
    fanY: i => -H * (tall ? .25 : .23) + Math.abs(i - (n - 1) / 2) * 3,
    fanR: i => (i - (n - 1) / 2) * 2,
  };
}

// ---------- Biscotto: posa ricavata dal tempo della timeline (regge seek e ricaricamenti) ----------
// `s`: stato della scena (sigla o tutorial.js), con poses/talks/counts
export function poseAt(t, s = st) {
  let state = 'idle';
  for (const [at, x] of s.poses) if (at <= t) state = x;
  const p = { state, time: t };
  if (s.talks.some(([a, b]) => t >= a && t < b)) p.mouth = Math.floor(t * 11) % 2 ? 'o' : 'smile';
  const c = [...s.counts].reverse().find(at => t >= at);
  if (state === 'count' && c !== undefined) p.beat = Math.max(0, 1 - (t - c) / .5);
  if (state === 'idle' && t % 3.1 < .12) p.blink = true;
  return p;
}

// Usato anche da tutorial.js con il suo stato (s.slow = 1: il tutorial non è rallentato)
export function frame(s = st) {
  if (!s.tl) return;
  // dopo un blocco (GSAP rallenta per non saltare) la timeline resta indietro: la riallineo all'orologio, così TV e telefoni restano insieme
  const want = (performance.now() - s.t0) / 1000 / (s.slow ?? SLOW);
  if (Math.abs(s.tl.time() - want) > .1) s.tl.time(want);
  if (!s.tl) return; // la scena è finita durante il riallineamento
  // Biscotto a 12 disegni al secondo, come i cartoni d'epoca: ogni disegno costa (luce di contorno pixel per pixel)
  const k = Math.floor(s.tl.time() * 12);
  if (k !== s.drawn) { s.drawn = k; s.sprite.draw(poseAt(s.tl.time(), s)); }
  s.raf = requestAnimationFrame(() => frame(s));
}

function close() {
  if (!st.root) return;
  st.tl?.kill();
  cancelAnimationFrame(st.raf);
  stopSigla(true); // la band resta accordata per il tutorial della manche 1, che parte subito dopo
  st.root.remove();
  Object.assign(st, { root: null, tl: null, poses: [], talks: [], counts: [] });
}

function open(snap, isHost, tools, from) {
  const room = snap.room;
  const manche = room.sigla.map(m => ({ ...m, icon: tools.icon?.(m.id) || 'trophy' }));
  const skip = () => {
    close();
    tools.rpc('command', { room_id: room.id, revision: room.revision, command: 'skip_sigla' }).then(() => tools.refresh?.(), tools.error);
  };
  const d = build(manche, isHost, skip);
  const L = measure(manche.length), cues = [], cue = (t, kind, x) => cues.push({ t, kind, ...x });
  d.root.style.setProperty('--hx', `${L.heroX}px`);
  d.root.style.setProperty('--hy', `${L.heroY}px`);
  const tl = gsap.timeline({ paused: true, onComplete: close }).timeScale(1 / SLOW);
  scene1(tl, d, cue, L);
  scene2(tl, d, cue, L);
  const t3 = scene3(tl, d, cue, L), t4 = scene4(tl, d, cue, L, t3);
  cue(.4, 'music', { until: t3 });
  scene5(tl, d, cue, L, t4 + .2);
  tl.to({}, { duration: .01 }, endOf(manche.length));
  st.root = d.root;
  st.tl = tl;
  st.poses.sort((a, b) => a[0] - b[0]);
  tl.seek(from / SLOW, true).play();
  st.t0 = performance.now() - from * 1000;
  st.drawn = -1;
  // i cue sono in tempo-timeline: li porto in secondi reali, come `from`
  const reali = cues.map(c => ({ ...c, t: c.t * SLOW, ...(c.until && { until: c.until * SLOW }), ...(c.dur && { dur: c.dur * SLOW }) }));
  if (isHost) playSigla(reali.sort((a, b) => a.t - b.t), from);
  vibrateIfActive([30, 40, 30]);
  frame();
}

window.goSigla = (snap, isHost, tools) => {
  const room = snap?.room;
  if (isHost && room?.phase === 'lobby') prepareSigla(); // la band si accorda mentre si aspettano i giocatori
  const live = room?.phase === 'intro' && room.sigla?.length && room.sigla_at && window.gsap && !reduce?.matches;
  if (!live) return close();
  const key = `${room.id}:${room.sigla_at}`;
  if (key === st.key) return;
  st.key = key;
  close();
  const offset = (snap.server_now ? new Date(snap.server_now).getTime() : Date.now()) - Date.now();
  const from = (Date.now() + offset - new Date(room.sigla_at).getTime()) / 1000;
  if (from > -2 && from < endOf(room.sigla.length) * SLOW - .5) open(snap, isHost, tools, Math.max(0, from));
};

// Stacco di manche (dalla manche 2 in poi; la 1 ha la sigla): cartello BisQuiz di ~1,8 s, uguale per tutte.
// app.js lo chiama quando si entra nell'intro di una manche; key evita di ripeterlo dopo un ricaricamento.
window.goStacco = (title, step, total, key) => {
  if (!window.gsap || reduce?.matches || sessionStorage.getItem('bq-stacco') === key) return;
  sessionStorage.setItem('bq-stacco', key);
  const logo = h('p', 'bq-title bq-pixels', 'BisQuiz');
  const stepLine = h('p', '', `Manche ${step} di ${total}`);
  const name = h('h2', '', title);
  const box = h('div', 'bq-stacco');
  box.setAttribute('aria-hidden', 'true');
  box.append(logo, stepLine, name);
  document.body.append(box);
  const { ease, pop, base, slow } = BQ_MOTION;
  gsap.timeline({ defaults: { ease }, onComplete: () => box.remove() })
    .from(box, { opacity: 0, duration: base * .6 })
    .from(logo, { scale: .6, rotate: -6, duration: slow * .8, ease: pop }, '<.05')
    .from(stepLine, { y: 12, opacity: 0, duration: base }, '-=.2')
    .from(name, { scale: .9, opacity: 0, duration: slow * .7, ease: pop }, '<.1')
    .to(box, { opacity: 0, y: -24, duration: slow * .7 }, '+=.75');
};
