// Lumen Vale — Courier of the Starlit Vale.
// A complete open-world courier adventure: walk or drive across five biomes,
// deliver six parcels between landmarks, gather star shards and light beacons.
import {
  W, H, LANDMARKS, lm, ROADS, QUESTS, SHARD_SPOTS, BEACON_SPOTS, NPC_DEFS,
  generate, renderGround, inWater, biomeAt, dist, mulberry,
} from './world.js';
import {
  drawTree, drawRock, drawCactus, drawCrystal, drawHouse, drawClocktower,
  drawLighthouse, drawWindmill, drawObservatory, drawCrystalCave, drawElderglow,
  drawHarbor, drawLampPost, drawBeacon, drawShard, drawPerson, drawCar,
  drawBalloon, drawAnimal, drawBird, shadow,
} from './draw.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
let VW = 1280, VH = 720;
function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = VW; canvas.height = VH;
}
window.addEventListener('resize', resize); resize();

const world = generate();
const ground = renderGround();
const rng = mulberry(4242);

const S = {
  started: false, paused: false, mapOpen: false, victory: false, won: false,
  time: 0, tod: 9.6, // hour of day
  coins: 40, questIdx: 0, questStage: 'pickup', carrying: false,
  cam: { x: 2600, y: 1950, zoom: 0.72 },
  toast: null, toastT: 0, muted: false, shot: null, auroraBoost: 0,
  prompt: '',
};
const player = {
  x: 2600, y: 2075, vx: 0, vy: 0, faceX: 1, moving: false, stepPhase: 0,
  stamina: 1, inCar: false, target: null, stepSnd: 0,
  color: '#2a9d8f', pants: '#3d405b', hair: '#4a3226', skin: '#f2c09a',
  scarf: true, satchel: true,
};
const car = { x: 2785, y: 2085, angle: -0.2, speed: 0, occupied: false };
const shards = SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false }));
const beacons = BEACON_SPOTS.map(([x, y]) => ({ x, y, lit: false }));
const npcs = NPC_DEFS.map(d => ({
  ...d, x: d.home[0], y: d.home[1], tx: d.home[0], ty: d.home[1],
  faceX: 1, moving: false, stepPhase: rng() * 6, wait: rng() * 3, line: 0,
  pants: '#5a4a3a', hair: ['#3a2a20', '#777777', '#8a5a2b', '#222222', '#5d4037', '#c0c8d8', '#6b3a2a'][NPC_DEFS.indexOf(d)],
  skin: '#f2c09a',
}));
const animals = [];
for (let i = 0; i < 9; i++) {
  const deer = i % 3 === 0;
  animals.push({
    kind: deer ? 'deer' : 'rabbit',
    x: 700 + rng() * 1600, y: 1100 + rng() * 1500,
    tx: 0, ty: 0, faceX: 1, phase: rng() * 6, wait: rng() * 2,
  });
  animals[i].tx = animals[i].x; animals[i].ty = animals[i].y;
}
const birds = [];
for (let i = 0; i < 14; i++)
  birds.push({ x: rng() * W, y: 300 + rng() * 1600, vx: 55 + rng() * 40, phase: rng() * 6, color: ['#37474f', '#5d7a8c', '#8a6d4b'][i % 3] });
const balloon = { x: 3300, y: 1250, phase: 1.4 };
const particles = [];
const stars = Array.from({ length: 260 }, () => ({ x: rng(), y: rng() * 0.75, r: 0.6 + rng() * 1.7, tw: rng() * 6.28 }));

// colliders: {x, y, r}
const colliders = [];
for (const t of world.trees) colliders.push({ x: t.x, y: t.y - 6, r: 15 * t.s });
for (const h of world.houses) colliders.push({ x: h.x, y: h.y - 26, r: h.w * 0.44 });
for (const c of world.cacti) colliders.push({ x: c.x, y: c.y - 8, r: 15 * c.s });
colliders.push(
  { x: 2600, y: 1840, r: 52 },   // clocktower
  { x: 2050, y: 2900, r: 42 },   // lighthouse
  { x: 3550, y: 2150, r: 48 },   // windmill
  { x: 3950, y: 620, r: 82 },    // observatory
  { x: 780, y: 720, r: 105 },    // crystal cave
  { x: 1450, y: 1550, r: 46 },   // elderglow
  ...beacons.map(b => ({ x: b.x, y: b.y - 10, r: 28 })),
  ...world.lamps.map(l => ({ x: l.x, y: l.y, r: 9 })),
);

const quest = () => QUESTS[S.questIdx] || null;
function questTarget() {
  const q = quest(); if (!q) return null;
  const l = lm(S.questStage === 'pickup' ? q.from : q.to);
  return { x: l.x, y: l.y + 95, name: l.name };
}
function toast(msg, sub = '') { S.toast = { msg, sub }; S.toastT = 4.2; }
const shardsGot = () => shards.filter(s => s.taken).length;
const beaconsLit = () => beacons.filter(b => b.lit).length;

// ---------------- audio (all synthesized, starts on first interaction) ----------------
let AC = null, engineOsc = null, engineGain = null;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = AC.createOscillator(); engineGain = AC.createGain();
    engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 55;
    engineGain.gain.value = 0;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    engineOsc.connect(lp).connect(engineGain).connect(AC.destination);
    engineOsc.start();
  } catch { AC = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (!AC || S.muted) return;
  const t0 = AC.currentTime + delay;
  const o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gn.gain.setValueAtTime(vol, t0);
  gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(gn).connect(AC.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const sfx = {
  step: () => tone(95 + rng() * 30, 0.07, 'triangle', 0.05, -40),
  pickup: () => { tone(880, 0.14, 'sine', 0.16); tone(1318, 0.22, 'sine', 0.16, 0, 0.09); },
  shard: () => [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.25, 'sine', 0.13, 0, i * 0.07)),
  beacon: () => { tone(392, 0.7, 'sine', 0.18); tone(587, 0.8, 'sine', 0.15, 0, 0.12); tone(784, 1.0, 'sine', 0.13, 0, 0.24); },
  quest: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.17, 0, i * 0.11)),
  horn: () => { tone(392, 0.42, 'square', 0.09); tone(494, 0.42, 'square', 0.09); },
  chirp: () => tone(2400 + rng() * 900, 0.12, 'sine', 0.035, 700),
  click: () => tone(660, 0.08, 'triangle', 0.12),
};

