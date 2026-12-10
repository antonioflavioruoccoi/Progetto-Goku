// Prato fiorito "Il giardino pericoloso": aiuole (stile in prato.css), fondale animato, Biscotto giardiniere che parla
// e premi (scavo, petali, esplosione, vibrazione). Guarda #meadow-stage: i punti del server non cambiano.
import { createPresenter } from './presenter.js';
import { reduce } from './round-kit.js';

const body = document.body;
const stage = document.getElementById('meadow-stage');
const gsap = window.gsap;
const big = matchMedia('(min-width: 850px)');
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);

// Battute di Biscotto, per momento. Per aggiungerne basta scrivere una frase nella lista giusta.
// Mai indizi sulla risposta prima della rivelazione.
const LINES = {
  intro: ['Benvenuti nel mio giardino! Ho piantato tantissimi fiori… e qualche sorpresa.'],
  question: ['Piccolo consiglio: non tutto quello che cresce sotto terra è una radice!', 'Cinque fiori e una mina: scava con calma!', 'Tocca solo le zolle di cui sei sicuro.'],
  hostQuestion: ['Cinque fiori e una mina: chi ha il pollice più verde?', 'Silenzio, si semina! Una zolla scotta…', 'Occhio a dove mettete i piedi, giardinieri!'],
  waiting: ['Semi piantati! Li annaffio mentre aspettiamo gli altri.', 'Ottimo lavoro di paletta. Ora si aspetta…', 'Annaffio le tue zolle, un attimo…'],
  hostWaiting: ['Le zolle si riempiono di semi…', 'Annaffio tutto, quasi pronti!'],
  safe: ['Prato salvo! Che pollice verde!', 'Tutto fiorito, nemmeno un graffio!', 'Che bel raccolto! Ti assumo in serra.'],
  boom: ['BUM! Quella non era una patata…', 'Ahia, la mina era proprio lì. Ripianto tutto!', 'Zolla sbagliata! Al prossimo giro va meglio.'],
  // chi osa poco: una battuta per ogni numero di risposte scelte (0, 1, 2, 3)
  tease: [
    ['Nessun seme piantato? Che fifa!', 'Zero risposte? Il prato si annoia, io pure!'],
    ['Solo 1 risposta? Che fifa blu!', 'Una sola zolla? Così il prato non fiorisce!'],
    ['Solo 2 risposte? Che fifa!', 'Due fiori… il coraggio lo hai lasciato a casa?'],
    ['Tre risposte e via? Un po\' di coraggio in più!'],
  ],
  // 4-5 risposte e nessuna mina: lode
  brave: ['Hai osato tanto e la mina è rimasta lì! Che coraggio!', 'Prato pieno e nemmeno una mina: sei un campione!'],
  hostReveal: ['Ecco cosa nascondeva il prato!', 'Fiori sbocciati… e una zolla col botto!'],
  facts: [
    'Lo sapevi che alcune piante carnivore catturano le prede senza muoversi?',
    'Il girasole giovane segue il sole: da grande guarda sempre a est.',
    'Un trifoglio a quattro foglie capita circa una volta su diecimila.',
    'Le api vedono l\'ultravioletto: per loro i fiori hanno disegni nascosti.',
    'Il bambù può crescere quasi un metro in un giorno!',
    'Il gioco del Campo minato è uscito con Windows 3.1, nel 1992.',
    'Le margherite sono due fiori in uno: un cuore di fiorellini e una corona di petali.',
    'Il fiore più grande del mondo, la Rafflesia, puzza di carne marcia.',
    'I tulipani nel Seicento costavano più di una casa ad Amsterdam.',
    'Certi funghi brillano al buio: si chiamano bioluminescenti.',
    'In Italia il fiore dei morti è il crisantemo, in Giappone è simbolo dell\'imperatore.',
  ],
};
const rewardKey = 'garden-streak';
let streak = Number(sessionStorage.getItem(rewardKey)) || 0;

