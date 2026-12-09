// Biscotto e Cervello in pixel art, disegnati pixel per pixel con gambe e braccia animate.
// La griglia è W×H pixel logici; il CSS la ingrandisce con image-rendering: pixelated.
export const W = 48, H = 62;
const GROUND = 58; // riga della suola
const INK = '#542812', WHITE = '#fbf8f2', WHITE_SHADE = '#d6cfe0', EYE = '#1a1014', TONGUE = '#ff6f61';
const YELLOW = '#f5c542', YELLOW_DARK = '#c9961c';
// arti color prugna: il nero delle foto sparirebbe sul blu notte della dashboard
const LIMB_DARK = '#3b2633', LIMB = '#7a5670';
const LIGHT = [-0.55, -0.83]; // luce dall'alto a sinistra

const TYPES = {
  biscotto: {
    skin: ['#c27c2e', '#e9a94f', '#f7cd7c'], // ombra, base, luce
    blush: '#ee8a5a',
    blobs: [[24, 33, 14.3]],
    shoulders: [[10, 34], [38, 34]],
    hips: [[20, 46], [28, 46]],
    face: 29,
    brows: false,
    details: cookieDetails,
  },
  cervello: {
    skin: ['#d4687a', '#f39aa0', '#ffc6c8'],
    blush: '#ff7f91',
    blobs: [[16, 31, 8.6], [24, 26, 10], [32, 31, 8.6], [19, 37, 8.5], [29, 37, 8.5]],
    shoulders: [[9, 34], [39, 34]],
    hips: [[20, 45], [28, 45]],
    face: 29,
    brows: true,
    details: brainDetails,
  },
};

// Griglia di pixel: colori per posizione, poi contorno scuro attorno a tutto.
function pixelGrid() {
  const g = new Map();
  return {
    set: (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g.set(y * W + x, c); },
    get: (x, y) => g.get(y * W + x),
    entries: () => g.entries(),
    outline() {
      const add = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
        if (!g.has(y * W + x) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.has((y + dy) * W + x + dx) && x + dx >= 0 && x + dx < W)) add.push([x, y]);
      for (const [x, y] of add) g.set(y * W + x, INK);
    },
  };
}

const inside = (t, x, y) => t.blobs.some(([cx, cy, r]) => (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r);

function renderBody(t) {
  const g = pixelGrid();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inside(t, x, y)) continue;
    // ombreggiatura per lobo: il lobo che contiene di più il pixel decide la normale
    let best = null;
    for (const [cx, cy, r] of t.blobs) {
      const d = Math.hypot(x + .5 - cx, y + .5 - cy);
      if (d <= r && (!best || r - d > best.depth)) best = { depth: r - d, nx: (x + .5 - cx) / r, ny: (y + .5 - cy) / r, k: d / r };
    }
    const dot = best.nx * LIGHT[0] + best.ny * LIGHT[1];
    const tone = dot > .45 && best.k > .35 ? 2 : dot < -.4 || (best.k > .82 && dot < -.1) ? 0 : 1;
    g.set(x, y, t.skin[tone]);
  }
  t.details(g, t);
  g.outline();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  for (const [i, color] of g.entries()) { ctx.fillStyle = color; ctx.fillRect(i % W, Math.floor(i / W), 1, 1); }
  return c;
}

function cookieDetails(g, t) {
  const chip = '#6a3a1e', chipLight = '#94582f', crumb = '#d08a3a';
  for (const [x, y, w, h] of [[14, 24, 3, 2], [30, 22, 3, 2], [12, 37, 2, 3], [34, 38, 3, 2], [23, 43, 3, 2], [33, 29, 2, 2], [16, 41, 2, 2]]) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inside(t, x + i, y + j)) g.set(x + i, y + j, chip);
    g.set(x, y, chipLight);
  }
  for (const [x, y] of [[27, 21], [11, 30], [36, 33], [30, 44], [20, 23], [37, 26]]) if (inside(t, x, y)) g.set(x, y, crumb);
  if (t.outfit) return OUTFITS[t.outfit](g, t);
  // tocco da laureato: cappello disegnato sopra la testa e contornato insieme al corpo
  const rows = [[12, 21, 27, '#4a62b3'], [13, 17, 31, '#4a62b3'], [14, 13, 35, '#34488f'], [15, 11, 37, '#34488f'], [16, 14, 34, '#2a3a78'], [17, 18, 30, '#1f2b5c']];
  for (const [y, a, b, c] of rows) for (let x = a; x <= b; x++) g.set(x, y, c);
  for (let y = 18; y <= 20; y++) for (let x = 16; x <= 32; x++) g.set(x, y, y === 18 ? '#2c3d7c' : '#22305f');
  g.set(24, 13, YELLOW);
}

