// Popolazione e Cronologia: guarda la pagina che app.js disegna e alla rivelazione capisce se la risposta
// del giocatore era giusta; il premio (timbro, vibrazione, suono) è quello comune di round-kit.js (bqReward),
// con Biscotto esploratore (scienziato nella Cronologia). Prato fiorito: prato.js.
// Il Biscotto che resta in scena nella Cronologia sta in cronologia.js. I punti del server non cambiano.
import { createSprite } from './mascot.js';
import { chronoVerdict } from './cronologia.js';
import { bqReward, reduce } from './round-kit.js';

const body = document.body;
const $ = s => document.querySelector(s);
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
  const sprite = createSprite('biscotto', { outfit: chrono ? 'scientist' : 'explorer' });
  const box = bqReward({ kind: good ? 'esatto' : v === 'quasi' ? 'quasi' : 'mancato', streak, mascot: sprite.canvas });
  const start = performance.now();
  const frame = now => {
    if (!box.isConnected) return;
    sprite.draw({ state: v === false ? 'fall' : 'wave', time: reduce.matches ? 0 : (now - start) / 1000 });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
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