/* ---------- Fondale ---------- */
const dots = (list, c) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`).join('');
// cipressi a fiamma, due toni (luce a sinistra), e meli in fiore a nuvola
const sky = document.createElement('div');
sky.className = 'garden-sky';
sky.setAttribute('aria-hidden', 'true');
sky.innerHTML = `<div class="garden-sun"></div><div class="garden-cloud"></div><div class="garden-cloud"></div>
<svg class="garden-hills" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
<path d="M0 150C180 80 330 90 480 140S820 70 1000 110 1200 120 1200 120V300H0z" fill="#b6d4a1"/>
<path d="M0 210C220 150 420 170 600 200S960 150 1200 190V300H0z" fill="#8fc47d"/>
<ellipse cx="90" cy="215" rx="70" ry="26" fill="#5f9a5c" stroke="#315c43" stroke-width="1.5"/>
<ellipse cx="1110" cy="205" rx="80" ry="28" fill="#5f9a5c" stroke="#315c43" stroke-width="1.5"/>
${dots([[60, 205], [100, 198], [130, 215], [1070, 196], [1120, 190], [1150, 210]], '#e99aa8')}
${dots([[80, 222], [1090, 212], [1135, 200]], '#f6d76b')}
<path d="M0 260C300 230 600 250 900 245S1200 250 1200 250V300H0z" fill="#79b86a"/>
</svg>`;
body.prepend(sky);

const fx = Object.assign(document.createElement('div'), { className: 'garden-fx' });
fx.setAttribute('aria-hidden', 'true');
body.append(fx);

const active = () => body.classList.contains('meadow-quiz') && stage && !stage.hidden;
const motion = () => !!gsap && !reduce.matches;

// Farfalla: ogni tanto ne attraversa una, mai due insieme.
let flutterTimer = 0;
function flutter() {
  clearTimeout(flutterTimer);
  flutterTimer = setTimeout(flutter, rand(11000, 19000));
  if (!active() || !motion() || document.hidden || sky.querySelector('.garden-butterfly')) return;
  const color = ['#e99aa8', '#f6d76b', '#a9d7e8', '#d77b58'][Math.floor(rand(0, 4))];
  const fly = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  fly.setAttribute('viewBox', '0 0 26 20');
  fly.setAttribute('class', 'garden-butterfly');
  fly.innerHTML = `<path d="M13 10C9 0 1 1 2 7s7 6 11 3z" fill="${color}" stroke="#315c43"/><path d="M13 10c4-10 12-9 11-3s-7 6-11 3z" fill="${color}" stroke="#315c43"/>`;
  sky.append(fly);
  const ltr = Math.random() < .5, w = innerWidth, top = rand(.08, .4) * innerHeight;
  const p = { t: 0 };
  gsap.to(p, {
    t: 1, duration: rand(9, 13), ease: 'none',
    onUpdate: () => gsap.set(fly, { x: ltr ? -40 + p.t * (w + 80) : w + 40 - p.t * (w + 80), y: top + Math.sin(p.t * 14) * 26, scaleX: ltr ? 1 : -1 }),
    onComplete: () => fly.remove(),
  });
}

/* ---------- Effetti: particelle ---------- */
const PALETTE = {
  dirt: ['#7a4b32', '#9a6244', '#5c3826'],
  leaf: ['#79b86a', '#5f9a5c', '#b6d4a1'],
  petal: ['#e99aa8', '#f6d76b', '#fffaf0', '#a9d7e8'],
  smoke: ['#e9e2d4'],
};
function burst(el, kind, count, power = 1) {
  if (!motion()) return;
  const r = el?.getBoundingClientRect();
  if (!r?.width) return;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < count; i++) {
    const bit = Object.assign(document.createElement('span'), { className: 'garden-bit' });
    bit.dataset.kind = kind;
    const colors = PALETTE[kind];
    if (kind !== 'smoke') bit.style.background = colors[i % colors.length];
    fx.append(bit);
    const dx = rand(-70, 70) * power, up = rand(40, 110) * power;
    gsap.timeline({ onComplete: () => bit.remove() })
      .set(bit, { x: cx, y: cy, rotation: rand(0, 360), scale: kind === 'smoke' ? .4 : rand(.7, 1.3) })
      .to(bit, { x: cx + dx * .6, y: cy - up, rotation: '+=' + rand(-200, 200), duration: kind === 'smoke' ? .7 : .32, ease: 'power2.out', ...(kind === 'smoke' && { scale: rand(1.6, 2.6), autoAlpha: 0 }) })
      .to(bit, kind === 'smoke' ? {} : { x: cx + dx, y: cy + rand(30, 90), autoAlpha: 0, duration: kind === 'petal' ? .9 : .45, ease: kind === 'petal' ? 'sine.in' : 'power2.in' });
  }
}
function badge(el, text) {
  if (!motion()) return;
  const r = el?.getBoundingClientRect();
  if (!r?.width) return;
  const b = Object.assign(document.createElement('span'), { className: 'garden-badge', textContent: text });
  fx.append(b);
  gsap.timeline({ onComplete: () => b.remove() })
    .fromTo(b, { x: r.left + r.width / 2, y: r.top, xPercent: -50, yPercent: -50, scale: .4, autoAlpha: 0 },
      { y: r.top - 34, scale: 1, autoAlpha: 1, duration: .45, ease: 'back.out(2.2)' })
    .to(b, { y: '-=16', autoAlpha: 0, duration: .5, ease: 'power1.in' }, '+=.7');
}

// Scavo al tocco: terra e foglie quando pianti, uno sbuffo di foglie quando togli.
document.getElementById('meadow-options')?.addEventListener('click', e => {
  const option = e.target.closest('button.meadow-option');
  if (!option || option.disabled || !active()) return;
  const flower = option.querySelector('.meadow-flower');
  const planted = option.getAttribute('aria-pressed') === 'true';
  navigator.vibrate?.(planted ? 14 : 6);
  if (!motion()) return;
  burst(flower, 'dirt', planted ? 8 : 3, .7);
  burst(flower, 'leaf', planted ? 3 : 2, .6);
  gsap.fromTo(flower, { scale: planted ? .6 : 1.15 }, { scale: 1, duration: .45, ease: 'back.out(3)', clearProps: 'transform' });
  // l'aiuola si schiaccia sotto la paletta e torna su
  gsap.fromTo(option, { scaleY: .93, scaleX: 1.02, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: .4, ease: 'back.out(4)', clearProps: 'transform' });
});

/* ---------- Biscotto giardiniere ---------- */
let water = null;
const host = createPresenter({
  outfit: 'gardener', boxClass: 'garden-host', sayClass: 'garden-say',
  layout(parent, box, canvas, say) {
    water?.kill();
    if (parent.id === 'meadow-scene') box.append(say, orto(canvas));
    else box.append(canvas, say);
  },
});

// true = prato salvo, false = mina, null = niente risposta, undefined = non ancora rivelato
function verdict() {
  if (stage.dataset.phase !== 'reveal' || !body.classList.contains('player')) return undefined;
  const picked = [...stage.querySelectorAll('#meadow-options [data-picked]')];
  if (!picked.length) return null;
  return !picked.some(o => o.dataset.result === 'bomb');
}

function place() {
  if (!active()) {
    host.hide();
    water?.kill();
    return;
  }
  const isHost = body.classList.contains('host');
  const parent = isHost && big.matches ? $('#meadow-scene') : $('#meadow-meta');
  if (!parent) return;
  host.show(parent);
  const phase = stage.hasAttribute('data-intro') ? 'intro' : stage.dataset.phase;
  const key = `${$('#room-code')?.textContent}|${$('#meadow-round')?.textContent}|${phase}`;
  const v = verdict();
  host.state = v === false ? 'fall' : v ? 'wave' : 'idle';
  const pose = phase === 'question' || phase === 'intro' ? 'wake' : phase === 'waiting' ? 'land' : '';
  if (!host.begin(key, pose, 1200)) return;
  if (phase === 'reveal') reward(v, key);
  // sull'host i fun fact girano sempre; sul telefono solo dopo la rivelazione, per non distrarre
  host.chat(() => speak(phase), isHost ? 8000 : phase === 'reveal' ? 6000 : 0);
}

// L'orto di Biscotto sullo schermo grande: file di terra, ortaggi, staccionata; lui annaffia i germogli.
const sprout = x => `<g class="orto-sprout"><path d="M${x} 205v-14" stroke="#315c43" stroke-width="2.5"/><path d="M${x} 194c-9-2-12-9-10-14 7 1 11 7 10 14zM${x} 192c8-3 12-9 10-15-7 2-11 8-10 15z" fill="#79b86a" stroke="#315c43" stroke-width="1.5"/></g>`;
const carrot = x => `<path d="M${x - 5} 226h10l-5 16z" fill="#d77b58" stroke="#315c43" stroke-width="1.5"/><path d="M${x} 226l-6-13M${x} 226v-15M${x} 226l6-13" stroke="#5f9a5c" stroke-width="3" stroke-linecap="round"/>`;
const lettuce = x => `<circle cx="${x}" cy="228" r="11" fill="#b6d4a1" stroke="#315c43" stroke-width="1.5"/><path d="M${x - 6} 228q6-8 12 0M${x - 4} 233q4-5 8 0" fill="none" stroke="#5f9a5c" stroke-width="1.5"/>`;
function orto(canvas) {
  const box = Object.assign(document.createElement('div'), { className: 'garden-orto' });
  box.innerHTML = `<svg viewBox="0 0 300 260" aria-hidden="true">
