// Tutorial · Flashback: una notizia di giornale, si indovina l'anno (barra o tasti, poi Invia).
// Segue docs/tutorial-storyboard.md §8 e docs/tutorial.md.
export const css = `
.tf-paper { position: absolute; left: 130px; top: 24px; width: 380px; height: 312px; padding: 12px 18px; background: var(--paper); color: var(--ink); border: 4px solid var(--ink); border-radius: 6px; visibility: hidden; }
.tf-mast { margin: 0; text-align: center; font: 400 34px/1 var(--bq-font-title); letter-spacing: .04em; }
.tf-year { margin: 4px 0 0; padding: 3px 0; text-align: center; font: 700 14px/1 var(--bq-font-text); border-block: 3px double var(--ink); }
.tf-year b { color: var(--cookie-2); letter-spacing: .15em; }
.tf-head { margin: 12px 0 0; text-align: center; font: 400 31px/1.05 var(--bq-font-title); }
.tf-pic { position: absolute; left: 18px; top: 190px; width: 130px; height: 104px; background: var(--night); border: 3px solid var(--ink); }
.tf-moon { position: absolute; left: 60px; top: 14px; width: 44px; height: 44px; border-radius: 50%; background: var(--paper-2); }
.tf-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 26px; background: var(--cookie); border-top: 3px solid var(--ink); }
.tf-man { position: absolute; left: 24px; bottom: 26px; width: 14px; height: 30px; border-radius: 7px 7px 2px 2px; background: var(--paper); border: 3px solid var(--ink); }
.tf-txt { position: absolute; left: 164px; right: 18px; height: 9px; border-radius: 5px; background: var(--ink); opacity: .45; }
.tf-lab { position: absolute; left: 0; right: 0; top: 34px; margin: 0; text-align: center; font: 400 26px/1 var(--bq-font-title); }
.tf-field { left: 40px; width: 220px; top: 80px; height: 84px; justify-content: center; font: 400 58px/1 var(--bq-font-title); }
.tf-track { position: absolute; left: 30px; width: 240px; top: 204px; height: 12px; border: 3px solid var(--ink); border-radius: 8px; background: var(--paper-2); }
.tf-knob { position: absolute; left: 132px; top: 192px; width: 36px; height: 36px; border: 4px solid var(--ink); border-radius: 50%; background: var(--gold); }
.tf-tick { position: absolute; top: 224px; font: 700 13px/1 var(--bq-font-text); }
.tf-step { width: 100px; height: 64px; top: 262px; font-size: 30px; border-radius: 16px; }
.tf-send { left: 70px; width: 160px; height: 70px; top: 370px; font-size: 30px; }
.tf-row { position: absolute; left: 24px; right: 24px; height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 24px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
.tf-sol { position: absolute; left: 24px; right: 24px; top: 60px; margin: 0; text-align: center; font: 400 30px/1 var(--bq-font-title); visibility: hidden; }
.tf-sol b { color: var(--cookie-2); }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k, B = k.BEAT;

  // 1 · cosa vedi: la prima pagina cade e rimbalza
  k.section(t, 1);
  const paper = h('div', 'tf-paper');
  paper.append(h('p', 'tf-mast', 'FLASHBACK'));
  const yr = h('p', 'tf-year', 'EDIZIONE STRAORDINARIA · ANNO '); yr.append(h('b', '', '????'));
  const pic = h('div', 'tf-pic'); pic.append(h('i', 'tf-moon'), h('i', 'tf-ground'), h('i', 'tf-man'));
  paper.append(yr, h('p', 'tf-head', "L'UOMO CAMMINA SULLA LUNA"), pic);
  [196, 214, 232, 250, 268, 286].forEach((y, i) => { const l = h('i', 'tf-txt'); l.style.top = `${y}px`; if (i === 5) l.style.right = '70px'; paper.append(l); });
  tv.append(paper);
  tl.fromTo(paper, { y: -380, rotation: -14, autoAlpha: 1 }, { y: 0, rotation: -2, duration: .6, ease: 'bounce.out', immediateRender: false }, t);
  k.cue(t + .4, 'thud');
  k.pose(t + 1, 'point');
  let s = k.say(t + .9, 'Una notizia: *che anno era?');

  // 2 · col dito: barra fino al 1970, poi −1 −1 → 1968, Invia
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const pane = h('div'); pane.style.cssText = 'position:absolute;inset:0';
  const field = h('div', 'tu-field tf-field'), num = h('span', '', '1800');
  field.append(num);
  const track = h('i', 'tf-track'), knob = h('i', 'tf-knob');
  const tick = (x, label) => { const e = h('i', 'tf-tick', label); e.style.left = `${x}px`; return e; };
  const minus = h('div', 'tu-btn tf-step', '−1'), plus = h('div', 'tu-btn tf-step', '+1'), send = h('div', 'tu-btn tf-send', 'Invia');
  minus.style.left = '40px'; plus.style.left = '160px';
  pane.append(h('p', 'tf-lab', 'In che anno?'), field, track, knob, tick(26, '1600'), tick(236, 'oggi'), minus, plus, send);
  screen.append(pane);
  k.timer(s, screen, 8).style.cssText = 'left:30px;right:30px;top:18px';
  tl.fromTo(pane, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .3, immediateRender: false }, s + .15);
  // il numero segue sempre il gesto: un tween per ogni cambio
  let cur = 1800;
  const year = (at, to, dur, ease = 'power2.inOut') => {
    const o = { v: cur }; cur = to;
    tl.to(o, { v: to, duration: dur, ease, onUpdate: () => { num.textContent = Math.round(o.v); } }, at)
      .fromTo(field, { scale: 1 }, { scale: 1.06, duration: .08, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, at + dur);
  };
  const say2 = k.say(s + .5, 'Barra o tasti, poi *Invia');
  const drag = k.beat(s + 1.2);
  k.drag(drag, knob, [150, 210], [238, 210], { dur: .9 });
  year(drag, 1970, .9);
  const m1 = k.beat(drag + 1.5);
  k.tap(m1, 90, 296, { target: minus }); year(m1, 1969, .12, 'none');
  const m2 = m1 + B * 1.5;
  k.tap(m2, 90, 296, { target: minus }); year(m2, 1968, .12, 'none');
  k.say(Math.max(say2, drag + 1.2), 'Ritocca con *−1 e +1');
  const go = k.beat(m2 + .8);
  k.tap(go, 150, 405, { target: send });
  tl.to(pane, { autoAlpha: .35, duration: .25 }, go + .2);
  k.lift(go + .6);
  k.pose(go + .3, 'cheer');

  // 3 · punti: soluzione 1969, quanto vale lo sbaglio
  s = k.beat(Math.max(say2, go + 1.5));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to(pane, { autoAlpha: 0, duration: .2 }, s);
  const sol = h('p', 'tf-sol', 'Soluzione: '); sol.append(h('b', '', '1969'));
  screen.append(sol);
  const row = (label, y) => { const r = h('div', 'tf-row'); r.style.top = `${y}px`; const n = h('b', 'tu-num', '0'); r.append(h('span', '', label), n); screen.append(r); return [r, n]; };
  const [r0, n0] = row('Esatto', 150), [r1, n1] = row('1 anno fuori', 260), [r2, n2] = row('50 anni fuori', 370);
  tl.fromTo(sol, { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, s + .1);
  tl.fromTo([r0, r1, r2], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: B * 2, immediateRender: false }, s + .5);
  k.points(s + .8, n0, 0, 200);
  k.points(s + .8 + 2 * B, n1, 0, 197);
  k.points(s + .8 + 4 * B, n2, 0, 0);
  return k.say(s + .3, 'Esatto *200, −3 a anno');
}
