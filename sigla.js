// Sigla "Bisquiz": Biscotto apre lo show prima della manche 1, stile cartoon anni '30.
// app.js chiama window.goSigla a ogni aggiornamento. Il tempo parte da room.sigla_at (orologio del server),
// così TV e telefoni vanno insieme e un ricaricamento riprende dal punto giusto. Audio solo sull'host.
import { createSprite } from './mascot.js';
import { h, reduce, vibrateIfActive } from './round-kit.js';
import { playSigla, stopSigla, SLOW } from './sigla-audio.js';

// durata in tempo-timeline (a schermo × SLOW): cresce con il numero di manche, una carta ogni .8
const endOf = (n) => 23 + n * .8;
const st = { key: '', root: null, tl: null, raf: 0, sprite: null, poses: [], talks: [], counts: [] };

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
  cam.append(h('div', 'sg-paper'), h('div', 'sg-burst'), h('div', 'sg-floor'), logo, ...cards, host, ...banners, ...count,
    h('div', 'sg-curtain sg-left'), h('div', 'sg-curtain sg-right'), h('div', 'sg-valance'));
  const say = h('div', 'sg-say');
  say.setAttribute('aria-live', 'polite');
  root.append(cam, say, h('div', 'sg-film'), h('div', 'sg-iris'));
  if (isHost) {
    const skip = h('button', 'sg-skip', 'Salta sigla');
    skip.type = 'button';
    skip.addEventListener('click', onSkip);
    root.append(skip);
  }
  document.body.append(root);
  return { root, cam, logo, host, cards, banners, count, say };
}

// Una battuta = un elemento con le parole in span: si anima con la timeline, quindi regge i salti di tempo.
function line(d, text, shout) {
  const p = h('p', shout ? 'sg-line sg-shout' : 'sg-line');
  for (const w of text.split(' ')) p.append(h('span', 'sg-word', w), ' ');
  d.say.append(p);
  return p;
}

function talk(tl, d, t, text, dur, cue, shout) {
  const p = line(d, text, shout), words = p.querySelectorAll('.sg-word');
  tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, t)
    .fromTo(words, { y: '0.5em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .22, ease: 'back.out(3)', stagger: Math.min(.12, dur * .6 / words.length) }, t)
    .to(p, { autoAlpha: 0, duration: .15 }, t + dur);
  st.talks.push([t, t + dur * .85]);
  cue(t, 'mumble', { dur: dur * .85 });
}

// ---------- regia ----------
function scene1(tl, d, cue, L) {
  tl.fromTo(d.cam, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, ease: 'steps(5)' }, 0);
  tl.to('.sg-left', { xPercent: -88, scaleX: .35, duration: 1.1, ease: 'back.inOut(1.4)' }, .4)
    .to('.sg-right', { xPercent: 88, scaleX: .35, duration: 1.1, ease: 'back.inOut(1.4)' }, .4);
  cue(.4, 'swoosh');
  const letters = d.logo.children;
  tl.fromTo(letters, { y: -L.H * .4, rotation: i => (i % 2 ? 14 : -10), autoAlpha: 0 },
    { y: 0, rotation: 0, autoAlpha: 1, duration: .5, ease: 'back.out(2.4)', stagger: .07 }, 1);
  [...letters].forEach((_, i) => cue(1.25 + i * .07, 'pop'));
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
  talk(tl, d, 3.6, 'Signore e signori… benvenuti a Bisquiz!', 2.8, cue);
  // alla parola "Bisquiz" indica il logo, che risponde con un'onda
  st.poses.push([4.8, 'point'], [5.7, 'idle']);
  tl.to(letters, { y: -L.H * .025, duration: .14, yoyo: true, repeat: 1, ease: 'power1.out', stagger: .05 }, 4.9);
}

