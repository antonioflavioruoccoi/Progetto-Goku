// Tutorial delle manche: mini-cartone prima della schermata d'intro che MOSTRA le regole (un dito finto gioca
// una risposta finta). app.js chiama window.goTutorial a ogni aggiornamento. Il tempo parte da room.tutorial_at
// (orologio del server), come la sigla: TV e telefoni vanno insieme e un ricaricamento riprende al punto giusto.
// Ogni manche è un modulo in tutorial/<id>.js, caricato solo quando serve (vedi docs/tutorial.md).
import { createSprite } from './mascot.js';
import { h, reduce, vibrateIfActive } from './round-kit.js';
import { playSigla, prepareSigla, stopSigla, SLOW } from './sigla-audio.js';
import { frame, poseAt, siglaSeconds } from './sigla.js';

export const BEAT = .4 * SLOW; // un battito dello swing della sigla (~127 bpm): sezioni e tocchi cadono qui
const LEAD = 2.2; // dalla manche 2 il tutorial parte dopo lo stacco (goStacco)
const IDS = ['population', 'chronology', 'puzzle', 'meadow', 'vault', 'identikit', 'sushi', 'flashback', 'punti', 'cartolina', 'music'];
const PHONE = [300, 600], TV = [640, 360]; // misure di disegno: le scene lavorano in questi px, il motore scala
const st = { key: '', root: null, tl: null, raf: 0, t0: 0, drawn: -1, sprite: null, poses: [], talks: [], counts: [], timer: 0, slow: 1 };

// Mano guantata da cartone: la punta dell'indice è nel punto (0,0) dell'elemento
const GLOVE = `<svg viewBox="-22 -2 64 84" aria-hidden="true"><path d="M-6 30V6a6 6 0 0 1 12 0v20l2-1a6 6 0 0 1 10 2 6 6 0 0 1 10 3
6 6 0 0 1 10 5v17c0 12-8 20-20 20H6C-6 72-14 62-14 50v-9a6 6 0 0 1 8-6z" fill="#fff8ec" stroke="#211c2b" stroke-width="4" stroke-linejoin="round"/>
<path d="M6 26v12M18 27v10M28 31v7" stroke="#211c2b" stroke-width="3" stroke-linecap="round"/>
<rect x="-12" y="70" width="44" height="12" rx="5" fill="#e9b978" stroke="#211c2b" stroke-width="4"/></svg>`;

// ---------- scena comune ----------
function build(isHost, onSkip, css) {
  const root = h('div', 'sg tu');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Come si gioca');
  if (css) root.append(h('style', '', css));
  const device = (kind, [w, hgt]) => {
    const box = h('div', `tu-dev tu-${kind}`), inner = h('div', 'tu-dev-in'), screen = h('div', 'tu-screen');
    inner.style.width = `${w}px`;
    inner.style.height = `${hgt}px`;
    inner.append(screen);
    box.append(inner);
    return { box, inner, screen, kind, w, h: hgt };
  };
  const tv = device('tv', TV), phone = device('phone', PHONE);
  const host = h('div', 'tu-host');
  st.sprite = createSprite('biscotto');
  st.sprite.canvas.setAttribute('aria-hidden', 'true');
  host.append(st.sprite.canvas);
  const head = h('div', 'tu-head');
  const dots = [1, 2, 3].map(() => h('li', '', ''));
  dots.forEach((d) => d.append(h('i')));
  const list = h('ol', 'tu-dots');
  list.setAttribute('aria-hidden', 'true');
  list.append(...dots);
  head.append(h('p', 'tu-tag', 'Come si gioca'), list);
  const say = h('div', 'tu-say');
  say.setAttribute('aria-live', 'polite');
  root.append(h('div', 'tu-paper'), tv.box, phone.box, host, head, say, h('div', 'sg-film'), h('div', 'sg-iris'));
  if (isHost) {
    const skip = h('button', 'sg-skip', 'Salta');
    skip.type = 'button';
    skip.addEventListener('click', onSkip);
    root.append(skip);
  }
  document.body.append(root);
  return { root, tv, phone, host, dots, say };
}

