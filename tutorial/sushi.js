// Tutorial · All you can quiz: piatti sul nastro e 3 tavoli; si trascina il piatto sul tavolo.
// Regole mostrate: +25, +35 dal 4° di fila, esca/errore -15, nigiri d'oro x2 per 10 s, wasabi blocca 5 s, miglior chef +75.
// Dati finti: tavoli Frutta · Colori · Animali; punteggio 0 > 25 > 50 > 75 > 110 > 95 > 145.
export const css = `
.ts-img { display: block; image-rendering: pixelated; }
.ts-chip { position: absolute; left: 16px; top: 14px; padding: 6px 12px; font-size: 20px; border-width: 3px; box-shadow: none; visibility: hidden; }
.ts-belt { position: absolute; left: 0; width: 100%; background: var(--cookie-2); border-block: 4px solid var(--paper); visibility: hidden; }
.ts-dish { position: absolute; display: flex; flex-direction: column; align-items: center; visibility: hidden; }
.ts-dish .tu-card { position: static; padding: 3px 10px; margin-top: 2px; font-size: 18px; border-width: 3px; box-shadow: none; }
.ts-bait .tu-card { background: var(--red); color: var(--paper); }
.ts-gold .tu-card { background: var(--gold); }
.ts-table { position: absolute; visibility: hidden; }
.ts-table .tu-card { position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: max-content; padding: 2px 10px; font-size: 18px; border-width: 3px; box-shadow: none; z-index: 1; }
.ts-score { position: absolute; left: 0; right: 0; top: 12px; text-align: center; visibility: hidden; }
.ts-pips { position: absolute; left: 0; right: 0; top: 70px; display: flex; justify-content: center; gap: 10px; margin: 0; padding: 0; list-style: none; visibility: hidden; }
.ts-pips li { width: 20px; height: 20px; border: 3px solid var(--ink); border-radius: 50%; background: var(--paper); overflow: hidden; }
.ts-pips i { display: block; height: 100%; background: var(--gold); transform: scale(0); }
.ts-fl { position: absolute; width: 100px; margin: 0; text-align: center; visibility: hidden; z-index: 3; }
.ts-fl.ts-neg { color: var(--red); }
.ts-x2 { position: absolute; width: 40px; height: 40px; right: -6px; top: 22px; font-size: 20px; padding: 0; border-radius: 50%; background: var(--gold); border-width: 3px; box-shadow: none; visibility: hidden; z-index: 2; }
.ts-lock { position: absolute; left: 100px; top: 262px; width: 100px; height: 110px; visibility: hidden; }
.ts-lock i { position: absolute; display: block; }
.ts-shackle { left: 24px; top: 0; width: 52px; height: 56px; border: 10px solid var(--ink); border-bottom: 0; border-radius: 30px 30px 0 0; }
.ts-lockbody { left: 6px; top: 44px; width: 88px; height: 64px; background: var(--gold); border: 5px solid var(--ink); border-radius: 12px; }
.ts-keyhole { left: 42px; top: 64px; width: 16px; height: 24px; background: var(--ink); border-radius: 8px 8px 3px 3px; }
.ts-flame { position: absolute; top: 300px; width: 64px; height: 56px; transform-origin: 50% 100%; visibility: hidden; }
.ts-title { position: absolute; left: 0; right: 0; top: 24px; margin: 0; text-align: center; font: 400 34px/1 var(--bq-font-title); visibility: hidden; }
.ts-row { position: absolute; left: 24px; right: 24px; height: 62px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 26px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
.ts-hat { position: absolute; left: 12px; top: 88px; width: 54px; height: 46px; visibility: hidden; z-index: 2; }
.ts-hat i { position: absolute; display: block; background: var(--paper); border: 4px solid var(--ink); }
.ts-puff { left: 0; top: 0; width: 54px; height: 32px; border-radius: 50% 50% 10px 10px; }
.ts-band { left: 6px; top: 28px; width: 42px; height: 16px; border-radius: 4px; }
.ts-chef { position: absolute; left: 78px; top: 430px; width: 144px; visibility: hidden; }
`;

