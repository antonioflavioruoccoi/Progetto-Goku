// Tutorial · Il Museo: un quadro coperto di tessere, si scrive il titolo (3 tentativi), prima indovini più punti.
// Modello: tutorial/population.js · attrezzi del kit: docs/tutorial.md
export const css = `
.tz-frame { position: absolute; left: 150px; top: 28px; width: 340px; height: 260px; box-sizing: border-box; border: 10px solid var(--gold); outline: 4px solid var(--ink); border-radius: 6px; background: var(--ink); }
.tz-art { position: absolute; left: 0; top: 0; width: 320px; height: 240px; overflow: hidden; background: var(--paper-2); }
.tz-hill { position: absolute; left: -40px; right: -40px; top: 150px; height: 160px; border-radius: 50% 50% 0 0; background: var(--cookie); border-top: 4px solid var(--ink); }
.tz-body { position: absolute; left: 100px; top: 128px; width: 120px; height: 130px; border: 4px solid var(--ink); border-radius: 60px 60px 0 0; background: var(--cookie-2); }
.tz-hair { position: absolute; left: 118px; top: 60px; width: 84px; height: 96px; border: 4px solid var(--ink); border-radius: 42px 42px 20px 20px; background: var(--night); }
.tz-face { position: absolute; left: 127px; top: 72px; width: 66px; height: 74px; border: 4px solid var(--ink); border-radius: 50%; background: var(--paper); }
.tz-tile { position: absolute; width: 80px; height: 80px; box-sizing: border-box; border: 2px solid var(--paper-2); background: var(--cookie-2); }
.tz-tile:nth-child(even) { background: var(--night); }
.tz-note { position: absolute; left: 0; right: 0; top: 312px; margin: 0; text-align: center; font: 700 22px/1 var(--bq-font-text); color: var(--paper); visibility: hidden; }
.tz-hearts { position: absolute; left: 0; right: 0; top: 20px; display: flex; justify-content: center; gap: 14px; }
.tz-heart { position: relative; width: 44px; height: 40px; }
.tz-heart svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.tz-half { position: absolute; left: 0; top: 0; color: var(--gold); visibility: hidden; }
.tz-half svg { clip-path: inset(0 50% 0 0); }
.tz-field { left: 20px; top: 82px; width: 260px; height: 56px; box-sizing: border-box; }
.tz-hint { position: absolute; left: 20px; right: 20px; top: 150px; margin: 0; text-align: center; font: 700 14px/1 var(--bq-font-text); color: var(--cookie-2); }
.tz-row { position: absolute; left: 20px; right: 20px; height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 24px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
.tz-row .tu-num { font-size: 34px; }
.tz-clock { position: absolute; left: 0; right: 0; top: 152px; text-align: center; font: 400 44px/1 var(--bq-font-title); color: var(--ink); visibility: hidden; }
.tz-opt { width: 128px; height: 100px; box-sizing: border-box; padding: 6px 8px; font-size: 19px; line-height: 1.1; text-align: center; border-radius: 18px; visibility: hidden; }
`;