<path d="M8 150h284M8 168h284" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/>
${[20, 70, 120, 170, 220, 270].map(x => `<rect x="${x - 5}" y="132" width="10" height="46" rx="3" fill="#c98f5f" stroke="#315c43" stroke-width="1.5"/>`).join('')}
<g transform="translate(232 96)"><rect x="-3" y="20" width="6" height="40" fill="#8a5a3b" stroke="#315c43" stroke-width="1.5"/><rect x="-34" y="-2" width="68" height="28" rx="5" fill="#fff3d9" stroke="#315c43" stroke-width="2"/><text y="17" text-anchor="middle" font-family="Caveat, cursive" font-size="17" font-weight="700" fill="#315c43">L'orto</text></g>
<path d="M0 196q150-26 300 0v64H0z" fill="#9a6244" stroke="#315c43" stroke-width="2"/>
<path d="M14 212q136-16 272 0M10 238q140-14 280 0" stroke="#7a4b32" stroke-width="6" stroke-linecap="round" fill="none"/>
${[166, 200, 234, 268].map(sprout).join('')}
${carrot(30)}${lettuce(62)}${carrot(98)}${lettuce(134)}${carrot(176)}${lettuce(214)}${carrot(250)}${lettuce(282)}
<path d="M34 196l10-44" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/><path d="M38 194l-8 10 14 4z" fill="#a9d7e8" stroke="#315c43" stroke-width="1.5"/>
${[0, 1, 2, 3].map(i => `<path class="orto-drop" d="M${172 + i * 9} 150q-4 6 0 9 4-3 0-9z"/>`).join('')}
</svg>`;
  box.append(canvas);
  if (motion()) {
    // ogni tanto si china, l'acqua cade e i germogli rispondono
    const drops = box.querySelectorAll('.orto-drop'), sprouts = box.querySelectorAll('.orto-sprout');
    water = gsap.timeline({ repeat: -1, repeatDelay: 2.4 })
      .to(canvas, { rotation: 7, duration: .35, ease: 'power2.out' })
      .fromTo(drops, { y: 0, autoAlpha: 1 }, { y: 44, autoAlpha: 0, duration: .55, ease: 'power1.in', stagger: .12 }, '<.15')
      .fromTo(sprouts, { scaleY: .82 }, { scaleY: 1, duration: .6, ease: 'back.out(3)', stagger: .08 }, '-=.25')
      .to(canvas, { rotation: 0, duration: .4, ease: 'power2.inOut' }, '<');
  }
  return box;
}

function speak(phase) {
  const isHost = body.classList.contains('host'), first = host.step === 0, round1 = /^1\//.test($('#meadow-round')?.textContent || '');
  let line;
  if (phase === 'intro') line = round1 ? LINES.intro[0] : host.pick(isHost ? LINES.hostQuestion : LINES.question);
  else if (phase === 'question') line = first ? host.pick(isHost ? LINES.hostQuestion : LINES.question) : host.pick(LINES.facts);
  else if (phase === 'waiting') line = first ? host.pick(isHost ? LINES.hostWaiting : LINES.waiting) : host.pick(LINES.facts);
  else if (phase === 'reveal') {
    const v = verdict();
    if (!first) line = host.pick(LINES.facts);
    else if (isHost) line = host.pick(LINES.hostReveal);
    else if (v === false) line = host.pick(LINES.boom);
    else {
      const n = stage.querySelectorAll('#meadow-options [data-picked]').length;
      line = host.pick(n >= 4 ? LINES.brave : LINES.tease[n]);
      if (v && streak > 1) line = `${streak} prati salvi di fila! ${line}`;
    }
  }
  host.say(line);
}

/* ---------- Premi alla rivelazione ---------- */
function reward(v, key) {
  const mine = stage.querySelector('#meadow-options [data-result="bomb"] .meadow-flower');
  const isHost = body.classList.contains('host');
  // la mina salta dopo che i fiori sono sbocciati (stesso ritardo del CSS)
  const later = (ms, fn) => setTimeout(() => active() && fn(), ms);
  // ogni aiuola giusta fa un saltello quando l'erba la ricopre (stesso ritmo di --i nel CSS)
  if (motion()) stage.querySelectorAll('#meadow-options [data-result="safe"]').forEach(o => later(Number(o.style.getPropertyValue('--i')) * 110 + 300, () =>
    gsap.fromTo(o, { scaleY: .9, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .5, ease: 'elastic.out(1.1, .45)', clearProps: 'transform' })));
  if (isHost) {
    stage.querySelectorAll('#meadow-options [data-result="safe"] .meadow-flower').forEach((f, i) => later(i * 120, () => burst(f, 'petal', 6)));
    later(800, () => { burst(mine, 'dirt', 14, 1.3); burst(mine, 'smoke', 5); shake(); });
    return;
  }
  if (v === undefined || v === null) return;
  // un ricarico durante la rivelazione rifà gli effetti ma non conta il round due volte
  if (sessionStorage.getItem('garden-round') !== key) {
    streak = v ? streak + 1 : 0;
    sessionStorage.setItem(rewardKey, String(streak));
    sessionStorage.setItem('garden-round', key);
  }
  if (v) {
    navigator.vibrate?.([30, 40, 30]);
    stage.querySelectorAll('#meadow-options [data-picked] .meadow-flower').forEach((f, i) => later(i * 110, () => burst(f, 'petal', 7)));
    later(500, () => badge(stage.querySelector('#meadow-options [data-picked]'), streak > 1 ? `${streak} di fila!` : 'Prato salvo!'));
  } else {
    navigator.vibrate?.([90, 50, 180]);
    burst(mine, 'dirt', 16, 1.4);
    burst(mine, 'smoke', 6);
    shake();
  }
}
function shake() {
  if (!motion()) return;
  gsap.fromTo('#meadow-board', { x: 0 }, { x: 7, duration: .05, repeat: 7, yoyo: true, ease: 'sine.inOut', clearProps: 'transform' });
}

/* ---------- Uscita delle aiuole: una al secondo, bloccati finché non ci sono tutti ---------- */
const optionsBox = document.getElementById('meadow-options');
let staged = null, stageTl = null;
function showAll() {
  stageTl?.kill();
  stageTl = null;
  optionsBox.querySelectorAll('.meadow-option').forEach(o => { o.dataset.out = ''; gsap?.set(o, { clearProps: 'transform' }); });
}
function rise(o) {
  o.dataset.out = '';
  navigator.vibrate?.(12);
  burst(o, 'dirt', 7, .5);
  burst(o, 'leaf', 3, .4);
  gsap.timeline()
    .fromTo(o, { y: 30, scaleY: .4, transformOrigin: '50% 100%' }, { y: 0, scaleY: 1, duration: .32, ease: 'steps(6)' })
    .to(o, { y: -5, duration: .09, ease: 'power2.out' })
    .to(o, { y: 0, duration: .16, ease: 'bounce.out', clearProps: 'transform' })
    .fromTo(o.querySelectorAll('.meadow-tuft'), { scaleY: .2 }, { scaleY: 1, duration: .3, ease: 'steps(3)', stagger: .05, clearProps: 'transform' }, .3)
    .fromTo(o.querySelector('.meadow-option-flower'), { scale: 0 }, { scale: 1, duration: .3, ease: 'back.out(3)', clearProps: 'transform' }, .32);
}
function stageOptions() {
  const opts = [...optionsBox.querySelectorAll('.meadow-option')];
  if (!stage.hasAttribute('data-intro')) {
    if (stageTl) showAll(); // la presentazione è finita: il timer parte, tutti devono esserci
    return;
  }
  if (!opts.length || opts[0] === staged) return;
  staged = opts[0];
  stageTl?.kill();
  if (!motion()) return showAll();
  stageTl = gsap.timeline();
  opts.forEach((o, i) => stageTl.call(() => rise(o), null, .5 + i));
}

/* ---------- Un'unica grandezza di carattere: la più grande che fa stare ogni risposta nel suo box ---------- */
function fit() {
  const names = [...optionsBox.querySelectorAll('.meadow-name')];
  if (!names.length || !optionsBox.clientHeight) return;
  const ok = px => {
    optionsBox.style.setProperty('--fit', px + 'px');
    return optionsBox.scrollHeight <= optionsBox.clientHeight + 1 && names.every(n => n.scrollWidth <= n.clientWidth + 1);
  };
  optionsBox.removeAttribute('data-squeeze');
  let lo = 10, hi = body.classList.contains('host') && big.matches ? 44 : 20;
  if (ok(hi)) lo = hi;
  else for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
  optionsBox.style.setProperty('--fit', lo.toFixed(1) + 'px');
  if (!ok(lo)) optionsBox.toggleAttribute('data-squeeze', true); // nemmeno al minimo: a capo anche dentro le parole
}

let queued = false;
const update = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; stageOptions(); fit(); place(); });
};
if (stage) {
  new MutationObserver(update).observe(body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(update).observe(stage, { subtree: true, attributes: true, attributeFilter: ['hidden', 'data-phase', 'data-intro', 'data-result', 'data-picked'] });
  new MutationObserver(update).observe(optionsBox, { childList: true });
  new ResizeObserver(update).observe(optionsBox);
  document.fonts?.ready.then(update);
  big.addEventListener('change', update);
  update();
  if (gsap) flutterTimer = setTimeout(flutter, 4000);
}
