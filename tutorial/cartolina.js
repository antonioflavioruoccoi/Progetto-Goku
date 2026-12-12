// Tutorial · Cartolina: una cartolina d'epoca; si gira il telefono, si mette il pin sulla cartina, si sceglie l'anno.
// Segue docs/tutorial-storyboard.md §10 e docs/tutorial.md.
// Attrezzo mancante nel kit: telefono che ruota. Qui si ruota il contenitore (.tu-phone) e lo schermo in orizzontale
// (.tk-land, 600×300) è un livello controruotato; P() converte le coordinate orizzontali in quelle del dito (che vive in verticale).
export const css = `
.tk-card { position: absolute; left: 160px; top: 70px; width: 320px; height: 216px; background: var(--paper); border: 4px solid var(--ink); border-radius: 6px; visibility: hidden; }
.tk-pic { position: absolute; left: 12px; top: 12px; width: 288px; height: 142px; background: var(--paper-2); border: 3px solid var(--ink); overflow: hidden; }
.tk-sun { position: absolute; left: 190px; top: 16px; width: 42px; height: 42px; border-radius: 50%; background: var(--gold); border: 3px solid var(--ink); }
.tk-hill { position: absolute; border: 3px solid var(--ink); border-radius: 50%; background: var(--cookie); }
.tk-house { position: absolute; left: 96px; top: 74px; width: 34px; height: 30px; background: var(--paper); border: 3px solid var(--ink); }
.tk-roof { position: absolute; left: 90px; top: 52px; width: 0; height: 0; border: 20px solid transparent; border-bottom: 22px solid var(--ink); border-top: 0; }
.tk-cap { position: absolute; left: 14px; top: 164px; margin: 0; font: 400 24px/1 var(--bq-font-title); color: var(--ink); }
.tk-stamp { position: absolute; right: 12px; top: 148px; width: 44px; height: 52px; background: var(--gold); border: 3px dashed var(--ink); transform: rotate(5deg); }
.tk-mark { position: absolute; right: 44px; top: 158px; width: 46px; height: 46px; border: 3px solid var(--ink); border-radius: 50%; opacity: .6; }
.tk-hint { position: absolute; left: 0; right: 0; top: 270px; margin: 0; text-align: center; font: 400 32px/1.1 var(--bq-font-title); }
.tk-land { position: absolute; left: -150px; top: 150px; width: 600px; height: 300px; visibility: hidden; }
.tk-map { position: absolute; left: 12px; top: 28px; width: 568px; height: 152px; overflow: hidden; background: var(--paper-2); border: 4px solid var(--ink); border-radius: 12px; }
.tk-land-b { position: absolute; background: var(--cookie); border: 3px solid var(--ink); }
.tk-pin { position: absolute; left: 294px; top: 57px; width: 24px; height: 30px; visibility: hidden; }
.tk-pin i { position: absolute; left: 1px; top: 0; width: 22px; height: 22px; background: var(--gold); border: 4px solid var(--ink); border-radius: 50% 50% 50% 0; transform: rotate(-45deg); }
.tk-year { left: 12px; width: 126px; top: 204px; height: 72px; justify-content: center; font: 400 42px/1 var(--bq-font-title); }
.tk-track { position: absolute; left: 194px; width: 240px; top: 234px; height: 12px; border: 3px solid var(--ink); border-radius: 8px; background: var(--paper-2); }
.tk-knob { position: absolute; left: 209px; top: 222px; width: 36px; height: 36px; border: 4px solid var(--ink); border-radius: 50%; background: var(--gold); }
.tk-tick { position: absolute; top: 256px; font: 700 13px/1 var(--bq-font-text); }
.tk-send { left: 450px; width: 138px; top: 204px; height: 72px; font-size: 30px; }
.tk-row { position: absolute; left: 24px; right: 24px; height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 24px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
`;

const P = (lx, ly) => [300 - ly, lx]; // orizzontale (600×300) → coordinate del telefono in verticale