// Casco coloniale dell'esploratore (Atlante di Biscotto): cupola, fascia rossa, tesa larga.
// Costumi di Biscotto al posto del tocco da laureato: createSprite('biscotto', { outfit }).
const OUTFITS = {
  explorer: explorerHelmet, // casco coloniale e lente (Popolazione)
  scientist: scientistWig, // scienziato pazzo (Cronologia)
  gardener: gardenerOutfit, // paglia, grembiule e annaffiatoio (Prato fiorito)
  tailor: tailorOutfit, // sarto col metro al collo (Per un pelo)
};

function explorerHelmet(g) {
  // calzato sulla testa: la tesa (righe 22-23) copre la cima del biscotto
  const dome = [[15, 20, 28], [16, 17, 31], [17, 15, 33], [18, 14, 34], [19, 13, 35], [20, 13, 35]];
  for (const [y, a, b] of dome) for (let x = a; x <= b; x++) g.set(x, y, x < a + 3 ? '#f3e2b3' : '#e3c98a');
  for (let x = 13; x <= 35; x++) g.set(x, 21, '#c0392f');
  for (let x = 8; x <= 40; x++) { g.set(x, 22, '#c9ab6a'); g.set(x, 23, x > 10 && x < 38 ? '#a88a4e' : '#c9ab6a'); }
  g.set(24, 14, '#c9ab6a');
}

// Giardiniere (Prato fiorito): grembiule verde con tasca e cappello di paglia con un fiore rosa.
function gardenerOutfit(g, t) {
  for (let y = 38; y <= 47; y++) for (let x = 16 - (y - 38) * .4; x <= 32 + (y - 38) * .4; x++)
    if (inside(t, x, y)) g.set(x, y, y === 38 ? '#315c43' : x > 28 + (y - 38) * .4 ? '#4f8150' : '#5f9a5c');
  for (let y = 41; y <= 44; y++) for (let x = 21; x <= 27; x++) g.set(x, y, y === 41 ? '#315c43' : '#4f8150');
  g.set(25, 40, '#d77b58'); g.set(25, 39, '#d77b58'); // manico della paletta nella tasca
  const crown = [[14, 19, 29], [15, 17, 31], [16, 16, 32], [17, 16, 32], [18, 15, 33], [19, 15, 33]];
  for (const [y, a, b] of crown) for (let x = a; x <= b; x++) g.set(x, y, (x + y) % 3 ? '#efcf72' : '#d9b04e'); // trama di paglia
  for (let x = 15; x <= 33; x++) g.set(x, 20, '#e99aa8');
  for (let x = 6; x <= 42; x++) { g.set(x, 21, '#f2d27a'); g.set(x, 22, x > 8 && x < 40 ? '#c99a3e' : '#f2d27a'); }
  for (const [x, y] of [[29, 19], [28, 20], [30, 20], [29, 21]]) g.set(x, y, WHITE);
  g.set(29, 20, YELLOW);
}

// Sarto (Per un pelo): metro giallo a tacche attorno al collo, con due code che scendono sul petto.
function tailorOutfit(g, t) {
  for (let x = 17; x <= 31; x++) g.set(x, 37, x % 3 ? '#f2d04a' : '#8a6d1a');
  for (const x of [21, 22, 26, 27]) for (let y = 38; y <= 45; y++) if (inside(t, x, y)) g.set(x, y, y % 3 ? '#f2d04a' : '#8a6d1a');
}

