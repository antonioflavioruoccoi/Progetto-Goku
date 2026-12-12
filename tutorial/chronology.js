// Tutorial · Cronologia: 4 eventi mescolati, si trascinano dal più antico al più recente, 50 punti per posto giusto.
// Modello: tutorial/population.js · attrezzi del kit: docs/tutorial.md
export const css = `
/* .tu-card ha padding: con border-box restano nella misura */
.tc-card, .tc-pc { box-sizing: border-box; }
.tc-card { width: 140px; height: 118px; top: 120px; gap: 10px; font-size: 21px; visibility: hidden; }
.tc-ico { display: block; width: 44px; height: 44px; border: 4px solid var(--ink); background: var(--gold); box-sizing: border-box; }
.tc-arch { border-radius: 22px 22px 0 0; }
.tc-boat { height: 26px; margin-top: 18px; border-radius: 0 0 24px 24px; background: var(--cookie); }
.tc-moon { border-radius: 50%; background: var(--paper-2); }
.tc-phone { width: 28px; border-radius: 7px; background: var(--cookie-2); }
.tc-slot { position: absolute; left: 46px; width: 230px; height: 84px; border: 3px dashed var(--cookie); border-radius: 14px; box-sizing: border-box; }
.tc-rank { position: absolute; left: 12px; width: 26px; text-align: center; font: 400 26px/84px var(--bq-font-title); color: var(--cookie-2); }
.tc-pc { left: 46px; width: 230px; height: 84px; grid-auto-flow: column; gap: 14px; justify-content: start; padding-left: 22px; font-size: 24px; z-index: 1; }
.tc-edge { position: absolute; left: 0; right: 0; text-align: center; font: 700 14px/1 var(--bq-font-text); letter-spacing: .12em; color: var(--cookie-2); }
.tc-row { position: absolute; left: 20px; right: 20px; height: 66px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 24px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; overflow: hidden; visibility: hidden; }
.tc-row > * { position: relative; }
.tc-win { position: absolute; inset: 0; background: var(--gold); visibility: hidden; }
.tc-row .tu-num { font-size: 32px; }
.tc-tot { position: absolute; left: 20px; right: 20px; top: 468px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 26px/1 var(--bq-font-title); visibility: hidden; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  // id, nome, simbolo, posto giusto (0 = più antico)
  const EV = { tel: ['Smartphone', 'phone', 3], col: ['Colosseo', 'arch', 0], lun: ['Luna', 'moon', 2], cri: ['Colombo', 'boat', 1] };
  const START = ['tel', 'col', 'lun', 'cri']; // ordine mescolato, sempre uguale
  const ico = (id) => h('i', `tc-ico tc-${EV[id][1]}`);

  // 1 · cosa vedi: 4 carte-evento cadono sulla TV
  k.section(t, 1);
  const tvCards = START.map((id, i) => {
    const c = h('div', 'tu-card tc-card'); c.style.left = `${25 + i * 155}px`;
    c.append(ico(id), h('b', '', EV[id][0])); tv.append(c); return c;
  });
  tl.fromTo(tvCards, { y: -300, rotation: (i) => (i % 2 ? 7 : -7), autoAlpha: 1 }, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out', stagger: k.BEAT, immediateRender: false }, t);
  START.forEach((_, i) => k.cue(t + .4 + i * k.BEAT, 'thud'));
  k.pose(t + 1, 'point');
  let s = k.say(t + 1.2, 'Metti in *ordine 4 eventi');

  // 2 · col dito: tre trascinamenti, ogni carta va al suo posto
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const wrap = h('div', 'tc-wrap'); wrap.style.cssText = 'position:absolute;inset:0';
  screen.append(wrap);
  const top = (n) => 120 + n * 100;
  for (let n = 0; n < 4; n++) {
    const sl = h('div', 'tc-slot'); sl.style.top = `${top(n)}px`;
    const r = h('b', 'tc-rank', String(n + 1)); r.style.top = `${top(n)}px`;
    wrap.append(sl, r);
  }
  const pre = h('b', 'tc-edge', 'PRIMA'), dopo = h('b', 'tc-edge', 'DOPO');
  pre.style.top = '88px'; dopo.style.top = '528px';
  wrap.append(pre, dopo);
  const pc = {};
  START.forEach((id, i) => {
    const c = h('div', 'tu-card tc-pc'); c.style.top = `${top(i)}px`; c.append(ico(id), h('b', '', EV[id][0]));
    wrap.append(c); pc[id] = c;
  });
  const slotOf = { ...Object.fromEntries(START.map((id, i) => [id, i])) };
  const cy = (n) => top(n) + 42;
  // sposta `id` al posto `to` col dito; chi viene scavalcato scorre via (reazione, subito dopo la partenza)
  const move = (at, id, to, shifts) => {
    const from = slotOf[id], x = 160;
    tl.set(pc[id], { zIndex: 3 }, at - .5);
    const end = k.drag(at, pc[id], [x, cy(from)], [x, cy(to)], { dur: .5 });
    tl.set(pc[id], { zIndex: 1 }, at + .6);
    slotOf[id] = to;
    shifts.forEach(([o, n]) => { tl.to(pc[o], { y: (n - START.indexOf(o)) * 100, duration: .4, ease: 'back.out(2)' }, at + .3); slotOf[o] = n; });
    return end;
  };
  const say2 = k.say(s + .5, '*Trascina: dal più antico al più recente');
  let d = k.beat(s + 1.3);
  d = k.beat(move(d, 'col', 0, [['tel', 1]]) + .1);
  d = k.beat(move(d, 'cri', 1, [['tel', 2], ['lun', 3]]) + .1);
  d = k.beat(move(d, 'tel', 3, [['lun', 2]]) + .1);
  k.stamp(d, 'esatto', 150, 36);
  k.lift(d + .5);
  k.pose(d + .2, 'cheer');

  // 3 · punti: 50 per ogni posto giusto
  s = k.beat(Math.max(say2, d + 1.2));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to(wrap, { autoAlpha: 0, duration: .2 }, s);
  const rows = ['col', 'cri', 'lun', 'tel'].map((id, i) => {
    const r = h('div', 'tc-row'), win = h('i', 'tc-win'), n = h('b', 'tu-num', '0');
    r.style.top = `${90 + i * 88}px`; r.append(win, h('span', '', EV[id][0]), n); screen.append(r);
    return { r, win, n, ok: i < 3 };
  });
  tl.fromTo(rows.map((o) => o.r), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: k.BEAT, immediateRender: false }, s + .1);
  const tot = h('div', 'tc-tot'), nTot = h('b', 'tu-num', '0'); nTot.style.fontSize = '48px';
  tot.append(h('span', '', 'Totale'), nTot); screen.append(tot);
  let at = s + .3;
  rows.forEach((o, i) => {
    const a = k.beat(at + (i ? .6 : .5));
    if (o.ok) {
      tl.fromTo(o.win, { autoAlpha: 0 }, { autoAlpha: 1, duration: .15, immediateRender: false }, a);
      k.points(a, o.n, 0, 50, { dur: .4 });
    } else {
      tl.to(o.r, { x: 8, duration: .06, yoyo: true, repeat: 3 }, a + .3);
      tl.to(o.r, { autoAlpha: .55, duration: .2 }, a + .3);
      k.cue(a + .3, 'buzz');
    }
    at = a;
  });
  const fin = k.beat(at + 1);
  tl.fromTo(tot, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, fin);
  k.points(fin + .3, nTot, 0, 150, { dur: .8 });
  return Math.max(k.say(s + .3, '*50 punti per ogni posto giusto'), fin + 1.5);
}