export default function scene(k, t) {
  const { tl, h, tv, screen, L } = k, B = k.BEAT;
  const box = screen.closest('.tu-phone'), ph = +L.phS;
  const S = L.tall ? Math.min(1.15, L.W * .9 / (600 * ph)) : Math.min(1.1, (L.W * .4 - 32) / (600 * ph)); // sta nello schermo

  // 1 · cosa vedi: la cartolina arriva in volo e si posa
  k.section(t, 1);
  const card = h('div', 'tk-card'), pic = h('div', 'tk-pic');
  const hill = (css) => { const e = h('i', 'tk-hill'); e.style.cssText = css; return e; };
  pic.append(h('i', 'tk-sun'), hill('left:-40px;top:84px;width:190px;height:120px'), hill('left:110px;top:100px;width:220px;height:120px'), h('i', 'tk-roof'), h('i', 'tk-house'));
  card.append(pic, h('p', 'tk-cap', 'Saluti da laggiù!'), h('i', 'tk-mark'), h('i', 'tk-stamp'));
  tv.append(card);
  tl.fromTo(card, { x: 520, y: -260, rotation: 40, autoAlpha: 1 }, { x: 0, y: 0, rotation: -5, duration: .8, ease: 'power3.out', immediateRender: false }, t)
    .fromTo(card, { scaleX: 1, scaleY: 1 }, { scaleX: 1.08, scaleY: .92, duration: .1, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, t + .8);
  k.cue(t, 'swoosh'); k.cue(t + .85, 'thud');
  k.pose(t + 1, 'point');
  let s = k.say(t + .9, 'Da *dove e da *quando?');

  // 2 · col dito: il telefono ruota, pin sulla cartina, anno, Invia
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const hint = h('p', 'tk-hint', 'Gira il telefono'), land = h('div', 'tk-land');
  screen.append(hint, land);
  tl.set(land, { rotation: 90 }, 0);
  const map = h('div', 'tk-map'), blob = (css) => { const e = h('i', 'tk-land-b'); e.style.cssText = css; map.append(e); };
  blob('left:30px;top:8px;width:100px;height:130px;border-radius:45% 55% 50% 50%');
  blob('left:262px;top:22px;width:60px;height:44px;border-radius:50% 40% 50% 40%');
  blob('left:272px;top:70px;width:74px;height:76px;border-radius:40% 50% 55% 50%');
  blob('left:338px;top:10px;width:150px;height:80px;border-radius:50% 45% 40% 55%');
  blob('left:452px;top:98px;width:64px;height:36px;border-radius:50%');
  const pin = h('div', 'tk-pin'); pin.append(h('i'));
  const yfield = h('div', 'tu-field tk-year'), num = h('span', '', '1900');
  yfield.append(num);
  const knob = h('i', 'tk-knob'), send = h('div', 'tu-btn tk-send', 'Invia');
  const tick = (x, label) => { const e = h('i', 'tk-tick', label); e.style.left = `${x}px`; return e; };
  land.append(map, pin, yfield, h('i', 'tk-track'), knob, tick(194, '1880'), tick(406, '2026'), send);
  k.timer(s, land, 8).style.cssText = 'left:12px;right:12px;top:4px';
  const turn = s + .8;                                           // anticipazione, poi giro (back.out = rimbalzo)
  const dx = L.tall ? 0 : -50;                                   // in orizzontale si scosta, per restare nello schermo
  tl.to(box, { rotation: 6, duration: .2, ease: 'power2.out' }, turn)
    .to(box, { rotation: -90, x: dx, duration: .75, ease: 'back.out(1.3)' }, turn + .2)
    .to(box, { scale: S * .7, duration: .4, ease: 'power2.out' }, turn)        // più piccolo mentre gira
    .to(box, { scale: S, duration: .4, ease: 'back.out(1.3)' }, turn + .55)
    .to(hint, { autoAlpha: 0, duration: .15 }, turn + .2)
    .fromTo(land, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, immediateRender: false }, turn + .45);
  tl.set(k.finger(), { rotation: 90 }, turn);                    // il dito resta dritto rispetto allo spettatore
  k.cue(turn + .2, 'swoosh');
  const say2 = k.say(s + .5, "Gira, metti il *pin, scegli l'anno");

  const drop = k.beat(turn + 1.5);                               // pin: cade sulla cartina
  k.tap(drop, ...P(306, 86), { target: map });
  tl.fromTo(pin, { y: -50, autoAlpha: 1 }, { y: 0, duration: .45, ease: 'bounce.out', immediateRender: false }, drop);
  k.cue(drop + .15, 'thud');
  let cur = 1900;                                                // l'anno segue il cursore
  const year = (at, to, dur) => {
    const o = { v: cur }; cur = to;
    tl.to(o, { v: to, duration: dur, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); } }, at);
  };
  const dr = k.beat(drop + 1.2), [fx, fy] = P(227, 240), [gx, gy] = P(329, 240), f = k.finger(), dur = 1;
  tl.to(f, { x: fx, y: fy + 18, autoAlpha: 1, duration: .35, ease: 'power2.inOut' }, dr - .5)
    .to(f, { y: fy, scale: .88, duration: .1 }, dr - .1)
    .to(f, { x: gx, y: gy, duration: dur, ease: 'power2.inOut' }, dr)
    .to(knob, { x: 102, duration: dur, ease: 'power2.inOut' }, dr)
    .to(knob, { scaleX: 1.12, scaleY: .9, duration: dur * .4, ease: 'power1.out' }, dr)
    .to(knob, { scaleX: 1, scaleY: 1, duration: .45, ease: 'back.out(3)' }, dr + dur)
    .to(f, { scale: 1, duration: .2 }, dr + dur + .05);
  year(dr, 1962, dur);
  k.cue(dr + .05, 'swoosh'); k.cue(dr + dur, 'pop');
  tl.fromTo(yfield, { scale: 1 }, { scale: 1.06, duration: .08, yoyo: true, repeat: 1, immediateRender: false }, dr + dur);

  k.say(Math.max(say2, dr + dur - .4), 'Poi *Invia');
  const go = k.beat(dr + dur + .8);
  k.tap(go, ...P(519, 240), { target: send });
  k.pose(go + .3, 'cheer');
  k.lift(go + .6);

  // 3 · punti: il telefono si rimette dritto; anno 200, luogo 200, doppio centro +50
  s = k.beat(Math.max(say2, go + 1.5));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to(land, { autoAlpha: 0, duration: .2 }, s)
    .to(box, { rotation: 0, x: 0, duration: .6, ease: 'back.out(1.3)' }, s)
    .to(box, { scale: 1, duration: .4, ease: 'power2.out' }, s + .5)
    .set(f, { rotation: 0 }, s);
  k.cue(s, 'swoosh');
  const row = (label, y) => { const r = h('div', 'tk-row'); r.style.top = `${y}px`; const n = h('b', 'tu-num', '0'); r.append(h('span', '', label), n); screen.append(r); return [r, n]; };
  const [r0, n0] = row('Anno', 150), [r1, n1] = row('Luogo', 260), [r2, n2] = row('Centro', 370);
  tl.fromTo([r0, r1, r2], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: B * 2, immediateRender: false }, s + .7);
  k.points(s + 1, n0, 0, 200);
  k.points(s + 1 + 2 * B, n1, 0, 200);
  k.points(s + 1 + 4 * B, n2, 0, 50, { prefix: '+' });
  return k.say(s + .5, 'Fino a *200 + 200, +50 per il centro');
}