// Scienziato pazzo (Cronologia): parrucca bianca sparata e occhialini da laboratorio sulla fronte.
function scientistWig(g, t) {
  const hair = (x, y) => g.set(x, y, (x - 24) * .55 + (y - 16) * .83 > 9 ? '#c9c4cf' : '#f4f1ea'); // ombra lontano dalla luce
  // calotta sulla testa e alone attorno alle tempie
  for (let y = 12; y <= 28; y++) for (let x = 4; x < 44; x++) {
    const d = Math.hypot(x + .5 - 24, y + .5 - 33);
    if ((inside(t, x, y) && y <= 20) || (d > 14.3 && d <= 15.8 && y <= 27)) hair(x, y);
  }
  // ciuffi a punta: base, punta, mezza larghezza alla base
  const tufts = [[14, 20, 8, 12, 2.5], [9, 26, 5, 21, 2.5], [9, 28, 5, 31, 2],
    [34, 20, 40, 12, 2.5], [39, 26, 43, 21, 2.5], [39, 28, 43, 31, 2],
    [19, 18, 17, 9, 2.5], [24, 17, 25, 8, 2.5], [29, 18, 32, 9, 2.5]];
  for (const [x0, y0, x1, y1, w] of tufts) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let s = 0; s <= len; s += .5) {
      const k = s / len, r = Math.round(w * (1 - k));
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) hair(x0 + (x1 - x0) * k + dx, y0 + (y1 - y0) * k + dy);
    }
  }
  // occhialini: elastico scuro, due lenti con montatura petrolio
  for (let x = 11; x <= 37; x++) { g.set(x, 23, INK); g.set(x, 24, INK); }
  for (const lx of [15, 27]) for (let y = 21; y <= 26; y++) for (let x = lx; x <= lx + 6; x++) {
    const edge = y === 21 || y === 26 || x === lx || x === lx + 6;
    if (!((y === 21 || y === 26) && (x === lx || x === lx + 6))) g.set(x, y, edge ? '#2f6f73' : '#bfe3e6');
  }
  for (const lx of [16, 28]) { g.set(lx, 22, WHITE); g.set(lx + 1, 22, WHITE); }
}

function brainDetails(g, t) {
  const fold = '#c4556a';
  const paths = [
    [[24, 17], [24, 19], [23, 21], [24, 23]], [[14, 23], [16, 24], [18, 23], [19, 25]], [[29, 23], [31, 24], [33, 23], [35, 25]],
    [[8, 30], [10, 31], [11, 33]], [[40, 30], [38, 31], [37, 33]], [[12, 40], [14, 41], [15, 43]],
    [[36, 40], [34, 41], [33, 43]], [[21, 44], [24, 43], [27, 44]], [[19, 19], [20, 21]], [[29, 19], [28, 21]],
  ];
  for (const p of paths) for (let i = 1; i < p.length; i++) line(p[i - 1], p[i], (x, y) => inside(t, x, y) && g.set(x, y, fold));
}

// Bresenham: chiama put(x, y) per ogni pixel del segmento.
function line([x0, y0], [x1, y1], put) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    put(x0, y0);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Una posa per ogni stato: dove stanno piedi, mani, quanto rimbalza il corpo e che faccia fa.
function pose(t, p) {
  const { state, phase = 0, time = 0 } = p;
  const s = Math.sin(phase), c = Math.cos(phase);
  const stand = i => ({ x: t.hips[i][0] + (i ? 1 : -1), lift: 0 });
  let bob = 0, feet = [stand(0), stand(1)], arms = [{ a: 22, swing: 0 }, { a: 22, swing: 0 }];
  let face = 'open', mouth = 'smile', shadow = 1, bulb = false, tassel = 0;
  if (state === 'walk') {
    bob = -Math.round(Math.abs(c));
    // il piede che avanza si alza; quello a terra resta fermo (niente scivolate)
    feet = [{ x: t.hips[0][0] - 1 + 2 * s, lift: Math.max(0, c) * 3.4 }, { x: t.hips[1][0] + 1 - 2 * s, lift: Math.max(0, -c) * 3.4 }];
    arms = [{ a: 24, swing: -3 * s }, { a: 24, swing: 3 * s }];
    tassel = Math.round(-s);
  } else if (state === 'idle') {
    bob = Math.sin(time * 2.4) > .35 ? -1 : 0;
  } else if (state === 'wave') {
    arms = [{ a: 18, swing: 0 }, { a: 138 + 24 * Math.sin(time * 13), swing: 0 }];
    face = 'happy';
    bob = Math.sin(time * 6.5) > .6 ? -1 : 0;
    bulb = true;
  } else if (state === 'fall') {
    arms = [{ a: 150 + 14 * Math.sin(time * 22), swing: 0 }, { a: 150 - 14 * Math.sin(time * 22), swing: 0 }];
    feet = [{ x: t.hips[0][0] - 1 + 2 * Math.sin(time * 18), lift: 1 }, { x: t.hips[1][0] + 1 - 2 * Math.sin(time * 18), lift: 1 }];
    face = 'wide'; mouth = 'o'; shadow = 0;
  } else if (state === 'land') {
    bob = 2;
    feet = [{ x: t.hips[0][0] - 3, lift: 0 }, { x: t.hips[1][0] + 3, lift: 0 }];
    arms = [{ a: 75, swing: 0 }, { a: 75, swing: 0 }];
    face = 'squint';
  } else if (state === 'wake') {
    bob = -1;
    arms = [{ a: 145 + 8 * Math.sin(time * 16), swing: 0 }, { a: 145 - 8 * Math.sin(time * 16), swing: 0 }];
    face = 'happy';
    bulb = true;
  } else if (state === 'point') {
    // braccio destro teso verso l'alto a destra: indica una scritta
    arms = [{ a: 30, swing: 0 }, { a: 112, swing: 0 }];
    face = 'happy';
  } else if (state === 'bow') {
    // inchino: il busto lo piega la sigla, qui le braccia vanno avanti e gli occhi si chiudono
    arms = [{ a: 60, swing: 0 }, { a: 60, swing: 0 }];
    face = 'squint';
  } else if (state === 'cheer') {
    arms = [{ a: 160, swing: 0 }, { a: 160, swing: 0 }];
    face = 'wide'; mouth = 'o';
  } else if (state === 'count') {
    // conta col braccio: p.beat 0..1 lo alza e lo abbassa a tempo
    arms = [{ a: 22, swing: 0 }, { a: 70 + 90 * (p.beat ?? 1), swing: 0 }];
    face = 'open';
  }
  if (p.mouth) mouth = p.mouth;
  if (p.blink && (face === 'open')) face = 'blink';
  return { bob, feet, arms, face, mouth, shadow, bulb, tassel };
}