// ---------------- input ----------------
const keys = {};
let clickMark = null;
window.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  audioInit();
  const k = e.key.toLowerCase();
  if (keys[k]) return;
  keys[k] = true;
  if (!S.started && (k === 'enter' || k === ' ')) { startGame(); return; }
  if (S.victory && (k === 'enter' || k === ' ')) { S.victory = false; return; }
  if (k === 'escape') {
    if (S.mapOpen) S.mapOpen = false;
    else if (S.started) S.paused = !S.paused;
  }
  if (k === 'm' && S.started) { S.mapOpen = !S.mapOpen; sfx.click(); }
  if (k === 't' && S.started) { S.tod = (S.tod + 2) % 24; toast('Time flows forward…', clockText()); }
  if (k === 'e' && S.started && !S.paused) toggleCar();
  if (k === 'f' && S.started && !S.paused) tryLightBeacon();
  if ((k === 'h' || k === ' ') && player.inCar) sfx.horn();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', e => {
  audioInit();
  const mx = e.clientX, my = e.clientY;
  if (!S.started) {
    if (inBtn(mx, my, playBtn())) startGame();
    return;
  }
  if (S.victory) { S.victory = false; return; }
  if (inBtn(mx, my, muteBtn())) { S.muted = !S.muted; if (!S.muted) sfx.click(); return; }
  if (inBtn(mx, my, mapBtn())) { S.mapOpen = !S.mapOpen; sfx.click(); return; }
  if (S.mapOpen || S.paused || player.inCar) return;
  const wx = S.cam.x + (mx - VW / 2) / S.cam.zoom;
  const wy = S.cam.y + (my - VH / 2) / S.cam.zoom;
  player.target = { x: wx, y: wy };
  clickMark = { x: wx, y: wy, t: 0 };
});
const inBtn = (mx, my, b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
const playBtn = () => ({ x: VW / 2 - 130, y: VH * 0.62, w: 260, h: 62 });
const muteBtn = () => ({ x: VW - 58, y: VH - 58, w: 44, h: 44 });
const mapBtn = () => ({ x: VW - 112, y: VH - 58, w: 44, h: 44 });

function startGame() {
  S.started = true; sfx.quest();
  toast('Welcome to Lumen Vale, courier!', 'Pick up your first parcel at the Clocktower.');
}
function toggleCar() {
  if (player.inCar) {
    player.inCar = false; car.occupied = false; car.speed = 0;
    player.x = car.x + Math.cos(car.angle + Math.PI / 2) * 62;
    player.y = car.y + Math.sin(car.angle + Math.PI / 2) * 62;
    if (blocked(player.x, player.y, 16)) { player.x = car.x - Math.cos(car.angle) * 80; player.y = car.y - Math.sin(car.angle) * 80; }
    sfx.click();
  } else if (dist(player.x, player.y, car.x, car.y) < 105) {
    player.inCar = true; car.occupied = true; player.target = null;
    sfx.click(); toast('Vale Runner', 'W/S drive · A/D steer · H horn · E step out');
  }
}
function tryLightBeacon() {
  const b = beacons.find(b => !b.lit && dist(player.x, player.y, b.x, b.y) < 105);
  if (!b) return;
  b.lit = true; sfx.beacon();
  burst(b.x, b.y - 110, '#aef1ff', 42, 190);
  toast(`Beacon lit! ${beaconsLit()} / ${beacons.length}`, beaconsLit() === beacons.length ? 'Every beacon burns — the vale glows tonight.' : 'Its light pillar can be seen across the vale.');
  if (beaconsLit() === beacons.length) S.coins += 200;
}

function blocked(x, y, r) {
  if (x < 46 + r || x > W - 46 - r || y < 46 + r || y > H - 46 - r) return true;
  if (inWater(x, y)) return true;
  for (const c of colliders) {
    const dx = x - c.x, dy = y - c.y, rr2 = r + c.r;
    if (dx * dx + dy * dy < rr2 * rr2) return true;
  }
  return false;
}
function moveActor(a, dx, dy, r) {
  if (!blocked(a.x + dx, a.y, r)) a.x += dx;
  if (!blocked(a.x, a.y + dy, r)) a.y += dy;
}
function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = (0.3 + rng() * 0.7) * speed;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.7 + rng() * 0.7, t: 0, color, r: 2.5 + rng() * 3.5, grav: 160, kind: 'spark' });
  }
}