function scene2(tl, d, cue, L) {
  tl.to(d.cam, { scale: 1.3, y: -L.H * .08, duration: .9, ease: 'power2.inOut' }, 6.4)
    .to(d.host, { y: -L.H * .06, duration: .16, yoyo: true, repeat: 1, ease: 'power1.out' }, 6.5);
  st.poses.push([6.5, 'wave'], [8.8, 'bow'], [9.5, 'idle']);
  talk(tl, d, 6.6, 'Io sono Biscotto, il vostro presentatore…', 2.8, cue);
  // inchino: scende, si schiaccia, risale con un rimbalzo
  tl.to(d.host, { y: L.H * .03, scaleY: .84, scaleX: 1.08, duration: .28, ease: 'power2.out' }, 8.8)
    .to(d.host, { y: 0, scaleY: 1, scaleX: 1, duration: .5, ease: 'back.out(3)' }, 9.25);
  talk(tl, d, 9.6, '…e oggi ho preparato qualcosa di speciale!', 3.2, cue);
  st.poses.push([10.4, 'point'], [11.2, 'idle']);
  // la camera si allarga, il logo sale e lascia il palco al mazzo
  tl.to(d.cam, { scale: 1, y: 0, duration: .8, ease: 'power3.inOut' }, 11.6)
    .to(d.logo, { y: L.logoY, scale: .55, duration: .6, ease: 'power3.inOut' }, 11.6)
    .to(d.host, { x: L.hostX, scale: L.hostS, duration: .6, ease: 'power3.inOut' }, 11.7);
  tl.fromTo(d.cards, { x: L.W * 1.2, y: L.deckY, rotation: i => (i % 3 - 1) * 4, scale: L.deckS },
    { x: (i) => L.deckX - i * 1.5, duration: .5, ease: 'back.out(1.6)', stagger: .02 }, 12.8);
}

function scene3(tl, d, cue, L) {
  const n = d.cards.length, dt = .8, t0 = 15.2;
  talk(tl, d, 12.8, `Ci aspettano ${n} manche!`, 2.0, cue);
  const react = ['point', 'cheer', 'wave', 'land'];
  d.cards.forEach((c, i) => {
    const t = t0 + i * dt, inner = c.firstChild, b = d.banners[i];
    tl.set(c, { zIndex: 10 + i }, t)
      .to(c, { x: L.heroX, y: L.heroY, scale: 1, rotation: (i % 2 ? 4 : -4), duration: dt * .45, ease: 'power3.out' }, t)
      .fromTo(inner, { rotationY: 180 }, { rotationY: 0, duration: dt * .5, ease: 'back.out(1.7)' }, t + dt * .1)
      .fromTo(b, { autoAlpha: 0, y: 12, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .16, ease: 'back.out(3)' }, t + dt * .3)
      .to(b, { autoAlpha: 0, duration: .1 }, t + dt * 1.15)
      .to(c, { x: L.fanX(i), y: L.fanY(i), scale: L.fanS, rotation: L.fanR(i), duration: dt * .7, ease: 'power2.inOut' }, t + dt * 1.1)
      .to(d.host, { y: -L.H * .03, rotation: i % 2 ? 5 : -5, duration: dt * .25, yoyo: true, repeat: 1, ease: 'power1.out' }, t + dt * .2);
    cue(t + dt * .1, 'flip');
    st.poses.push([t + dt * .15, react[i % react.length]], [t + dt * .9, 'idle']);
  });
  return t0 + n * dt + 1.6; // ventaglio completo fermo un attimo
}

function scene4(tl, d, cue, L, t) {
  // silenzio: la musica si chiude, Biscotto torna al centro e guarda il pubblico
  tl.to([...d.cards, d.logo], { autoAlpha: 0, y: '-=30', duration: .4, ease: 'power2.in' }, t) // palco vuoto per il 3-2-1
    .to(d.host, { x: 0, scale: 1.08, rotation: 0, duration: .5, ease: 'power3.inOut' }, t)
    .to(d.cam, { scale: 1.12, duration: 1, ease: 'power2.inOut' }, t);
  talk(tl, d, t + .25, 'Ci siamo?', 1.3, cue);
  st.poses.push([t, 'idle']);
  const burst = d.cam.querySelector('.sg-burst');
  const enter = [ // ogni numero entra a modo suo: cade, sbatte, gira
    { from: { y: -L.H * .5, scale: 1 }, ease: 'bounce.out', dur: .45 },
    { from: { scale: 3.2, autoAlpha: 0 }, ease: 'back.out(2.6)', dur: .32 },
    { from: { rotation: -200, scale: .2 }, ease: 'back.out(2)', dur: .38 },
  ];
  d.count.forEach((num, i) => {
    const at = t + 1.6 + i * .8, e = enter[i];
    tl.fromTo(num, { autoAlpha: 1, ...e.from }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: e.dur, ease: e.ease, immediateRender: false }, at)
      .fromTo(burst, { scale: .6, rotation: i * 15, autoAlpha: 1 }, { scale: 1.05, rotation: i * 15 + 20, duration: .5, ease: 'power3.out', immediateRender: false }, at)
      .to(d.cam, { keyframes: { x: [8, -7, 4, 0] }, duration: .24, ease: 'none' }, at + .05)
      .to(num, { scale: .5, y: L.H * .1, autoAlpha: 0, duration: .18, ease: 'power2.in' }, at + .62);
    cue(at, 'count', { n: 3 - i });
    st.counts.push(at);
    st.poses.push([at, 'count']);
  });
  tl.to(burst, { autoAlpha: 0, duration: .2 }, t + 4.0);
  return t + 4.0;
}

