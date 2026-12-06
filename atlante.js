// "L'Atlante di Biscotto": premi solo grafici per Popolazione, Cronologia e Prato fiorito.
// Guarda la pagina che app.js disegna: alla rivelazione capisce se la risposta del giocatore
// era giusta e mostra timbro + Biscotto esploratore + vibrazione. I punti del server non cambiano.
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

function celebrate(v) {
  const good = v === true;
  streak = good ? streak + 1 : 0;
  sessionStorage.setItem('atlas-streak', String(streak));
  navigator.vibrate?.(v === false ? [160] : [30, 40, 30]);
  const box = document.createElement('div');
  box.className = 'atlas-reward';
  box.toggleAttribute('data-bad', v === false);
  box.setAttribute('aria-hidden', 'true');
  const sprite = createSprite('biscotto', { explorer: true });
  const stamp = document.createElement('p');
  stamp.className = 'atlas-stamp';
  stamp.textContent = good ? 'Esatto' : v === 'quasi' ? 'Quasi!' : body.classList.contains('meadow-quiz') ? 'Ortica!' : 'Mancato';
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
  requestAnimationFrame(() => { queued = false; check(); });
}).observe(body, { subtree: true, attributes: true, attributeFilter: ['class', 'data-phase', 'data-result'] });
