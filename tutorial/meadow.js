// Tutorial · Prato fiorito: 6 boccioli, 5 risposte giuste e un'ortica; 40 punti a fiore.
// Modello: tutorial/population.js · attrezzi del kit: docs/tutorial.md
// foglia seghettata: 16 punti, raggio alternato 50% / 32%
const ZIG = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 32 : 50; return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`; }).join(',');
export const css = `
.tm-q { position: absolute; left: 0; right: 0; top: 14px; margin: 0; text-align: center; font: 400 32px/1 var(--bq-font-title); color: var(--paper); }
.tm-cell { position: absolute; width: 130px; height: 130px; }
.tm-mound { position: absolute; left: 5px; top: 70px; width: 120px; height: 46px; box-sizing: border-box; border: 3px solid var(--ink); border-radius: 50%; background: var(--bq-ok); }
.tm-name { position: absolute; left: 0; right: 0; top: 70px; height: 46px; margin: 0; text-align: center; font: 700 18px/46px var(--bq-font-text); color: var(--bq-cream); }
.tm-bud { position: absolute; left: 50px; top: 20px; width: 30px; height: 50px; box-sizing: border-box; border: 3px solid var(--ink); border-radius: 50% 50% 50% 50% / 68% 68% 32% 32%; background: var(--bq-ok-light); transform-origin: 50% 100%; }
.tm-fl, .tm-ort { position: absolute; left: 40px; top: 4px; width: 50px; height: 50px; visibility: hidden; }
.tm-fl i { position: absolute; left: 16px; top: 0; width: 18px; height: 26px; box-sizing: border-box; border: 3px solid var(--ink); border-radius: 50%; background: var(--gold); transform-origin: 9px 25px; }
.tm-fl b { position: absolute; left: 15px; top: 15px; width: 20px; height: 20px; box-sizing: border-box; border: 3px solid var(--ink); border-radius: 50%; background: var(--cookie-2); }
.tm-ort i { position: absolute; background: var(--bq-ok); clip-path: polygon(${ZIG}); }
.tm-ort i:nth-child(1) { left: 0; top: 0; width: 50px; height: 50px; background: var(--ink); }
.tm-ort i:nth-child(2) { left: 4px; top: 4px; width: 42px; height: 42px; }
.tm-ort i:nth-child(3), .tm-ort i:nth-child(4) { left: 22px; top: 8px; width: 6px; height: 34px; clip-path: none; background: var(--ink); rotate: 45deg; }
.tm-ort i:nth-child(4) { rotate: -45deg; }
.tm-row { position: absolute; left: 20px; right: 20px; height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 24px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
.tm-row .tu-num { font-size: 34px; }
.tm-big .tu-num { font-size: 48px; }
.tm-tag { position: absolute; width: 56px; text-align: center; visibility: hidden; }
.tm-tag.tu-num { font-size: 22px; -webkit-text-stroke-width: 4px; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const NAMES = ['Francia', 'Spagna', 'Grecia', 'Brasile', 'Italia', 'Polonia']; // Brasile = ortica
  const flower = (x, y) => {
    const f = h('div', 'tm-fl'); f.style.cssText = `left:${x}px;top:${y}px`;
    for (let i = 0; i < 5; i++) { const p = h('i'); p.style.rotate = `${i * 72}deg`; f.append(p); }
    f.append(h('b'));
    return f;
  };
  // un'aiuola: collinetta, boccio, nome; fiore e ortica nascosti sopra il boccio
  const cell = (parent, name, x, y) => {
    const c = h('div', 'tm-cell'), bud = h('i', 'tm-bud'), fl = flower(40, 4), ort = h('div', 'tm-ort');
    c.style.cssText = `left:${x}px;top:${y}px`;
    ort.append(h('i'), h('i'), h('i'), h('i'));
    c.append(h('i', 'tm-mound'), bud, fl, ort, h('p', 'tm-name', name));
    parent.append(c);
    return { c, bud, fl, ort };
  };
  const bloom = (o, at) => {
    tl.to(o.bud, { scale: 0, autoAlpha: 0, duration: .15, ease: 'power2.in' }, at)
      .fromTo(o.fl, { scale: 0, rotation: -50, autoAlpha: 1 }, { scale: 1, rotation: 0, duration: .45, ease: 'back.out(3)', immediateRender: false }, at + .1);
    k.cue(at + .1, 'ding');
  };

  // 1 · cosa vedi: domanda e 6 boccioli che spuntano uno a uno
  k.section(t, 1);
  tv.append(h('p', 'tm-q', 'Paesi in Europa'));
  const tvCells = NAMES.map((n, i) => cell(tv, n, 55 + (i % 3) * 200, 60 + Math.floor(i / 3) * 135));
  tl.fromTo(tvCells.map((o) => o.c), { scale: 0, y: 30, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: .4, ease: 'back.out(2.5)', stagger: k.BEAT / 2, immediateRender: false }, t);
  tvCells.forEach((_, i) => k.cue(t + .1 + i * k.BEAT / 2, 'pop'));
  k.pose(t + 1, 'point');
  let s = k.say(t + 1.4, 'Trova le *5 risposte giuste');

  // 2 · col dito: tre fiori sbocciano, poi l'ortica
  s = k.beat(Math.max(s, t + 3.4));
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const q = h('p', 'tm-q', 'Paesi in Europa'); q.style.color = 'var(--ink)'; q.style.fontSize = '26px';
  screen.append(q);
  const bar = k.timer(s, screen, 7.5); bar.style.cssText = 'left:30px;right:30px;top:62px';
  // colonna sinistra: Francia, Spagna, Grecia; destra: Brasile, Italia, Polonia
  const order = ['Francia', 'Brasile', 'Spagna', 'Italia', 'Grecia', 'Polonia'];
  const ph = {}, X = [10, 160], Y = [100, 250, 400];
  order.forEach((n, i) => { ph[n] = cell(screen, n, X[i % 2], Y[Math.floor(i / 2)]); });
  tl.fromTo(Object.values(ph).map((o) => o.c), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', stagger: .06, immediateRender: false }, s + .1);
  const say1 = k.say(s + .5, '*Tocca le risposte');
  const ctr = (n) => { const i = order.indexOf(n); return [X[i % 2] + 65, Y[Math.floor(i / 2)] + 50]; };
  let at = k.beat(s + 1.4);
  ['Francia', 'Spagna', 'Grecia'].forEach((n, i) => {
    const [x, y] = ctr(n), a = k.beat(at + i * .75);
    k.tap(a, x, y, { target: ph[n].c, sound: 'tap' });
    bloom(ph[n], a + .05);
    at = a;
  });
  // Brasile: diventa ortica, il dito scatta indietro
  const nb = k.beat(at + 1), [bx, by] = ctr('Brasile'), f = k.finger('phone'), o = ph.Brasile;
  const say2 = k.say(nb - .5, 'Attento: *ortica! Il round vale 0');
  tl.to(f, { x: bx, y: by + 20, scale: 1, autoAlpha: 1, duration: .5, ease: 'power2.inOut' }, nb - .5)
    .to(f, { y: by + 4, duration: .15, ease: 'power2.in' }, nb - .1);
  tl.to(o.bud, { scale: 0, autoAlpha: 0, duration: .1 }, nb + .05)
    .fromTo(o.ort, { scale: 0, rotation: -30, autoAlpha: 1 }, { scale: 1, rotation: 0, duration: .3, ease: 'back.out(4)', immediateRender: false }, nb + .05)
    .to(f, { x: bx + 45, y: by + 85, rotation: 25, duration: .14, ease: 'power4.out' }, nb + .12)
    .to(o.c, { x: 5, duration: .05, yoyo: true, repeat: 5 }, nb + .15)
    .to(f, { rotation: 0, duration: .01 }, nb + .6);
  k.cue(nb + .05, 'buzz');
  k.stamp(nb + .3, 'mancato', 150, 52, { small: 'round a 0' });
  k.lift(nb + .9);
  k.pose(nb + .1, 'idle');

  // 3 · punti: 40 a fiore, +40 se sei il primo
  s = k.beat(Math.max(say1, say2, nb + 1.6));
  k.section(s, 3);
  k.pose(s, 'point');
  const all = [q, bar, ...Object.values(ph).map((p) => p.c)];
  tl.to(all, { autoAlpha: 0, duration: .2 }, s);
  const G = h('div'); G.style.cssText = 'position:absolute;inset:0'; screen.append(G);
  tl.set(G, { autoAlpha: 0 }, 0).set(G, { autoAlpha: 1 }, s + .1);
  const fls = [0, 1, 2, 3, 4].map((i) => { const fl = flower(20 + i * 52, 120); G.append(fl); return fl; });
  tl.fromTo(fls, { scale: 0, rotation: -50, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: .45, ease: 'back.out(3)', stagger: k.BEAT, immediateRender: false }, s + .3);
  const tags = fls.map((_, i) => { const g = h('b', 'tu-num tm-tag', '+40'); g.style.cssText = `left:${17 + i * 52}px;top:180px`; G.append(g); return g; });
  tl.fromTo(tags, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .25, ease: 'back.out(3)', stagger: k.BEAT, immediateRender: false }, s + .55);
  const row = (label, y) => { const r = h('div', 'tm-row'), n = h('b', 'tu-num', '0'); r.style.top = `${y}px`; if (label === 'Punti') r.classList.add('tm-big'); r.append(h('span', '', label), n); G.append(r); return [r, n]; };
  const [r1, n1] = row('Punti', 280), [r2, n2] = row('Primo', 380);
  const e = s + .3 + 5 * k.BEAT;
  tl.fromTo(r1, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, s + .5);
  k.points(s + .6, n1, 0, 200, { dur: 4 * k.BEAT });
  const b = k.beat(e + .3);
  tl.fromTo(r2, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, b);
  k.points(b + .3, n2, 0, 40, { dur: .5, prefix: '+' });
  k.points(b + .9, n1, 200, 240, { dur: .5 });
  return Math.max(k.say(s + .3, '*40 punti a fiore, +40 se sei primo'), b + 1.5);
}