function scene5(tl, d, cue, L, t) {
  talk(tl, d, t, 'SI COMINCIA!', 1.0, cue, true);
  cue(t, 'go');
  st.poses.push([t, 'cheer']);
  // carica (si schiaccia) e schizza fuori dall'alto
  tl.to(d.host, { scaleY: .72, scaleX: 1.2, duration: .16, ease: 'power2.out' }, t + .1)
    .to(d.host, { y: -L.H * 1.3, scaleY: 1.5, scaleX: .8, duration: .45, ease: 'power3.in' }, t + .28)
    .fromTo(d.host.querySelector('.sg-puff'), { scale: .2, autoAlpha: .9 }, { scale: 2, autoAlpha: 0, duration: .5, immediateRender: false }, t + .3);
  cue(t + .3, 'boing');
  // iride che si chiude sulla scena e si riapre sulla prima manche
  const iris = d.root.querySelector('.sg-iris');
  tl.fromTo(iris, { '--r': '120vmax' }, { '--r': '0vmax', duration: .55, ease: 'power2.in' }, t + .75)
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
    logoY: tall ? 0 : -H * .09, // in verticale resta sotto la mantovana
    hostX: -W * (tall ? .3 : .32), hostS: tall ? .7 : .85,
    deckX: W * (tall ? .32 : .3), deckY: H * .12, deckS: .55,
    heroX: tall ? W * .1 : 0, heroY: -H * (tall ? .02 : .04),
    fanS,
    fanX: i => (i - (n - 1) / 2) * gap,
    fanY: i => -H * (tall ? .25 : .27) + Math.abs(i - (n - 1) / 2) * 3,
    fanR: i => (i - (n - 1) / 2) * 2,
  };
}

// ---------- Biscotto: posa ricavata dal tempo della timeline (regge seek e ricaricamenti) ----------
function poseAt(t) {
  let state = 'idle';
  for (const [at, s] of st.poses) if (at <= t) state = s;
  const p = { state, time: t };
  if (st.talks.some(([a, b]) => t >= a && t < b)) p.mouth = Math.floor(t * 11) % 2 ? 'o' : 'smile';
  const c = [...st.counts].reverse().find(at => t >= at);
  if (state === 'count' && c !== undefined) p.beat = Math.max(0, 1 - (t - c) / .5);
  if (state === 'idle' && t % 3.1 < .12) p.blink = true;
  return p;
}

function frame() {
  if (!st.tl) return;
  st.sprite.draw(poseAt(st.tl.time()));
  st.raf = requestAnimationFrame(frame);
}

function close() {
  if (!st.root) return;
  st.tl?.kill();
  cancelAnimationFrame(st.raf);
  stopSigla();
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
  // i cue sono in tempo-timeline: li porto in secondi reali, come `from`
  const reali = cues.map(c => ({ ...c, t: c.t * SLOW, ...(c.until && { until: c.until * SLOW }), ...(c.dur && { dur: c.dur * SLOW }) }));
  if (isHost) playSigla(reali.sort((a, b) => a.t - b.t), from);
  vibrateIfActive([30, 40, 30]);
  frame();
}

window.goSigla = (snap, isHost, tools) => {
  const room = snap?.room;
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
