// Popolazione nello stile "Atlante di Biscotto": bilancia incisa a china con i due timbri sui piatti,
// mappamondo sullo schermo grande e Biscotto che presenta una curiosità alla rivelazione.
// Solo grafica: i pulsanti, le classi e i punti restano quelli di app.js e del server.
import { createSprite } from './mascot.js';
import { LAND, LAKES } from './land.js';
import { reduce, tone, vibrate } from './round-kit.js';

const body = document.body;
const match = document.getElementById('population-match');
const stage = document.getElementById('culture-stage');
const INK = '#2b1d16';

// ---------- mappamondo: ogni pixel della sfera legge una cartina piatta (niente poligoni che si rovesciano) ----------
function landMask() {
  const W = 720, H = 360, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  const fill = (list, op) => {
    g.globalCompositeOperation = op;
    for (const shift of [-W, 0, W]) for (const p of list) {
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo((p[i] + 180) / 360 * W + shift, (90 - p[i + 1]) / 180 * H);
      g.fill();
    }
  };
  fill(LAND.filter(p => Math.min(...p.filter((_, i) => i % 2)) > -60), 'source-over');
  fill(LAKES, 'destination-out');
  g.globalCompositeOperation = 'source-over';
  g.fillRect(0, H * (90 + 68) / 180, W, H); // Antartide come fascia: il suo contorno gira attorno al polo
  const data = g.getImageData(0, 0, W, H).data, land = new Uint8Array(W * H);
  for (let i = 0; i < land.length; i++) land[i] = data[i * 4 + 3] > 127 ? 1 : 0;
  return { W, H, land };
}

function makeGlobe(canvas) {
  const { W, H, land } = landMask(), ctx = canvas.getContext('2d'), buf = document.createElement('canvas'), bctx = buf.getContext('2d');
  const TILT = 23.5 * Math.PI / 180, L0 = 12 * Math.PI / 180, cT = Math.cos(TILT), sT = Math.sin(TILT), cL = Math.cos(L0), sL = Math.sin(L0);
  let img = null;
  return t => {
    const size = Math.min(360, Math.round(canvas.clientWidth * devicePixelRatio));
    if (!size) return;
    if (canvas.width !== size) { canvas.width = canvas.height = buf.width = buf.height = size; img = bctx.createImageData(size, size); }
    const off = size * .035, r = size / 2 - off - 2, c = size / 2 - off / 2, lon0 = (reduce.matches ? 20 : t / 1000 * 9) * Math.PI / 180;
    const px = img.data, line = 1.4 * 57.3 / r; // spessore delle linee della griglia, in gradi
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const X = (x - c) / r, Y = (c - y) / r, d2 = X * X + Y * Y, k = (y * size + x) * 4;
      if (d2 > 1) { px[k + 3] = 0; continue; }
      const gx = X * cT - Y * sT, gy = X * sT + Y * cT, gz = Math.sqrt(1 - d2);
      const lat = Math.asin(gy * cL + gz * sL), lon = Math.atan2(gx, gz * cL - gy * sL) + lon0;
      const u = ((lon / (2 * Math.PI) + .5) % 1 + 1) % 1, v = .5 - lat / Math.PI;
      const latD = lat * 57.3, lonD = u * 360;
      const grid = Math.abs(latD - Math.round(latD / 30) * 30) < line
        || (Math.abs(latD) < 80 && Math.abs(lonD - Math.round(lonD / 30) * 30) < line / Math.cos(lat));
      const dark = grid || land[Math.min(H - 1, v * H | 0) * W + (u * W | 0)];
      px[k] = dark ? 43 : 255; px[k + 1] = dark ? 29 : 250; px[k + 2] = dark ? 22 : 240; px[k + 3] = 255;
    }
    bctx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath(); ctx.arc(c + off, c + off, r, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); // ombra piena, come i cartellini
    ctx.drawImage(buf, 0, 0);
    ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.lineWidth = Math.max(2, size / 70); ctx.strokeStyle = INK; ctx.stroke();
  };
}