// opts.outfit: uno dei costumi in OUTFITS.
export function createSprite(kind, opts = {}) {
  const t = opts.outfit ? { ...TYPES[kind], outfit: opts.outfit } : TYPES[kind];
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const body = renderBody(t);
  const put = c => (x, y) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const disk = (cx, cy, r, c) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dy * dy <= r * r) put(c)(cx + dx, cy + dy); };
  const thick = c => (x, y) => rect(x, y, 2, 2, c);
  const limb = (a, b) => { line(a, b, thick(LIMB_DARK)); line(a, b, put(LIMB)); };

  function shoe(x) {
    x = Math.round(x);
    const y = GROUND;
    rect(x - 2, y - 4, 6, 1, INK); rect(x - 3, y - 3, 9, 4, INK);
    rect(x - 2, y - 3, 5, 1, WHITE); rect(x - 2, y - 2, 7, 1, WHITE); rect(x - 2, y - 1, 7, 1, WHITE_SHADE);
    put(WHITE)(x + 4, y - 1);
  }
  function shoeLifted(x, lift) { ctx.save(); ctx.translate(0, -Math.round(lift)); shoe(x); ctx.restore(); }
  function glove(x, y) {
    rect(x - 1, y - 2, 3, 1, INK); rect(x - 2, y - 1, 5, 3, INK); rect(x - 1, y + 2, 3, 1, INK);
    rect(x - 1, y - 1, 3, 3, WHITE); put(WHITE_SHADE)(x + 1, y + 1); put(WHITE_SHADE)(x, y + 1);
  }

  function eyes(face, y) {
    for (const ex of [18, 28]) {
      if (face === 'blink' || face === 'squint') rect(ex, y + 2, 3, 1, EYE);
      else if (face === 'happy') { put(EYE)(ex + 1, y + 1); put(EYE)(ex, y + 2); put(EYE)(ex + 2, y + 2); put(EYE)(ex, y + 3); put(EYE)(ex + 2, y + 3); }
      else { rect(ex, y, 3, 4, EYE); put(WHITE)(ex, y); if (face === 'wide') put(WHITE)(ex + 2, y + 2); }
      if (t.brows) rect(ex, y - (face === 'happy' || face === 'wide' ? 3 : 2), 3, 1, INK);
    }
  }
  function mouth(kind, y) {
    if (kind === 'o') { rect(23, y, 3, 3, INK); put('#5a1f2a')(24, y + 1); return; }
    rect(22, y, 5, 1, INK); put(INK)(22, y + 1); rect(23, y + 1, 3, 1, TONGUE); put(INK)(26, y + 1); rect(23, y + 2, 3, 1, INK);
  }
  function bulb(time) {
    const on = Math.sin(time * 9) > -.3;
    disk(39, 8, 3.3, INK); disk(39, 8, 2.3, on ? '#ffd84a' : '#e7c24a'); put('#fff6b8')(38, 7);
    rect(37, 11, 5, 4, INK); rect(38, 12, 3, 2, '#a3a8bf');
    if (on) for (const [x, y] of [[33, 5], [34, 6], [39, 1], [39, 2], [44, 5], [45, 4]]) put(YELLOW)(x, y);
  }

  function draw(p) {
    const q = pose(t, p);
    ctx.clearRect(0, 0, W, H);
    if (q.shadow) { ctx.fillStyle = 'rgba(6,10,26,.42)'; ctx.fillRect(13, GROUND + 1, 22, 1); ctx.fillRect(16, GROUND + 2, 16, 1); }
    q.feet.forEach((f, i) => {
      const hip = [t.hips[i][0], t.hips[i][1] + q.bob];
      limb(hip, [f.x, GROUND - 4 - f.lift]);
      shoeLifted(f.x, f.lift);
    });
    ctx.drawImage(body, 0, q.bob);
    eyes(q.face, t.face + q.bob);
    mouth(q.mouth, t.face + 6 + q.bob);
    rect(14, t.face + 5 + q.bob, 2, 1, t.blush); rect(33, t.face + 5 + q.bob, 2, 1, t.blush);
    if (t.details === cookieDetails && !t.outfit) {
      const tx = 36 + q.tassel;
      line([24, 13 + q.bob], [tx, 15 + q.bob], put(YELLOW));
      line([tx, 15 + q.bob], [tx, 19 + q.bob], put(YELLOW));
      rect(tx - 1, 19 + q.bob, 3, 5, INK); rect(tx, 20 + q.bob, 1, 3, YELLOW); put(YELLOW_DARK)(tx, 22 + q.bob);
    }
    q.arms.forEach((arm, i) => {
      const side = i ? 1 : -1, [sx, sy] = t.shoulders[i], rad = arm.a * Math.PI / 180;
      const hand = [sx + side * Math.sin(rad) * 8 + arm.swing, sy + q.bob + Math.cos(rad) * 8 - Math.abs(arm.swing) * .3];
      limb([sx, sy + q.bob], hand);
      glove(Math.round(hand[0]), Math.round(hand[1]));
    });
    if (t.outfit === 'explorer') {
      // lente d'ingrandimento nella mano destra
      const [sx, sy] = t.shoulders[1], rad = q.arms[1].a * Math.PI / 180;
      const hx = Math.round(sx + Math.sin(rad) * 8 + q.arms[1].swing), hy = Math.round(sy + q.bob + Math.cos(rad) * 8);
      const lx = Math.min(hx + 3, W - 5), ly = hy - 7; // dentro la tela: a destra la lente veniva tagliata
      line([hx, hy], [lx, ly + 3], thick(INK));
      disk(lx, ly, 3.4, INK); disk(lx, ly, 2.4, '#bfe3e6'); put(WHITE)(lx - 1, ly - 1);
    }
    if (t.outfit === 'gardener') {
      // annaffiatoio appeso alla mano destra, beccuccio verso l'esterno
      const [sx, sy] = t.shoulders[1], rad = q.arms[1].a * Math.PI / 180;
      const hx = Math.min(Math.round(sx + Math.sin(rad) * 8 + q.arms[1].swing), W - 7), hy = Math.round(sy + q.bob + Math.cos(rad) * 8);
      rect(hx - 4, hy + 1, 8, 7, INK); rect(hx - 3, hy + 2, 6, 5, '#6fa9c4'); rect(hx - 3, hy + 2, 6, 1, '#a9d7e8');
      line([hx + 3, hy + 4], [hx + 6, hy + 1], thick(INK)); put('#a9d7e8')(hx + 5, hy + 1);
      glove(hx, hy);
    }
    if (q.bulb && t === TYPES.cervello) bulb(p.time || 0);
    rimLight();
  }

  // Luce di contorno: schiarisce i pixel che hanno il contorno a destra o sotto
  function rimLight() {
    const img = ctx.getImageData(0, 0, W, H), d = img.data, src = d.slice();
    const ink = i => src[i] === 0x54 && src[i + 1] === 0x28 && src[i + 2] === 0x12 && src[i + 3] === 255;
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const i = (y * W + x) * 4;
      if (src[i + 3] !== 255 || ink(i) || !(ink(i + 4) || ink(i + W * 4))) continue;
      d[i] = d[i] * .5 + 128; d[i + 1] = d[i + 1] * .5 + 116; d[i + 2] = d[i + 2] * .5 + 88;
    }
    ctx.putImageData(img, 0, 0);
  }
  return { canvas, draw };
}
