// "L'Atlante di Biscotto": premi solo grafici per Popolazione, Cronologia e Prato fiorito.
// Guarda la pagina che app.js disegna: alla rivelazione capisce se la risposta del giocatore
// era giusta e mostra timbro + Biscotto (esploratore, scienziato nella Cronologia) + vibrazione. I punti del server non cambiano.
import { createSprite } from './mascot.js';

const body = document.body;
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let lastKey = '';
let streak = Number(sessionStorage.getItem('atlas-streak')) || 0;

// true = giusta, 'quasi' = in parte, false = sbagliata, null = niente risposta, undefined = non ancora rivelata
function verdict() {
  if (body.classList.contains('population-quiz')) {
    if (!$('.population-winner')) return undefined;
    const mine = $('.population-selected');
    return mine ? mine.classList.contains('population-winner') : null;
  }
  if (body.classList.contains('meadow-quiz')) {
    if ($('#meadow-stage')?.dataset.phase !== 'reveal') return undefined;
    const picked = document.querySelectorAll('#meadow-options [data-picked]');
    if (!picked.length) return null;
    return ![...picked].some(o => o.dataset.result === 'bomb');
  }
  if ($('#chronology-stage:not([hidden])')?.dataset.phase === 'reveal') {
    const cards = [...document.querySelectorAll('#chronology-board .chronology-card[data-result]')];
    if (!cards.length) return null;
    const ok = cards.filter(c => c.dataset.result === 'correct').length;
    return ok === cards.length ? true : ok ? 'quasi' : false;
  }
  return undefined;
}

function roundKey() {
  const round = ['#round', '#chronology-round', '#meadow-round'].map(s => $(s)?.textContent || '').join('|');
  return `${$('#room-code')?.textContent}|${body.className.match(/population|meadow|chronology/)?.[0]}|${round}`;
}

const isChrono = () => !body.classList.contains('population-quiz') && !body.classList.contains('meadow-quiz');

function celebrate(v) {
  const good = v === true, chrono = isChrono();
  streak = good ? streak + 1 : 0;
  sessionStorage.setItem('atlas-streak', String(streak));
  navigator.vibrate?.(v === false ? [160] : [30, 40, 30]);
  const box = document.createElement('div');
  box.className = 'atlas-reward';
  box.toggleAttribute('data-bad', v === false);
  box.setAttribute('aria-hidden', 'true');
  const sprite = createSprite('biscotto', chrono ? { scientist: true } : { explorer: true });
  const stamp = document.createElement('p');
  stamp.className = 'atlas-stamp';
  stamp.textContent = chrono ? (good ? 'In orario!' : v === 'quasi' ? 'Quasi!' : 'Fuori tempo')
    : good ? 'Esatto' : v === 'quasi' ? 'Quasi!' : body.classList.contains('meadow-quiz') ? 'Ortica!' : 'Mancato';
  if (good && streak > 1) stamp.append(Object.assign(document.createElement('small'), { textContent: `${streak} di fila!` }));
  box.append(sprite.canvas, stamp);
  body.append(box);
  const start = performance.now();
  const frame = now => {
    if (!box.isConnected) return;
    const time = (now - start) / 1000;
    sprite.draw({ state: v === false ? 'fall' : 'wave', time: reduce.matches ? 0 : time });
    if (time < 2.6) requestAnimationFrame(frame); else box.remove();
  };
  requestAnimationFrame(frame);
  setTimeout(() => box.remove(), 3000); // anche se la scheda è in secondo piano
}

// Biscotto scienziato fisso nella Cronologia: accanto a Invia sul telefono, accanto all'asse sull'host.
const lab = { box: null, sprite: null, say: null, state: 'idle', burst: '', until: 0, running: false, talk: '', step: 0, last: '', timer: 0 };
function placeScientist() {
  const stage = $('#chronology-stage:not([hidden])');
  const parent = stage && body.classList.contains('atlas') && isChrono()
    && $(body.classList.contains('host') ? '#chronology-board' : '#chronology-actions');
  if (!parent) { lab.box?.remove(); clearInterval(lab.timer); lab.talk = ''; return; }
  if (!parent.contains(lab.box)) {
    lab.box?.remove();
    lab.box = Object.assign(document.createElement('div'), { className: 'chrono-biscotto' });
    lab.sprite = createSprite('biscotto', { scientist: true });
    lab.sprite.canvas.setAttribute('aria-hidden', 'true');
    lab.say = Object.assign(document.createElement('p'), { className: 'chrono-say' });
    lab.say.setAttribute('aria-live', 'polite');
    lab.box.append(lab.sprite.canvas, lab.say);
    parent.prepend(lab.box);
  }
  const v = stage.dataset.phase === 'reveal' ? verdict() : undefined;
  lab.state = v === false ? 'fall' : v ? 'wave' : 'idle';
  if (!lab.running) { lab.running = true; requestAnimationFrame(drawScientist); }
  const talk = `${roundKey()}|${stage.dataset.phase}`;
  if (lab.talk === talk) return;
  lab.talk = talk;
  lab.step = 0;
  // operatore della macchina: accende il nucleo a inizio domanda, tira la leva quando arriva la risposta
  const phase = stage.dataset.phase;
  lab.burst = phase === 'question' ? 'wake' : phase === 'waiting' ? 'land' : '';
  lab.until = performance.now() + (phase === 'question' ? 1600 : 700);
  if (lab.burst && !reduce.matches) lab.sprite.canvas.animate(
    phase === 'waiting' ? [{ transform: 'none' }, { transform: 'translateY(4px) scaleY(.9)' }, { transform: 'none' }]
      : [{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'translateY(-4px)', opacity: 1 }, { transform: 'none' }],
    { duration: phase === 'waiting' ? 320 : 520, easing: 'cubic-bezier(.2, 0, 0, 1)' });
  clearInterval(lab.timer);
  speak();
  lab.timer = setInterval(speak, 6000);
}
function drawScientist(now) {
  if (!lab.box?.isConnected || !$('#chronology-stage:not([hidden])')) { lab.running = false; return; }
  lab.sprite.draw({ state: now < lab.until && lab.burst ? lab.burst : lab.state, time: reduce.matches ? 0 : now / 1000 });
  requestAnimationFrame(drawScientist);
}

