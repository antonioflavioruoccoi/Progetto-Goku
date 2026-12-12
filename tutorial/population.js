// Tutorial · Popolazione: due paesi, tocca quello con più abitanti, più sei veloce più punti.
// Modello per le altre manche: vedi docs/tutorial.md (attrezzi del kit e regole).
export const css = `
.tp-flag { width: 96px; height: 64px; object-fit: cover; border: 3px solid var(--ink); border-radius: 6px; }
.tp-card { width: 210px; height: 190px; gap: 8px; top: 80px; font-size: 30px; visibility: hidden; }
.tp-vs { position: absolute; left: 290px; top: 145px; width: 60px; text-align: center; font: 400 44px/1 var(--bq-font-title); color: var(--gold); visibility: hidden; }
.tp-q { position: absolute; left: 20px; right: 20px; top: 26px; margin: 0; text-align: center; font: 400 26px/1.1 var(--bq-font-title); }
.tp-btn { left: 30px; width: 240px; height: 96px; gap: 14px; grid-auto-flow: column; font-size: 28px; border-radius: 18px; }
.tp-btn .tp-flag { width: 66px; height: 44px; }
.tp-pop { position: absolute; right: 18px; bottom: 10px; font: 700 18px/1 var(--bq-font-text); visibility: hidden; }
.tp-row { position: absolute; left: 24px; right: 24px; height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 26px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const flag = (code) => { const i = h('img', 'tp-flag'); i.src = `/assets/flags/${code}.svg`; i.alt = ''; return i; };
  const card = (code, name, x) => { const c = h('div', 'tu-card tp-card'); c.style.left = `${x}px`; c.append(flag(code), h('b', '', name)); tv.append(c); return c; };

  // 1 · cosa vedi: due carte-paese cadono e rimbalzano sulla TV
  k.section(t, 1);
  const it = card('it', 'Italia', 50), ca = card('ca', 'Canada', 380), vs = h('b', 'tp-vs', 'VS');
  tv.append(vs);
  tl.fromTo([it, ca], { y: -320, rotation: (i) => (i ? 8 : -8), autoAlpha: 1 }, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out', stagger: k.BEAT, immediateRender: false }, t);
  tl.fromTo(vs, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, t + 2 * k.BEAT + .3);
  k.cue(t + .4, 'thud'); k.cue(t + .4 + k.BEAT, 'thud');
  k.pose(t + 1, 'point');
  let s = k.say(t + .9, 'Due paesi: chi ha *più abitanti?');

  // 2 · col dito: il telefono, i due pulsanti, la barra dei 15 s; il dito tocca Italia
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  screen.append(h('p', 'tp-q', 'Chi ha più abitanti?'));
  k.timer(s, screen, 3.2).style.cssText = 'left:30px;right:30px;top:110px';
  const btn = (code, name, y) => { const b = h('div', 'tu-btn tp-btn'); b.style.top = `${y}px`; b.append(flag(code), h('span', '', name)); screen.append(b); return b; };
  const bIt = btn('it', 'Italia', 170), bCa = btn('ca', 'Canada', 300);
  const popIt = h('i', 'tp-pop', '59 mln'), popCa = h('i', 'tp-pop', '40 mln');
  bIt.append(popIt); bCa.append(popCa);
  const say2 = k.say(s + .5, '*Tocca il paese giusto');
  const tap = k.beat(s + 1.6);
  k.tap(tap, 150, 218, { target: bIt });
  k.stamp(tap + .3, 'esatto', 150, 122);
  tl.to(bIt, { scale: 1.06, duration: .25, ease: 'back.out(3)' }, tap + .25).to(bCa, { autoAlpha: .45, duration: .3 }, tap + .3);
  k.lift(tap + .8);
  tl.fromTo([popIt, popCa], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .25, stagger: .15, immediateRender: false }, tap + .2);
  k.pose(tap + .3, 'cheer');

  // 3 · punti: chi tocca subito prende 150, chi tocca tardi meno
  s = k.beat(Math.max(say2, tap + 1.6));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to([bIt, bCa], { autoAlpha: 0, duration: .2 }, s);
  const row = (label, y) => { const r = h('div', 'tp-row'); r.style.top = `${y}px`; const n = h('b', 'tu-num', '0'); r.append(h('span', '', label), n); screen.append(r); return [r, n]; };
  const [fast, nFast] = row('Subito', 180), [slow, nSlow] = row('Tardi', 290);
  tl.fromTo([fast, slow], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: k.BEAT, immediateRender: false }, s + .1);
  k.points(s + .5, nFast, 0, 150);
  k.points(s + .5 + 2 * k.BEAT, nSlow, 0, 90);
  return k.say(s + .3, 'Più sei *veloce, più punti: fino a 150');
}
