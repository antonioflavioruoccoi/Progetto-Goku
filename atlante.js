// "L'Atlante di Biscotto": premi solo grafici per Popolazione e Cronologia (Prato fiorito: prato.js).
// Guarda la pagina che app.js disegna: alla rivelazione capisce se la risposta del giocatore
// era giusta e mostra timbro + Biscotto (esploratore, scienziato nella Cronologia) + vibrazione.
// Il Biscotto che resta in scena nella Cronologia sta in cronologia.js. I punti del server non cambiano.
import { createSprite } from './mascot.js';
import { chronoVerdict } from './cronologia.js';

const body = document.body;
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let lastKey = sessionStorage.getItem('atlas-round'); // un ricarico della pagina non ripremia lo stesso round
let streak = Number(sessionStorage.getItem('atlas-streak')) || 0;

// true = giusta, 'quasi' = in parte, false = sbagliata, null = niente risposta, undefined = non ancora rivelata
function verdict() {
  if (body.classList.contains('population-quiz')) {
    if (!$('.population-winner')) return undefined;
    const mine = $('.population-selected');
    return mine ? mine.classList.contains('population-winner') : null;
  }
  return chronoVerdict();
}

function roundKey() {
  const round = ['#round', '#chronology-round'].map(s => $(s)?.textContent || '').join('|');
  return `${$('#room-code')?.textContent}|${body.className.match(/population|chronology/)?.[0]}|${round}`;
}

function celebrate(v) {
  const good = v === true, chrono = !body.classList.contains('population-quiz');
  streak = good ? streak + 1 : 0;
  sessionStorage.setItem('atlas-streak', String(streak));
  navigator.vibrate?.(v === false ? [160] : [30, 40, 30]);
  const box = document.createElement('div');
  box.className = 'atlas-reward';
  box.toggleAttribute('data-bad', v === false);
  box.setAttribute('aria-hidden', 'true');
  const sprite = createSprite('biscotto', { outfit: chrono ? 'scientist' : 'explorer' });
  const stamp = document.createElement('p');
  stamp.className = 'atlas-stamp';
  stamp.textContent = chrono ? (good ? 'In orario!' : v === 'quasi' ? 'Quasi!' : 'Fuori tempo')
    : good ? 'Esatto' : v === 'quasi' ? 'Quasi!' : 'Mancato';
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
  sessionStorage.setItem('atlas-round', key);
  celebrate(v);
}

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; check(); });
}).observe(body, { subtree: true, attributes: true, attributeFilter: ['class', 'data-phase', 'data-result'] });