// Battute di Biscotto: mai indizi su anni o ordine prima della rivelazione.
const LINES = {
  question: ['Allaccia le cinture: si parte per il passato!', 'Ogni secolo al suo posto, mi raccomando.', 'La macchina del tempo è carica: tocca a te!'],
  waiting: ['Calibro i flussi temporali…', 'Spedisco la tua risposta nel passato…', 'Controllo i calendari di tutti i secoli…'],
  hostQuestion: ['Vediamo chi ha i riflessi di un viaggiatore del tempo…', 'Silenzio in sala: si viaggia nei secoli!', 'Chi rimette in fila la storia?'],
  hostWaiting: ['Le risposte stanno attraversando i secoli…', 'Calibro i flussi temporali… quasi pronti!'],
  all: ['In orario al secondo: sei un orologio atomico!', 'Tutto in fila! La storia ti ringrazia.', 'Perfetto! Ti assumo nel mio laboratorio.'],
  some: ['Quasi! Un paio di secoli fuori posto.', 'Buona parte giusta: la macchina regge!', 'Qualche salto temporale di troppo, ma ci sei.'],
  none: ['Ops, la macchina del tempo ha fatto le bizze!', 'Fuori tempo massimo… rifatti al prossimo giro!', 'Paradosso temporale! Si riparte.'],
};
const pick = list => {
  const options = list.filter(l => l !== lab.last);
  return options[Math.floor(Math.random() * options.length)] || list[0];
};
const years = n => `${n} ${n === 1 ? 'anno' : 'anni'}`;
// non esiste l'anno 0: tra il 1 a.C. e il 1 d.C. passa un anno solo
const gap = (a, b) => b - a - (a < 0 && b > 0 ? 1 : 0);

function funFacts() {
  const cards = [...document.querySelectorAll('#chronology-board .chronology-card')]
    .map(c => ({ name: c.querySelector('.chronology-name')?.textContent.trim(), year: parseInt(c.querySelector('.chronology-year')?.textContent, 10) }))
    .filter(c => c.name && Number.isFinite(c.year))
    .sort((a, b) => a.year - b.year);
  if (cards.length < 2) return [];
  const first = cards[0], last = cards.at(-1), span = gap(first.year, last.year);
  const between = `Tra ${first.name} e ${last.name} passano ${years(span)}!`;
  const shortest = Math.min(...cards.slice(1).map((c, i) => gap(cards[i].year, c.year)));
  return [
    between.length <= 70 ? between : `Dal più antico al più recente: ${years(span)}!`,
    `Il più antico ha ${years(gap(first.year, new Date().getFullYear()))}${first.year < 0 ? ` (${-first.year} a.C.)` : ''}!`,
    shortest === 0 ? 'Due eventi nello stesso anno!' : shortest <= 50 ? `Due eventi a soli ${years(shortest)} di distanza!` : `Il salto più corto è di ${years(shortest)}.`,
  ];
}

function speak() {
  const host = body.classList.contains('host'), phase = $('#chronology-stage')?.dataset.phase;
  let line;
  if (phase === 'reveal') {
    const v = host ? null : verdict();
    const comment = v == null ? [] : [pick(v === true ? LINES.all : v ? LINES.some : LINES.none)];
    const lines = lab.step ? [...comment, ...funFacts()] : comment.length ? comment : funFacts();
    line = lines.length ? lines[lab.step % lines.length] : '';
  } else if (phase === 'waiting') line = pick(host ? LINES.hostWaiting : LINES.waiting);
  else {
    const cat = $('#chronology-category')?.textContent.trim();
    const base = host ? LINES.hostQuestion : LINES.question;
    line = pick(cat && cat.length <= 30 ? [...base, `${cat}? Ne ho un archivio in laboratorio!`] : base);
  }
  lab.step++;
  if (!line || line === lab.last) return;
  lab.last = line;
  lab.say.textContent = line;
}

function check() {
  if (!body.classList.contains('atlas') || !body.classList.contains('player')) return;
  const v = verdict();
  if (v === undefined) return;
  // null non blocca il round: la scelta del giocatore può arrivare in un disegno successivo.
  // shortcut: un round senza risposta non azzera la serie; servirebbe sapere quando il round finisce.
  if (v === null) return;
  const key = roundKey();
  if (key === lastKey) return;
  lastKey = key;
  celebrate(v);
}

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; placeScientist(); check(); });
}).observe(body, { subtree: true, attributes: true, attributeFilter: ['class', 'data-phase', 'data-result'] });