// Spazio di TV e telefono: verticale = uno alla volta al centro; orizzontale = TV a sinistra, telefono a destra
function measure() {
  const W = innerWidth, H = innerHeight, tall = H >= W;
  const tvS = tall ? Math.min(W * .94 / TV[0], H * .5 / TV[1]) : Math.min(W * .5 / TV[0], H * .62 / TV[1]);
  const phS = tall ? Math.min(H * .56 / PHONE[1], W * .66 / PHONE[0]) : Math.min(H * .8 / PHONE[1], W * .32 / PHONE[0]);
  return { W, H, tall, tvS, phS };
}

// ---------- attrezzi per le scene (tutti seek-safe: solo tween della timeline) ----------
function kit(tl, d, L, cue) {
  const fingers = new Map();
  const dev = (x) => (x === 'tv' ? d.tv : d.phone);
  const k = {
    tl, L, BEAT, cue, h,
    tv: d.tv.screen, screen: d.phone.screen,
    beat: (t) => Math.ceil(t / BEAT - 1e-6) * BEAT, // primo battito dopo t
    pose: (t, state) => st.poses.push([t, state]),
    // Una scritta alla volta: almeno 1 s + 0,4 s a parola. '*parola' = parola chiave a miele. Restituisce la fine.
    say(t, text, { dur = 0, shout = false } = {}) {
      const p = h('p', shout ? 'tu-line tu-shout' : 'tu-line');
      for (const w of text.split(' ')) {
        const key = w.includes('*'); // '*parola', "l'*autore" o 'ordine*': l'asterisco non si vede mai
        p.append(h('span', key ? 'tu-word tu-key' : 'tu-word', w.replaceAll('*', '')), ' ');
      }
      d.say.append(p);
      const words = [...p.children], each = .07, len = Math.max(dur, 1 + .4 * words.length);
      tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: false }, t)
        .fromTo(words, { y: '.45em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .22, ease: 'back.out(3)', stagger: each, immediateRender: false }, t)
        .to(p, { autoAlpha: 0, y: '-.3em', duration: .15 }, t + len);
      words.forEach((w, i) => w.classList.contains('tu-key') &&
        tl.to(w, { scale: 1.18, rotation: -3, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out' }, t + i * each + .2));
      st.talks.push([t, t + Math.min(len * .5, .3 * words.length)]);
      return t + len + .15;
    },
    // Pallino della sezione (1 cosa vedi · 2 col dito · 3 punti)
    section(t, n) {
      tl.fromTo(d.dots[n - 1].firstChild, { scale: 0 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, t);
      cue(t, 'flip');
      return t;
    },
    // In verticale si vede un solo schermo: l'altro esce. In orizzontale l'altro si abbassa di tono.
    focus(t, which, instant) {
      const on = dev(which).box, off = dev(which === 'tv' ? 'phone' : 'tv').box, dur = instant ? 0 : 1;
      if (L.tall) {
        tl.to(off, { autoAlpha: 0, y: which === 'tv' ? 60 : -60, scale: .85, duration: .25 * dur, ease: 'power2.in' }, t)
          .fromTo(on, { autoAlpha: 0, y: which === 'tv' ? -60 : 60, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .4 * dur, ease: 'back.out(1.6)', immediateRender: false }, t + .2 * dur);
      } else {
        tl.to(off, { autoAlpha: .45, scale: .92, duration: .3 * dur }, t).to(on, { autoAlpha: 1, scale: 1, duration: .3 * dur, ease: 'back.out(1.6)' }, t);
      }
      return t + .6 * dur;
    },
    finger(which = 'phone') {
      if (!fingers.has(which)) {
        const f = h('div', 'tu-finger');
        f.innerHTML = GLOVE;
        dev(which).inner.append(f);
        const D = dev(which);
        tl.set(f, { x: D.w * .8, y: D.h + 40, autoAlpha: 0 }, 0);
        fingers.set(which, f);
      }
      return fingers.get(which);
    },
    // Il dito arriva un po' sollevato (anticipazione), preme al tempo t (schiaccia il bersaglio), lascia un'onda.
    tap(t, x, y, { target = null, on = 'phone', sound = 'tap' } = {}) {
      const f = k.finger(on), ring = h('i', 'tu-ripple');
      dev(on).inner.append(ring);
      tl.to(f, { x, y: y + 18, autoAlpha: 1, duration: .35, ease: 'power2.inOut' }, t - .5)
        .to(f, { y, scale: .88, duration: .1, ease: 'power2.in' }, t - .1)
        .to(f, { y: y + 14, scale: 1, duration: .25, ease: 'power2.out' }, t + .05)
        .fromTo(ring, { x, y, scale: .2, autoAlpha: .9 }, { scale: 1.7, autoAlpha: 0, duration: .45, ease: 'power2.out', immediateRender: false }, t);
      if (target) tl.to(target, { scale: .9, duration: .08, yoyo: true, repeat: 1, ease: 'power2.out' }, t - .04);
      if (sound) cue(t, sound);
      return t + .3;
    },
    // Il dito esce dal basso: quando non serve non resta in scena
    lift(t, on = 'phone') {
      const D = dev(on);
      tl.to(k.finger(on), { x: D.w * .8, y: D.h + 40, autoAlpha: 0, duration: .35, ease: 'power2.in' }, t);
      return t + .35;
    },
    // Trascina `el` da [x,y] a [x2,y2] (coordinate dello schermo): l'oggetto si allunga in volo e rimbalza all'arrivo.
    // L'oggetto si sposta con x/y relativi alla sua posizione di partenza (left/top nel CSS della scena).
    drag(t, el, [x, y], [x2, y2], { dur = .7, on = 'phone' } = {}) {
      const f = k.finger(on);
      tl.to(f, { x, y: y + 18, autoAlpha: 1, duration: .35, ease: 'power2.inOut' }, t - .5)
        .to(f, { y, scale: .88, duration: .1 }, t - .1)
        .to(f, { x: x2, y: y2, duration: dur, ease: 'power2.inOut' }, t)
        .to(el, { x: `+=${x2 - x}`, y: `+=${y2 - y}`, duration: dur, ease: 'power2.inOut' }, t)
        .to(el, { scaleX: 1.12, scaleY: .9, duration: dur * .4, ease: 'power1.out' }, t)
        .to(el, { scaleX: 1, scaleY: 1, duration: .45, ease: 'back.out(3)' }, t + dur)
        .to(f, { y: y2 + 16, scale: 1, duration: .2 }, t + dur + .05);
      cue(t + .05, 'swoosh');
      cue(t + dur, 'pop');
      return t + dur + .3;
    },
    // Tastiera disegnata in fondo al telefono; keyAt(ch) dà il centro di un tasto (per far toccare il dito)
    keyboard({ numeric = false } = {}) {
      const rows = numeric ? ['123', '456', '789', '-0✓'] : ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
      const rowH = numeric ? 48 : 46, keyH = numeric ? 40 : 38, top = PHONE[1] - (8 + rows.length * rowH + 14);
      const kb = h('div', numeric ? 'tu-kb tu-kb-num' : 'tu-kb'), pos = new Map();
      kb.style.top = `${top}px`;
      rows.forEach((r, i) => {
        const row = h('div', 'tu-kb-row'), kw = numeric ? 88 : 28, gap = numeric ? 8 : 2, x0 = (PHONE[0] - r.length * (kw + gap) + gap) / 2;
        [...r].forEach((ch, j) => { row.append(h('span', '', ch)); pos.set(ch, [x0 + j * (kw + gap) + kw / 2, top + 8 + i * rowH + 6 + keyH / 2]); });
        kb.append(row);
      });
      d.phone.screen.append(kb);
      return { el: kb, keyAt: (ch) => pos.get(ch.toLowerCase()) ?? [PHONE[0] / 2, top + rowH * 3] };
    },
    // Scrive `text` in `field` lettera per lettera; con una tastiera il dito tocca i tasti giusti. Restituisce la fine.
    type(t, field, text, { kb = null, each = .11 } = {}) {
      const chars = [...text].map((c) => h('span', 'tu-ch', c));
      chars.forEach((c) => { c.style.display = 'none'; }); // tornando indietro col seek, la set ripristina questo
      field.append(...chars);
      chars.forEach((c, i) => {
        const at = t + i * each;
        tl.set(c, { display: 'inline' }, at);
        if (kb && text[i] !== ' ') {
          const [x, y] = kb.keyAt(text[i]), f = k.finger('phone');
          tl.to(f, { x, y, autoAlpha: 1, scale: .9, duration: each * .7, ease: 'power2.out' }, at - each * .7);
        }
        if (i % 2 === 0) cue(at, 'type');
      });
      return t + chars.length * each;
    },
    // Barra del tempo che si svuota (sec = durata a schermo, non quella vera della manche)
    timer(t, parent, sec, cls = '') {
      const bar = h('div', `tu-timer ${cls}`), fill = h('i');
      bar.append(fill);
      parent.append(bar);
      tl.fromTo(fill, { scaleX: 1 }, { scaleX: 0, duration: sec, ease: 'none', immediateRender: false }, t);
      return bar;
    },
    // Numero che conta da `from` a `to` (seek-safe: il tween aggiorna il testo anche dopo un salto di tempo)
    points(t, el, from, to, { dur = .7, prefix = '' } = {}) {
      const o = { v: from };
      el.textContent = prefix + from;
      tl.to(o, { v: to, duration: dur, ease: 'power1.out', onUpdate: () => { el.textContent = prefix + Math.round(o.v); } }, t)
        .fromTo(el, { scale: 1 }, { scale: 1.25, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, t + dur);
      cue(t, 'coin');
      cue(t + dur, 'coin');
      return t + dur + .25;
    },
    // Timbro Esatto / Quasi / Mancato del marchio (brand.css .bq-stamp), al centro di [x,y]
    stamp(t, kind, x, y, { on = 'phone', small = '', hold = 1.1 } = {}) {
      const s = h('p', 'bq-stamp tu-stamp', { esatto: 'Esatto', quasi: 'Quasi', mancato: 'Mancato' }[kind]);
      s.dataset.kind = kind;
      if (small) s.append(h('small', '', small));
      dev(on).inner.append(s);
      tl.fromTo(s, { x, y, xPercent: -50, yPercent: -50, scale: 2.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, t)
        .to(s, { autoAlpha: 0, duration: .2 }, t + hold);
      cue(t, kind === 'mancato' ? 'buzz' : 'ding');
      return t + .4;
    },
  };
  return k;
}

// ---------- regia comune: apertura, la scena della manche, chiusura ----------
function direct(tl, d, L, cue, scene) {
  const iris = d.root.querySelector('.sg-iris');
  tl.fromTo(iris, { '--r': '0vmax' }, { '--r': '120vmax', duration: .8, ease: 'power2.in' }, 0)
    .fromTo(d.host, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: 'back.out(2)' }, .5);
  cue(0, 'projector');
  cue(0, 'iris');
  st.poses.push([0, 'wave'], [1.4, 'idle']);
  const K = kit(tl, d, L, cue);
  K.focus(0, 'tv', true);
  const end = K.beat(scene(K, K.beat(1)) + .1);
  // «Tocca a voi!»: Biscotto si carica (squash) e salta (stretch), poi l'iride si chiude e si riapre sulle regole
  const bye = K.say(end, 'Tocca a *voi!', { shout: true, dur: 1.3 });
  st.poses.push([end, 'cheer']);
  tl.to(d.host, { scaleY: .8, scaleX: 1.15, transformOrigin: '50% 100%', duration: .12, ease: 'power2.out' }, end)
    .to(d.host, { y: -50, scaleY: 1.12, scaleX: .92, duration: .25, ease: 'power2.out' }, end + .12)
    .to(d.host, { y: 0, scaleY: 1, scaleX: 1, duration: .35, ease: 'bounce.out' }, end + .37);
  cue(end + .12, 'boing');
  tl.fromTo(iris, { '--r': '120vmax' }, { '--r': '0vmax', duration: .55, ease: 'power2.in', immediateRender: false }, bye)
    .set(d.root.querySelectorAll(':scope > :not(.sg-iris)'), { autoAlpha: 0 }, bye + .56)
    .set(d.root, { backgroundColor: 'transparent' }, bye + .56)
    .to(iris, { '--r': '120vmax', duration: .6, ease: 'power2.out' }, bye + .62);
  cue(bye, 'iris');
  // musica: 2 battute di jingle con melodia, poi solo ritmo; accordo finale su «Tocca a voi!»
  cue(0, 'music', { until: end, lead: 8 * BEAT });
  return bye + 1.25;
}

function close() {
  clearTimeout(st.timer);
  if (!st.root) return;
  st.tl?.kill();
  cancelAnimationFrame(st.raf);
  stopSigla(true);
  st.root.remove();
  Object.assign(st, { root: null, tl: null, poses: [], talks: [], counts: [] });
}

// Apre il tutorial della manche `id` già `from` secondi dopo l'inizio (usato anche da mockup/tutorial-prova.html)
export function openTutorial(mod, { isHost, from = 0, onSkip = close, hold = false }) {
  close();
  const d = build(isHost, onSkip, mod.css);
  const L = measure(), cues = [], cue = (t, kind, x) => cues.push({ t, kind, ...x });
  d.root.style.setProperty('--tvs', L.tvS);
  d.root.style.setProperty('--phs', L.phS);
  d.root.dataset.layout = L.tall ? 'tall' : 'wide';
  const tl = gsap.timeline({ paused: true, onComplete: close });
  const total = direct(tl, d, L, cue, mod.default);
  tl.to({}, { duration: .01 }, total);
  if (from >= total - .3) { d.root.remove(); return 0; }
  Object.assign(st, { root: d.root, tl, t0: performance.now() - from * 1000, drawn: -1 });
  st.poses.sort((a, b) => a[0] - b[0]);
  tl.seek(from, false); // senza sopprimere gli eventi: i contatori dei punti si aggiornano anche dopo un salto
  if (hold) { st.sprite.draw(poseAt(from, st)); return total; } // pagina di prova: fotogramma fermo
  tl.play();
  if (isHost) playSigla(cues.sort((a, b) => a.t - b.t), from);
  vibrateIfActive([20]);
  frame(st);
  return total;
}

export const loadScene = (id) => (IDS.includes(id) ? import(`./tutorial/${id}.js`) : Promise.reject(new Error(`tutorial: manche ${id}?`)));

window.goTutorial = (snap, isHost, tools) => {
  const room = snap?.room, id = tools?.id;
  const live = room?.phase === 'intro' && room.tutorial_at && IDS.includes(id) && window.gsap && !reduce?.matches;
  if (!live) { st.key = ''; return close(); }
  const key = `${room.id}:${room.manche}:${room.tutorial_at}:${room.sigla_at}`;
  if (key === st.key) return;
  st.key = key;
  close();
  const ms = (v) => new Date(v).getTime();
  // manche 1: dopo la sigla (o subito, se l'host l'ha saltata); poi: dopo lo stacco
  const start = room.sigla?.length && room.sigla_at
    ? Math.max(ms(room.tutorial_at), ms(room.sigla_at) + siglaSeconds(room.sigla.length) * 1000)
    : ms(room.tutorial_at) + LEAD * 1000;
  const offset = (snap.server_now ? ms(snap.server_now) : Date.now()) - Date.now();
  if (isHost) prepareSigla();
  const skip = () => {
    close();
    tools.rpc('command', { room_id: room.id, revision: room.revision, command: 'skip_tutorial' }).then(() => tools.refresh?.(), tools.error);
  };
  loadScene(id).then((mod) => {
    if (st.key !== key) return;
    const go = () => st.key === key && openTutorial(mod, { isHost, from: (Date.now() + offset - start) / 1000, onSkip: skip });
    const wait = start - (Date.now() + offset);
    if (wait > 50) st.timer = setTimeout(go, wait);
    else go();
  }, (err) => console.warn(err.message));
};
