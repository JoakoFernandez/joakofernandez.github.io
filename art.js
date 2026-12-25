/* Pixel art for the portfolio level: palette, sprites, tiles and the painted
   backdrop. Everything is drawn at 1 px = 1 game pixel; game.js scales it up. */
(() => {
  'use strict';

  const C = {
    ink: '#000000',
    white: '#fcfcfc',
    sky1: '#3cbcfc',
    sky2: '#a4e4fc',
    sky3: '#fce0a8',
    sun: '#fcf8d8',
    sunRim: '#fce0a8',
    cloudShade: '#d0eefc',
    cerro: '#6888fc',
    cerroLight: '#94acfc',
    hill: '#00a844',
    hillLight: '#58d854',
    grass: '#58d854',
    grassDark: '#00a800',
    grassLight: '#b8f818',
    earth: '#c4400e',
    earthDark: '#8a1e04',
    earthLight: '#f07850',
    earthEdge: '#5a1000',
    lapacho: '#f070b0',
    lapachoLight: '#f8c0e0',
    lapachoDark: '#c03080',
    bark: '#5a3418',
    palmLeaf: '#2c9c3c',
    palmLight: '#78e070',
    palmDark: '#0c6828',
    palmDry: '#b08c48',
    palmTrunk: '#8c6c48',
    palmTrunkDark: '#5c4428',
    pipe: '#00a8a0',
    pipeLight: '#58f0e0',
    pipeShine: '#d8fcf8',
    pipeDark: '#006c6c',
    navy: '#0000a8',
    gold: '#f8b800',
    wall: '#f4ecdc',
    wallShade: '#d8b890',
    wallLine: '#e0d0b8',
    door: '#3c2010',
    straw: '#e8b040',
    strawLight: '#f8d878',
    strawDark: '#a87018',
  };

  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  // Paint rows of palette keys; any key missing from the palette is transparent.
  function paint(rows, pal) {
    const h = rows.length, w = rows[0].length;
    const c = make(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = pal[rows[y][x]];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  function mirror(src) {
    const c = make(src.width, src.height), g = c.getContext('2d');
    g.scale(-1, 1);
    g.drawImage(src, -src.width, 0);
    return c;
  }

  function flipV(src) {
    const c = make(src.width, src.height), g = c.getContext('2d');
    g.scale(1, -1);
    g.drawImage(src, 0, -src.height);
    return c;
  }

  function stack(w, h, layers) {
    const c = make(w, h), g = c.getContext('2d');
    for (const [img, x, y] of layers) g.drawImage(img, x, y);
    return c;
  }

  // Deterministic noise in [0, 1).
  function hash(a, b = 0) {
    let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Fill every pixel inside any of the circles; colorAt picks the colour from the
  // first circle that contains the pixel.
  function blob(w, h, circles, colorAt) {
    const c = make(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        for (const [cx, cy, r] of circles) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
          if (dx * dx + dy * dy > r * r) continue;
          const col = colorAt(x, y, cx, cy, r);
          if (col) {
            g.fillStyle = col;
            g.fillRect(x, y, 1, 1);
          }
          break;
        }
      }
    }
    return c;
  }

  // One-pixel outline around everything opaque (the canvas grows by 1 px per side).
  function outline(src, color) {
    const w = src.width + 2, h = src.height + 2;
    const c = make(w, h), g = c.getContext('2d');
    g.drawImage(src, 1, 1);
    const d = g.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = color;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  function line(g, x0, y0, x1, y1, width = 1) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      g.fillRect(x0, y0, width, width);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  /* ---------- hero: 16 x 24, facing right ---------- */

  const HERO_PAL = {
    k: C.ink, h: '#4a2810', H: '#7c4a20', s: '#f0b080', S: '#c47c4c',
    b: '#4428bc', B: '#24188c', L: '#6c5cfc', y: C.gold, j: '#0058f8', r: '#d82800',
  };
  const HEAD = [
    '................',
    '.....kkkkkk.....',
    '...kkhhhhhhkk...',
    '..khhhHHhhhhhk..',
    '.khhhHhhhhhhhhk.',
    '.khhhhhhhhhhhhhk',
    '.khhhhhhhhhhhhk.',
    '.khhhhhhshhsshk.',
    '.khhhhhsssssssk.',
    '.khhhhSsssskssk.',
    '.khhhhSsssskssk.',
    '..khhhsssssssSk.',
    '...kkhsssssSkk..',
    '.....kkSSSkk....',
  ];
  const BODY = [
    '....kBbbbbbBk...',
    '...kLbbbbyybBk..',
    '..kbLbbbbbybbBk.',
    '..kbLbbbybybbBk.',
    '..ksLbbbbybbbsk.',
    '..kkBBBBBBBBBkk.',
  ];
  const LEGS = {
    idle: ['....kjjjjjjjk...', '....kjjjkjjjk...', '...krrrrkrrrrk..', '...kkkkk.kkkkk..'],
    runA: ['....kjjjjjjjk...', '...kjjjk.kjjjk..', '..krrrk...krrrrk', '..kkkkk...kkkkkk'],
    runB: ['....kjjjjjjjk...', '.....kjjjjjk....', '.....krrrrrrk...', '.....kkkkkkkk...'],
    runC: ['....kjjjjjjjk...', '...kjjjk.kjjjk..', '..krrrrk..krrrk.', '..kkkkkk..kkkkk.'],
    jump: ['....kjjjjjjjk...', '....kjjjkjjjjk..', '...krrrk.krrrrk.', '...kkkk...kkkkk.'],
  };
  const hero = {};
  for (const [name, legs] of Object.entries(LEGS)) {
    const right = paint([...HEAD, ...BODY, ...legs], HERO_PAL);
    hero[name] = [mirror(right), right]; // [facing left, facing right]
  }
  // blink: the upper eye pixel turns to skin, leaving a closed-eye line
  const blinkHead = HEAD.map((row, y) => (y === 9 ? '.khhhhSsssssssk.' : row));
  const blink = paint([...blinkHead, ...BODY, ...LEGS.idle], HERO_PAL);
  hero.blink = [mirror(blink), blink];

  /* ---------- bug: 16 x 12 ---------- */

  const BUG_PAL = { k: C.ink, w: C.white, P: '#a80020', p: '#f85878' };
  const BUG_TOP = [
    '...k........k...',
    '....k......k....',
    '.....kkkkkk.....',
    '....kwkkkkwk....',
    '...kkkkkkkkkk...',
    '..kPPPPkkPPPPk..',
    '.kPpPPPkkPPpPPk.',
    '.kPPPPPkkPPPPPk.',
    '.kPPpPPkkPPPpPk.',
    '..kPPPPkkPPPPk..',
    '...kkkkkkkkkk...',
  ];
  const bugA = paint([...BUG_TOP, '..k.k......k.k..'], BUG_PAL);
  const bugB = paint([...BUG_TOP, '...k.k....k.k...'], BUG_PAL);
  const bug = { walk: [bugA, bugB], flat: flipV(bugA) };

  /* ---------- guaraní coin: 10 x 12, four spin frames ---------- */

  const COIN_PAL = { o: '#ac7c00', y: C.gold, Y: C.sky3, d: '#ac7c00' };
  const coinFull = paint([
    '...oooo...',
    '.ooyyyyoo.',
    '.oyYydyyo.',
    'oyYyddyyyo',
    'oyYdyydyyo',
    'oyYdyyyyyo',
    'oyYdyddyyo',
    'oyYdyydyyo',
    'oyYyddyyyo',
    '.oyyydyyo.',
    '.ooyyyyoo.',
    '...oooo...',
  ], COIN_PAL);
  const coinMid = paint([
    '....oo....',
    '...oyyo...',
    ...Array(8).fill('..oYyyyo..'),
    '...oyyo...',
    '....oo....',
  ], COIN_PAL);
  const coinEdge = paint(['....oo....', ...Array(10).fill('....oY....'), '....oo....'], COIN_PAL);
  const coin = [coinFull, coinMid, coinEdge, mirror(coinMid)];

  /* ---------- tiles: 16 x 16 ---------- */

  const BLOCK_ROWS = [
    'kkkkkkkkkkkkkkkk',
    'kLLLLLLLLLLLLLLk',
    'kLrnnnnnnnnnnrDk',
    'kLnnnnnnnnnnnnDk',
    'kLnnnnnnnnnnnnDk',
    'kLnnwnnnwnwnnnDk',
    'kLnwnnnnwnnwnnDk',
    'kLwnnnnwnnnnwnDk',
    'kLnwnnwnnnnwnnDk',
    'kLnnwnwnnnwnnnDk',
    'kLnnnnnnnnnnnnDk',
    'kLnnnnnnnnnnnnDk',
    'kLrnnnnnnnnnnrDk',
    'kLnnnnnnnnnnnnDk',
    'kDDDDDDDDDDDDDDk',
    'kkkkkkkkkkkkkkkk',
  ];
  const block = {
    lit: paint(BLOCK_ROWS, { k: C.ink, L: '#0058f8', n: C.navy, D: '#000060', r: '#6888fc', w: C.white }),
    dim: paint(BLOCK_ROWS, { k: C.ink, L: '#0058f8', n: C.navy, D: '#000060', r: '#6888fc', w: '#78c8fc' }),
    used: paint(BLOCK_ROWS, { k: C.ink, L: '#8c8ca4', n: '#4c4c64', D: '#24242c', r: '#6c6c84', w: '#bcbcc8' }),
  };

  const brick = paint([
    'mmmmmmmmmmmmmmmm',
    'hhhhhhhmhhhhhhhm',
    'cccccccmcccccccm',
    'CCCCCCCmCCCCCCCm',
    'mmmmmmmmmmmmmmmm',
    'hhhmhhhhhhhmhhhh',
    'cccmcccccccmcccc',
    'CCCmCCCCCCCmCCCC',
    'mmmmmmmmmmmmmmmm',
    'hhhhhhhmhhhhhhhm',
    'cccccccmcccccccm',
    'CCCCCCCmCCCCCCCm',
    'mmmmmmmmmmmmmmmm',
    'hhhmhhhhhhhmhhhh',
    'cccmcccccccmcccc',
    'CCCmCCCCCCCmCCCC',
  ], { m: '#f8c890', h: '#f88858', c: '#d84c1c', C: '#98280c' });

  const plank = paint([
    'kkkkkkkkkkkkkkkk',
    'aaaaaaaaaaaaaaaa',
    'bbbnbbbbbbbbnbbb',
    'bbbbbbbcbbbbbbbb',
    'cccccccccccccccc',
    'kkkkkkkkkkkkkkkk',
  ], { k: C.ink, a: '#f8d878', b: '#c88c20', c: '#7c4c08', n: '#503000' });

  const SLAB_FACE = 'haaaaaaaaaaaaabc';
  const slab = paint([
    'hhhhhhhhhhhhhhhc',
    ...Array(13).fill(SLAB_FACE),
    'hbbbbbbbbbbbbbbc',
    'cccccccccccccccc',
  ], { h: '#fcf4dc', a: '#fcd8a0', b: '#e8a868', c: '#a86830' });

  const stone = paint([
    'kkkkkkkkkkkkkkkk',
    'khhhhhhhhhhhhhak',
    ...Array(12).fill('khaaaaaaaaaaaabk'),
    'kabbbbbbbbbbbbbk',
    'kkkkkkkkkkkkkkkk',
  ], { k: C.ink, h: C.white, a: '#bcbcbc', b: '#7c7c7c' });

  // Ground: red earth with pebbles; the top variant carries grass that pokes
  // 3 px above the tile, so it is drawn 3 px higher.
  function groundTile(seed, top) {
    const c = make(16, top ? 19 : 16), g = c.getContext('2d');
    const oy = top ? 3 : 0;
    g.fillStyle = C.earth;
    g.fillRect(0, oy, 16, 16);
    for (let i = 0; i < 7; i++) {
      const x = Math.floor(hash(seed, i * 2) * 15), y = Math.floor(hash(seed, i * 2 + 1) * 15);
      g.fillStyle = hash(seed, i + 40) < 0.62 ? C.earthDark : C.earthLight;
      g.fillRect(x, oy + y, hash(seed, i + 80) < 0.3 ? 2 : 1, 1);
    }
    if (top) {
      for (let x = 0; x < 16; x++) {
        const depth = 4 + (hash(seed, x + 100) < 0.4 ? 1 : 0) + (hash(seed, x + 200) < 0.15 ? 1 : 0);
        const tuft = hash(seed, x + 300) < 0.3 ? (hash(seed, x + 400) < 0.4 ? 3 : 2) : hash(seed, x + 500) < 0.5 ? 1 : 0;
        g.fillStyle = C.grassDark;
        g.fillRect(x, oy, 1, depth);
        g.fillStyle = C.grass;
        g.fillRect(x, oy - tuft, 1, depth - 2 + tuft);
        if (hash(seed, x + 600) < 0.22) {
          g.fillStyle = C.grassLight;
          g.fillRect(x, oy + 1, 1, 1);
        }
      }
    }
    return c;
  }
  const ground = {
    top: [0, 1, 2, 3].map(i => groundTile(i + 11, true)),
    fill: [0, 1, 2, 3].map(i => groundTile(i + 31, false)),
  };

  // Pipes: the lip spans two tiles; the body is inset by 2 px on each side.
  function pipePart(lip) {
    const c = make(32, 16), g = c.getContext('2d');
    const x0 = lip ? 0 : 2, x1 = lip ? 32 : 30, inner = x1 - x0 - 2;
    g.fillStyle = C.ink;
    g.fillRect(x0, 0, x1 - x0, 16);
    for (let i = 0; i < inner; i++) {
      const f = i / (inner - 1);
      g.fillStyle = f < 0.08 ? C.pipeLight : f < 0.2 ? C.pipeShine : f < 0.32 ? C.pipeLight : f < 0.76 ? C.pipe : C.pipeDark;
      g.fillRect(x0 + 1 + i, lip ? 1 : 0, 1, lip ? 14 : 16);
    }
    return c;
  }
  const pipe = { lip: pipePart(true), body: pipePart(false) };

  /* ---------- scenery ---------- */

  function lapacho(seed) {
    const w = 46, h = 52, c = make(w, h), g = c.getContext('2d');
    g.fillStyle = C.bark;
    g.fillRect(22, 26, 3, 26);
    line(g, 23, 32, 12, 21, 2);
    line(g, 23, 30, 33, 20, 2);
    line(g, 23, 28, 22, 14, 2);
    const j = k => Math.round((hash(seed, k) - 0.5) * 4);
    const circles = [
      [23 + j(1), 16, 11], [12, 21 + j(2), 8], [34, 21 + j(3), 9], [16 + j(4), 9, 7], [30, 10 + j(5), 8],
    ];
    const canopy = blob(w, h, circles, (x, y, cx, cy, r) => {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dy > r * 0.32 || dx > r * 0.58) return C.lapachoDark;
      if (dy < -r * 0.5 && dx < r * 0.1) return C.lapachoLight;
      return hash(x + seed * 50, y) < 0.07 ? C.lapachoLight : C.lapacho;
    });
    g.drawImage(canopy, 0, 0);
    return outline(c, '#7c1850');
  }

  function palm(seed) {
    const w = 32, h = 64, c = make(w, h), g = c.getContext('2d');
    for (let y = 16; y < h; y++) {
      const x = 14 + Math.round(Math.sin((y + seed * 9) / 13) * 1.5);
      g.fillStyle = y % 4 === 0 ? C.palmTrunkDark : C.palmTrunk;
      g.fillRect(x, y, 3, 1);
    }
    // the karanda'y keeps a skirt of dry fronds under its crown
    g.fillStyle = C.palmDry;
    for (let i = 0; i < 9; i++) g.fillRect(11 + i, 14 + (i % 3), 1, 4 + ((i * 7) % 3));
    const cx = 15.5, cy = 13;
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (0.94 + (i / 12) * 1.12);
      const len = 10 + ((i * 5 + seed) % 4);
      for (let s = 2; s <= len; s++) {
        const x = Math.round(cx + Math.cos(a) * s), y = Math.round(cy + Math.sin(a) * s + (s * s) / 60);
        g.fillStyle = s > len - 2 ? C.palmLight : s < 5 ? C.palmDark : C.palmLeaf;
        g.fillRect(x, y, 1, 1);
        if (s < len - 3) g.fillRect(x, y + 1, 1, 1);
      }
    }
    return c;
  }

  const mound = paint([
    '......eeee......',
    '....eeEEEEee....',
    '...eEElEEEEEe...',
    '..eEElEEEEEEEe..',
    '..eEEEEEEdEEEe..',
    '.eEElEEEEEEEEEe.',
    '.eEEEEEEdEEEEEe.',
    '.eEEEEEEEEEEEEe.',
    'eEEdEEEEEEEEdEEe',
    'eEEEEEEEEEEEEEEe',
    'eDDDDDDDDDDDDDDe',
  ], { e: C.earthEdge, E: '#b83a10', l: C.earthLight, d: C.earthDark, D: '#7a1c04' });

  const flowers = [
    paint(['.w.', 'wyw', '.w.'], { w: C.white, y: C.gold }),
    paint(['.p.', 'pyp', '.p.'], { p: C.lapacho, y: C.gold }),
  ];

  function cloud(w, h, circles) {
    return blob(w, h, circles, (x, y) => (y > h * 0.62 ? C.cloudShade : C.white));
  }
  const clouds = [
    cloud(40, 18, [[12, 11, 7], [21, 8, 8], [30, 11, 7], [20, 13, 6]]),
    cloud(56, 22, [[12, 14, 8], [24, 9, 9], [36, 11, 9], [46, 15, 6], [28, 16, 7]]),
    cloud(28, 14, [[9, 9, 5], [16, 6, 6], [21, 9, 5]]),
  ];

  const sun = blob(26, 26, [[13, 13, 12]], (x, y) => {
    const dx = x + 0.5 - 13, dy = y + 0.5 - 13;
    return dx * dx + dy * dy > 90 ? C.sunRim : C.sun;
  });

  function rancho() {
    const c = make(80, 64), g = c.getContext('2d');
    const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(C.ink, 7, 28, 66, 36);
    R(C.wall, 8, 29, 64, 35);
    R(C.wallShade, 8, 57, 64, 7);
    for (let i = 0; i < 16; i++) R(C.wallLine, 10 + Math.floor(hash(i, 7) * 56), 32 + Math.floor(hash(i, 9) * 22), 4, 1);
    R(C.ink, 33, 40, 14, 24);
    R(C.door, 34, 41, 12, 23);
    R(C.ink, 53, 38, 13, 11);
    R(C.door, 54, 39, 11, 9);
    R('#7c4c08', 59, 39, 1, 9);
    // thatched roof, narrower at the ridge
    for (let y = 0; y < 30; y++) {
      const inset = Math.round((29 - y) * 0.62), x0 = inset, x1 = 80 - inset;
      if (y === 0 || y === 29) { R(C.ink, x0, y + 2, x1 - x0, 1); continue; }
      R(C.ink, x0, y + 2, 1, 1);
      R(C.ink, x1 - 1, y + 2, 1, 1);
      for (let x = x0 + 1; x < x1 - 1; x++) {
        const k = (x + (y >> 2) * 2) % 6;
        g.fillStyle = k === 0 ? C.strawDark : k === 3 ? C.strawLight : C.straw;
        g.fillRect(x, y + 2, 1, 1);
      }
    }
    return c;
  }

  const pennant = (() => {
    const w = 20, h = 13, c = make(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const len = Math.round(w * (1 - Math.abs((2 * y) / (h - 1) - 1)));
      if (len <= 0) continue;
      g.fillStyle = C.ink;
      g.fillRect(0, y, len, 1);
      if (len > 2 && y > 0 && y < h - 1) {
        g.fillStyle = y === 6 ? C.white : C.lapacho;
        g.fillRect(1, y, len - 2, 1);
      }
    }
    return c;
  })();

  const arrowDown = paint([
    'kkkkkkk',
    'kwwwwwk',
    '.kwwwk.',
    '..kwk..',
    '...k...',
  ], { k: C.ink, w: C.white });

  /* ---------- project icons: 16 x 16 ---------- */

  const icons = {
    calendar: paint([
      '...kk.....kk....',
      '.kkkkkkkkkkkkkk.',
      '.krRRRRRRRRRRrk.',
      '.krrrrrrrrrrrrk.',
      '.kkkkkkkkkkkkkk.',
      '.kwwwwwwwwwwwwk.',
      '.kwgwgwgwgwgwwk.',
      '.kwwwppwppwwwwk.',
      '.kwwppppppPwwwk.',
      '.kwwppppppPwwwk.',
      '.kwwwpppPPwwwwk.',
      '.kwwwwpPPwwwwwk.',
      '.kwwwwwPwwwwwwk.',
      '.kwgwgwgwgwgwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
    ], { k: C.ink, r: '#d82800', R: '#f86048', w: C.white, g: '#bcbcbc', p: C.lapacho, P: C.lapachoDark }),
    card: stack(16, 16, [
      [paint([
        'kkkkkkkkkkkkk',
        'kNNNNNNNNNNNk',
        'knyyynnnnnnnk',
        'knyYynnnnnnnk',
        'knyyynnnnnnnk',
        'knnnnnnnnnnnk',
        'knwwnwwnwwnnk',
        'knnnnnnnnnnnk',
        'kkkkkkkkkkkkk',
      ], { k: C.ink, N: '#3cbcfc', n: '#0058f8', y: C.gold, Y: '#ac7c00', w: C.white }), 0, 2],
      [paint([
        '..kkkk..',
        '.kggggk.',
        'kggggwgk',
        'kgggwggk',
        'kwgwgggk',
        'kgwggggk',
        '.kggggk.',
        '..kkkk..',
      ], { k: C.ink, g: '#00a800', w: C.white }), 8, 8],
    ]),
    chart: paint([
      'kkkkkkkkkkkkkkkk',
      'kwwwwwwwwwwwwwwk',
      'kwkwwwwwwwwwwwwk',
      'kwkbbwwwwwwwwwwk',
      'kwkwwbwwwwwwwwwk',
      'kwkwwwbbwwwwwwwk',
      'kwkwwwwwbwwwwwwk',
      'kwkwwwwwwbwwwwwk',
      'kwkwwwwwwwbbwwwk',
      'kwkwwwwwwwwwbwwk',
      'kwkwwwwwwwwwwrrk',
      'kwkwwwwwwwwwwrrk',
      'kwkkkkkkkkkkkkwk',
      'kwwwwwwwwwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      'kkkkkkkkkkkkkkkk',
    ], { k: C.ink, w: C.white, b: '#0058f8', r: '#d82800' }),
    device: paint([
      '..kk.kk.kk......',
      '.kkkkkkkkkkkkkk.',
      '.kSSSSSSSSSSSSk.',
      '.kSkkkkkkkkkksk.',
      '.kSkggggggggksk.',
      '.kSkggwgggwgksk.',
      '.kSkgwwwgwwgksk.',
      '.kSkggwgggwgksk.',
      '.kSkggggggwgksk.',
      '.kSkgggggwwwksk.',
      '.kSkkkkkkkkkksk.',
      '.kSsssssssssddk.',
      '.kSsssssssssddk.',
      '.kssssssssssssk.',
      '.kkkkkkkkkkkkkk.',
      '................',
    ], { k: C.ink, S: '#b8c8fc', s: '#7c8cc8', g: '#00a800', w: C.white, d: '#24304c' }),
    snake: paint([
      '................',
      '...kkkkkkkkkk...',
      '..kGGGGGGGGkGk..',
      '..kggggggggggkr.',
      '..kggkkkkkkkkk..',
      '..kggk..........',
      '..kggkkkkkkkk...',
      '..kGGGGGGGGGGk..',
      '..kggggggggggk..',
      '..kkkkkkkkkggk..',
      '..........kggk..',
      '...kkkkkkkkggk..',
      '...kGGGGGGGGGk..',
      '..kggggggggggk..',
      '...kkkkkkkkkk...',
      '................',
    ], { k: C.ink, g: '#00a800', G: C.grass, r: '#d82800' }),
  };

  /* ---------- pixel text (Press Start 2P at its native 8 px) ---------- */

  const textCache = new Map();
  function text(str, color = C.white, edge = C.ink) {
    const key = `${str}|${color}|${edge}`;
    if (textCache.has(key)) return textCache.get(key);
    const w = str.length * 8 + 2, h = 10;
    const m = make(w, h), mg = m.getContext('2d');
    mg.font = '8px "Press Start 2P", monospace';
    mg.textBaseline = 'top';
    mg.fillStyle = '#fff';
    mg.fillText(str, 1, 1);
    const md = mg.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && md[(y * w + x) * 4 + 3] > 110;
    const c = make(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let col = null;
        if (on(x, y)) col = color;
        else if (edge) {
          for (let dy = -1; dy <= 1 && !col; dy++) for (let dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) { col = edge; break; }
        }
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
    textCache.set(key, c);
    return c;
  }

  /* ---------- backdrop ---------- */

  const lapachos = [lapacho(1), mirror(lapacho(4))];
  const palms = [palm(2), mirror(palm(5))];

  const ditherCache = new Map();
  function dither(g, y, w, color) {
    if (!ditherCache.has(color)) {
      const p = make(4, 2), pg = p.getContext('2d');
      pg.fillStyle = color;
      pg.fillRect(1, 0, 1, 1);
      pg.fillRect(0, 1, 1, 1);
      pg.fillRect(2, 1, 1, 1);
      ditherCache.set(color, g.createPattern(p, 'repeat'));
    }
    g.fillStyle = ditherCache.get(color);
    g.fillRect(0, y - 2, w, 2);
  }

  const cerroHeight = x => 40 + 18 * Math.sin(x * 0.010 + 1) + 11 * Math.sin(x * 0.023 + 2.1) + 5 * Math.sin(x * 0.061);
  const hillHeight = x => 16 + 7 * Math.sin(x * 0.018 + 0.5) + 4 * Math.sin(x * 0.045 + 1.7);

  // Sky bands, sun, clouds, distant cerros and the near hills with lapachos and
  // karanda'y palms, each layer scrolling at its own rate.
  function backdrop(g, w, h, camX, groundY, t, opts = {}) {
    const b1 = opts.band1 ?? groundY - 150, b2 = opts.band2 ?? groundY - 64;
    g.fillStyle = opts.top ?? C.sky1;
    g.fillRect(0, 0, w, h);
    g.fillStyle = C.sky2;
    g.fillRect(0, b1, w, h - b1);
    dither(g, b1, w, C.sky2);
    g.fillStyle = C.sky3;
    g.fillRect(0, b2, w, h - b2);
    dither(g, b2, w, C.sky3);

    if (!opts.noSun) g.drawImage(sun, Math.round(w * 0.6 - camX * 0.02), Math.round(groundY - 176));

    const cp = camX * 0.25 + t * 3, cs = 150;
    for (let k = Math.floor((cp - 70) / cs); k <= Math.floor((cp + w) / cs); k++) {
      const img = clouds[Math.floor(hash(k, 3) * clouds.length)];
      g.drawImage(img, Math.round(k * cs + hash(k, 5) * 60 - cp), Math.round(groundY - 196 + hash(k, 7) * 72));
    }

    const fp = camX * 0.18;
    for (let x = 0; x < w; x += 2) {
      const top = (groundY - 22 - cerroHeight(x + fp)) & ~1;
      g.fillStyle = C.cerro;
      g.fillRect(x, top, 2, h - top);
      g.fillStyle = C.cerroLight;
      g.fillRect(x, top, 2, 1);
    }

    const mp = camX * 0.42;
    for (let x = 0; x < w; x++) {
      const top = Math.round(groundY - hillHeight(x + mp));
      g.fillStyle = C.hill;
      g.fillRect(x, top, 1, h - top);
      g.fillStyle = C.hillLight;
      g.fillRect(x, top, 1, 1);
    }
    const ts = 58;
    for (let k = Math.floor((mp - 60) / ts); k <= Math.floor((mp + w + 60) / ts); k++) {
      const r = hash(k, 11);
      if (r < 0.2) continue;
      const img = r < 0.64 ? lapachos[k & 1] : palms[k & 1];
      const wx = k * ts + hash(k, 13) * 28;
      const x = Math.round(wx - mp - img.width / 2);
      const y = Math.round(groundY - hillHeight(wx) - img.height + 3);
      g.drawImage(img, x, y);
    }
  }

  // The classic view's header sky: sun, clouds and a dithered fade into the page colour.
  function skyStrip(g, w, h) {
    g.fillStyle = C.sky1;
    g.fillRect(0, 0, w, h);
    g.fillStyle = C.sky2;
    g.fillRect(0, h - 6, w, 6);
    dither(g, h - 6, w, C.sky2);
    g.drawImage(sun, Math.round(w * 0.82), 10);
    // keep clouds clear of the heading and intro, which sit on the left
    if (w > 240) {
      g.drawImage(clouds[1], Math.round(w * 0.68), Math.round(h * 0.42));
      g.drawImage(clouds[0], Math.round(w * 0.88), Math.round(h * 0.18));
    } else {
      g.drawImage(clouds[2], Math.round(w * 0.42), 4);
    }
  }

  window.PixelArt = {
    C, hash, mirror, text, clearText: () => textCache.clear(), backdrop, skyStrip,
    hero, bug, coin, block, brick, plank, slab, stone, ground, pipe,
    mound, flowers, clouds, sun, pennant, arrowDown, icons,
    rancho: rancho(),
  };
})();
