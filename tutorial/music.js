// Tutorial · Moooseca!: uno strumento in più a ogni giro; si cerca la canzone a musica ferma (titolo finto «Volare»).
// Segue docs/tutorial-storyboard.md §11 e docs/tutorial.md. Strumenti disegnati con forme CSS (niente emoji).
export const css = `
.tm-slot { position: absolute; top: 70px; width: 130px; height: 190px; background: var(--paper); border: 4px solid var(--ink); border-radius: 16px; box-shadow: 0 5px 0 var(--ink); color: var(--ink); visibility: hidden; }
.tm-on { position: absolute; inset: 0; background: var(--gold); border-radius: 12px; visibility: hidden; }
.tm-ico { position: absolute; left: 11px; top: 26px; width: 100px; height: 100px; }
.tm-ico i { position: absolute; border: 4px solid var(--ink); box-sizing: border-box; }
.tm-lab { position: absolute; left: 0; right: 0; bottom: 14px; margin: 0; text-align: center; font: 400 22px/1 var(--bq-font-title); }
.tm-n { position: absolute; left: 8px; top: 6px; font: 400 22px/1 var(--bq-font-title); color: var(--cookie-2); }
.tm-bar { position: absolute; left: 24px; right: 24px; top: 30px; height: 40px; display: flex; border: 3px solid var(--ink); border-radius: 12px; overflow: hidden; font: 700 15px/34px var(--bq-font-text); text-align: center; }
.tm-bar span { flex: 1; }
.tm-bar span:first-child { background: var(--gold); border-right: 3px solid var(--ink); }
.tm-bar span:last-child { background: var(--paper-2); }
.tm-mark { position: absolute; left: 22px; top: 22px; width: 6px; height: 56px; border-radius: 3px; background: var(--ink); }
.tm-field { left: 24px; width: 222px; top: 96px; height: 52px; font-size: 26px; }
.tm-ph { position: absolute; left: 12px; font-weight: 400; opacity: .45; }
.tm-done { position: absolute; inset: 0; display: flex; align-items: center; padding: 0 12px; background: #fff8ec; visibility: hidden; }
.tm-sug { position: absolute; left: 24px; right: 24px; height: 60px; display: flex; flex-direction: column; justify-content: center; padding: 0 14px; background: var(--paper); border: 3px solid var(--ink); border-radius: 12px; visibility: hidden; }
.tm-sug b { font: 400 22px/1.1 var(--bq-font-title); }
.tm-sug small { font: 700 13px/1.2 var(--bq-font-text); opacity: .7; }
.tm-send { left: 60px; width: 180px; top: 300px; height: 64px; font-size: 28px; }
.tm-row { position: absolute; left: 24px; right: 24px; height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
  font: 400 22px/1 var(--bq-font-title); background: #fff8ec; border: 3px solid var(--ink); border-radius: 14px; visibility: hidden; }
`;

// strumenti: pezzi [classe di posizione css]; ogni elemento ha il suo stile in linea
const ICONS = {
  drums: ['left:18px;top:48px;width:64px;height:40px;background:var(--cookie);border-radius:6px 6px 12px 12px', 'left:18px;top:36px;width:64px;height:24px;background:var(--paper);border-radius:50%',
    'left:10px;top:4px;width:8px;height:46px;background:var(--ink);border-radius:4px;transform:rotate(-24deg)', 'left:82px;top:4px;width:8px;height:46px;background:var(--ink);border-radius:4px;transform:rotate(24deg)'],
  bass: ['left:46px;top:0;width:8px;height:56px;background:var(--ink);border-radius:3px', 'left:34px;top:32px;width:32px;height:34px;background:var(--cookie-2);border-radius:50%',
    'left:24px;top:52px;width:52px;height:46px;background:var(--cookie-2);border-radius:50%', 'left:38px;top:74px;width:24px;height:6px;background:var(--paper);border-width:2px;border-radius:3px'],
  piano: ['left:6px;top:28px;width:88px;height:58px;background:var(--paper);border-radius:8px', 'left:28px;top:28px;width:3px;height:58px;background:var(--ink);border-width:0', 'left:50px;top:28px;width:3px;height:58px;background:var(--ink);border-width:0',
    'left:70px;top:28px;width:3px;height:58px;background:var(--ink);border-width:0', 'left:22px;top:28px;width:14px;height:34px;background:var(--ink);border-radius:0 0 4px 4px', 'left:62px;top:28px;width:14px;height:34px;background:var(--ink);border-radius:0 0 4px 4px'],
  voice: ['left:24px;top:30px;width:52px;height:38px;border-top:0;border-radius:0 0 26px 26px', 'left:36px;top:2px;width:28px;height:48px;background:var(--gold);border-radius:14px',
    'left:47px;top:66px;width:6px;height:18px;background:var(--ink);border-width:0', 'left:34px;top:82px;width:32px;height:8px;background:var(--ink);border-radius:4px'],
};