export default function scene(k, t) {
  const { tl, h, tv, screen } = k;
  const A = '/assets/sushi/';
  const pop = (at, els, o = {}) => tl.fromTo(els, { autoAlpha: 0, y: 14, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false, ...o }, at);
  const setNum = (at, el, v) => tl.set(el, { textContent: v }, at); // cambia di colpo, sicuro anche col salto di tempo
  const img = (name, w) => { const i = h('img', 'ts-img'); i.src = `${A}${name}.png`; i.alt = ''; i.style.width = `${w}px`; return i; };
  // Piatto con la sua parola; `kind`: '' normale · 'bait' esca · 'gold' nigiri d'oro
  const dish = (parent, plate, word, kind, size, left, top) => {
    const d = h('div', `ts-dish ts-${kind}`), w = size + 40;
    d.style.cssText = `left:${left}px;top:${top}px;width:${w}px`;
    d.append(img(plate, size), h('b', 'tu-card', word));
    parent.append(d);
    return d;
  };

  // ---- dati dei tavoli (sul telefono: 3 tavoli in basso) ----
  const TABLES = [['tavolo-rosso', 'Frutta'], ['tavolo-blu', 'Colori'], ['tavolo-crema', 'Animali']];

  // 1 · cosa vedi: 3 tavoli finti e il nastro con i piatti-parola, 3 ondate da 40 s
  k.section(t, 1);
  const tvTables = TABLES.map(([name, label], i) => {
    const w = h('div', 'ts-table'), x = 15 + i * 210;
    w.style.cssText = `left:${x}px;top:250px;width:190px;height:90px`;
    const lab = h('b', 'tu-card', label);
    lab.style.top = '10px';
    w.append(img(name, 190), lab);
    tv.append(w);
    return w;
  });
  const wave = h('b', 'tu-card ts-chip', '3 ondate · 40 s'), tvBelt = h('div', 'ts-belt');
  tvBelt.style.cssText = 'top:80px;height:110px';
  tv.append(tvBelt, wave);
  tl.fromTo(tvTables, { y: 60, scale: .5, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: .45, ease: 'back.out(2.2)', stagger: k.BEAT, immediateRender: false }, t);
  tvTables.forEach((_, i) => k.cue(t + .3 + i * k.BEAT, 'thud'));
  k.pose(t + .6, 'point');
  const say1 = k.say(t + .5, 'Piatti sul nastro, *3 tavoli');
  const b0 = k.beat(t + 1.9);
  pop(b0, [tvBelt, wave], { y: 0 });
  const stream = [['piatto-rosso', 'Mela'], ['piatto-blu', 'Blu'], ['piatto-nigiri', 'Gatto']].map(([p, w], i) => {
    const d = dish(tv, p, w, '', 64, 0, 92);
    tl.fromTo(d, { x: -110, autoAlpha: 1 }, { x: 760, duration: 2.2, ease: 'none', immediateRender: false }, b0 + .3 + i * .45);
    return d;
  });
  const beltEnd = b0 + .3 + 2 * .45 + 2.2;

  // 2 · col dito
  let s = k.beat(Math.max(say1, beltEnd - 1));
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const old = [...screen.children];
  const score = h('b', 'tu-num ts-score', '0'), pips = h('ul', 'ts-pips'), belt = h('div', 'ts-belt');
  belt.style.cssText = 'top:140px;height:120px';
  const pipEl = [0, 1, 2, 3].map(() => { const li = h('li'), i = h('i'); li.append(i); pips.append(li); return i; });
  screen.append(belt, score, pips);
  const tab = TABLES.map(([name, label], i) => {
    const w = h('div', 'ts-table'), lab = h('b', 'tu-card', label);
    w.style.cssText = `left:${8 + i * 96}px;top:490px;width:92px;height:80px`;
    lab.style.top = '0';
    const im = img(name, 92); im.style.marginTop = '34px';
    w.append(im, lab);
    screen.append(w);
    return w;
  });
  pop(s + .1, [belt, score, pips, ...tab]);
  const tx = (i) => 8 + i * 96 + 46, TY = 530; // centro del tavolo i
  const floater = (at, text, x, neg) => {
    const f = h('b', `tu-num ts-fl${neg ? ' ts-neg' : ''}`, text);
    f.style.cssText = `left:${x - 50}px;top:390px`;
    screen.append(f);
    tl.fromTo(f, { y: 20, scale: .5, autoAlpha: 0 }, { y: -6, scale: 1, autoAlpha: 1, duration: .3, ease: 'back.out(2.5)', immediateRender: false }, at)
      .to(f, { y: -34, autoAlpha: 0, duration: .35, ease: 'power1.in' }, at + .7);
  };
  const bump = (at, el) => tl.fromTo(el, { scale: 1 }, { scale: 1.2, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, at);
  // Un piatto arriva sul nastro e viene trascinato sul tavolo i; restituisce { land, end }
  const serve = (at, plate, word, kind, i, dur = .55) => {
    const d = dish(screen, plate, word, kind, 60, 102, 150);
    tl.fromTo(d, { x: -130, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .3, ease: 'power2.out', immediateRender: false }, at - .35);
    k.drag(at, d, [150, 180], [tx(i), TY - 100], { dur });
    tl.to(d, { autoAlpha: 0, duration: .15 }, at + dur + .25);
    const land = at + dur;
    bump(land + .05, tab[i]);
    return land;
  };
  const putScore = (at, v) => { setNum(at, score, v); bump(at, score); k.cue(at, 'coin'); };
  // piatti sullo sfondo, spenti: il nastro non resta vuoto
  [['piatto-maki', 0], ['piatto-blu', 1.2], ['piatto-nigiri', 2.4]].forEach(([p, d0]) => {
    const bg = img(p, 44); bg.className = 'ts-img ts-flame'; bg.style.cssText = 'top:204px;width:44px;height:auto;left:0';
    screen.insertBefore(bg, belt.nextSibling);
    tl.fromTo(bg, { x: -60, autoAlpha: .45 }, { x: 320, autoAlpha: .45, duration: 3.6, ease: 'none', repeat: 4, immediateRender: false }, s + d0);
  });
  const say2a = k.say(s + .4, '*Trascina il piatto sul tavolo');

  // +25: Mela su Frutta
  const d1 = k.beat(s + 1.8), l1 = serve(d1, 'piatto-rosso', 'Mela', '', 0);
  floater(l1, '+25', tx(0)); putScore(l1, 25);
  tl.to(pipEl[0], { scale: 1, duration: .25, ease: 'back.out(3)' }, l1);
  k.pose(l1, 'cheer');

  // altre 3 di fila: al 4° +35
  let c = k.beat(Math.max(say2a, l1 + 1.2));
  const say2b = k.say(c, 'Dal *4° di fila: +35');
  c = k.beat(c + .6);
  [['piatto-nigiri', 'Pera', 50, 25], ['piatto-maki', 'Uva', 75, 25], ['piatto-rosso', 'Banana', 110, 35]].forEach(([p, w, tot, gain], j) => {
    const l = serve(c + j * .85, p, w, '', 0, .4);
    floater(l, `+${gain}`, tx(0)); putScore(l, tot);
    tl.to(pipEl[j + 1], { scale: 1, duration: .25, ease: 'back.out(3)' }, l);
    if (j === 2) k.cue(l + .1, 'ding');
  });
  const afterStreak = c + 2 * .85 + .4 + .7;

  // esca: -15, trombone, la serie si spezza
  c = k.beat(Math.max(say2b, afterStreak));
  const say2c = k.say(c, 'Esca o errore: *-15');
  const e0 = k.beat(c + .9), le = serve(e0, 'piatto-blu', 'Sedia', 'bait', 0);
  k.stamp(le + .1, 'mancato', 150, 330);
  floater(le + .1, '-15', tx(0), true); putScore(le + .1, 95);
  tl.to(pipEl, { scale: 0, duration: .2 }, le + .3);
  k.pose(le + .2, 'bow');

  // nigiri d'oro su Animali: x2 per 10 s; poi un piatto giusto vale il doppio
  c = k.beat(Math.max(say2c, le + 1.3));
  const say2d = k.say(c, 'Oro: *x2 per 10 secondi');
  const g0 = k.beat(c + .9), lg = serve(g0, 'piatto-oro', 'Oro', 'gold', 2);
  const x2 = h('b', 'tu-card ts-x2', 'x2'); tab[2].append(x2);
  pop(lg + .1, x2, { y: 0, ease: 'back.out(3)' });
  const x2bar = k.timer(lg + .2, tab[2], 2.4);
  x2bar.style.cssText = 'left:0;top:74px;width:92px;visibility:hidden';
  pop(lg + .15, x2bar, { y: 0 });
  const g1 = k.beat(lg + .8), lg2 = serve(g1, 'piatto-nigiri', 'Gatto', '', 2, .5);
  floater(lg2, '+50', tx(2)); putScore(lg2, 145);
  tl.to([x2, x2bar], { autoAlpha: 0, duration: .2 }, lg2 + 1.2);

  // wasabi: lo schermo trema, lucchetto per 5 s
  c = k.beat(Math.max(say2d, lg2 + 1.1));
  const say2e = k.say(c, 'Wasabi: bloccato *5 s');
  const w0 = k.beat(c + .9), lw = serve(w0, 'piatto-wasabi', 'Wasabi', 'bait', 1);
  const lock = h('div', 'ts-lock'), flames = [30, 206].map((x) => { const f = img('fiamme', 64); f.className = 'ts-img ts-flame'; f.style.left = `${x}px`; return f; });
  lock.append(h('i', 'ts-shackle'), h('i', 'ts-lockbody'), h('i', 'ts-keyhole'));
  screen.append(lock, ...flames);
  tl.to(screen, { x: 7, duration: .05, yoyo: true, repeat: 7, ease: 'none' }, lw);
  k.cue(lw, 'buzz');
  pop(lw + .2, [lock, ...flames], { y: 0, scale: 1, ease: 'back.out(3)' });
  tl.fromTo(lock, { rotation: 0 }, { rotation: 6, duration: .12, yoyo: true, repeat: 3, immediateRender: false }, lw + .5);
  tl.to(flames, { scaleY: 1.3, duration: .2, yoyo: true, repeat: 9, ease: 'sine.inOut' }, lw + .3);
  const wbar = k.timer(lw + .4, screen, 2.6);
  wbar.style.cssText = 'left:60px;right:60px;top:392px;visibility:hidden;background:var(--paper)';
  wbar.firstChild.style.background = 'var(--red)';
  pop(lw + .3, wbar, { y: 0 });
  k.lift(lw + .6);
  const wEnd = lw + 2.6;

  // 3 · punti: il miglior chef dell'ondata prende il cappello e +75
  s = k.beat(Math.max(say2e, wEnd));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to([...screen.children].filter((e) => !old.includes(e)), { autoAlpha: 0, duration: .2 }, s);
  const title = h('p', 'ts-title', 'Fine ondata'), chef = img('biscotto-chef', 144);
  chef.className = 'ts-img ts-chef';
  const rows = [['Mia', 145], ['Teo', 120], ['Lia', 95]].map(([n, v], i) => {
    const r = h('div', 'ts-row'), num = h('b', 'tu-num', String(v));
    r.style.top = `${132 + i * 76}px`;
    r.append(h('span', '', n), num);
    screen.append(r);
    return [r, num];
  });
  const hat = h('div', 'ts-hat'); hat.append(h('i', 'ts-puff'), h('i', 'ts-band'));
  screen.append(title, chef, hat);
  pop(s + .1, title);
  tl.fromTo(rows.map((r) => r[0]), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', stagger: k.BEAT, immediateRender: false }, s + .3);
  pop(s + 1, chef, { y: 40 });
  const say3 = k.say(s + .3, 'Miglior chef dell\'ondata: *+75');
  const hd = k.beat(s + 1.4);
  tl.fromTo(hat, { y: -140, rotation: -20, autoAlpha: 1 }, { y: 0, rotation: 0, duration: .5, ease: 'bounce.out', immediateRender: false }, hd);
  k.cue(hd + .35, 'thud');
  k.points(hd + .7, rows[0][1], 145, 220, { dur: .8 });
  tl.fromTo(chef, { y: 0 }, { y: -14, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, hd + .7);
  return Math.max(say3, hd + 1.6);
}