// ---------- bilancia incisa: SVG dietro e davanti, i due pulsanti veri appoggiati sui piatti ----------
const leaf = 'M0 0C11-9 9-27 0-40C-9-27-11-9 0 0Z';
function laurel(x0, y0, dir) {
  const c = [x0 + dir * 30, y0 - 70], e = [x0 + dir * 120, y0 - 230], out = [`<path d="M${x0} ${y0}Q${c} ${e}" class="t"/>`];
  for (let t = .18; t <= 1.001; t += .12) {
    const u = 1 - t, x = u * u * x0 + 2 * u * t * c[0] + t * t * e[0], y = u * u * y0 + 2 * u * t * c[1] + t * t * e[1];
    const a = Math.atan2(2 * u * (c[1] - y0) + 2 * t * (e[1] - c[1]), 2 * u * (c[0] - x0) + 2 * t * (e[0] - c[0])) * 180 / Math.PI + 90;
    for (const side of t > .95 ? [0] : [-48, 48]) out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a + side).toFixed(1)})"><path d="${leaf}" class="l"/><path d="M0-4V-32" class="t"/></g>`);
  }
  return out.join('');
}

function scaleSvg(arm, drop) {
  const P = 110, rw = 140, baseY = P + drop + 90, H = baseY + 64;
  const dots = Array.from({ length: 11 }, (_, i) => { const a = (15 + i * 15) * Math.PI / 180; return `<circle cx="${(500 - 176 * Math.cos(a)).toFixed(1)}" cy="${(baseY + 17 + 30 * Math.sin(a)).toFixed(1)}" r="4" fill="${INK}"/>`; }).join('');
  const petals = [-3, -2, -1, 0, 1, 2, 3].map(i => `<path d="M${500 + i * 5} ${baseY - 64}Q${500 + i * 20} ${baseY - 24} ${500 + i * 38} ${baseY + 10}" class="t"/>`).join('');
  const beamArm = s => `<path d="M500 ${P - 12}C${500 + s * arm * .35} ${P - 40} ${500 + s * arm * .7} ${P + 2} ${500 + s * (arm - 10)} ${P - 7}L${500 + s * (arm - 10)} ${P + 5}C${500 + s * arm * .7} ${P + 14} ${500 + s * arm * .35} ${P - 22} 500 ${P + 8}Z" class="l"/>
    <path d="M${500 + s * 40} ${P - 10}C${500 + s * arm * .35} ${P - 30} ${500 + s * arm * .65} ${P + 4} ${500 + s * (arm - 40)} ${P - 2}" class="t" stroke-dasharray="2 7"/>
    <circle cx="${500 + s * arm}" cy="${P}" r="12" class="l"/><circle cx="${500 + s * arm}" cy="${P}" r="4" fill="${INK}"/>`;
  const rosette = Array.from({ length: 8 }, (_, i) => `<ellipse cx="500" cy="${P - 10}" rx="4" ry="9" class="t" transform="rotate(${i * 45} 500 ${P})"/>`).join('');
  const panBack = s => `<g data-pan="${s}"><path d="M0 0L${-rw + 6} ${drop}M0 0L${rw - 6} ${drop}M0 0L0 ${drop - 15}" class="t" stroke-width="2.5"/>
    <circle r="8" class="l"/><ellipse cy="${drop}" rx="${rw}" ry="17" fill="#efe2c4" stroke="${INK}" stroke-width="3"/></g>`;
  const bowl = `<path d="M${-rw} ${drop}A${rw} 17 0 0 0 ${rw} ${drop}C${rw * .86} ${drop + 64} ${-rw * .86} ${drop + 64} ${-rw} ${drop}Z" class="l"/>
    <path d="M${-rw + 4} ${drop + 3}A${rw - 4} 17 0 0 0 ${rw - 4} ${drop + 3}L${rw - 10} ${drop + 18}A${rw - 10} 17 0 0 1 ${-rw + 10} ${drop + 18}Z" fill="url(#pop-hatch)"/>
    <circle cy="${drop + 38}" r="8" class="t"/><circle cy="${drop + 38}" r="2.5" fill="${INK}"/>
    <path d="M-14 ${drop + 38}q-18-12-36-2q-10 8-20-4M14 ${drop + 38}q18-12 36-2q10 8 20-4M-26 ${drop + 54}q26 8 52 0" class="t"/>
    <path d="M${-rw - 4} ${drop}A${rw + 4} 19 0 0 0 ${rw + 4} ${drop}" class="t" stroke-width="4"/>`;
  const back = `<svg class="pop-scale" viewBox="0 0 1000 ${H}" aria-hidden="true">
    <defs><pattern id="pop-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="7" stroke="${INK}" stroke-width="1.6" stroke-opacity=".6"/></pattern></defs>
    <ellipse cx="510" cy="${baseY + 30}" rx="200" ry="28" fill="#5a3220"/>
    <path d="M324 ${baseY + 10}v14A176 30 0 0 0 676 ${baseY + 24}v-14Z" class="l"/>
    <ellipse cx="500" cy="${baseY + 10}" rx="176" ry="30" class="l"/>${dots}
    <ellipse cx="500" cy="${baseY + 6}" rx="140" ry="20" class="t"/>
    ${laurel(492, baseY - 70, -1)}${laurel(508, baseY - 70, 1)}
    <path d="M380 ${baseY + 6}C390 ${baseY - 34} 470 ${baseY - 40} 476 ${baseY - 70}H524C530 ${baseY - 40} 610 ${baseY - 34} 620 ${baseY + 6}Q500 ${baseY + 28} 380 ${baseY + 6}Z" class="l"/>${petals}
    <path d="M482 ${baseY - 72}L489 ${P + 64}Q484 ${P + 44} 487 ${P + 26}H513Q516 ${P + 44} 511 ${P + 64}L518 ${baseY - 72}Z" class="l"/>
    <path d="M503 ${baseY - 74}L506 ${P + 64}H510L517 ${baseY - 74}Z" fill="url(#pop-hatch)"/>
    <path d="M500 ${P + 90}V${baseY - 110}" class="t" stroke-width="5"/>
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="500" cy="${P + 40 + i * 9}" r="${4 - i * .5}" fill="#c0392f"/>`).join('')}
    <ellipse cx="500" cy="${baseY - 72}" rx="30" ry="8" class="l"/>
    ${panBack('a')}${panBack('b')}
    <g data-beam>${beamArm(-1)}${beamArm(1)}<circle cx="500" cy="${P}" r="25" class="l"/>${rosette}<circle cx="500" cy="${P}" r="5" fill="#c0392f"/></g>
    <path d="M500 ${P - 104}C513 ${P - 84} 515 ${P - 66} 500 ${P - 58}C485 ${P - 66} 487 ${P - 84} 500 ${P - 104}Z" class="l"/>
    <path d="M500 ${P - 98}V${P - 66}" class="t"/>
    <ellipse cx="500" cy="${P - 40}" rx="15" ry="12" class="l"/><path d="M494 ${P - 52}H506M494 ${P - 28}H506" class="t" stroke-width="3"/>
  </svg>`;
  const front = `<svg class="pop-scale-front" viewBox="0 0 1000 ${H}" aria-hidden="true">${['a', 'b'].map(s => `<g data-pan="${s}">${bowl}</g>`).join('')}</svg>`;
  return { back, front, H, P };
}

function makeScale() {
  const phone = body.classList.contains('player'), arm = phone ? 300 : 330, drop = phone ? 540 : 400;
  const { back, front, H, P } = scaleSvg(arm, drop);
  match.insertAdjacentHTML('afterbegin', back);
  match.insertAdjacentHTML('beforeend', front);
  match.style.setProperty('--scale-ratio', `1000 / ${H}`);
  const beam = match.querySelector('[data-beam]'), pans = [...match.querySelectorAll('[data-pan]')];
  const cards = { a: document.getElementById('population-a'), b: document.getElementById('population-b') };
  let angle = 0, speed = 0, last = 0;
  return (t, target) => {
    const dt = Math.min(.05, (t - last) / 1000 || 0);
    last = t;
    if (target === null) target = reduce.matches ? 0 : 2.2 * Math.sin(t / 900); // dondola in attesa
    if (reduce.matches) angle = target;
    else { speed += (-60 * (angle - target) - 6 * speed) * dt; angle += speed * dt; } // molla smorzata
    const a = angle * Math.PI / 180, dx = arm * Math.cos(a), dy = arm * Math.sin(a);
    const ends = { a: [500 - dx, P - dy], b: [500 + dx, P + dy] };
    beam.setAttribute('transform', `rotate(${angle} 500 ${P})`);
    for (const p of pans) p.setAttribute('transform', `translate(${ends[p.dataset.pan].join(' ')})`);
    for (const [side, card] of Object.entries(cards)) {
      card.style.left = `${ends[side][0] / 10}%`;
      card.style.top = `${(ends[side][1] + drop + 10) / H * 100}%`;
    }
  };
}

// ---------- Biscotto presentatore ----------
const FACTS = {
  India: 'Dal 2023 l’India è la nazione più popolosa del mondo: ha superato la Cina!',
  Cina: 'Per secoli la Cina è stata la nazione più popolosa del mondo: solo nel 2023 l’India l’ha superata.',
  'Stati Uniti': 'Gli Stati Uniti sono il terzo paese più popoloso del mondo, dopo India e Cina.',
  Indonesia: 'L’Indonesia è fatta di oltre 17.000 isole, ed è il quarto paese più popoloso del mondo!',
  Nigeria: 'La Nigeria è la nazione più popolosa dell’Africa: circa un africano su sei è nigeriano.',
  Brasile: 'Il Brasile è il paese più popoloso del Sud America.',
  Bangladesh: 'Il Bangladesh è grande la metà dell’Italia, ma ha quasi il triplo dei suoi abitanti!',
  Russia: 'La Russia è il paese più grande del mondo, ma in gran parte della Siberia non vive quasi nessuno.',
  Giappone: 'Il Giappone si sta svuotando: ogni anno perde centinaia di migliaia di abitanti.',
  Messico: 'Città del Messico è una delle metropoli più grandi del mondo.',
  Canada: 'Il Canada è il secondo paese più vasto del mondo, ma quasi tutti vivono vicino al confine con gli Stati Uniti.',
  Italia: 'In Italia ci sono quasi 7.900 comuni!',
};
const count = el => Number(el?.querySelector('.population-value')?.textContent.replace(/\D/g, '')) || 0;
const nameOf = el => el?.querySelector('.population-name')?.textContent.trim() || '';

function fact() {
  const win = match.querySelector('.population-winner'), lose = match.querySelector('.population-loser');
  const w = nameOf(win), l = nameOf(lose), big = count(win), small = count(lose);
  if (FACTS[w]) return FACTS[w];
  if (!big || !small) return `${w} ha più abitanti di ${l}!`;
  const ratio = big / small;
  if (ratio >= 1.95) return `${w} ha circa ${ratio.toFixed(ratio < 10 ? 1 : 0).replace('.', ',').replace(',0', '')} volte gli abitanti di ${l}!`;
  const diff = big - small;
  if (diff < 1e6) return `Per un pelo! Tra ${w} e ${l} ci sono solo ${Math.round(diff / 1000)} mila abitanti di differenza.`;
  return `${w} ha circa ${Math.round(diff / 1e6)} milioni di abitanti in più di ${l}.`;
}

function makePresenter() {
  const box = document.createElement('div');
  box.className = 'pop-host';
  const bubble = document.createElement('p');
  bubble.className = 'pop-bubble';
  bubble.setAttribute('aria-live', 'polite');
  const sprite = createSprite('biscotto', { outfit: 'explorer' });
  box.append(sprite.canvas, bubble);
  match.after(box);
  const score = document.getElementById('population-score');
  let shown = '';
  return (t, revealed, good) => {
    const html = revealed ? `<b>Lo sapevi?</b>${fact()}` : body.classList.contains('player')
      ? '<b>Biscotto esploratore</b>Tocca il piatto che secondo te pesa di più!'
      : '<b>Biscotto esploratore</b>Quale piatto pesa di più? Rispondete dal telefono!';
    if (html !== shown) { bubble.innerHTML = html; shown = html; box.classList.toggle('pop-revealed', revealed); }
    // sul telefono, alla rivelazione, Biscotto (e i punti del round sotto di lui) stanno a metà tra bilancia e classifica
    const rank = revealed && body.classList.contains('player') && document.getElementById('results');
    const group = [box, score].filter(el => el?.offsetHeight);
    let shift = 0;
    if (rank?.offsetHeight) {
      const top = match.getBoundingClientRect().bottom, bottom = rank.getBoundingClientRect().top;
      const own = (box.getBoundingClientRect().top + group.at(-1).getBoundingClientRect().bottom) / 2;
      shift = Math.max(0, Math.round((top + bottom) / 2 - own + (Number(box.dataset.shift) || 0)));
    }
    if (String(shift) !== (box.dataset.shift || '0')) {
      box.dataset.shift = shift;
      for (const el of [box, score]) if (el) el.style.translate = shift ? `0 ${shift}px` : '';
    }
    sprite.draw({ state: revealed && good !== false ? 'wave' : 'idle', time: reduce.matches ? 0 : t / 1000 });
  };
}

// ---------- avvio: tutto parte solo quando la manche è in stile atlante ----------
let scale = null, globe = null, presenter = null;
function setup() {
  scale = makeScale();
  presenter = makePresenter();
  const map = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  map.setAttribute('class', 'pop-worldmap');
  map.setAttribute('viewBox', '0 0 1000 500');
  map.setAttribute('aria-hidden', 'true');
  const d = [...LAND, ...LAKES].map(p => p.reduce((s, v, i) => i % 2 ? s : `${s}${i ? 'L' : 'M'}${((v + 180) / 360 * 1000).toFixed(1)} ${((90 - p[i + 1]) / 180 * 500).toFixed(1)}`, '') + 'Z').join('');
  map.innerHTML = `<path fill-rule="evenodd" d="${d}"/>`;
  stage.prepend(map);
  if (!body.classList.contains('player')) {
    const canvas = document.createElement('canvas');
    canvas.className = 'pop-globe';
    canvas.setAttribute('aria-hidden', 'true');
    stage.prepend(canvas);
    globe = makeGlobe(canvas);
  }
}

function loop(t) {
  requestAnimationFrame(loop);
  if (!match || !body.classList.contains('atlas') || !body.classList.contains('population-quiz') || stage.hidden) return;
  if (!scale) setup();
  const win = match.querySelector('.population-winner'), mine = match.querySelector('.population-selected');
  const side = el => el ? (el.id === 'population-a' ? -10 : 10) : null;
  scale(t, win ? side(win) : side(mine));
  presenter(t, Boolean(win), mine ? mine === win : null);
  globe?.(t);
}
requestAnimationFrame(loop);

// ---------- "Contro il branco!": badge alla rivelazione (telefono: +50 a chi ha azzeccato; schermo grande: quanti) ----------
let brancoSeen = stage.dataset.branco;
new MutationObserver(() => {
  const v = stage.dataset.branco;
  if (v === brancoSeen) return;
  brancoSeen = v;
  if (!v) return;
  const n = Number(v.split(':')[1]), phone = body.classList.contains('player');
  const badge = Object.assign(document.createElement('div'), { className: 'pop-branco', role: 'status' });
  badge.append(Object.assign(document.createElement('strong'), { textContent: 'Contro il branco!' }),
    Object.assign(document.createElement('span'), { textContent: phone ? '+50' : `${n} ${n === 1 ? 'giocatore' : 'giocatori'} +50` }));
  stage.append(badge);
  const done = () => badge.remove();
  if (reduce.matches || !window.gsap) return void setTimeout(done, 2500);
  vibrate([30, 40, 60]);
  [523, 659, 784].forEach((f, i) => tone(f, .12, { type: 'triangle', at: i * .09 }));
  gsap.timeline({ onComplete: done })
    .fromTo(badge, { scale: .4, opacity: 0, rotate: -6 }, { scale: 1, opacity: 1, rotate: -3, duration: .45, ease: 'back.out(2)' })
    .to(badge, { y: -6, duration: .5, ease: 'sine.inOut', yoyo: true, repeat: 1 })
    .to(badge, { opacity: 0, y: -24, duration: .35, ease: 'power2.in' }, '+=.5');
}).observe(stage, { attributes: true, attributeFilter: ['data-branco'] });