export default function scene(k, t) {
  const { tl, h, tv, screen } = k, B = k.BEAT;

  // 1 · cosa vedi: quattro strumenti entrano uno per giro e si accendono a tempo
  k.section(t, 1);
  const slots = [['drums', 'Batteria'], ['bass', 'Basso'], ['piano', 'Piano'], ['voice', 'Voce']].map(([kind, name], i) => {
    const slot = h('div', 'tm-slot'), on = h('i', 'tm-on'), ico = h('div', 'tm-ico');
    ICONS[kind].forEach((css) => { const e = h('i'); e.style.cssText = css; ico.append(e); });
    slot.append(on, h('b', 'tm-n', String(i + 1)), ico, h('p', 'tm-lab', name));
    slot.style.left = `${27 + i * 148}px`;
    tv.append(slot);
    const at = t + .4 + i * 2 * B;
    tl.fromTo(slot, { y: 40, scale: .6, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: .45, ease: 'back.out(2.5)', immediateRender: false }, at)
      .fromTo(on, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: false }, at + .25)
      .to(ico, { rotation: 8, duration: .1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, at + .3);
    k.cue(at + .25, 'pop');
    return slot;
  });
  k.pose(t + 1, 'point');
  let s = k.say(t + .9, 'Uno *strumento alla volta');

  // 2 · col dito: 10 s di musica, poi a musica ferma si cerca «Vola…», si tocca il suggerimento, Invia
  s = k.beat(s);
  k.section(s, 2);
  k.focus(s, 'phone');
  k.pose(s, 'idle');
  const bar = h('div', 'tm-bar'), mark = h('i', 'tm-mark');
  bar.append(h('span', '', 'Musica 10 s'), h('span', '', 'Silenzio 10 s'));
  const field = h('div', 'tu-field tm-field'), ph = h('span', 'tm-ph', 'Cerca la canzone');
  field.append(ph);
  const done = h('div', 'tm-done'); done.append(h('b', '', 'Volare'));
  field.append(done);
  const sugg = (title, by, y) => { const e = h('div', 'tm-sug'); e.style.top = `${y}px`; e.append(h('b', '', title), h('small', '', by)); screen.append(e); return e; };
  const s1 = sugg('Volare', 'Coro dei Biscotti', 160), s2 = sugg('Volami via', 'Duo Piuma', 226);
  const send = h('div', 'tu-btn tm-send', 'Invia');
  screen.append(bar, mark, field, send);
  const kb = k.keyboard();
  tl.set(send, { autoAlpha: .4 }, 0);
  tl.fromTo([bar, mark], { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, s + .15);
  tl.fromTo([field, send], { y: 20 }, { y: 0, duration: .3, immediateRender: false }, s + .15);
  tl.fromTo(mark, { x: 0 }, { x: 124, duration: 1.6, ease: 'none', immediateRender: false }, s + .5)   // 10 s di musica
    .to(mark, { x: 252, duration: 4.4, ease: 'none' }, s + 2.1);                                            // poi silenzio
  const say2 = k.say(s + .5, 'Cerca la canzone e *Invia');
  const typ = k.beat(s + 2.3);
  tl.set(ph, { autoAlpha: 0 }, typ - .1);
  const typed = k.type(typ, field, 'vola', { kb, each: .22 });
  tl.fromTo([s1, s2], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .25, stagger: .12, immediateRender: false }, typed + .1);
  const pick = k.beat(typed + .8);
  k.tap(pick, 150, 190, { target: s1 });
  tl.to([s1, s2], { autoAlpha: 0, duration: .2 }, pick + .15)
    .fromTo(done, { autoAlpha: 0 }, { autoAlpha: 1, duration: .15, immediateRender: false }, pick + .15)
    .to(kb.el, { autoAlpha: 0, y: 60, duration: .25 }, pick + .2)
    .to(send, { autoAlpha: 1, duration: .2 }, pick + .3);
  const go = k.beat(pick + 1.1);
  k.tap(go, 150, 332, { target: send });
  k.stamp(go + .3, 'esatto', 150, 230);
  k.lift(go + .7);
  k.pose(go + .3, 'cheer');

  // 3 · punti: 300 al primo strumento, 50 in meno a ogni giro
  s = k.beat(Math.max(say2, go + 1.8));
  k.section(s, 3);
  k.pose(s, 'point');
  tl.to([bar, mark, field, send], { autoAlpha: 0, duration: .2 }, s);
  const rows = [['1° strumento', 300], ['2° strumento', 250], ['3° strumento', 200], ['4° strumento', 150]].map(([label, pts], i) => {
    const r = h('div', 'tm-row'), n = h('b', 'tu-num', '0');
    r.style.top = `${110 + i * 86}px`;
    r.append(h('span', '', label), n);
    screen.append(r);
    tl.fromTo(r, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'back.out(2)', immediateRender: false }, s + .4 + i * 1.5 * B);
    k.points(s + .5 + i * 1.5 * B, n, 0, pts);
    return r;
  });
  return k.say(s + .3, 'Prima la indovini, *più vale: fino a 300');
}
