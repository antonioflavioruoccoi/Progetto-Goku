// Biscotto presentatore: fumetto, scenetta d'ingresso e animazione, uguale per Cronologia e Prato fiorito.
// Ogni manche passa costume e classi, decide dove metterlo e cosa fargli dire.
import { createSprite } from './mascot.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function createPresenter({ outfit, boxClass, sayClass, layout }) {
  let burst = '', until = 0, running = false, talk = '', timer = 0, last = '';
  const p = { box: null, sprite: null, bubble: null, state: 'idle', step: 0 };

  const draw = now => {
    if (!p.box?.isConnected || p.box.closest('[hidden]')) { running = false; return; }
    p.sprite.draw({ state: now < until && burst ? burst : p.state, time: reduce.matches ? 0 : now / 1000 });
    requestAnimationFrame(draw);
  };

  p.show = parent => {
    if (!parent.contains(p.box)) {
      p.box?.remove();
      p.box = Object.assign(document.createElement('div'), { className: boxClass });
      p.sprite = createSprite('biscotto', { outfit });
      p.sprite.canvas.setAttribute('aria-hidden', 'true');
      p.bubble = Object.assign(document.createElement('p'), { className: sayClass, textContent: last });
      p.bubble.setAttribute('aria-live', 'polite');
      if (layout) layout(parent, p.box, p.sprite.canvas, p.bubble);
      else p.box.append(p.sprite.canvas, p.bubble);
      parent.prepend(p.box);
    }
    if (!running) { running = true; requestAnimationFrame(draw); }
  };

  p.hide = () => {
    p.box?.remove();
    clearInterval(timer);
    talk = '';
  };

  // true solo al primo disegno di un momento (stanza, round, fase): lì parte la scenetta.
  p.begin = (key, pose, ms) => {
    if (talk === key) return false;
    talk = key;
    p.step = 0;
    burst = pose;
    until = performance.now() + ms;
    clearInterval(timer);
    return true;
  };

  // Chiama speak subito e poi ogni `every` ms (se indicato).
  p.chat = (speak, every) => {
    speak();
    if (every) timer = setInterval(speak, every);
  };

  p.pick = list => {
    const options = list.filter(l => l !== last);
    return options[Math.floor(Math.random() * options.length)] || list[0];
  };

  p.say = line => {
    p.step++;
    if (!line || line === last) return;
    last = line;
    p.bubble.textContent = line;
    if (window.gsap && !reduce.matches) {
      window.gsap.fromTo(p.bubble, { scale: .85, transformOrigin: '0% 50%' }, { scale: 1, duration: .45, ease: 'back.out(2)' });
    }
  };

  return p;
}
