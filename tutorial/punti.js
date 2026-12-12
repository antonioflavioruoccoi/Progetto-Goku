// Tutorial · Punti di vista: la sagoma rosa va ingrandita finché, in scala, è grande quanto quella vera (autobus blu, 12 m).
// Segue docs/tutorial-storyboard.md §9 e docs/tutorial.md. Blu e rosa sono gli unici colori fuori palette, smorzati.
export const css = `
.tz-stage { position: absolute; width: 268px; height: 190px; overflow: hidden; background: var(--paper); border: 4px solid var(--ink); border-radius: 14px; }
.tz-tvwrap { position: absolute; left: 119px; top: 38px; width: 268px; height: 190px; transform: scale(1.5); transform-origin: 0 0; }
.tz-tvdrop { position: absolute; left: 0; top: 0; width: 268px; height: 190px; visibility: hidden; }
.tz-ground { position: absolute; left: 0; right: 0; top: 156px; bottom: 0; background: var(--cookie); border-top: 4px solid var(--ink); }
.tz-bus { position: absolute; left: 14px; top: 88px; width: 150px; height: 62px; background: #5f7fa3; border: 4px solid var(--ink); border-radius: 12px 12px 6px 6px; }
.tz-win { position: absolute; top: 8px; width: 20px; height: 18px; background: var(--paper); border: 3px solid var(--ink); border-radius: 4px; }
.tz-wheel { position: absolute; bottom: -12px; width: 24px; height: 24px; background: var(--paper-2); border: 5px solid var(--ink); border-radius: 50%; }
.tz-dim { position: absolute; left: 14px; top: 72px; width: 150px; height: 4px; background: var(--ink); transform-origin: 0 50%; }
.tz-lab { position: absolute; left: 14px; top: 42px; width: 150px; text-align: center; font: 400 24px/1 var(--bq-font-title); color: var(--ink); }
.tz-gir { position: absolute; left: 190px; top: 46px; width: 70px; height: 110px; transform-origin: 50% 100%; }
.tz-gir i { position: absolute; background: #d98fa5; border: 4px solid var(--ink); }
.tz-q { position: absolute; left: 190px; top: 8px; width: 70px; text-align: center; font: 400 30px/1 var(--bq-font-title); color: var(--cookie-2); }
.tz-hid { visibility: hidden; }
.tz-track { position: absolute; left: 30px; width: 240px; top: 320px; height: 12px; border: 3px solid var(--ink); border-radius: 8px; background: var(--paper-2); }
.tz-knob { position: absolute; left: 60px; top: 308px; width: 36px; height: 36px; border: 4px solid var(--ink); border-radius: 50%; background: var(--gold); }
.tz-btn { top: 390px; width: 120px; height: 64px; font-size: 26px; border-radius: 16px; }
.tz-row { position: absolute; left: 24px; right: 24px; height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 22px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
`;

// palco: autobus blu con quota 12 m + sagoma rosa di giraffa (forme CSS). Restituisce i pezzi da animare.
function stage(h, parent, hidden) {
  const box = h('div', 'tz-stage'), hid = hidden ? ' tz-hid' : '';
  const bus = h('div', `tz-bus${hid}`), dim = h('i', `tz-dim${hid}`), lab = h('b', `tz-lab${hid}`, '12 m');
  [0, 1, 2, 3, 4].forEach((i) => { const w = h('i', 'tz-win'); w.style.left = `${8 + i * 26}px`; bus.append(w); });
  [20, 96].forEach((x) => { const w = h('i', 'tz-wheel'); w.style.left = `${x}px`; bus.append(w); });
  const gir = h('div', `tz-gir${hid}`), part = (css) => { const e = h('i'); e.style.cssText = css; gir.append(e); return e; };
  part('left:14px;top:76px;width:10px;height:34px;border-radius:4px');
  part('left:46px;top:76px;width:10px;height:34px;border-radius:4px');
  part('left:6px;top:50px;width:58px;height:34px;border-radius:16px');
  part('left:44px;top:8px;width:16px;height:52px;border-radius:7px;transform:rotate(8deg)');
  part('left:44px;top:0;width:28px;height:18px;border-radius:9px');
  part('left:50px;top:-8px;width:5px;height:9px;border-radius:2px;background:var(--ink)');
  [[16, 58], [34, 66], [50, 54]].forEach(([x, y]) => part(`left:${x}px;top:${y}px;width:10px;height:10px;border-radius:50%;border:0;background:#b3677f`));
  box.append(h('i', 'tz-ground'), dim, lab, bus, gir);
  const q = h('b', `tz-q${hid}`, '?');
  box.append(q);
  parent.append(box);
  return { box, bus, dim, lab, gir, q };
}

