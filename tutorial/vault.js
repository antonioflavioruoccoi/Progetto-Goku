// Tutorial · Per un pelo: una domanda, una cifra; più la stima è vicina alla soluzione, più punti (max 200).
// Dati finti: Torre Eiffel, soluzione 330 m, stima 300 m (+170) e una lontana, 250 m (+40).
export const css = `
.vl-tower { position: absolute; left: 70px; top: 30px; width: 140px; height: 300px; transform-origin: 50% 100%; visibility: hidden; }
.vl-tower svg { display: block; width: 100%; height: 100%; overflow: visible; }
.vl-tower polygon { fill: var(--cookie); stroke: var(--paper); stroke-width: 4; stroke-linejoin: round; }
.vl-tower path { fill: none; stroke: var(--paper); stroke-width: 4; }
.vl-card { left: 250px; top: 80px; width: 350px; height: 190px; gap: 8px; font-size: 34px; visibility: hidden; }
.vl-m { font: 400 54px/1 var(--bq-font-title); color: var(--gold); -webkit-text-stroke: 6px var(--ink); paint-order: stroke fill; }
.vl-q { position: absolute; left: 20px; right: 20px; top: 24px; margin: 0; text-align: center; font: 400 26px/1.1 var(--bq-font-title); visibility: hidden; }
.vl-field { left: 42px; top: 130px; width: 216px; height: 62px; justify-content: center; font-size: 38px; visibility: hidden; }
.vl-chip { position: absolute; display: grid; place-items: center; width: 74px; height: 40px; font: 400 24px/1 var(--bq-font-title); color: var(--ink); border: 4px solid var(--ink); border-radius: 12px; visibility: hidden; }
.vl-sol { background: var(--gold); }
.vl-guess { background: var(--cookie); color: var(--paper); -webkit-text-stroke: 0; }
.vl-stem { position: absolute; width: 4px; background: var(--ink); transform-origin: 50% 0; visibility: hidden; }
.vl-tape { position: absolute; left: 20px; top: 250px; width: 260px; height: 18px; background: var(--paper-2); border: 3px solid var(--ink); border-radius: 9px; visibility: hidden; }
.vl-gap { position: absolute; top: 250px; height: 18px; background: var(--cookie); border: 3px solid var(--ink); border-radius: 9px; transform-origin: 0 50%; visibility: hidden; }
.vl-end { position: absolute; top: 224px; margin: 0; font: 700 16px/1 var(--bq-font-text); visibility: hidden; }
.vl-lab { position: absolute; left: 0; right: 0; top: 124px; margin: 0; text-align: center; font: 700 17px/1 var(--bq-font-text); visibility: hidden; }
.vl-pts { position: absolute; left: 0; right: 0; top: 380px; margin: 0; text-align: center; visibility: hidden; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const pop = (at, els, o = {}) => tl.fromTo(els, { autoAlpha: 0, y: 14, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false, ...o }, at);
  const out = (at, els) => tl.to(els, { autoAlpha: 0, duration: .2 }, at);

  // 1 · cosa vedi: la torre cresce, poi la domanda finta con la cifra da indovinare
  k.section(t, 1);
  const tower = h('div', 'vl-tower');
  tower.innerHTML = '<svg viewBox="0 0 100 200"><polygon points="50,0 56,28 62,68 74,120 100,200 80,200 68,164 32,164 20,200 0,200 26,120 38,68 44,28"/><path d="M38 68H62M26 120H74"/></svg>';
  const m = h('b', 'vl-m', '? m'), card = h('div', 'tu-card vl-card');
  card.append(h('b', '', 'Quanto è alta la Torre Eiffel?'), m);
  tv.append(tower, card);
  tl.fromTo(tower, { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: .7, ease: 'back.out(1.7)', immediateRender: false }, t);
  k.cue(t + .5, 'thud');
  const tc = k.beat(t + .9);
  pop(tc, card, { y: -50, rotation: 0, scale: .6, duration: .45, ease: 'back.out(2.4)' });
  tl.fromTo(m, { scale: 1 }, { scale: 1.25, duration: .18, yoyo: true, repeat: 3, ease: 'power2.out', immediateRender: false }, tc + .8);
  k.pose(t + .6, 'point');
  let s = k.say(t + .9, 'Una domanda, una *cifra');

  // 2 · col dito: batte 3-0-0 sul tastierino e preme Invia; barra dei 20 s
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const q = h('p', 'vl-q', 'Quanto è alta la Torre Eiffel?'), field = h('div', 'tu-field vl-field');
  const bar = k.timer(s, screen, 4.4);
  bar.style.cssText = 'left:30px;right:30px;top:100px;visibility:hidden';
  const kb = k.keyboard({ numeric: true });
  kb.el.style.visibility = 'hidden';
  kb.el.style.top = `${parseFloat(kb.el.style.top) - 14}px`; // alzata: l'ultima riga resta visibile
  screen.append(q, field);
  pop(s + .1, [q, bar, field, kb.el]);
  const say2 = k.say(s + .5, 'Scrivi la tua *stima');
  const typed = k.type(k.beat(s + 1.4), field, '300', { kb: { keyAt: (c) => { const [x, y] = kb.keyAt(c); return [x, y - 14]; } }, each: .4 });
  const send = k.beat(typed + .2), key = kb.el.lastChild.lastChild, [kx, ky0] = kb.keyAt('✓'), ky = ky0 - 14;
  k.tap(send, kx, ky, { target: key });
  tl.fromTo(field, { scale: 1 }, { scale: 1.08, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, send + .1);
  k.pose(send + .3, 'cheer');
  k.lift(send + .8);

  // 3 · punti: righello con la soluzione 330; stima vicina = tante monetine, stima lontana = poche
  s = k.beat(Math.max(say2, send + 1.0));
  k.section(s, 3);
  k.pose(s, 'point');
  out(s, [q, bar, field, kb.el]);
  const X = (v) => 20 + (v - 200) * 1.3; // 200 m a sinistra, 400 m a destra
  const tape = h('div', 'vl-tape'), e1 = h('p', 'vl-end', '200 m'), e2 = h('p', 'vl-end', '400 m');
  e1.style.left = '20px'; e2.style.right = '20px';
  const lab = h('p', 'vl-lab', 'Soluzione'), sol = h('b', 'vl-chip vl-sol', '330'), solStem = h('i', 'vl-stem');
  sol.style.cssText = `left:${X(330) - 37}px;top:154px`; solStem.style.cssText = `left:${X(330) - 2}px;top:194px;height:58px`;
  const guess = (v, pts) => {
    const c = h('b', 'vl-chip vl-guess', String(v)), st = h('i', 'vl-stem'), gap = h('i', 'vl-gap'), n = h('b', 'tu-num vl-pts');
    c.style.cssText = `left:${X(v) - 37}px;top:312px`; st.style.cssText = `left:${X(v) - 2}px;top:266px;height:48px`;
    gap.style.cssText = `left:${X(v)}px;width:${X(330) - X(v)}px`;
    screen.append(gap, st, c, n);
    return { els: [c, st], gap, n, pts };
  };
  screen.append(tape, e1, e2, lab, sol, solStem);
  const near = guess(300, 170), far = guess(250, 40);
  pop(s + .2, [tape, e1, e2, lab, sol, solStem]);
  const g = (o, at) => {
    pop(at, o.els, { y: -10 });
    tl.fromTo(o.gap, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: .4, ease: 'power2.out', immediateRender: false }, at + .3);
    tl.fromTo(o.n, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1, immediateRender: false }, at + .8);
    k.points(at + .8, o.n, 0, o.pts, { dur: .9, prefix: '+' });
    return at + 1.7;
  };
  const e = g(near, k.beat(s + 1));
  out(e, [...near.els, near.gap, near.n]);
  const fe = g(far, k.beat(e + .1));
  return Math.max(k.say(s + .3, 'Più sei *vicino, più punti: fino a 200'), fe);
}
