// Tutorial · Identikit: sagoma nera di un VIP finto, indizi che fanno scendere il valore, 3 vite, «Quasi!», sagoma svelata.
// Dati finti: «Gino Bellavista»; il primo indizio vale 250, il primo a indovinare prende +50.
export const css = `
.ti-fig { position: absolute; overflow: hidden; background: var(--paper-2); border: 4px solid var(--ink); border-radius: 14px; visibility: hidden; }
.ti-fig i { position: absolute; display: block; background: var(--ink); }
.ti-head { left: 28%; top: 9%; width: 44%; height: 38%; border-radius: 50%; }
.ti-body { left: 8%; top: 52%; width: 84%; height: 60%; border-radius: 50% 50% 0 0; }
.ti-col .ti-head { background: var(--gold); }
.ti-col .ti-body { background: var(--cookie-2); }
.ti-col .ti-eye { top: 24%; width: 5%; height: 6%; border-radius: 50%; background: var(--ink); }
.ti-col .ti-eye:nth-of-type(3) { left: 40%; }
.ti-col .ti-eye:nth-of-type(4) { left: 55%; }
.ti-tag { position: absolute; left: 30px; top: 252px; width: 170px; height: 36px; font-size: 18px; border-width: 3px; padding: 0; visibility: hidden; }
.ti-val { position: absolute; left: 30px; top: 298px; width: 170px; height: 46px; display: flex; align-items: center; justify-content: space-between; padding: 0 12px;
  font: 700 20px/1 var(--bq-font-text); visibility: hidden; }
.ti-clue { position: absolute; left: 234px; width: 340px; height: 90px; padding: 0 16px; text-align: left; place-items: center start; visibility: hidden; }
.ti-clue small { display: block; font: 700 16px/1 var(--bq-font-text); color: var(--cookie-2); margin-bottom: 6px; }
.ti-clue b { font: 400 25px/1 var(--bq-font-title); }
.ti-hearts { position: absolute; left: 0; right: 0; top: 14px; display: flex; justify-content: center; gap: 8px; visibility: hidden; }
.ti-hearts svg { width: 34px; height: 31px; overflow: visible; }
.ti-hearts path { fill: var(--cookie); stroke: var(--ink); stroke-width: 7; stroke-linejoin: round; }
.ti-field { left: 36px; top: 178px; width: 228px; height: 54px; font-size: 24px; visibility: hidden; }
.ti-send { left: 90px; top: 246px; width: 120px; height: 50px; font-size: 24px; visibility: hidden; }
.ti-row { position: absolute; left: 24px; right: 24px; height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 26px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
.ti-shh { left: 70px; top: 340px; width: 160px; height: 96px; font-size: 56px; visibility: hidden; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const pop = (at, els, o = {}) => tl.fromTo(els, { autoAlpha: 0, y: 14, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false, ...o }, at);
  const setNum = (at, el, v) => tl.set(el, { textContent: v }, at); // numero che cambia di colpo, sicuro anche col salto di tempo
  // Sagoma generica: testa e busto con forme CSS; con `color` aggiunge occhi e tinte (la sagoma «svelata»)
  const fig = (w, hgt, color) => {
    const f = h('div', `ti-fig${color ? ' ti-col' : ''}`);
    f.style.cssText += `;width:${w}px;height:${hgt}px`;
    f.append(h('i', 'ti-head'), h('i', 'ti-body'));
    if (color) { const a = h('i', 'ti-eye'), b = h('i', 'ti-eye'); f.append(a, b); }
    return f;
  };

  // 1 · cosa vedi: sagoma nera sulla TV, tre indizi uno dopo l'altro e il valore che scende
  k.section(t, 1);
  const big = fig(170, 222), tag = h('b', 'tu-card ti-tag', 'Sospettato n. 1'), val = h('div', 'tu-card ti-val');
  big.style.left = '30px'; big.style.top = '20px';
  const vn = h('b', 'tu-num', '250');
  val.append(h('span', '', 'Vale'), vn);
  tv.append(big, tag, val);
  tl.fromTo(big, { y: -300, rotation: -6, autoAlpha: 1 }, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out', immediateRender: false }, t);
  k.cue(t + .4, 'thud');
  pop(t + .7, [tag, val]);
  k.pose(t + .9, 'point');
  const clues = [['Indizio 1', 'Ha una chitarra rossa'], ['Indizio 2', 'Vive vicino al mare'], ['Indizio 3', 'Gira film in bianco e nero']];
  const cEls = clues.map(([n, x], i) => { const c = h('div', 'tu-card ti-clue'); c.style.top = `${22 + i * 104}px`; c.append(h('small', '', n), h('b', '', x)); tv.append(c); return c; });
  const say1 = k.say(t + .9, 'Chi è la *sagoma? Un indizio ogni 11 s');
  const c0 = k.beat(t + 1.6);
  cEls.forEach((c, i) => {
    const at = c0 + i * 1.3;
    tl.fromTo(c, { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, at);
    k.cue(at, 'pop');
    if (i) {
      setNum(at, vn, [250, 200, 150][i]);
      tl.fromTo(vn, { scale: 1.3 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, at);
    }
  });

  // 2 · col dito: un nome quasi giusto (nessuna vita persa), poi quello giusto: sagoma svelata
  let s = k.beat(Math.max(say1, c0 + 2.6 + .6));
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const hearts = h('div', 'ti-hearts');
  hearts.innerHTML = '<svg viewBox="0 0 34 31"><path d="M17 28C3 18 3 5 10 4c4-1 7 2 7 5 0-3 3-6 7-5 7 1 7 14-7 24z"/></svg>'.repeat(3);
  const mini = fig(88, 108), mc = fig(88, 108, true);
  mini.style.cssText += ';left:106px;top:56px'; mc.style.cssText += ';left:106px;top:56px';
  const kb = k.keyboard();
  const field1 = h('div', 'tu-field ti-field'), field2 = h('div', 'tu-field ti-field'), send = h('div', 'tu-btn ti-send', 'Invia');
  [hearts, mini, mc, field1, field2, send, kb.el].forEach((e) => { e.style.visibility = 'hidden'; });
  screen.append(hearts, mini, mc, field1, field2, send);
  const say2 = k.say(s + .4, 'Scrivi il nome: *3 vite');
  pop(s + .1, [hearts, mini, field1, send, kb.el]);
  const doSend = (at) => { k.tap(at, 150, 271, { target: send }); return at + .3; };
  const t1 = k.type(k.beat(s + 1.2), field1, 'Gino Belavista', { kb, each: .12 }); // refuso: quasi giusto
  const a1 = k.beat(t1 + .1);
  doSend(a1);
  k.stamp(a1 + .3, 'quasi', 150, 350, { small: 'nessuna vita persa' });
  tl.to(hearts.querySelectorAll('svg'), { rotation: (i) => (i % 2 ? -12 : 12), duration: .1, yoyo: true, repeat: 3, ease: 'power1.inOut' }, a1 + .45);
  k.pose(a1 + .3, 'bow');
  const swap = a1 + 1.6;
  tl.to(field1, { autoAlpha: 0, duration: .2 }, swap).fromTo(field2, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2, immediateRender: false }, swap + .1);
  const t2 = k.type(swap + .3, field2, 'Gino Bellavista', { kb, each: .12 });
  const a2 = k.beat(t2 + .1);
  doSend(a2);
  k.stamp(a2 + .3, 'esatto', 150, 350);
  tl.fromTo(mc, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'back.out(2.5)', immediateRender: false }, a2 + .45);
  k.pose(a2 + .5, 'cheer');
  k.lift(a2 + 1.1);

  // 3 · punti: più presto si indovina più vale (250 al primo indizio), +50 al primo; Biscotto fa «shh»
  s = k.beat(Math.max(say2, a2 + 1.7));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to([...screen.children], { autoAlpha: 0, duration: .2 }, s);
  const row = (label, y) => { const r = h('div', 'ti-row'), n = h('b', 'tu-num', '0'); r.style.top = `${y}px`; r.append(h('span', '', label), n); screen.append(r); return [r, n]; };
  const [r1, n1] = row('1° indizio', 90), [r2, n2] = row('Il primo', 190), shh = h('b', 'tu-card ti-shh', 'Shh!');
  screen.append(shh);
  tl.fromTo([r1, r2], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: k.BEAT, immediateRender: false }, s + .1);
  k.points(s + .5, n1, 0, 250);
  k.points(s + .5 + 2 * k.BEAT, n2, 0, 50, { prefix: '+' });
  const say3 = k.say(s + .3, 'Prima lo prendi, più *vale');
  const s2 = k.beat(Math.max(say3, s + 2.4));
  k.pose(s2, 'point');
  tl.fromTo(shh, { autoAlpha: 0, scale: .3, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -5, duration: .4, ease: 'back.out(3)', immediateRender: false }, s2);
  return k.say(s2 + .1, '*Non svelarlo!', { shout: true });
}