// ---------------- update ----------------
function sunElev() { return Math.sin((S.tod - 6) / 12 * Math.PI); }
function nightFactor() {
  const e = sunElev();
  return Math.max(0, Math.min(1, 0.32 - e * 1.55));
}
function clockText() {
  const h = Math.floor(S.tod), m = Math.floor((S.tod - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function update(dt) {
  S.time += dt;
  if (S.toastT > 0) S.toastT -= dt;
  if (!S.shot && S.started && !S.paused) S.tod = (S.tod + dt * 24 / 240) % 24;

  // ambient life always moves (even behind the title)
  for (const b of birds) { b.x += b.vx * dt; b.y += Math.sin(S.time + b.phase) * 9 * dt; if (b.x > W + 120) { b.x = -120; b.y = 250 + rng() * 1700; } }
  balloon.x += 17 * dt; balloon.y += Math.sin(S.time * 0.22) * 7 * dt;
  if (balloon.x > W + 200) balloon.x = -200;
  balloon.y = Math.max(500, Math.min(2700, balloon.y));
  for (const n of npcs) updateWanderer(n, dt, 46, 210);
  for (const a of animals) {
    const dP = dist(a.x, a.y, player.x, player.y);
    if (dP < 150) { a.tx = a.x + (a.x - player.x) * 1.6; a.ty = a.y + (a.y - player.y) * 1.6; a.wait = 0; }
    updateWanderer(a, dt, a.kind === 'deer' ? 150 : 120, 420, true);
  }
  updateParticles(dt);
  if (clickMark) { clickMark.t += dt; if (clickMark.t > 0.9) clickMark = null; }

  if (!S.started || S.paused || S.mapOpen || S.victory) { updateCamera(dt); return; }

  // --- player / car movement ---
  const up = keys['w'] || keys['arrowup'], down = keys['s'] || keys['arrowdown'];
  const left = keys['a'] || keys['arrowleft'], right = keys['d'] || keys['arrowright'];
  player.moving = false;
  if (player.inCar) {
    const accel = up ? 560 : down ? -380 : 0;
    car.speed += accel * dt;
    car.speed -= car.speed * (accel ? 0.55 : 1.5) * dt;
    car.speed = Math.max(-240, Math.min(640, car.speed));
    const steer = (left ? -1 : 0) + (right ? 1 : 0);
    if (Math.abs(car.speed) > 8) car.angle += steer * 2.15 * dt * Math.sign(car.speed) * Math.min(1, Math.abs(car.speed) / 260 + 0.35);
    const dx = Math.cos(car.angle) * car.speed * dt;
    const dy = Math.sin(car.angle) * car.speed * dt;
    const ox = car.x, oy = car.y;
    moveActor(car, dx, dy, 34);
    if (Math.abs(car.x - ox) + Math.abs(car.y - oy) < Math.abs(dx) + Math.abs(dy) - 0.01 && Math.abs(car.speed) > 200) {
      car.speed *= 0.35; tone(70, 0.16, 'triangle', 0.14, -25);
    }
    player.x = car.x; player.y = car.y;
    player.faceX = Math.cos(car.angle) >= 0 ? 1 : -1;
    if (Math.abs(car.speed) > 130 && rng() < 0.75) {
      particles.push({
        x: car.x - Math.cos(car.angle) * 52 + (rng() - 0.5) * 34,
        y: car.y - Math.sin(car.angle) * 52 + (rng() - 0.5) * 34,
        vx: -Math.cos(car.angle) * 40 + (rng() - 0.5) * 50, vy: -26 - rng() * 30,
        life: 0.8 + rng() * 0.6, t: 0, color: 'rgba(214,190,150,0.55)', r: 7 + rng() * 9, grav: -28, kind: 'dust',
      });
    }
    if (engineOsc && !S.muted) {
      engineOsc.frequency.value = 52 + Math.abs(car.speed) * 0.24;
      engineGain.gain.value = 0.028 + Math.abs(car.speed) / 640 * 0.035;
    }
  } else {
    if (engineGain) engineGain.gain.value = 0;
    let mx = (right ? 1 : 0) - (left ? 1 : 0);
    let my = (down ? 1 : 0) - (up ? 1 : 0);
    if (mx || my) player.target = null;
    else if (player.target) {
      const d = dist(player.x, player.y, player.target.x, player.target.y);
      if (d < 14) player.target = null;
      else { mx = (player.target.x - player.x) / d; my = (player.target.y - player.y) / d; }
    }
    const sprint = (keys['shift']) && player.stamina > 0.02 && (mx || my);
    if (sprint) player.stamina = Math.max(0, player.stamina - dt * 0.32);
    else player.stamina = Math.min(1, player.stamina + dt * 0.2);
    if (mx || my) {
      const len = Math.hypot(mx, my) || 1;
      const speed = sprint ? 405 : 248;
      moveActor(player, mx / len * speed * dt, my / len * speed * dt, 16);
      player.moving = true;
      if (mx) player.faceX = mx > 0 ? 1 : -1;
      player.stepPhase += dt * (sprint ? 13.5 : 10.5);
      player.stepSnd -= dt;
      if (player.stepSnd <= 0) { sfx.step(); player.stepSnd = sprint ? 0.27 : 0.36; }
    }
  }

  // --- pickups & quest progress ---
  for (const s of shards) {
    if (!s.taken && dist(player.x, player.y, s.x, s.y) < 58) {
      s.taken = true; sfx.shard(); burst(s.x, s.y - 26, '#ffe066', 30, 150);
      toast(`Star Shard found! ${shardsGot()} / ${shards.length}`,
        shardsGot() === shards.length ? 'All twelve shards sing together. +250 coins!' : 'It hums softly in your satchel.');
      if (shardsGot() === shards.length) S.coins += 250;
    }
  }
  const q = quest(), tgt = questTarget();
  if (q && tgt && dist(player.x, player.y, tgt.x, tgt.y) < 105) {
    if (S.questStage === 'pickup') {
      S.questStage = 'deliver'; S.carrying = true; sfx.pickup();
      burst(tgt.x, tgt.y - 40, '#ffd166', 24, 130);
      toast(`Picked up ${q.item}`, `Deliver it to ${lm(q.to).name}. Follow the golden arrow!`);
    } else {
      S.coins += q.reward; S.carrying = false; sfx.quest();
      burst(tgt.x, tgt.y - 50, '#ffd166', 46, 210);
      S.questIdx++; S.questStage = 'pickup';
      if (!quest()) {
        S.won = true; S.victory = true;
        toast('Festival run complete!', '');
      } else {
        toast(`Delivered! +${q.reward} coins`, `Next: ${quest().text}`);
      }
    }
  }

  // context prompt
  S.prompt = '';
  if (!player.inCar && dist(player.x, player.y, car.x, car.y) < 105) S.prompt = 'E — Drive the Vale Runner';
  else if (player.inCar) S.prompt = 'E — Step out · H — Horn';
  else if (beacons.some(b => !b.lit && dist(player.x, player.y, b.x, b.y) < 105)) S.prompt = 'F — Light this beacon';

  // ambient birdsong by day
  if (nightFactor() < 0.25 && rng() < dt * 0.14) sfx.chirp();

  updateCamera(dt);
}

function updateWanderer(a, dt, speed, radius, isAnimal = false) {
  const home = isAnimal ? null : a.home;
  const d = dist(a.x, a.y, a.tx, a.ty);
  if (d < 16) {
    a.moving = false;
    a.wait -= dt;
    if (a.wait <= 0) {
      const cx = home ? home[0] : a.x, cy = home ? home[1] : a.y;
      const ang = rng() * Math.PI * 2, r = rng() * radius;
      a.tx = Math.max(90, Math.min(W - 90, cx + Math.cos(ang) * r));
      a.ty = Math.max(90, Math.min(H - 90, cy + Math.sin(ang) * r * 0.75));
      if (inWater(a.tx, a.ty)) { a.tx = a.x; a.ty = a.y; }
      a.wait = 1.2 + rng() * 3.2;
      if (!isAnimal && rng() < 0.5) a.line = (a.line + 1) % a.lines.length;
    }
    return;
  }
  const vx = (a.tx - a.x) / d, vy = (a.ty - a.y) / d;
  const ox = a.x, oy = a.y;
  moveActor(a, vx * speed * dt, vy * speed * dt, 14);
  a.moving = Math.abs(a.x - ox) + Math.abs(a.y - oy) > 0.01;
  if (!a.moving) { a.tx = a.x; a.ty = a.y; }
  if (vx) a.faceX = vx > 0 ? 1 : -1;
  if (isAnimal) a.phase += dt * (a.kind === 'deer' ? 9 : 11);
  else a.stepPhase += dt * 8.5;
}

function updateParticles(dt) {
  const night = nightFactor();
  // ambient motes: fireflies at night, drifting leaves/petals/snow by day
  if (particles.length < 340 && rng() < 0.85) {
    const x = S.cam.x + (rng() - 0.5) * VW / S.cam.zoom;
    const y = S.cam.y + (rng() - 0.5) * VH / S.cam.zoom;
    const b = biomeAt(x, y);
    if (night > 0.45 && b !== 'snow' && b !== 'dune') {
      particles.push({ x, y, vx: (rng() - 0.5) * 26, vy: (rng() - 0.5) * 18, life: 2.6 + rng() * 2, t: 0, color: '#ffe98a', r: 2.4, grav: 0, kind: 'firefly', ph: rng() * 6.28 });
    } else if (b === 'snow') {
      particles.push({ x, y: y - 260, vx: (rng() - 0.5) * 34, vy: 52 + rng() * 40, life: 5, t: 0, color: 'rgba(255,255,255,0.9)', r: 2.6, grav: 0, kind: 'snow', ph: rng() * 6.28 });
    } else if (night <= 0.45) {
      particles.push({ x, y, vx: 24 + rng() * 30, vy: 16 + rng() * 22, life: 3.4, t: 0, color: b === 'forest' ? 'rgba(140,200,110,0.8)' : 'rgba(255,205,220,0.85)', r: 3, grav: 6, kind: 'leaf', ph: rng() * 6.28 });
    }
  }
  // chimney smoke
  if (rng() < 0.3) {
    const h = world.houses[Math.floor(rng() * world.houses.length)];
    particles.push({ x: h.x + h.w * 0.24 + 6, y: h.y - h.h - h.w * 0.34, vx: 12, vy: -34, life: 2.4, t: 0, color: 'rgba(240,244,248,0.5)', r: 6, grav: -12, kind: 'dust' });
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.t += dt;
    if (p.t >= p.life) { particles.splice(i, 1); continue; }
    p.vy += (p.grav || 0) * dt;
    p.x += p.vx * dt + (p.kind === 'snow' || p.kind === 'leaf' ? Math.sin(S.time * 2.4 + p.ph) * 26 * dt : 0);
    p.y += p.vy * dt + (p.kind === 'firefly' ? Math.sin(S.time * 3 + p.ph) * 22 * dt : 0);
  }
}

function updateCamera(dt) {
  if (S.shot) return; // screenshot presets stage their own camera
  const tx = player.inCar ? car.x + Math.cos(car.angle) * 90 : player.x;
  const ty = player.inCar ? car.y + Math.sin(car.angle) * 90 : player.y;
  const k = S.shot ? 1 : Math.min(1, dt * 4.2);
  S.cam.x += (tx - S.cam.x) * k;
  S.cam.y += (ty - S.cam.y) * k;
  if (!S.shot) S.cam.zoom = Math.max(0.5, Math.min(0.92, Math.min(VW, VH) / 980)) * (player.inCar ? 0.88 : 1);
  const hw = VW / 2 / S.cam.zoom, hh = VH / 2 / S.cam.zoom;
  S.cam.x = Math.max(hw - 260, Math.min(W - hw + 260, S.cam.x));
  S.cam.y = Math.max(hh - 260, Math.min(H - hh + 260, S.cam.y));
}

// ---------------- rendering ----------------
const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
function text(str, x, y, size, color = '#fff', align = 'left', weight = 'bold') {
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(20,26,40,0.55)';
  g.fillText(str, x + 1.5, y + 1.5);
  g.fillStyle = color;
  g.fillText(str, x, y);
}
function panel(x, y, w, h, r = 14, alpha = 0.78) {
  g.fillStyle = `rgba(22,30,48,${alpha})`;
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.strokeStyle = 'rgba(255,220,150,0.45)'; g.lineWidth = 1.6; g.stroke();
}

function render() {
  const night = nightFactor();
  const zoom = S.cam.zoom;
  const viewW = VW / zoom, viewH = VH / zoom;
  const vx0 = S.cam.x - viewW / 2, vy0 = S.cam.y - viewH / 2;
  const inView = (x, y, m = 220) => x > vx0 - m && x < vx0 + viewW + m && y > vy0 - m && y < vy0 + viewH + m;

  // backdrop beyond the world edge
  const skyGrad = g.createLinearGradient(0, 0, 0, VH);
  skyGrad.addColorStop(0, night > 0.5 ? '#141d3d' : '#79b5d9');
  skyGrad.addColorStop(1, night > 0.5 ? '#1d2a4a' : '#a8d3a2');
  g.fillStyle = skyGrad; g.fillRect(0, 0, VW, VH);

  g.save();
  g.translate(VW / 2, VH / 2); g.scale(zoom, zoom); g.translate(-S.cam.x, -S.cam.y);

  // ground (pre-rendered at half scale)
  g.imageSmoothingEnabled = true;
  g.drawImage(ground, 0, 0, W, H);

  // animated water sparkle on lake + river
  g.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, r = ((i * 173) % 820) / 820;
    const x = 2650 + Math.cos(a) * r * 880, y = 3320 + Math.sin(a) * r * 380;
    if (!inView(x, y, 60)) continue;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(S.time * 1.7 + i * 1.3));
    g.globalAlpha = tw * (1 - night * 0.55);
    g.beginPath(); g.ellipse(x, y, 15 + (i % 4) * 6, 2.6, 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;

  // flowers (flat, under everything)
  for (const f of world.flowers) {
    if (!inView(f.x, f.y, 30)) continue;
    g.fillStyle = f.c;
    g.beginPath(); g.arc(f.x, f.y, 3.4 * f.s, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,240,180,0.9)';
    g.beginPath(); g.arc(f.x, f.y, 1.4 * f.s, 0, Math.PI * 2); g.fill();
  }

  // quest route: golden dashed trail from player to target
  const tgt = S.started ? questTarget() : null;
  if (tgt && !S.mapOpen) {
    g.strokeStyle = 'rgba(255,205,80,0.95)'; g.lineWidth = 7; g.lineCap = 'round';
    g.setLineDash([2, 20]); g.lineDashOffset = -S.time * 60;
    g.beginPath();
    g.moveTo(player.x, player.y);
    const mx = (player.x + tgt.x) / 2, my = (player.y + tgt.y) / 2 - dist(player.x, player.y, tgt.x, tgt.y) * 0.07;
    g.quadraticCurveTo(mx, my, tgt.x, tgt.y);
    g.stroke(); g.setLineDash([]);
    // bouncing marker over the target
    const bob = Math.sin(S.time * 3.4) * 9;
    g.fillStyle = 'rgba(255,205,80,0.28)';
    g.beginPath(); g.arc(tgt.x, tgt.y, 44 + Math.sin(S.time * 3.4) * 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.moveTo(tgt.x, tgt.y - 58 + bob); g.lineTo(tgt.x - 17, tgt.y - 92 + bob); g.lineTo(tgt.x + 17, tgt.y - 92 + bob);
    g.closePath(); g.fill();
    g.strokeStyle = '#b97e10'; g.lineWidth = 2.5; g.stroke();
    if (S.carrying) {
      g.fillStyle = '#c89b6a'; g.beginPath(); g.roundRect(tgt.x - 13, tgt.y - 128 + bob, 26, 24, 4); g.fill();
      g.strokeStyle = '#9a6b45'; g.stroke();
    }
  }
  if (clickMark) {
    g.strokeStyle = `rgba(255,255,255,${0.85 - clickMark.t})`; g.lineWidth = 3.5;
    g.beginPath(); g.arc(clickMark.x, clickMark.y, 8 + clickMark.t * 30, 0, Math.PI * 2); g.stroke();
  }

  // depth-sorted drawables
  const drawables = [];
  const add = (y, fn) => drawables.push([y, fn]);
  for (const t of world.trees) if (inView(t.x, t.y)) add(t.y, () => drawTree(g, t, S.time));
  for (const r of world.rocks) if (inView(r.x, r.y)) add(r.y, () => drawRock(g, r));
  for (const c of world.cacti) if (inView(c.x, c.y)) add(c.y, () => drawCactus(g, c));
  for (const c of world.crystals) if (inView(c.x, c.y)) add(c.y, () => drawCrystal(g, c, S.time));
  for (const h of world.houses) if (inView(h.x, h.y)) add(h.y, () => drawHouse(g, h, night));
  for (const l of world.lamps) if (inView(l.x, l.y)) add(l.y, () => drawLampPost(g, l.x, l.y, night));
  for (const b of beacons) if (inView(b.x, b.y, 700)) add(b.y, () => drawBeacon(g, b, S.time, night));
  for (const s of shards) if (!s.taken && inView(s.x, s.y)) add(s.y, () => drawShard(g, s, S.time));
  if (inView(2600, 1900, 420)) add(1905, () => drawClocktower(g, 2600, 1905, S.tod / 24, night));
  if (inView(2050, 2900, 760)) add(2900, () => drawLighthouse(g, 2050, 2900, S.time, night));
  if (inView(3550, 2150, 340)) add(2150, () => drawWindmill(g, 3550, 2150, S.time, night));
  if (inView(3950, 620, 420)) add(620, () => drawObservatory(g, 3950, 620, S.time, night));
  if (inView(780, 720, 420)) add(730, () => drawCrystalCave(g, 780, 730, S.time));
  if (inView(1450, 1550, 460)) add(1560, () => drawElderglow(g, 1450, 1560, S.time, night));
  if (inView(3150, 2960, 460)) add(2990, () => drawHarbor(g, 3150, 2960, S.time, night));
  for (const n of npcs) if (inView(n.x, n.y)) add(n.y, () => drawPerson(g, n, S.time));
  for (const a of animals) if (inView(a.x, a.y)) add(a.y, () => drawAnimal(g, a, S.time));
  add(car.y + 6, () => drawCar(g, car, S.time));
  if (!player.inCar) add(player.y + 2, () => drawPerson(g, player, S.time));
  drawables.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of drawables) fn();

  // NPC dialogue bubbles
  if (S.started && !player.inCar) {
    for (const n of npcs) {
      if (dist(player.x, player.y, n.x, n.y) > 150) continue;
      const label = `${n.name}: “${n.lines[n.line]}”`;
      g.font = `600 17px ${FONT}`;
      const w = g.measureText(label).width + 26;
      const bx = n.x - w / 2, by = n.y - 138;
      g.fillStyle = 'rgba(255,252,242,0.96)';
      g.beginPath(); g.roundRect(bx, by, w, 34, 12); g.fill();
      g.beginPath(); g.moveTo(n.x - 8, by + 33); g.lineTo(n.x + 8, by + 33); g.lineTo(n.x, by + 46); g.closePath(); g.fill();
      g.fillStyle = '#3a3428'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(label, n.x, by + 18);
    }
  }

  // particles
  for (const p of particles) {
    if (!inView(p.x, p.y, 80)) continue;
    const fade = 1 - p.t / p.life;
    g.globalAlpha = Math.min(1, fade * 1.6) * (p.kind === 'firefly' ? 0.45 + 0.55 * Math.abs(Math.sin(S.time * 3.2 + p.ph)) : 1);
    g.fillStyle = p.color;
    g.beginPath(); g.arc(p.x, p.y, p.r * (p.kind === 'dust' ? 1 + p.t : 1), 0, Math.PI * 2); g.fill();
    if (p.kind === 'firefly') {
      g.globalAlpha *= 0.3;
      g.beginPath(); g.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); g.fill();
    }
  }
  g.globalAlpha = 1;

  // balloon + birds fly above everything
  if (inView(balloon.x, balloon.y, 420)) drawBalloon(g, balloon, S.time);
  for (const b of birds) if (inView(b.x, b.y, 80)) drawBird(g, b, S.time);

  g.restore();

  // ---- atmosphere: dusk tint, night veil, stars, aurora ----
  const elev = sunElev();
  if (elev > -0.12 && elev < 0.34) {
    const warm = (0.34 - Math.abs(elev - 0.11)) * 0.55;
    g.fillStyle = `rgba(255,138,60,${Math.max(0, warm)})`;
    g.fillRect(0, 0, VW, VH);
  }
  if (night > 0.03) {
    g.fillStyle = `rgba(12,18,52,${0.5 * night})`;
    g.fillRect(0, 0, VW, VH);
    for (const s of stars) {
      const tw = 0.5 + 0.5 * Math.sin(S.time * 2 + s.tw);
      g.fillStyle = `rgba(255,255,240,${night * tw * 0.95})`;
      g.beginPath(); g.arc(s.x * VW, s.y * VH, s.r, 0, Math.PI * 2); g.fill();
    }
    // moon
    const mxp = VW * 0.84, myp = VH * 0.14;
    g.fillStyle = `rgba(250,246,220,${night})`;
    g.beginPath(); g.arc(mxp, myp, 27, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(12,18,52,${0.5 * night})`;
    g.beginPath(); g.arc(mxp + 13, myp - 7, 23, 0, Math.PI * 2); g.fill();
    // aurora over the northern peaks
    const aurora = Math.max(S.auroraBoost, player.y < 1500 ? night : 0);
    if (aurora > 0.35) {
      for (let band = 0; band < 3; band++) {
        const grad = g.createLinearGradient(0, 0, 0, VH * 0.55);
        const cols = ['rgba(90,255,190,', 'rgba(110,200,255,', 'rgba(200,140,255,'];
        grad.addColorStop(0, cols[band] + (0.12 * aurora) + ')');
        grad.addColorStop(1, cols[band] + '0)');
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, VH * 0.30);
        for (let x = 0; x <= VW; x += 42) {
          const y = VH * (0.10 + band * 0.055) + Math.sin(x / 230 + S.time * 0.45 + band * 1.7) * 34 + Math.sin(x / 83 - S.time * 0.3) * 12;
          g.lineTo(x, y);
        }
        for (let x = VW; x >= 0; x -= 42) {
          const y = VH * (0.34 + band * 0.06) + Math.sin(x / 230 + S.time * 0.45 + band * 1.7) * 40;
          g.lineTo(x, y);
        }
        g.closePath(); g.fill();
      }
    }
  }
  // vignette
  const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.52, VW / 2, VH / 2, Math.max(VW, VH) * 0.78);
  vg.addColorStop(0, 'rgba(10,14,30,0)'); vg.addColorStop(1, 'rgba(10,14,30,0.30)');
  g.fillStyle = vg; g.fillRect(0, 0, VW, VH);

  if (S.started) drawHUD(night);
  if (S.mapOpen) drawBigMap();
  if (!S.started) drawTitle();
  if (S.paused) drawPause();
  if (S.victory) drawVictory();
}

function drawHUD(night) {
  // top-left status panel
  panel(16, 14, 252, 104);
  text('✦ LUMEN VALE', 32, 36, 17, '#ffd98a');
  text(`◉ ${S.coins}`, 32, 66, 19, '#ffd166');
  text(`★ ${shardsGot()}/${shards.length}`, 118, 66, 19, '#ffe98a');
  text(`◆ ${beaconsLit()}/${beacons.length}`, 196, 66, 19, '#aef1ff');
  const isDay = sunElev() > 0;
  text(`${isDay ? '☀' : '☾'} ${clockText()}`, 32, 96, 16, isDay ? '#ffe3a3' : '#bcd6ff', 'left', '600');
  // stamina bar
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath(); g.roundRect(118, 89, 132, 13, 6); g.fill();
  g.fillStyle = player.stamina > 0.3 ? '#7ed491' : '#ffb703';
  g.beginPath(); g.roundRect(118, 89, 132 * player.stamina, 13, 6); g.fill();
  text('stamina', 184, 96, 10.5, 'rgba(20,30,20,0.85)', 'center');

  // quest panel (top centre)
  const q = quest(), tgt = questTarget();
  if (q && tgt) {
    const pw = 520, px = VW / 2 - pw / 2;
    panel(px, 14, pw, 74);
    text(`QUEST ${S.questIdx + 1} / ${QUESTS.length}  ·  ${S.questStage === 'pickup' ? 'PICK UP' : 'DELIVER'}`, VW / 2, 34, 13.5, '#ffd98a', 'center');
    text(S.questStage === 'pickup' ? `Collect ${q.item} at ${lm(q.from).name}` : q.text, VW / 2, 56, 16.5, '#ffffff', 'center', '600');
    const d = Math.round(dist(player.x, player.y, tgt.x, tgt.y) / 10);
    const ang = Math.atan2(tgt.y - player.y, tgt.x - player.x);
    g.save(); g.translate(px + pw - 66, 70); g.rotate(ang);
    g.fillStyle = '#ffd166';
    g.beginPath(); g.moveTo(13, 0); g.lineTo(-8, -8); g.lineTo(-8, 8); g.closePath(); g.fill();
    g.restore();
    text(`${d} m`, px + pw - 40, 70, 14.5, '#ffe3a3', 'left', '600');
    text(`Reward ${q.reward} ◉`, px + 18, 70, 13.5, 'rgba(255,255,255,0.75)', 'left', '600');
  } else if (S.won) {
    panel(VW / 2 - 260, 14, 520, 56);
    text('✦ Festival run complete — free roam! Find every shard & beacon ✦', VW / 2, 42, 16, '#ffe98a', 'center');
  }

  drawMinimap();

  // controls hint (bottom-left)
  panel(16, VH - 52, 560, 38, 12, 0.62);
  text('WASD move · Shift sprint · E car · F beacon · M map · T time · Esc pause', 30, VH - 33, 14, 'rgba(255,255,255,0.92)', 'left', '600');

  // context prompt
  if (S.prompt) {
    g.font = `bold 17px ${FONT}`;
    const w = g.measureText(S.prompt).width + 44;
    panel(VW / 2 - w / 2, VH - 104, w, 42, 21, 0.85);
    text(S.prompt, VW / 2, VH - 83, 17, '#ffe9a8', 'center');
  }
  // toast
  if (S.toast && S.toastT > 0) {
    const a = Math.min(1, S.toastT / 0.6);
    g.globalAlpha = a;
    g.font = `bold 21px ${FONT}`;
    const w = Math.max(g.measureText(S.toast.msg).width, 320) + 56;
    panel(VW / 2 - w / 2, 104, w, S.toast.sub ? 72 : 50, 16, 0.88);
    text(S.toast.msg, VW / 2, 130, 21, '#ffe9a8', 'center');
    if (S.toast.sub) text(S.toast.sub, VW / 2, 157, 14.5, 'rgba(255,255,255,0.9)', 'center', '600');
    g.globalAlpha = 1;
  }
  // corner buttons
  for (const [btn, icon] of [[mapBtn(), 'MAP'], [muteBtn(), S.muted ? '✕♪' : '♪']]) {
    panel(btn.x, btn.y, btn.w, btn.h, 12, 0.72);
    text(icon, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, icon.length > 2 ? 13 : 20, '#fff', 'center');
  }
}

function drawMinimap() {
  const mw = 224, mh = 164, mx = VW - mw - 16, my = 14;
  panel(mx - 6, my - 6, mw + 12, mh + 30, 14, 0.82);
  g.save();
  g.beginPath(); g.roundRect(mx, my, mw, mh, 9); g.clip();
  g.drawImage(ground, mx, my, mw, mh);
  const sx = mw / W, sy = mh / H;
  // quest route
  const tgt = questTarget();
  if (tgt) {
    g.strokeStyle = 'rgba(255,205,80,0.95)'; g.lineWidth = 2.4; g.setLineDash([5, 5]);
    g.beginPath(); g.moveTo(mx + player.x * sx, my + player.y * sy);
    g.lineTo(mx + tgt.x * sx, my + tgt.y * sy); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(mx + tgt.x * sx, my + tgt.y * sy, 5.5 + Math.sin(S.time * 4) * 1.6, 0, Math.PI * 2); g.fill();
  }
  for (const l of LANDMARKS) {
    g.fillStyle = l.color;
    g.beginPath(); g.arc(mx + l.x * sx, my + l.y * sy, 3.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(20,26,40,0.8)'; g.lineWidth = 1.2; g.stroke();
  }
  for (const b of beacons) {
    g.fillStyle = b.lit ? '#aef1ff' : 'rgba(160,180,200,0.75)';
    g.fillRect(mx + b.x * sx - 2.4, my + b.y * sy - 2.4, 4.8, 4.8);
  }
  // car + player
  g.fillStyle = '#f4843c';
  g.beginPath(); g.arc(mx + car.x * sx, my + car.y * sy, 4, 0, Math.PI * 2); g.fill();
  const pulse = 4.6 + Math.sin(S.time * 5) * 1.2;
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(mx + player.x * sx, my + player.y * sy, pulse + 2.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e63946';
  g.beginPath(); g.arc(mx + player.x * sx, my + player.y * sy, pulse, 0, Math.PI * 2); g.fill();
  g.restore();
  text('MAP · M', mx + mw / 2, my + mh + 15, 12, 'rgba(255,255,255,0.85)', 'center');
}

function drawBigMap() {
  g.fillStyle = 'rgba(10,16,34,0.72)'; g.fillRect(0, 0, VW, VH);
  const mw = Math.min(VW * 0.86, (VH * 0.8) * W / H), mh = mw * H / W;
  const mx = VW / 2 - mw / 2, my = VH / 2 - mh / 2 + 8;
  panel(mx - 16, my - 52, mw + 32, mh + 104, 20, 0.92);
  text('✦  THE STARLIT VALE  ✦', VW / 2, my - 28, 24, '#ffd98a', 'center');
  g.save();
  g.beginPath(); g.roundRect(mx, my, mw, mh, 12); g.clip();
  g.drawImage(ground, mx, my, mw, mh);
  const sx = mw / W, sy = mh / H;
  const tgt = questTarget();
  if (tgt) {
    g.strokeStyle = 'rgba(255,205,80,0.95)'; g.lineWidth = 3.4; g.setLineDash([9, 8]);
    g.lineDashOffset = -S.time * 40;
    g.beginPath(); g.moveTo(mx + player.x * sx, my + player.y * sy);
    g.quadraticCurveTo(mx + (player.x + tgt.x) / 2 * sx, my + ((player.y + tgt.y) / 2 - 190) * sy, mx + tgt.x * sx, my + tgt.y * sy);
    g.stroke(); g.setLineDash([]);
  }
  for (const s of shards) {
    if (s.taken) continue;
    g.fillStyle = 'rgba(255,224,102,0.95)';
    g.beginPath(); g.arc(mx + s.x * sx, my + s.y * sy, 3.6, 0, Math.PI * 2); g.fill();
  }
  for (const b of beacons) {
    g.fillStyle = b.lit ? '#aef1ff' : 'rgba(190,205,225,0.9)';
    g.beginPath();
    g.moveTo(mx + b.x * sx, my + b.y * sy - 7); g.lineTo(mx + b.x * sx + 5.5, my + b.y * sy);
    g.lineTo(mx + b.x * sx, my + b.y * sy + 7); g.lineTo(mx + b.x * sx - 5.5, my + b.y * sy);
    g.closePath(); g.fill();
  }
  g.restore();
  for (const l of LANDMARKS) {
    const x = mx + l.x * sx, y = my + l.y * sy;
    g.fillStyle = l.color;
    g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#22304a'; g.lineWidth = 2.4; g.stroke();
    text(l.icon, x, y + 0.5, 12, '#22304a', 'center');
    g.font = `bold 14.5px ${FONT}`;
    const w = g.measureText(l.name).width + 16;
    const lx = Math.max(mx + 4, Math.min(mx + mw - w - 4, x - w / 2));
    g.fillStyle = 'rgba(22,30,48,0.82)';
    g.beginPath(); g.roundRect(lx, y + 13, w, 23, 8); g.fill();
    text(l.name, lx + w / 2, y + 25, 14.5, '#ffffff', 'center');
  }
  // player marker
  const px = mx + player.x * sx, py = my + player.y * sy;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e63946'; g.beginPath(); g.arc(px, py, 6.4, 0, Math.PI * 2); g.fill();
  text('YOU', px, py - 17, 12, '#ffffff', 'center');
  text('★ star shard    ◆ beacon    ┄ quest route    ·    press M or Esc to close', VW / 2, my + mh + 34, 15, 'rgba(255,255,255,0.88)', 'center', '600');
}

function drawTitle() {
  const grad = g.createLinearGradient(0, 0, 0, VH);
  grad.addColorStop(0, 'rgba(14,22,48,0.62)');
  grad.addColorStop(0.55, 'rgba(14,22,48,0.28)');
  grad.addColorStop(1, 'rgba(14,22,48,0.66)');
  g.fillStyle = grad; g.fillRect(0, 0, VW, VH);
  text('✦  A  S T A R L I T  O P E N  W O R L D  ✦', VW / 2, VH * 0.155, 16, '#ffe3a3', 'center');
  g.font = `900 ${Math.min(88, VW * 0.072)}px ${FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(20,26,48,0.65)';
  g.fillText('LUMEN VALE', VW / 2 + 3, VH * 0.255 + 3);
  const tg = g.createLinearGradient(0, VH * 0.19, 0, VH * 0.32);
  tg.addColorStop(0, '#fff6d8'); tg.addColorStop(0.55, '#ffd98a'); tg.addColorStop(1, '#f0a95c');
  g.fillStyle = tg;
  g.fillText('LUMEN VALE', VW / 2, VH * 0.255);
  text('— Courier of the Starlit Vale —', VW / 2, VH * 0.355, 25, '#ffffff', 'center', '600');
  text('Walk or drive five biomes · deliver 6 parcels · gather 12 star shards · light 5 beacons', VW / 2, VH * 0.415, 16.5, 'rgba(255,255,255,0.92)', 'center', '600');
  text('Clocktower Village · Elderglow Tree · Crystal Cave · Starpeak Observatory · Lumen Lighthouse', VW / 2, VH * 0.455, 14.5, 'rgba(255,233,180,0.85)', 'center', '600');
  const b = playBtn();
  const pulse = 1 + Math.sin(S.time * 3.2) * 0.02;
  g.save(); g.translate(VW / 2, b.y + b.h / 2); g.scale(pulse, pulse);
  const bg = g.createLinearGradient(0, -31, 0, 31);
  bg.addColorStop(0, '#ffb703'); bg.addColorStop(1, '#fb8500');
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 31); g.fill();
  g.strokeStyle = 'rgba(255,246,216,0.9)'; g.lineWidth = 2.6; g.stroke();
  text('▶  PLAY', 0, 2, 27, '#4a2c00', 'center');
  g.restore();
  panel(VW / 2 - 360, VH * 0.775, 720, 64, 16, 0.66);
  text('WASD / arrows — move      Shift — sprint      Click — walk there', VW / 2, VH * 0.775 + 20, 15, '#ffffff', 'center', '600');
  text('E — drive the Vale Runner      F — light beacon      M — map      T — time      Esc — pause', VW / 2, VH * 0.775 + 44, 15, '#ffffff', 'center', '600');
}

function drawPause() {
  g.fillStyle = 'rgba(10,16,34,0.62)'; g.fillRect(0, 0, VW, VH);
  panel(VW / 2 - 230, VH / 2 - 130, 460, 260, 20, 0.92);
  text('❚❚  PAUSED', VW / 2, VH / 2 - 82, 34, '#ffd98a', 'center');
  const lines = [
    `Coins ${S.coins}   ·   Star shards ${shardsGot()}/${shards.length}   ·   Beacons ${beaconsLit()}/${beacons.length}`,
    quest() ? `Quest ${S.questIdx + 1}/${QUESTS.length}: ${quest().text}` : 'Festival run complete!',
    '',
    'WASD move · Shift sprint · E car · F beacon',
    'M map · T fast-forward time · H horn',
    '',
    'Press Esc to keep exploring',
  ];
  lines.forEach((l, i) => text(l, VW / 2, VH / 2 - 34 + i * 27, 15.5, 'rgba(255,255,255,0.92)', 'center', '600'));
}

function drawVictory() {
  g.fillStyle = 'rgba(14,20,44,0.58)'; g.fillRect(0, 0, VW, VH);
  panel(VW / 2 - 330, VH / 2 - 170, 660, 340, 24, 0.94);
  text('✦ ★ ✦', VW / 2, VH / 2 - 122, 30, '#ffe066', 'center');
  text('FESTIVAL RUN COMPLETE!', VW / 2, VH / 2 - 78, 36, '#ffd98a', 'center');
  const lines = [
    'Every parcel delivered, from lighthouse to Elderglow.',
    'The whole vale is celebrating tonight — because of you, courier.',
    '',
    `Coins earned: ${S.coins}      Star shards: ${shardsGot()} / ${shards.length}      Beacons lit: ${beaconsLit()} / ${beacons.length}`,
    shardsGot() < shards.length || beaconsLit() < beacons.length
      ? 'Hidden shards and unlit beacons still wait out there…' : 'A perfect run: every shard found, every beacon burning!',
    '',
    'Press Enter or click to keep exploring freely',
  ];
  lines.forEach((l, i) => text(l, VW / 2, VH / 2 - 28 + i * 30, 16.5, 'rgba(255,255,255,0.94)', 'center', '600'));
  if (rng() < 0.5) burst(player.x + (rng() - 0.5) * 500, player.y - 220 - rng() * 160,
    ['#ffd166', '#ff8fab', '#aef1ff', '#9fe8a8'][Math.floor(rng() * 4)], 26, 170);
}

// ---------------- screenshot presets (?shot=cover|drive|map|night) ----------------
function applyShot(name) {
  S.shot = name; S.started = true; S.toast = null; S.toastT = 0;
  S.coins = 240;
  shards.forEach((s, i) => { s.taken = i < 5; });
  beacons.forEach((b, i) => { b.lit = i < 2; });
  const placeNpc = (i, x, y, face = 1) => { npcs[i].x = npcs[i].tx = x; npcs[i].y = npcs[i].ty = y; npcs[i].faceX = face; npcs[i].wait = 999; };
  if (name === 'cover') {
    S.tod = 10.2; S.questIdx = 0; S.questStage = 'deliver'; S.carrying = true;
    player.x = 2625; player.y = 2135; player.faceX = 1; player.moving = true; player.stepPhase = 1.1;
    car.x = 2930; car.y = 2225; car.angle = 0.45; car.occupied = false;
    placeNpc(0, 2490, 2085, 1); placeNpc(2, 2785, 2285, -1); placeNpc(1, 2405, 1885, 1);
    balloon.x = 2160; balloon.y = 1690;
    S.cam.x = 2680; S.cam.y = 2020; S.cam.zoom = 0.58;
    S.prompt = '';
  } else if (name === 'drive') {
    S.tod = 17.9; S.questIdx = 0; S.questStage = 'deliver'; S.carrying = true;
    car.x = 2435; car.y = 2852; car.angle = Math.PI + 0.06; car.occupied = true; car.speed = 430;
    player.x = car.x; player.y = car.y; player.inCar = true; player.faceX = -1;
    placeNpc(3, 2185, 2815, -1);
    for (let i = 0; i < 26; i++) {
      particles.push({
        x: car.x + 60 + rng() * 190, y: car.y + (rng() - 0.5) * 56,
        vx: 30, vy: -18, life: 2.4, t: rng() * 0.8,
        color: 'rgba(224,198,160,0.55)', r: 8 + rng() * 11, grav: -20, kind: 'dust',
      });
    }
    S.cam.x = 2270; S.cam.y = 2825; S.cam.zoom = 0.76;
    S.prompt = 'E — Step out · H — Horn';
  } else if (name === 'map') {
    S.tod = 11.1; S.questIdx = 3; S.questStage = 'deliver'; S.carrying = true;
    S.coins = 415; shards.forEach((s, i) => { s.taken = i < 7; });
    beacons.forEach((b, i) => { b.lit = i < 3; });
    player.x = 3520; player.y = 2305; player.faceX = -1;
    car.x = 3425; car.y = 2385; car.angle = 2.6;
    S.cam.x = 3480; S.cam.y = 2280; S.cam.zoom = 0.66;
    S.mapOpen = true;
  } else if (name === 'night') {
    S.tod = 0.25; S.questIdx = 3; S.questStage = 'deliver'; S.carrying = true;
    S.coins = 560; shards.forEach((s, i) => { s.taken = i < 8; });
    beacons.forEach(b => { b.lit = true; });
    shards[8].x = 4045; shards[8].y = 815; shards[8].taken = false;
    shards[9].x = 3740; shards[9].y = 860; shards[9].taken = false;
    player.x = 3860; player.y = 770; player.faceX = 1; player.moving = true; player.stepPhase = 0.7;
    car.x = 3745; car.y = 855; car.angle = -0.7; car.occupied = false;
    placeNpc(5, 4000, 745, -1);
    S.auroraBoost = 1;
    S.cam.x = 3780; S.cam.y = 640; S.cam.zoom = 0.7;
    S.prompt = '';
  }
  updateCamera(1);
}

// ---------------- boot + loop ----------------
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) applyShot(shotParam);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (S.shot) {
    // deterministic tableau: advance animation, hold the staged positions
    S.time += dt;
    if (S.toastT > 0) S.toastT -= dt;
    updateParticles(dt);
    for (const b of birds) b.x += b.vx * dt;
  } else {
    update(dt);
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
