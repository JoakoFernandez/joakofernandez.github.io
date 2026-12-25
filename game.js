/* Portfolio level: a small platformer with no dependencies. Its content comes
   from the classic view in index.html, so both views always say the same thing. */
(() => {
  'use strict';

  const Art = window.PixelArt;
  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const T = 16;
  const ROWS = 14;
  const STEP = 1 / 120;
  const GITHUB = 'https://github.com/JoakoFernandez';

  /* ---------- content ---------- */

  const PROJECTS = $$('#projects .project').map(el => ({
    el,
    label: el.dataset.label,
    icon: Art.icons[el.dataset.icon] || Art.icons.card,
    title: $('h3', el).textContent.trim(),
  }));
  const STEPS = $$('[data-step]')
    .sort((a, b) => a.dataset.step - b.dataset.step)
    .map(el => el.textContent.trim().toUpperCase());

  /* ---------- level layout ----------
     #  ground   =  clay bricks   -  plank (jump up through it)
     ?  project block   o  coin   b  bug   t  termite mound   f  flowers
     @  start   [ ] { }  pipe lip and body   F  finish pole   H  rancho */

  function seg(w, rows) {
    return Array.from({ length: ROWS }, (_, r) => rows[r] ?? (r >= 12 ? '#' : '.').repeat(w));
  }

  const START = seg(14, { 11: '.......@...f..' });
  const PROJECT_SEGMENTS = [
    seg(22, {
      8: '...=?=.......o.o.o....',
      11: '.t...........f....t...',
    }),
    seg(22, {
      6: '.............?........',
      8: '...........o...o......',
      10: '.........########.....',
      11: '......b..########.....',
      12: '####..###########..###',
      13: '####..###########..###',
    }),
    seg(22, {
      3: '...........?..........',
      6: '.........----.........',
      9: '.....----.......o.o...',
      11: '..f...........b.......',
    }),
    seg(22, {
      7: '.......oo.oo..........',
      8: '.......==?==..........',
      11: '..b.........b......t..',
    }),
    seg(22, {
      5: '..........?...........',
      9: '........#####.........',
      10: '.......#######........',
      11: '......#########.......',
      12: '#################...##',
      13: '#################...##',
    }),
  ];
  const PIPES = seg(20, {
    9: '....[]..............',
    10: '....{}.......[].....',
    11: '....{}.......{}.....',
  });
  const FINISH = seg(26, { 11: '.....F.........H..........' });

  // The skills become a pyramid: one labelled step per skill, up and back down.
  function stairs(labels) {
    const n = labels.length, up = Math.ceil(n / 2);
    const widths = labels.map(s => Math.max(3, Math.ceil((s.length * 8 + 12) / T)));
    const lead = 3;
    const w = lead + widths.reduce((a, b) => a + b, 0) + 3;
    const grid = seg(w, {}).map(r => r.split(''));
    const plaques = [];
    let c = lead;
    labels.forEach((label, i) => {
      const top = 12 - (i < up ? i + 1 : n - i);
      for (let x = c; x < c + widths[i]; x++) for (let r = top; r < 12; r++) grid[r][x] = 'S';
      if (i >= up - 2 && i <= up) grid[top - 2][c + (widths[i] >> 1)] = 'o';
      plaques.push({ col: c, w: widths[i], row: top, label });
      c += widths[i];
    });
    return { rows: grid.map(r => r.join('')), plaques };
  }

  const EMPTY = 0, GROUND = 1, BRICK = 2, PLANK = 3, BLOCK = 4, SLAB = 5, STONE = 6;
  const LIP_L = 7, LIP_R = 8, BODY_L = 9, BODY_R = 10;
  const SOLID = [false, true, true, false, true, true, true, true, true, true, true];
  const HERO_W = 10, HERO_H = 22;

  function buildLevel() {
    const rows = Array(ROWS).fill('');
    const add = s => s.forEach((line, r) => { rows[r] += line; });
    add(START);
    PROJECTS.forEach((_, i) => add(PROJECT_SEGMENTS[i % PROJECT_SEGMENTS.length]));
    const stairsAt = rows[0].length;
    const st = stairs(STEPS);
    add(st.rows);
    add(PIPES);
    add(FINISH);

    const W = rows[0].length;
    const lvl = {
      W, w: W * T, h: ROWS * T,
      tiles: new Uint8Array(W * ROWS),
      blocks: [], coins: [], bugSpawns: [], pipes: [], decor: [],
      plaques: st.plaques.map(p => ({ ...p, col: p.col + stairsAt, img: Art.text(p.label, '#8a1e04', null) })),
      start: { x: 3 * T + 3, y: 12 * T - HERO_H }, flag: null, house: null,
    };
    const actions = [
      { action: 'github', img: Art.text('GITHUB') },
      { action: 'classic', img: Art.text('CLASSIC VIEW') },
    ];
    for (let c = 0; c < W; c++) {
      for (let r = 0; r < ROWS; r++) {
        const ch = rows[r][c], x = c * T, y = r * T;
        const set = code => { lvl.tiles[r * W + c] = code; };
        switch (ch) {
          case '#': set(GROUND); break;
          case '=': set(BRICK); break;
          case '-': set(PLANK); break;
          case 'S': set(SLAB); break;
          case '?': {
            set(BLOCK);
            const project = PROJECTS[lvl.blocks.length];
            lvl.blocks.push({ c, r, project, found: false, label: Art.text(project.label) });
            break;
          }
          case '[': set(LIP_L); lvl.pipes.push({ x, y, ...actions[lvl.pipes.length % 2] }); break;
          case ']': set(LIP_R); break;
          case '{': set(BODY_L); break;
          case '}': set(BODY_R); break;
          case 'F': set(STONE); lvl.flag = { x, base: y, top: y - 9 * T }; break;
          case 'o': lvl.coins.push({ x: x + 3, y: y + 2, w: 10, h: 12, taken: false }); break;
          case 'b': lvl.bugSpawns.push({ x: x + 1, y: y + 6 }); break;
          case 't': lvl.decor.push({ img: Art.mound, x, y: y + T - Art.mound.height }); break;
          case 'f': lvl.decor.push({ img: Art.flowers[c & 1], x: x + 6, y: y + T - 3 }); break;
          case '@': lvl.start = { x: x + 3, y: y + T - HERO_H }; break;
          case 'H': lvl.house = { x, y: y + T - Art.rancho.height, door: x + 40 }; break;
        }
      }
    }
    return lvl;
  }

  const L = buildLevel();
  const tileAt = (c, r) => (c < 0 || c >= L.W ? STONE : r < 0 || r >= ROWS ? EMPTY : L.tiles[r * L.W + c]);
  const solid = (c, r) => SOLID[tileAt(c, r)];
  const blockAt = (c, r) => L.blocks.find(b => b.c === c && b.r === r);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  /* ---------- state ---------- */

  const hero = { x: 0, y: 0, w: HERO_W, h: HERO_H, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, buffer: 0, inv: 0, grace: 0, knock: 0, dist: 0, hidden: false };
  const stats = { coins: 0, bugs: 0 };
  let bugs = [], particles = [], popups = [];
  let mode = 'play';           // play | warp | emerge | finish
  let warp = null, finish = null, item = null;
  let camX = 0, camY = 0, homeX = 0, safe = null, lastPipe = null;
  const bumps = new Map();     // tile index -> seconds since bumped

  function resetLevel() {
    for (const b of L.blocks) b.found = false;
    for (const c of L.coins) c.taken = false;
    bugs = L.bugSpawns.map(s => ({ x: s.x, y: s.y, w: 14, h: 10, vx: -26, vy: 0, alive: true, active: false }));
    particles = [];
    popups = [];
    stats.coins = 0;
    stats.bugs = 0;
    Object.assign(hero, { x: L.start.x, y: L.start.y, vx: 0, vy: 0, face: 1, onGround: false, inv: 0, knock: 0, hidden: false });
    safe = { x: hero.x, y: hero.y };
    mode = 'play';
    warp = finish = item = null;
    camX = homeX;
    updateHud();
  }

  /* ---------- physics ---------- */

  const RUN = 116, ACCEL = 900, DECEL = 1400, AIR = 700, GRAV = 1150, JUMP = 400, FALL_MAX = 380;
  const COYOTE = 0.09, BUFFER = 0.12;

  // Move along x and stop at solid tiles; true on contact.
  function moveX(e, dx) {
    e.x += dx;
    const r0 = Math.floor(e.y / T), r1 = Math.floor((e.y + e.h - 0.001) / T);
    if (dx > 0) {
      const c = Math.floor((e.x + e.w - 0.001) / T);
      for (let r = r0; r <= r1; r++) if (solid(c, r)) { e.x = c * T - e.w; return true; }
    } else if (dx < 0) {
      const c = Math.floor(e.x / T);
      for (let r = r0; r <= r1; r++) if (solid(c, r)) { e.x = (c + 1) * T; return true; }
    }
    return false;
  }

  // Move along y. Landing returns {floor}; hitting a tile from below returns the
  // tile under most of the head, which is the one that gets bumped.
  function moveY(e, dy) {
    const prevBottom = e.y + e.h;
    e.y += dy;
    const c0 = Math.floor(e.x / T), c1 = Math.floor((e.x + e.w - 0.001) / T);
    if (dy > 0) {
      const r = Math.floor((e.y + e.h - 0.001) / T);
      for (let c = c0; c <= c1; c++) {
        const t = tileAt(c, r);
        if (SOLID[t] || (t === PLANK && prevBottom <= r * T + 0.01)) {
          e.y = r * T - e.h;
          return { floor: true };
        }
      }
    } else if (dy < 0) {
      const r = Math.floor(e.y / T);
      let best = -1, most = 0;
      for (let c = c0; c <= c1; c++) {
        if (!solid(c, r)) continue;
        const o = Math.min(e.x + e.w, (c + 1) * T) - Math.max(e.x, c * T);
        if (o > most) { most = o; best = c; }
      }
      if (best >= 0) {
        e.y = (r + 1) * T;
        return { ceiling: true, c: best, r };
      }
    }
    return null;
  }

  function updateHero(dt) {
    const h = hero;
    const dir = h.knock > 0 ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir) h.face = dir;
    if (h.knock <= 0) {
      const target = dir * RUN, rate = h.onGround ? (dir ? ACCEL : DECEL) : AIR;
      h.vx = h.vx < target ? Math.min(target, h.vx + rate * dt) : Math.max(target, h.vx - rate * dt);
    }
    if (taps.jump) h.buffer = BUFFER;
    h.coyote = h.onGround ? COYOTE : h.coyote - dt;
    h.buffer -= dt;
    if (h.buffer > 0 && h.coyote > 0) {
      h.vy = -JUMP;
      h.buffer = h.coyote = 0;
      sfx.jump();
    }
    const g = h.vy < 0 ? (input.jump ? GRAV : GRAV * 2.6) : GRAV * 1.3;
    h.vy = Math.min(FALL_MAX, h.vy + g * dt);

    if (moveX(h, h.vx * dt)) h.vx = 0;
    const res = moveY(h, h.vy * dt);
    h.onGround = !!res?.floor;
    if (res?.floor) h.vy = 0;
    if (res?.ceiling) {
      h.vy = 0;
      bump(res.c, res.r);
    }
    if (h.onGround) {
      h.dist += Math.abs(h.vx) * dt;
      const c0 = Math.floor(h.x / T), c1 = Math.floor((h.x + h.w - 0.001) / T), r = Math.floor((h.y + h.h + 1) / T);
      if (solid(c0, r) && solid(c1, r)) safe = { x: h.x, y: h.y };
    }
    if (h.y > L.h + 24) {
      Object.assign(h, { x: safe.x, y: safe.y, vx: 0, vy: 0, inv: 1.2 });
      sfx.hurt();
    }

    // pipes: stand on one and press down
    lastPipe = h.onGround
      ? L.pipes.find(p => Math.abs(h.y + h.h - p.y) < 0.5 && h.x + h.w / 2 > p.x + 4 && h.x + h.w / 2 < p.x + 28) || null
      : null;
    if (lastPipe && taps.down) {
      warp = { p: lastPipe, t: 0 };
      mode = 'warp';
      Object.assign(h, { x: lastPipe.x + 16 - h.w / 2, vx: 0, vy: 0 });
      sfx.pipe();
    }

    // keyboard shortcut: Enter opens the block right above
    if (taps.enter && !item) {
      const hx = h.x + h.w / 2;
      const b = L.blocks.find(b => Math.abs(b.c * T + 8 - hx) < 24 && b.r * T < h.y);
      if (b) openBlock(b);
    }

    if (L.flag && h.x + h.w >= L.flag.x - 1) {
      mode = 'finish';
      finish = { t: 0, phase: 'slide', raise: 0 };
      Object.assign(h, { x: L.flag.x + 7 - h.w, vx: 0, vy: 0, face: 1 });
      if (h.y + h.h > L.flag.base) h.y = L.flag.base - h.h; // grab the pole above its base block
      sfx.flag();
    }
  }

  function bump(c, r) {
    const t = tileAt(c, r);
    if (t === BLOCK) {
      if (!item) openBlock(blockAt(c, r));
      return;
    }
    if (t === BRICK) {
      bumps.set(r * L.W + c, 0);
      for (const b of bugs) {
        if (b.alive && Math.abs(b.x + b.w / 2 - (c * T + 8)) < 12 && Math.abs(b.y + b.h - r * T) < 2) fixBug(b);
      }
    }
    sfx.bump();
  }

  function openBlock(b) {
    bumps.set(b.r * L.W + b.c, 0);
    item = { b, t: 0, opened: false };
    sfx.item();
  }

  function fixBug(b) {
    b.alive = false;
    b.vy = -170;
    b.vx = hero.face * 24;
    stats.bugs++;
    popups.push({ img: Art.text('BUG FIXED!', Art.C.gold), x: b.x - 32, y: b.y - 12, t: 0 });
    sfx.stomp();
    updateHud();
  }

  function updateBug(b, dt, viewRight) {
    if (!b.alive) {
      b.vy += GRAV * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y > L.h + 40) b.gone = true;
      return;
    }
    if (!b.active) {
      if (b.x > viewRight + 32) return;
      b.active = true;
    }
    b.vy = Math.min(FALL_MAX, b.vy + GRAV * dt);
    if (moveX(b, b.vx * dt)) b.vx = -b.vx;
    if (moveY(b, b.vy * dt)?.floor) {
      b.vy = 0;
      const ahead = Math.floor((b.vx > 0 ? b.x + b.w + 1 : b.x - 1) / T), below = Math.floor((b.y + b.h + 1) / T);
      const t = tileAt(ahead, below);
      if (!SOLID[t] && t !== PLANK) b.vx = -b.vx;
    }
    if (b.y > L.h + 40) b.gone = true;
    if (mode !== 'play' || !overlap(hero, b)) return;
    if (hero.vy > 0 && hero.y + hero.h - b.y < 8) {
      fixBug(b);
      hero.vy = -260;
    } else if (hero.inv <= 0 && hero.grace <= 0) {
      hero.vx = (hero.x + hero.w / 2 < b.x + b.w / 2 ? -1 : 1) * 170;
      hero.vy = -210;
      hero.inv = 1.2;
      hero.knock = 0.35;
      sfx.hurt();
    }
  }

  function updateWarp(dt) {
    warp.t += dt;
    hero.y += 40 * dt;
    if (warp.t < 0.75) return;
    const { action } = warp.p;
    mode = 'emerge';
    if (action === 'github') showGithub();
    else setView('classic');
  }

  function updateEmerge(dt) {
    const p = warp.p;
    hero.y -= 40 * dt;
    if (hero.y + hero.h <= p.y) {
      hero.y = p.y - hero.h;
      mode = 'play';
      warp = null;
    }
  }

  function updateFinish(dt) {
    const h = hero, f = finish;
    f.t += dt;
    f.raise = Math.min(1, f.raise + dt / 1.4);
    if (f.phase === 'slide') {
      h.vy = 110;
      if (moveY(h, h.vy * dt)?.floor && f.t > 0.4) { f.phase = 'pause'; f.t = 0; }
    } else if (f.phase === 'pause') {
      if (f.t > 0.5) { f.phase = 'walk'; h.x = L.flag.x + 9; }
    } else if (f.phase === 'walk') {
      h.vx = 64;
      h.vy = Math.min(FALL_MAX, h.vy + GRAV * dt);
      moveX(h, h.vx * dt);
      const res = moveY(h, h.vy * dt);
      h.onGround = !!res?.floor;
      if (res?.floor) h.vy = 0;
      h.dist += h.vx * dt;
      if (L.house && h.x + h.w / 2 >= L.house.door) {
        h.hidden = true;
        f.phase = 'inside';
        f.t = 0;
      }
    } else if (f.phase === 'inside' && f.t > 0.7) {
      f.phase = 'done';
      showEnd();
    }
  }

  function update(dt) {
    for (const [k, v] of bumps) {
      if (v + dt > 0.2) bumps.delete(k);
      else bumps.set(k, v + dt);
    }
    if (mode === 'play') updateHero(dt);
    else if (mode === 'warp') updateWarp(dt);
    else if (mode === 'emerge') updateEmerge(dt);
    else if (mode === 'finish') updateFinish(dt);
    hero.inv -= dt;
    hero.grace -= dt;
    hero.knock -= dt;

    if (item && !item.opened) {
      item.t += dt;
      if (item.t > 0.55) {
        item.opened = true;
        showProject(item.b);
      }
    }

    const viewRight = camX + viewW;
    for (const b of bugs) updateBug(b, dt, viewRight);
    if (bugs.some(b => b.gone)) bugs = bugs.filter(b => !b.gone);

    if (mode === 'play') {
      for (const c of L.coins) {
        if (c.taken || !overlap(hero, c)) continue;
        c.taken = true;
        stats.coins++;
        for (let i = 0; i < 6; i++) {
          particles.push({ x: c.x + 5, y: c.y + 6, vx: Math.cos(i) * 50, vy: Math.sin(i) * 50 - 30, life: 0.4, color: i & 1 ? Art.C.gold : Art.C.white });
        }
        sfx.coin();
        updateHud();
      }
    }

    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.petal ? 0 : 160 * dt;
      if (p.petal) p.x += Math.sin(p.life * 3) * 0.2;
    }
    particles = particles.filter(p => p.life > 0);
    for (const p of popups) p.t += dt;
    popups = popups.filter(p => p.t < 0.9);

    // lapacho petals drifting through the air
    if (particles.length < 40 && Math.random() < dt * 1.4) {
      particles.push({
        petal: true, x: camX + Math.random() * (viewW + 80), y: camY - 4,
        vx: -10 - Math.random() * 10, vy: 12 + Math.random() * 8, life: 14,
        color: Math.random() < 0.5 ? Art.C.lapacho : Art.C.lapachoLight,
      });
    }

    const lead = mode === 'play' ? hero.face * 20 : 0;
    const tx = clamp(hero.x + hero.w / 2 - viewW * 0.42 + lead, 0, Math.max(0, L.w - viewW));
    camX += (tx - camX) * Math.min(1, dt * 4);
    const maxY = L.h - viewH;
    const ty = maxY >= 0 ? Math.min(maxY, Math.max(0, hero.y - 56)) : maxY;
    camY += (ty - camY) * Math.min(1, dt * 6);

    for (const k in taps) taps[k] = false;
  }

  /* ---------- rendering ---------- */

  const viewport = $('#viewport');
  const canvas = $('#screen');
  const ctx = canvas.getContext('2d');
  const buf = document.createElement('canvas');
  const g = buf.getContext('2d');
  const plate = $('#plate');
  let zoom = 3, dpr = 1, viewW = 320, viewH = 240;

  function resize() {
    const r = viewport.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    let z = Math.max(1, Math.round(ph / 232));
    while (z > 1 && pw / z < 192) z--;
    zoom = z;
    viewW = Math.ceil(pw / z);
    viewH = Math.ceil(ph / z);
    canvas.width = pw;
    canvas.height = ph;
    buf.width = viewW;
    buf.height = viewH;
    ctx.imageSmoothingEnabled = false;
    homeX = clamp(L.start.x + HERO_W / 2 - viewW * 0.42 + 20, 0, Math.max(0, L.w - viewW));
    if (camY === 0) camY = L.h - viewH;
    if (!game.classList.contains('started')) camX = homeX;
  }

  const bumpOffset = i => (bumps.has(i) ? -Math.round(Math.sin((bumps.get(i) / 0.2) * Math.PI) * 4) : 0);

  function edges(c, r, x, y, color) {
    g.fillStyle = color;
    if (!solid(c, r - 1)) g.fillRect(x, y, T, 1);
    if (!solid(c, r + 1)) g.fillRect(x, y + T - 1, T, 1);
    if (!solid(c - 1, r)) g.fillRect(x, y, 1, T);
    if (!solid(c + 1, r)) g.fillRect(x + T - 1, y, 1, T);
  }

  function drawTiles(cx, cy, clock) {
    const c0 = Math.max(0, Math.floor(cx / T)), c1 = Math.min(L.W - 1, Math.floor((cx + viewW) / T));
    const blink = Math.floor(clock * 2.5) % 2;
    for (let c = c0; c <= c1; c++) {
      for (let r = 0; r < ROWS; r++) {
        const i = r * L.W + c, t = L.tiles[i];
        if (!t) continue;
        const x = c * T - cx, y = r * T - cy;
        switch (t) {
          case GROUND: {
            const v = (Art.hash(c, r) * 4) | 0, top = !solid(c, r - 1);
            if (top) g.drawImage(Art.ground.top[v], x, y - 3);
            else g.drawImage(Art.ground.fill[v], x, y);
            g.fillStyle = Art.C.earthEdge;
            if (!solid(c - 1, r)) g.fillRect(x, y + (top ? 4 : 0), 1, top ? 12 : 16);
            if (!solid(c + 1, r)) g.fillRect(x + T - 1, y + (top ? 4 : 0), 1, top ? 12 : 16);
            break;
          }
          case BRICK: {
            const o = bumpOffset(i);
            g.drawImage(Art.brick, x, y + o);
            edges(c, r, x, y + o, Art.C.ink);
            break;
          }
          case PLANK: g.drawImage(Art.plank, x, y); break;
          case BLOCK: {
            const b = blockAt(c, r);
            g.drawImage(b.found ? Art.block.used : blink ? Art.block.dim : Art.block.lit, x, y + bumpOffset(i));
            break;
          }
          case SLAB: g.drawImage(Art.slab, x, y); break;
          case STONE: g.drawImage(Art.stone, x, y); break;
          case LIP_L: g.drawImage(Art.pipe.lip, 0, 0, T, T, x, y, T, T); break;
          case LIP_R: g.drawImage(Art.pipe.lip, T, 0, T, T, x, y, T, T); break;
          case BODY_L: g.drawImage(Art.pipe.body, 0, 0, T, T, x, y, T, T); break;
          case BODY_R: g.drawImage(Art.pipe.body, T, 0, T, T, x, y, T, T); break;
        }
      }
    }
    for (const p of L.plaques) {
      const x = p.col * T - cx, y = p.row * T - cy, w = p.w * T;
      if (x > viewW || x + w < 0) continue;
      g.fillStyle = '#a86830';
      g.fillRect(x + 2, y + 2, w - 4, 12);
      g.fillStyle = '#fcf4dc';
      g.fillRect(x + 3, y + 3, w - 6, 10);
      g.drawImage(p.img, Math.round(x + (w - p.img.width) / 2), y + 3);
    }
  }

  function drawHero(cx, cy, clock) {
    const h = hero;
    if (h.hidden || (h.inv > 0 && Math.floor(clock * 16) % 2)) return;
    let frame = clock % 3.6 < 0.14 ? Art.hero.blink : Art.hero.idle;
    if (mode === 'finish' && finish.phase === 'slide') frame = Art.hero.jump;
    else if (!h.onGround && mode === 'play') frame = Art.hero.jump;
    else if (Math.abs(h.vx) > 8) frame = [Art.hero.runA, Art.hero.runB, Art.hero.runC, Art.hero.runB][Math.floor(h.dist / 7) % 4];
    g.drawImage(frame[h.face > 0 ? 1 : 0], Math.round(h.x - 3 - cx), Math.round(h.y - 2 - cy));
  }

  function render(clock) {
    const cx = Math.round(camX), cy = Math.round(camY);
    Art.backdrop(g, viewW, viewH, cx, 12 * T - cy, clock);

    if (L.house) g.drawImage(Art.rancho, L.house.x - cx, L.house.y - cy);
    if (L.flag) {
      const f = L.flag, px = f.x + 7 - cx;
      g.fillStyle = Art.C.ink;
      g.fillRect(px - 1, f.top - cy, 4, f.base - f.top);
      g.fillStyle = Art.C.white;
      g.fillRect(px, f.top - cy, 2, f.base - f.top);
      g.fillStyle = Art.C.ink;
      g.fillRect(px - 2, f.top - cy - 6, 6, 6);
      g.fillStyle = Art.C.gold;
      g.fillRect(px - 1, f.top - cy - 5, 4, 4);
      const raise = finish ? finish.raise : 0;
      const py = Math.round(f.base - 22 - raise * (f.base - f.top - 30));
      g.drawImage(Art.pennant, px + 2, py - cy);
    }

    if (item) {
      const rise = Math.min(1, item.t / 0.45);
      g.drawImage(item.b.project.icon, item.b.c * T - cx, Math.round(item.b.r * T - cy - rise * 18));
    }
    if (mode === 'warp' || mode === 'emerge') drawHero(cx, cy, clock);

    drawTiles(cx, cy, clock);
    for (const d of L.decor) g.drawImage(d.img, d.x - cx, d.y - cy);

    const spin = Math.floor(clock * 8);
    for (const c of L.coins) {
      if (!c.taken) g.drawImage(Art.coin[(spin + (c.x >> 4)) % 4], c.x - cx, c.y - cy);
    }
    for (const b of bugs) {
      const img = b.alive ? Art.bug.walk[Math.floor(clock * 6) % 2] : Art.bug.flat;
      g.drawImage(img, Math.round(b.x - 1 - cx), Math.round(b.y - 2 - cy));
    }
    if (mode !== 'warp' && mode !== 'emerge') drawHero(cx, cy, clock);

    for (const p of L.pipes) {
      g.drawImage(p.img, Math.round(p.x + 16 - p.img.width / 2 - cx), p.y - 14 - cy);
    }
    if (lastPipe && mode === 'play' && Math.floor(clock * 3) % 2) {
      g.drawImage(Art.arrowDown, Math.round(hero.x + hero.w / 2 - 3 - cx), Math.round(hero.y - 10 - cy));
    }

    const hx = hero.x + hero.w / 2;
    for (const b of L.blocks) {
      if (item?.b === b) continue;
      const x = Math.round(b.c * T + 8 - b.label.width / 2 - cx);
      const near = Math.abs(b.c * T + 8 - hx) < 110;
      if (!near && (x < 2 || x + b.label.width > viewW - 2)) continue;
      g.drawImage(b.label, x, b.r * T - 13 - cy);
    }

    for (const p of particles) {
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), p.petal ? 2 : 1, 1);
    }
    for (const p of popups) {
      g.globalAlpha = 1 - p.t / 0.9;
      g.drawImage(p.img, Math.round(p.x - cx), Math.round(p.y - cy - p.t * 24));
      g.globalAlpha = 1;
    }

    ctx.drawImage(buf, 0, canvas.height - viewH * zoom, viewW * zoom, viewH * zoom);
    plate.style.transform = `translate3d(${(-(cx - Math.round(homeX)) * zoom) / dpr}px, 0, 0)`;
  }

  /* ---------- loop ---------- */

  let raf = 0, last = 0, acc = 0, clock = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    if (!card.open) {
      acc += dt;
      while (acc >= STEP) {
        update(STEP);
        acc -= STEP;
      }
      clock += dt;
    }
    render(clock);
  }
  function startLoop() {
    if (raf || document.hidden || root.dataset.view !== 'game') return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stopLoop() : startLoop()));

  /* ---------- input ---------- */

  const game = $('#game');
  const input = { left: false, right: false, jump: false, down: false, enter: false };
  const taps = {};
  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump',
    ArrowDown: 'down', KeyS: 'down', Enter: 'enter', KeyE: 'enter',
  };

  function releaseInput() {
    for (const k in input) input[k] = false;
    for (const k in taps) taps[k] = false;
    for (const b of $$('#pad .on')) b.classList.remove('on');
  }

  function begin() {
    if (!game.classList.contains('started')) {
      game.classList.add('started');
      setTimeout(() => { $('#hint').dataset.off = ''; }, 10000);
    }
    if (soundOn && !actx) unlockAudio();
  }

  addEventListener('keydown', e => {
    if (root.dataset.view !== 'game' || card.open) return;
    const act = KEYS[e.code];
    if (!act || e.altKey || e.ctrlKey || e.metaKey) return;
    if ((act === 'jump' || act === 'enter') && e.target.closest?.('a, button')) return;
    e.preventDefault();
    if (!e.repeat) taps[act] = true;
    input[act] = true;
    begin();
  });
  addEventListener('keyup', e => {
    const act = KEYS[e.code];
    if (act) input[act] = false;
  });
  addEventListener('blur', releaseInput);

  const coarse = matchMedia('(any-pointer: coarse)');
  const useTouch = () => game.classList.add('touch');
  if (coarse.matches) useTouch();
  addEventListener('touchstart', useTouch, { once: true, passive: true });

  for (const btn of $$('#pad [data-act]')) {
    const act = btn.dataset.act;
    const up = () => {
      input[act] = false;
      btn.classList.remove('on');
    };
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      btn.setPointerCapture?.(e.pointerId);
      input[act] = true;
      taps[act] = true;
      btn.classList.add('on');
      begin();
    });
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ---------- sound ---------- */

  let actx = null;
  let soundOn = false;
  try { soundOn = localStorage.getItem('sound') === 'on'; } catch { /* storage unavailable */ }

  function unlockAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
    }
    actx.resume?.();
  }

  function tone(freq, dur, { type = 'square', vol = 0.05, slide = 0, delay = 0 } = {}) {
    if (!soundOn || !actx) return;
    const t0 = actx.currentTime + delay;
    const o = actx.createOscillator(), v = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    v.gain.setValueAtTime(vol, t0);
    v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(v).connect(actx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  const sfx = {
    jump: () => tone(300, 0.14, { slide: 620 }),
    coin: () => { tone(1047, 0.06); tone(1568, 0.16, { delay: 0.06 }); },
    bump: () => tone(140, 0.08, { type: 'triangle', slide: 70, vol: 0.12 }),
    item: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.08, { delay: i * 0.06 })),
    stomp: () => tone(420, 0.12, { slide: 110, vol: 0.07 }),
    hurt: () => tone(220, 0.25, { type: 'sawtooth', slide: 90, vol: 0.04 }),
    pipe: () => tone(380, 0.5, { type: 'triangle', slide: 90, vol: 0.1 }),
    flag: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, { delay: i * 0.1 })),
  };

  const soundBtn = $('#sound');
  function paintSound() {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    $('use', soundBtn).setAttribute('href', soundOn ? '#i-sound' : '#i-mute');
  }
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    if (soundOn) unlockAudio();
    try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch { /* storage unavailable */ }
    paintSound();
    soundBtn.blur();
  });
  paintSound();

  /* ---------- HUD ---------- */

  const iconCache = new Map();
  function iconURL(img) {
    if (!iconCache.has(img)) iconCache.set(img, img.toDataURL());
    return iconCache.get(img);
  }

  $('#hud-block').style.backgroundImage = `url(${iconURL(Art.block.lit)})`;
  $('#hud-coin').style.backgroundImage = `url(${iconURL(Art.coin[0])})`;
  $('#hud-bug').style.backgroundImage = `url(${iconURL(Art.bug.walk[0])})`;

  function updateHud() {
    $('#stat-projects').textContent = `${L.blocks.filter(b => b.found).length}/${L.blocks.length}`;
    $('#stat-coins').textContent = String(stats.coins);
    $('#stat-bugs').textContent = String(stats.bugs);
  }

  /* ---------- cards ---------- */

  const card = $('#card');
  const cardTitle = $('#card-title');
  const cardIcon = $('#card-icon');
  const cardBody = $('#card-body');
  const cardActions = $('#card-actions');
  let cardKind = null, cardOpenedAt = 0;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }
  const svgIcon = id => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'i');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', id);
    svg.append(use);
    return svg;
  };
  const choice = (label, value, primary = false) =>
    el('button', { className: primary ? 'btn' : 'btn btn-ghost', value, type: 'submit' }, label);
  const outLink = (label, href) =>
    el('a', { className: 'btn', href, target: '_blank', rel: 'noopener' }, label, svgIcon('#i-out'), el('span', { className: 'sr-only' }, ' (opens in a new tab)'));

  function openCard(kind, title, icon, body, actions, focus) {
    cardKind = kind;
    cardTitle.textContent = title;
    cardIcon.style.backgroundImage = icon ? `url(${iconURL(icon)})` : '';
    cardBody.replaceChildren(...body);
    cardActions.replaceChildren(...actions);
    focus.autofocus = true;
    $('#hint').dataset.off = '';
    card.returnValue = '';
    releaseInput();
    cardOpenedAt = performance.now();
    card.showModal();
  }

  function showProject(b) {
    const src = b.project.el;
    if (!b.found) {
      b.found = true;
      updateHud();
    }
    const body = ['.pitch', '.highlights', '.tech'].map(s => $(s, src)).filter(Boolean).map(n => n.cloneNode(true));
    const keep = choice('Keep playing', 'close');
    openCard('project', b.project.title, b.project.icon, body, [outLink('View on GitHub', $('a.repo', src).href), keep], keep);
  }

  function showGithub() {
    const back = choice('Back to the level', 'close');
    openCard('github', 'Warp to GitHub', Art.pipe.lip, [
      el('p', {}, 'All my public repositories live on GitHub, including the source code of this level.'),
    ], [outLink('Open GitHub', GITHUB), back], back);
  }

  function showEnd() {
    const found = L.blocks.filter(b => b.found).length, total = L.blocks.length;
    const body = [el('p', {}, `You found ${found} of ${total} projects and fixed ${stats.bugs} ${stats.bugs === 1 ? 'bug' : 'bugs'}. Thanks for playing!`)];
    if (found < total) body.push(el('p', {}, 'Missed some? Every project is also listed in the classic view.'));
    const contact = Object.fromEntries($$('#contact [data-contact]').map(a => [a.dataset.contact, a]));
    const link = (key, label) => el('a', { href: contact[key]?.href ?? GITHUB, ...(key === 'email' ? {} : { target: '_blank', rel: 'noopener' }) }, label);
    body.push(el('p', {}, 'Want to talk? Email me at ', link('email', contact.email?.textContent.trim() ?? ''), ', or find me on ', link('linkedin', 'LinkedIn'), ' and ', link('github', 'GitHub'), '.'));
    const again = choice('Play again', 'again', true);
    openCard('end', '¡Gracias por jugar!', Art.coin[0], body, [again, choice('Classic view', 'classic')], again);
    announce(`Level complete. You found ${found} of ${total} projects.`);
  }

  // A key still held from the jump that opened the card must not press its buttons.
  card.addEventListener('keydown', e => {
    if (performance.now() - cardOpenedAt < 350 && e.key !== 'Escape') e.preventDefault();
  }, true);
  card.addEventListener('keyup', e => {
    if (performance.now() - cardOpenedAt < 350) e.preventDefault();
  }, true);

  card.addEventListener('close', () => {
    const value = card.returnValue;
    card.returnValue = '';
    if (cardKind === 'project') item = null;
    hero.grace = 0.8; // a bug waiting beside the hero can't hit before the player reacts
    if (cardKind === 'end') {
      resetLevel();
      if (value === 'classic') setView('classic');
    }
    releaseInput();
  });

  const announcer = $('#announce');
  function announce(msg) {
    announcer.textContent = '';
    requestAnimationFrame(() => { announcer.textContent = msg; });
  }

  /* ---------- views ---------- */

  function setView(view, fromHash = false) {
    root.dataset.view = view;
    const hash = view === 'classic' ? '#classic' : '#play';
    if (!fromHash && location.hash !== hash) history.replaceState(null, '', hash);
    if (view === 'game') {
      resize();
      startLoop();
    } else {
      stopLoop();
      releaseInput();
      paintClassic();
      $('#classic').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  addEventListener('hashchange', () => setView(location.hash === '#classic' ? 'classic' : 'game', true));

  /* ---------- classic view art ---------- */

  function fitCanvas(cv, scale, h) {
    const w = Math.ceil(cv.clientWidth / scale);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return cv.getContext('2d');
  }

  function paintClassic() {
    for (const icon of $$('#projects .project .icon')) {
      const img = Art.icons[icon.closest('.project').dataset.icon];
      if (img) icon.style.backgroundImage = `url(${iconURL(img)})`;
    }
    const sky = $('#c-sky');
    const scale = innerWidth >= 900 ? 4 : 3;
    Art.skyStrip(fitCanvas(sky, scale, Math.ceil(sky.clientHeight / scale)), sky.width, sky.height);

    const land = $('#c-land');
    const ls = innerWidth >= 900 ? 3 : 2;
    const lg = fitCanvas(land, ls, 96);
    const w = land.width, groundY = 72;
    Art.backdrop(lg, w, 96, 260, groundY, 0, { top: Art.C.sky2, band1: -10, band2: groundY - 34, noSun: true });
    for (let x = 0; x < w; x += T) {
      lg.drawImage(Art.ground.top[(x >> 4) % 4], x, groundY - 3);
      lg.drawImage(Art.ground.fill[(x >> 4) % 4], x, groundY + T);
    }
    const houseX = w > 300 ? w - 130 : w - 84;
    lg.drawImage(Art.rancho, houseX, groundY - Art.rancho.height);
    lg.drawImage(Art.hero.idle[1], houseX - 60, groundY - 24);
    lg.drawImage(Art.block.lit, houseX - 63, groundY - 64);
    lg.drawImage(Art.mound, Math.round(w * 0.12), groundY - Art.mound.height);
    for (let i = 0; i < 3; i++) {
      const x = houseX - 130 + i * 16;
      if (x >= 4) lg.drawImage(Art.coin[0], x, groundY - 40);
    }
  }

  /* ---------- start ---------- */

  if (new URLSearchParams(location.search).has('debug')) {
    window.__game = {
      hero, L, stats, input,
      get mode() { return mode; },
      get view() { return { camX, camY, viewW, viewH, zoom }; },
      go(x, y = hero.y) {
        Object.assign(hero, { x, y, vx: 0, vy: 0 });
        camX = clamp(x - viewW * 0.42, 0, L.w - viewW);
      },
    };
  }

  resetLevel();
  const ro = new ResizeObserver(() => {
    if (root.dataset.view === 'game') resize();
    else paintClassic();
  });
  ro.observe(viewport);
  ro.observe(document.body);

  const fontReady = document.fonts?.load('8px "Press Start 2P"') ?? Promise.resolve();
  Promise.race([fontReady, new Promise(r => setTimeout(r, 1500))]).then(() => {
    Art.clearText();
    for (const b of L.blocks) b.label = Art.text(b.project.label);
    for (const p of L.plaques) p.img = Art.text(p.label, '#8a1e04', null);
    L.pipes[0] && (L.pipes[0].img = Art.text('GITHUB'));
    L.pipes[1] && (L.pipes[1].img = Art.text('CLASSIC VIEW'));
    setView(root.dataset.view === 'classic' ? 'classic' : 'game', true);
  });
})();