const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C2 14 0 8 3 4.5C5.5 1.5 10 2 12 6C14 2 18.5 1.5 21 4.5C24 8 22 14 12 21z" fill="currentColor" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/></svg>';

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const group = (parent) => { const g = h('div'); g.style.cssText = 'position:absolute;inset:0'; parent.append(g); return g; };

  // 1 · cosa vedi: il quadro coperto di tessere; ogni 2 s se ne gira una
  k.section(t, 1);
  const frame = h('div', 'tz-frame'), art = h('div', 'tz-art');
  art.append(h('i', 'tz-hill'), h('i', 'tz-body'), h('i', 'tz-hair'), h('i', 'tz-face'));
  const tiles = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const tile = h('i', 'tz-tile'); tile.style.cssText = `left:${c * 80}px;top:${r * 80}px`; art.append(tile); tiles.push([c, r, tile]);
  }
  frame.append(art); tv.append(frame);
  const note = h('p', 'tz-note', 'Una tessera ogni 2 secondi'); tv.append(note);
  tl.fromTo(frame, { y: -330, rotation: -6, autoAlpha: 1 }, { y: 0, rotation: 0, duration: .6, ease: 'bounce.out', immediateRender: false }, t);
  k.cue(t + .45, 'thud');
  tl.fromTo(note, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, immediateRender: false }, t + .8);
  k.pose(t + 1, 'point');
  const flip = (at, c, r) => {
    const tile = tiles.find((x) => x[0] === c && x[1] === r)[2];
    tl.to(tile, { y: -8, scale: 1.12, duration: .12, ease: 'power2.out' }, at)
      .to(tile, { scaleX: 0, duration: .22, ease: 'power2.in' }, at + .12)
      .set(tile, { autoAlpha: 0 }, at + .34);
    k.cue(at + .12, 'pop');
  };
  const f1 = k.beat(t + .9);
  flip(f1, 1, 1); flip(f1 + 2, 2, 1);
  let s = k.say(t + .9, 'Un *quadro si scopre a pezzi');

  // 2 · col dito: titolo con un errore → accettato; solo l'autore → metà punti
  s = k.beat(Math.max(s, f1 + 2.8));
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const A = group(screen);
  const hearts = h('div', 'tz-hearts'), hs = [0, 1, 2].map(() => { const e = h('i', 'tz-heart'); e.style.color = 'var(--cookie-2)'; e.innerHTML = HEART; return e; });
  hearts.append(...hs);
  const half = h('i', 'tz-heart tz-half'); half.innerHTML = HEART; hs[0].append(half);
  const field = h('div', 'tu-field tz-field'), field2 = h('div', 'tu-field tz-field');
  A.append(hearts, field, field2, h('p', 'tz-hint', '3 tentativi · titolo del quadro'));
  tl.set(field2, { autoAlpha: 0 }, 0);
  const kb = k.keyboard();
  tl.fromTo(hs, { scale: .5 }, { scale: 1, duration: .35, ease: 'back.out(3)', stagger: .12, immediateRender: false }, s + .1);
  const say2 = k.say(s + .5, 'Scrivi il *titolo: 3 tentativi');
  const w = k.beat(s + 1.6);
  const done = k.type(w, field, 'la giocnda', { kb });
  k.stamp(done + .3, 'esatto', 150, 290, { small: 'accettato' });
  k.lift(done + .9);
  // solo l'autore: mezzo cuore miele, metà punti
  const b = k.beat(done + 1.4);
  tl.to(field, { autoAlpha: 0, duration: .2 }, b - .2).to(field2, { autoAlpha: 1, duration: .2 }, b - .2);
  const say3 = k.say(b - .1, 'Solo *l’autore: metà punti');
  const done2 = k.type(b + .2, field2, 'leonardo', { kb });
  tl.fromTo(half, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, done2 + .2);
  k.stamp(done2 + .3, 'quasi', 150, 290, { small: 'metà punti' });
  k.lift(done2 + .9);

  // 3 · punti: secondi rimasti ×3 (+30 al primo); ultimi 5 secondi: 4 titoli, giusto = 20
  s = k.beat(Math.max(say2, say3, done2 + 1.1));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to([A, kb.el], { autoAlpha: 0, duration: .25 }, s);
  const B = group(screen);
  tl.set(B, { autoAlpha: 0 }, 0).set(B, { autoAlpha: 1 }, s + .1);
  const bar = h('div', 'tu-timer'), fill = h('i'), clock = h('b', 'tz-clock', '12 s');
  bar.style.cssText = 'left:30px;right:30px;top:130px'; bar.append(fill); B.append(bar, clock);
  tl.fromTo([bar, clock], { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, immediateRender: false }, s + .2);
  tl.fromTo(fill, { scaleX: 1 }, { scaleX: .6, duration: 1, ease: 'none', immediateRender: false }, s + .4)
    .fromTo(clock, { scale: 1 }, { scale: 1.25, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, s + 1.45);
  k.cue(s + 1.45, 'thud');
  const row = (label, y) => { const r = h('div', 'tz-row'), n = h('b', 'tu-num', '0'); r.style.top = `${y}px`; r.append(h('span', '', label), n); B.append(r); return [r, n]; };
  const [r1, n1] = row('12 s × 3', 250), [r2, n2] = row('Primo', 340);
  tl.fromTo([r1, r2], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: k.BEAT, immediateRender: false }, s + 1.7);
  k.points(s + 2.1, n1, 0, 36, { dur: .6 });
  k.points(s + 2.1 + 2 * k.BEAT, n2, 0, 30, { dur: .5, prefix: '+' });
  const say4 = k.say(s + .3, 'Prima indovini, *più punti');

  const c = k.beat(Math.max(say4, s + 3));
  tl.to(B, { autoAlpha: 0, duration: .25 }, c);
  const C = group(screen);
  tl.set(C, { autoAlpha: 0 }, 0).set(C, { autoAlpha: 1 }, c + .2);
  const bar2 = k.timer(c + .3, C, 3.4); bar2.style.cssText += ';left:30px;right:30px;top:100px';
  const opts = ['La Gioconda', 'L’Urlo', 'Notte stellata', 'Las Meninas'].map((name, i) => {
    const o = h('div', 'tu-btn tz-opt', name); o.style.left = `${i % 2 ? 158 : 14}px`; o.style.top = `${170 + Math.floor(i / 2) * 116}px`; C.append(o); return o;
  });
  tl.fromTo(opts, { autoAlpha: 0, y: 24, scale: .8 }, { autoAlpha: 1, y: 0, scale: 1, duration: .3, ease: 'back.out(2.5)', stagger: .1, immediateRender: false }, c + .3);
  const sc = h('div', 'tz-row'), n3 = h('b', 'tu-num', '0'); sc.style.top = '420px'; sc.append(h('span', '', 'Punti'), n3); C.append(sc);
  const say5 = k.say(c + .3, 'Ultimi 5 secondi: scegli tra *4');
  const tp = k.beat(c + 2.2);
  k.tap(tp, 78, 220, { target: opts[0] });
  k.stamp(tp + .3, 'esatto', 150, 80);
  tl.fromTo(sc, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, tp + .3);
  k.points(tp + .6, n3, 0, 20, { dur: .5 });
  k.lift(tp + 1);
  return Math.max(say5, tp + 1.3);
}