export default function scene(k, t) {
  const { tl, h, tv, screen } = k, B = k.BEAT;

  // 1 · cosa vedi: il palco cade, l'autobus entra, appare la sagoma con il punto interrogativo
  k.section(t, 1);
  const wrap = h('div', 'tz-tvwrap'), drop = h('div', 'tz-tvdrop');
  wrap.append(drop);
  const tvs = stage(h, drop, true);
  tv.append(wrap);
  tl.fromTo(drop, { y: -330, autoAlpha: 1 }, { y: 0, duration: .55, ease: 'bounce.out', immediateRender: false }, t);
  k.cue(t + .4, 'thud');
  tl.fromTo(tvs.bus, { x: -260, autoAlpha: 1 }, { x: 0, duration: .5, ease: 'back.out(1.4)', immediateRender: false }, t + 2 * B);
  tl.fromTo(tvs.dim, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: .35, ease: 'power2.out', immediateRender: false }, t + 4 * B)
    .fromTo(tvs.lab, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, t + 4 * B + .3);
  tl.set(tvs.gir, { scale: .3 }, 0);
  tl.fromTo(tvs.gir, { scale: 0, autoAlpha: 1 }, { scale: .3, duration: .4, ease: 'back.out(3)', immediateRender: false }, t + 6 * B)
    .fromTo(tvs.q, { y: 10, scale: 0, autoAlpha: 1 }, { y: 0, scale: 1, duration: .35, ease: 'back.out(3)', immediateRender: false }, t + 6 * B + .3);
  k.cue(t + 2 * B, 'pop'); k.cue(t + 6 * B, 'pop');
  k.pose(t + 1, 'point');
  let s = k.say(t + .9, 'Quanto è *grande la sagoma?');

  // 2 · col dito: barra, due dita, Invia; poi Annulla e un ritocco
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const ph = h('div'); ph.style.cssText = 'position:absolute;inset:0';
  const ps = stage(h, ph, false);
  ps.box.style.cssText = 'left:16px;top:70px';
  const knob = h('i', 'tz-knob'), annulla = h('div', 'tu-btn tz-btn', 'Annulla'), invia = h('div', 'tu-btn tz-btn', 'Invia');
  annulla.style.left = '24px'; invia.style.left = '156px';
  ph.append(h('i', 'tz-track'), knob, annulla, invia);
  screen.append(ph);
  k.timer(s, screen, 11).style.cssText = 'left:30px;right:30px;top:24px';
  tl.fromTo(ph, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .3, immediateRender: false }, s + .15);
  tl.set(ps.gir, { scale: .3 }, 0).set(annulla, { autoAlpha: .4 }, 0);
  const grow = (at, to, dur, ease = 'power2.inOut') => tl.to(ps.gir, { scale: to, duration: dur, ease }, at);
  const say2 = k.say(s + .5, 'Barra o *due dita, poi Invia');

  const bar = k.beat(s + 1.2);                                   // barra: 1,4 → 2,5 volte... la sagoma cresce
  k.drag(bar, knob, [78, 326], [120, 326], { dur: .8 });
  grow(bar, .45, .8);

  const f1 = k.finger(), f2 = f1.cloneNode(true);                // due dita: la sagoma si allarga
  f1.parentNode.append(f2);
  tl.set(f2, { x: 240, y: 640, autoAlpha: 0 }, 0);
  const pin = k.beat(bar + 1.4);
  tl.to(f1, { x: 200, y: 205, autoAlpha: 1, duration: .35, ease: 'power2.inOut' }, pin - .5)
    .to(f2, { x: 272, y: 240, autoAlpha: 1, duration: .35, ease: 'power2.inOut' }, pin - .5)
    .to(f1, { scale: .88, duration: .1 }, pin - .1).to(f2, { scale: .88, duration: .1 }, pin - .1)
    .to(f1, { y: 140, duration: .9, ease: 'power2.inOut' }, pin).to(f2, { y: 258, duration: .9, ease: 'power2.inOut' }, pin)
    .to(knob, { x: 90, duration: .9, ease: 'power2.inOut' }, pin);
  grow(pin, .75, .9);
  k.cue(pin + .05, 'swoosh'); k.cue(pin + .9, 'pop');
  tl.to(f2, { autoAlpha: 0, duration: .2 }, pin + 1.15);

  const send1 = k.beat(pin + 1.6);                               // Invia
  k.tap(send1, 216, 422, { target: invia });
  tl.to(invia, { autoAlpha: .4, duration: .2 }, send1 + .1).to(annulla, { autoAlpha: 1, duration: .2 }, send1 + .1);
  k.pose(send1 + .3, 'cheer');

  const undo = k.beat(send1 + 1.1);                              // Annulla, ritocco, Invia di nuovo
  const say3 = k.say(Math.max(say2, undo - .6), 'Puoi *ritoccare fino alla fine');
  k.tap(undo, 84, 422, { target: annulla });
  tl.to(annulla, { autoAlpha: .4, duration: .2 }, undo + .1).to(invia, { autoAlpha: 1, duration: .2 }, undo + .1);
  const fine = k.beat(undo + .8);
  k.drag(fine, knob, [168, 326], [150, 326], { dur: .6 });
  grow(fine, .63, .6);
  const send2 = k.beat(fine + 1);
  k.tap(send2, 216, 422, { target: invia });
  tl.to(invia, { autoAlpha: .4, duration: .2 }, send2 + .1);
  k.lift(send2 + .5);

  // 3 · punti: esatto 200, +50 sotto l'1%, errore della metà 0
  s = k.beat(Math.max(say3, send2 + 1));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to(ph, { autoAlpha: 0, duration: .2 }, s);
  const row = (label, y) => { const r = h('div', 'tz-row'); r.style.top = `${y}px`; const n = h('b', 'tu-num', '0'); r.append(h('span', '', label), n); screen.append(r); return [r, n]; };
  const [r0, n0] = row('Misura esatta', 150), [r1, n1] = row('Sotto 1%', 260), [r2, n2] = row('Errore: la metà', 370);
  tl.fromTo([r0, r1, r2], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: B * 2, immediateRender: false }, s + .1);
  k.points(s + .5, n0, 0, 200);
  k.points(s + .5 + 2 * B, n1, 0, 50, { prefix: '+' });
  k.points(s + .5 + 4 * B, n2, 0, 0);
  return k.say(s + .3, 'Esatto *200, sotto 1% +50');
}
