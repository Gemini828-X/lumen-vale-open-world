// main.js — Leviathan Choir: swim and ride a giant manta through a drowned
// open world, singing five sleeping leviathans awake with a three-note
// song. Game loop, physics, quests, input and screenshot staging live here;
// painting is art.js, instruments hud.js, geography world.js, sound audio.js.

import {
  WORLD, LANDMARKS, LEVIATHANS, ROUTE, CURRENTS, SONG_STONES,
  seabedY, buildScenery, buildMotes, buildCreatures, depthTint, makeRng,
} from './world.js';
import {
  glow, drawManta, drawDiver, drawLeviathan, drawCathedral, drawWhalefall,
  drawVents, drawThrone, drawCoralCluster, drawKelp, drawJellyfish,
  drawTurtle, drawSquid, drawFishSchool, drawAnglerfish,
} from './art.js';
import { drawQuestPanel, drawMeters, drawMinimap, drawFullChart, drawWakeBanner, drawTitleCard } from './hud.js';
import {
  ensureAudio, playSongNote, playSonar, playLeviathanAnswer,
  playMoteChime, playSting, playSplash, playFanfare,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const VIEW_W = 1280, VIEW_H = 720;
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const scenery = buildScenery();
const motes = buildMotes();
const creatures = buildCreatures();
const stones = SONG_STONES.map((s) => ({ ...s }));

const state = {
  t: 0,
  player: { x: 420, y: 1060, vx: 0, vy: 0, facing: 1, kick: 0 },
  manta: { x: 300, y: 1140, vx: 0, vy: 0, facing: 1, flap: 0 },
  riding: false,
  breath: 1,
  questIndex: 0,
  songProgress: 0,
  awake: LEVIATHANS.map(() => false),
  finished: false,
  motesTaken: 0,
  stonesLit: 0,
  chartOpen: false,
  banner: { text: '', sub: '', alpha: 0 },
  titleAlpha: 1,
  stingCooldown: 0,
  sonarRings: [],
  songRings: [],
  particles: [],
  bubbles: [],
  swimTarget: null,
  message: '',
  messageAlpha: 0,
};

const keys = new Set();
let camera = { x: 0, y: 0, zoom: 1 };

// ---------- input ----------
addEventListener('keydown', (e) => {
  ensureAudio();
  const k = e.key.toLowerCase();
  keys.add(k);
  if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
  if (k === 'e') toggleRide();
  if (k === 'm') state.chartOpen = !state.chartOpen;
  if (k === ' ') fireSonar();
  if (k === '1' || k === 'j') singNote(0);
  if (k === '2' || k === 'k') singNote(1);
  if (k === '3' || k === 'l') singNote(2);
  state.titleAlpha = Math.min(state.titleAlpha, 0.25);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
  const my = ((e.clientY - rect.top) / rect.height) * VIEW_H;
  state.swimTarget = {
    x: camera.x + (mx - VIEW_W / 2) / camera.zoom,
    y: camera.y + (my - VIEW_H / 2) / camera.zoom,
  };
});

function toggleRide() {
  const p = state.player, m = state.manta;
  if (state.riding) {
    state.riding = false;
    p.vy = -160;
    playSplash();
    showMessage('You slip off Aria\'s back');
  } else if (Math.hypot(p.x - m.x, p.y - m.y) < 240) {
    state.riding = true;
    playSplash();
    showMessage('Riding Aria — hold SHIFT to surge');
  } else {
    showMessage('Aria is too far — swim closer, then press E');
  }
}

function showMessage(text) {
  state.message = text;
  state.messageAlpha = 1;
}

// ---------- the song ----------
function singNote(note) {
  playSongNote(note);
  const p = state.player;
  state.songRings.push({ x: p.x, y: p.y, r: 24, note, alpha: 0.95 });
  burst(p.x + 40 * p.facing, p.y - 10, 10, ['#ffd166', '#4be1c3', '#ff7ac6'][note], 90);
  if (state.finished || state.questIndex >= LEVIATHANS.length) return;
  const lev = LEVIATHANS[state.questIndex];
  const near = Math.hypot(p.x - lev.x, p.y - lev.y) < 560;
  if (!near) {
    if (state.songProgress > 0) state.songProgress = 0;
    return;
  }
  if (note === lev.song[state.songProgress]) {
    state.songProgress++;
    if (state.songProgress >= lev.song.length) wakeLeviathan(state.questIndex);
  } else {
    state.songProgress = note === lev.song[0] ? 1 : 0;
    showMessage(`${lev.name} stirs… that was not its song`);
  }
}

function wakeLeviathan(index) {
  const lev = LEVIATHANS[index];
  state.awake[index] = true;
  state.songProgress = 0;
  state.questIndex++;
  playLeviathanAnswer(lev.hue);
  state.banner = {
    text: `♪ ${lev.name.split(',')[0]} AWAKES ♪`,
    sub: 'A warm current opens to the east',
    alpha: 1.6,
  };
  for (let i = 0; i < 90; i++) {
    burst(lev.x + (Math.random() - 0.5) * 520, lev.y + (Math.random() - 0.5) * 240,
      1, ['#ffd166', '#8ef4ff', '#ff7ac6'][i % 3], 170);
  }
  if (state.questIndex >= LEVIATHANS.length) {
    state.finished = true;
    playFanfare();
    state.banner = {
      text: '♪ THE CHOIR IS AWAKE ♪',
      sub: 'Swim east, up the light, to the Bright Above',
      alpha: 2.2,
    };
  }
}

function fireSonar() {
  playSonar();
  const p = state.player;
  state.sonarRings.push({ x: p.x, y: p.y, r: 30, alpha: 0.9 });
  for (const stone of stones) {
    if (!stone.lit && Math.hypot(p.x - stone.x, p.y - stone.y) < 620) {
      stone.lit = true;
      state.stonesLit++;
      showMessage(`A song-stone chimes (${state.stonesLit}/6)`);
      burst(stone.x, stone.y - 40, 22, '#8ef4ff', 120);
    }
  }
}

function burst(x, y, n, color, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.29;
    const v = speed * (0.3 + Math.random() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
      life: 0.9 + Math.random() * 0.9, color, r: 2 + Math.random() * 3.4,
    });
  }
}

// ---------- simulation ----------
function update(dt) {
  state.t += dt;
  const t = state.t;
  const p = state.player, m = state.manta;
  state.titleAlpha = Math.max(0, state.titleAlpha - dt * 0.07);
  state.banner.alpha = Math.max(0, state.banner.alpha - dt * 0.32);
  state.messageAlpha = Math.max(0, state.messageAlpha - dt * 0.4);
  state.stingCooldown = Math.max(0, state.stingCooldown - dt);

  // steering: keys, or a clicked swim-target
  let ax = 0, ay = 0;
  if (keys.has('a') || keys.has('arrowleft')) ax -= 1;
  if (keys.has('d') || keys.has('arrowright')) ax += 1;
  if (keys.has('w') || keys.has('arrowup')) ay -= 1;
  if (keys.has('s') || keys.has('arrowdown')) ay += 1;
  if (ax || ay) state.swimTarget = null;
  if (state.swimTarget) {
    const dx = state.swimTarget.x - p.x, dy = state.swimTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 46) state.swimTarget = null;
    else { ax = dx / d; ay = dy / d; }
  }
  const surge = (keys.has('shift')) && state.breath > 0.02;
  const thrust = state.riding ? (surge ? 560 : 380) : (surge ? 380 : 265);
  const drag = state.riding ? 0.55 : 0.9;
  p.vx += ax * thrust * dt;
  p.vy += ay * thrust * dt;
  // gentle buoyancy: the diver drifts up unless swimming down
  p.vy -= 26 * dt;
  // warm currents from awakened leviathans
  for (const cur of CURRENTS) {
    if (!state.awake[cur.gate]) continue;
    const d = Math.hypot(p.x - cur.x, p.y - cur.y);
    if (d < cur.r) {
      const f = (1 - d / cur.r) * cur.power;
      p.vx += Math.cos(cur.angle) * f * dt;
      p.vy += Math.sin(cur.angle) * f * dt;
    }
  }
  p.vx -= p.vx * drag * dt;
  p.vy -= p.vy * drag * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (Math.abs(p.vx) > 24) p.facing = p.vx > 0 ? 1 : -1;
  p.kick += dt * (4 + Math.hypot(p.vx, p.vy) * 0.045);
  p.x = Math.max(90, Math.min(WORLD.w - 90, p.x));
  p.y = Math.max(210, Math.min(seabedY(p.x) - 70, p.y));

  // breath: surging spends it, motes and rest restore it
  state.breath = Math.max(0, Math.min(1,
    state.breath + (surge && (ax || ay) ? -0.16 : 0.055) * dt));

  // Aria follows, or carries you
  if (state.riding) {
    m.x += (p.x - m.x) * Math.min(1, dt * 7);
    m.y += (p.y + 58 - m.y) * Math.min(1, dt * 7);
    m.facing = p.facing;
    p.y = m.y - 58;
  } else {
    const tx = p.x - p.facing * 230, ty = p.y + 96;
    m.vx += ((tx - m.x) * 1.4 - m.vx * 1.6) * dt;
    m.vy += ((ty - m.y) * 1.4 - m.vy * 1.6) * dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (Math.abs(m.vx) > 18) m.facing = m.vx > 0 ? 1 : -1;
    m.y = Math.min(m.y, seabedY(m.x) - 110);
  }
  m.flap += dt * (state.riding ? 3.4 + Math.hypot(p.vx, p.vy) * 0.006 : 2.3);

  // bubbles from the helmet and the vents
  if (Math.random() < dt * 7) {
    state.bubbles.push({ x: p.x + 30 * p.facing, y: p.y - 22, r: 2 + Math.random() * 4, vy: -46 - Math.random() * 40, wob: Math.random() * 6.28 });
  }
  state.bubbles = state.bubbles.filter((b) => b.y > 150);
  for (const b of state.bubbles) { b.y += b.vy * dt; b.x += Math.sin(t * 3 + b.wob) * 14 * dt; }

  // motes
  for (const mote of motes) {
    if (!mote.taken && Math.hypot(p.x - mote.x, p.y - mote.y) < 74) {
      mote.taken = true;
      state.motesTaken++;
      state.breath = Math.min(1, state.breath + 0.34);
      playMoteChime(state.motesTaken);
      burst(mote.x, mote.y, 16, '#ffe9a8', 110);
      showMessage(`Lumen mote gathered (${state.motesTaken}/${motes.length})`);
    }
  }
  // jellyfish sting
  if (state.stingCooldown <= 0) {
    for (const j of creatures.jellies) {
      if (Math.hypot(p.x - j.x, p.y - (j.y + 40)) < 62 * j.s) {
        state.stingCooldown = 1.6;
        p.vx = (p.x < j.x ? -1 : 1) * 240;
        p.vy = -150;
        state.breath = Math.max(0, state.breath - 0.18);
        playSting();
        showMessage('Stung! The moon jellies guard their bloom');
        break;
      }
    }
  }
  // ambient life drifts
  for (const turtle of creatures.turtles) {
    turtle.x += turtle.dir * turtle.speed * dt;
    if (turtle.x < 200 || turtle.x > WORLD.w - 200) turtle.dir *= -1;
  }
  // rings and particles
  for (const ring of state.sonarRings) { ring.r += 520 * dt; ring.alpha -= dt * 0.55; }
  state.sonarRings = state.sonarRings.filter((r) => r.alpha > 0);
  for (const ring of state.songRings) { ring.r += 300 * dt; ring.alpha -= dt * 0.8; }
  state.songRings = state.songRings.filter((r) => r.alpha > 0);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy -= 36 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  // camera eases after the diver, leading toward the objective
  const lev = LEVIATHANS[Math.min(state.questIndex, LEVIATHANS.length - 1)];
  const leadX = state.finished ? 0 : Math.max(-170, Math.min(170, (lev.x - p.x) * 0.14));
  const tx = p.x + leadX, ty = p.y - 30;
  camera.x += (tx - camera.x) * Math.min(1, dt * 2.6);
  camera.y += (ty - camera.y) * Math.min(1, dt * 2.6);
  camera.x = Math.max(VIEW_W / 2 / camera.zoom, Math.min(WORLD.w - VIEW_W / 2 / camera.zoom, camera.x));
  camera.y = Math.max(VIEW_H / 2 / camera.zoom - 60, Math.min(WORLD.h - VIEW_H / 2 / camera.zoom + 260, camera.y));
}

// ---------- painting ----------
function drawBackground() {
  const tint = depthTint(camera.y);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, tint.top);
  grad.addColorStop(1, tint.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const t = state.t;
  // god rays slanting from the surface
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const rx = ((i * 263 - camera.x * 0.22) % 1500 + 1500) % 1500 - 110;
    const sway = Math.sin(t * 0.24 + i * 1.9) * 36;
    const ray = ctx.createLinearGradient(rx, 0, rx + 130, VIEW_H);
    ray.addColorStop(0, `rgba(150,225,255,${0.13 * (1 - tint.dark * 0.75)})`);
    ray.addColorStop(1, 'rgba(150,225,255,0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(rx, -20);
    ctx.lineTo(rx + 74, -20);
    ctx.lineTo(rx + 210 + sway, VIEW_H);
    ctx.lineTo(rx + 60 + sway, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // far silhouettes: drowned mountains and a wrecked galleon
  drawFarLayer(0.32, 'rgba(7,42,68,0.75)', 0.62);
  drawFarLayer(0.55, 'rgba(5,30,52,0.88)', 0.8);
}

function drawFarLayer(parallax, color, baseFrac) {
  const rng = makeRng(Math.floor(parallax * 1000));
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let sx = 0; sx <= VIEW_W; sx += 64) {
    const wx = camera.x * parallax + sx;
    const h = Math.sin(wx * 0.0016 + parallax * 9) * 90 + Math.sin(wx * 0.005) * 44;
    ctx.lineTo(sx, VIEW_H * baseFrac + h + (camera.y - 1100) * parallax * 0.24);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  void rng;
}

function worldToScreen(x, y) {
  return [
    (x - camera.x) * camera.zoom + VIEW_W / 2,
    (y - camera.y) * camera.zoom + VIEW_H / 2,
  ];
}

function inView(x, y, pad = 420) {
  const [sx, sy] = worldToScreen(x, y);
  return sx > -pad && sx < VIEW_W + pad && sy > -pad && sy < VIEW_H + pad;
}

function drawWorld() {
  const t = state.t;
  ctx.save();
  ctx.translate(VIEW_W / 2, VIEW_H / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // the golden song-route threading the world
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 4;
  ctx.setLineDash([4, 26]);
  ctx.lineCap = 'round';
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ROUTE.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else {
      const prev = ROUTE[i - 1];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + pt.x) / 2, (prev.y + pt.y) / 2);
    }
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // currents: sleeping ribbons, or bright warm rivers once awake
  for (const cur of CURRENTS) {
    if (!inView(cur.x, cur.y, 760)) continue;
    const awake = state.awake[cur.gate];
    ctx.save();
    ctx.translate(cur.x, cur.y);
    ctx.rotate(cur.angle);
    for (let lane = -2; lane <= 2; lane++) {
      ctx.strokeStyle = awake
        ? `rgba(255,190,110,${0.34 - Math.abs(lane) * 0.06})`
        : 'rgba(140,200,240,0.1)';
      ctx.lineWidth = awake ? 13 : 8;
      ctx.lineCap = 'round';
      ctx.setLineDash([46, 58]);
      ctx.lineDashOffset = -t * (awake ? 260 : 40) - lane * 30;
      ctx.beginPath();
      ctx.moveTo(-560, lane * 54);
      ctx.quadraticCurveTo(0, lane * 54 - 40, 560, lane * 54);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.setLineDash([]);

  // rock arches behind everything
  for (const arch of scenery.arches) {
    if (!inView(arch.x, arch.y)) continue;
    ctx.save();
    ctx.strokeStyle = '#10344e';
    ctx.lineWidth = 54;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(arch.x, arch.y, arch.w / 2, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,180,220,0.28)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(arch.x, arch.y, arch.w / 2 + 24, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
  }

  // landmarks
  for (const lm of LANDMARKS) {
    if (!inView(lm.x, lm.y, 720)) continue;
    if (lm.id === 'cathedral') drawCathedral(ctx, lm.x, seabedY(lm.x), t);
    else if (lm.id === 'whalefall') drawWhalefall(ctx, lm.x, seabedY(lm.x), t);
    else if (lm.id === 'vents') drawVents(ctx, lm.x, seabedY(lm.x), t);
    else if (lm.id === 'throne') drawThrone(ctx, lm.x, seabedY(lm.x), t);
    else if (lm.id === 'bright') drawBrightAbove(lm.x, t);
    else if (lm.id === 'jellybloom') drawJellyBloomGlow(lm.x, lm.y, t);
    // name plate
    ctx.save();
    ctx.font = 'bold 25px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,20,40,0.95)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = 'rgba(234,252,255,0.96)';
    const labelLift = { cathedral: 742, whalefall: 430, vents: 585, throne: 545, titan: 430, jellybloom: 330, bright: 330 }[lm.id] || 348;
    ctx.fillText(lm.name, lm.x, seabedY(lm.x) - labelLift);
    ctx.restore();
  }

  // leviathans, with a song-ring showing where to sing
  LEVIATHANS.forEach((lev, i) => {
    if (!inView(lev.x, lev.y, 900)) return;
    const isNext = i === state.questIndex && !state.awake[i];
    if (isNext) {
      ctx.save();
      ctx.strokeStyle = `rgba(255,209,102,${0.55 + Math.sin(t * 3.4) * 0.3})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 20]);
      ctx.lineDashOffset = -t * 60;
      ctx.beginPath();
      ctx.arc(lev.x, lev.y, 470, 0, 6.29);
      ctx.stroke();
      ctx.restore();
    }
    drawLeviathan(ctx, lev, state.awake[i], t, isNext ? state.songProgress : 0);
  });

  // seabed
  const bedGrad = ctx.createLinearGradient(0, camera.y, 0, camera.y + 900);
  bedGrad.addColorStop(0, '#0d3d55');
  bedGrad.addColorStop(1, '#04182a');
  ctx.fillStyle = bedGrad;
  ctx.beginPath();
  const x0 = camera.x - VIEW_W / camera.zoom;
  const x1 = camera.x + VIEW_W / camera.zoom;
  ctx.moveTo(x0, WORLD.h + 400);
  for (let x = x0; x <= x1; x += 46) ctx.lineTo(x, seabedY(x));
  ctx.lineTo(x1, WORLD.h + 400);
  ctx.closePath();
  ctx.fill();
  // caustic light dancing on the sand
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const cx = x0 + ((i * 197 + Math.sin(t * 0.7 + i) * 30) % (x1 - x0));
    glow(ctx, cx, seabedY(cx) + 26, 66, 'rgba(120,220,255,0.5)', 0.16);
  }
  ctx.restore();

  // scenery
  for (const rock of scenery.rocks) {
    if (!inView(rock.x, rock.y)) continue;
    ctx.save();
    ctx.fillStyle = '#123a52';
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y + 8, 56 * rock.s, 30 * rock.s, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,210,245,0.24)';
    ctx.beginPath();
    ctx.ellipse(rock.x - 14 * rock.s, rock.y - 16 * rock.s, 30 * rock.s, 12 * rock.s, -0.3, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }
  scenery.kelp.forEach((kelp, i) => { if (i % 2 === 0 && inView(kelp.x, kelp.y)) drawKelp(ctx, kelp, t); });
  scenery.coral.forEach((coral, i) => { if (i % 3 !== 2 && inView(coral.x, coral.y)) drawCoralCluster(ctx, { ...coral, s: coral.s * 0.82 }, t); });

  // song-stones
  for (const stone of stones) {
    if (!inView(stone.x, stone.y)) continue;
    ctx.save();
    ctx.translate(stone.x, stone.y);
    if (stone.lit) glow(ctx, 0, -46, 96, `hsla(${stone.hue},100%,72%,0.9)`, 0.8);
    ctx.fillStyle = '#1b4258';
    ctx.beginPath();
    ctx.moveTo(-30, 44);
    ctx.lineTo(-18, -72);
    ctx.lineTo(14, -92);
    ctx.lineTo(32, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stone.lit ? '#ffe9a8' : 'rgba(170,225,255,0.55)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, -34, 17, 0, 6.29);
    ctx.stroke();
    ctx.fillStyle = stone.lit ? '#ffd166' : 'rgba(190,235,255,0.7)';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', 0, -27);
    ctx.restore();
  }

  // lumen motes
  for (const mote of motes) {
    if (mote.taken || !inView(mote.x, mote.y)) continue;
    const bob = Math.sin(t * 2 + mote.phase) * 12;
    glow(ctx, mote.x, mote.y + bob, 44, 'rgba(255,220,130,0.95)', 0.85);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(mote.x, mote.y + bob, 7, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(mote.x, mote.y + bob, 14 + Math.sin(t * 3 + mote.phase) * 3, 0, 6.29);
    ctx.stroke();
  }

  // ambient life
  drawFishSchool(ctx, 1150 + Math.sin(t * 0.11) * 260, 760, t, 199);
  drawFishSchool(ctx, 3650 + Math.cos(t * 0.09) * 320, 1020, t * 1.13, 46);
  for (const turtle of creatures.turtles) if (inView(turtle.x, turtle.y)) drawTurtle(ctx, turtle, t);
  for (const squid of creatures.squid) if (inView(squid.x, squid.y)) drawSquid(ctx, { ...squid, s: squid.s * 0.6 }, t);
  drawAnglerfish(ctx, 4680, 1420, t);
  for (const jelly of creatures.jellies) if (inView(jelly.x, jelly.y)) drawJellyfish(ctx, { ...jelly, s: jelly.s * 0.78 }, t);

  // plankton snow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const pl of scenery.plankton) {
    if (!inView(pl.x, pl.y, 60)) continue;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + pl.phase));
    ctx.fillStyle = `hsla(${pl.hue},95%,82%,${0.75 * tw})`;
    ctx.beginPath();
    ctx.arc(pl.x + Math.sin(t * 0.6 + pl.phase) * 16, pl.y + Math.cos(t * 0.45 + pl.phase) * 12, pl.r, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();

  // sonar and song rings
  for (const ring of state.sonarRings) {
    ctx.save();
    ctx.strokeStyle = `rgba(140,240,255,${ring.alpha})`;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, 6.29);
    ctx.stroke();
    ctx.restore();
  }
  const ringColors = ['255,209,102', '75,225,195', '255,122,198'];
  for (const ring of state.songRings) {
    ctx.save();
    ctx.strokeStyle = `rgba(${ringColors[ring.note]},${ring.alpha})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, 6.29);
    ctx.stroke();
    ctx.fillStyle = `rgba(${ringColors[ring.note]},${ring.alpha})`;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', ring.x, ring.y - ring.r - 8);
    ctx.restore();
  }

  // Aria and the diver, the heart of every frame
  drawManta(ctx, state.manta.x, state.manta.y, 1.06, state.manta.flap, state.manta.facing, t);
  drawDiver(ctx, state.player.x, state.player.y, 1.12, state.player.facing,
    state.player.kick, t, state.riding);

  // bubbles and particles
  ctx.save();
  ctx.strokeStyle = 'rgba(210,245,255,0.75)';
  ctx.lineWidth = 1.6;
  for (const b of state.bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, 6.29);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.min(1, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();

  // foreground silhouettes for depth
  drawForeground(t);
  ctx.restore();
}

function drawBrightAbove(x, t) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, 60, x, 1500);
  grad.addColorStop(0, 'rgba(255,244,200,0.85)');
  grad.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 90, 40);
  ctx.lineTo(x + 90, 40);
  ctx.lineTo(x + 300, 1520);
  ctx.lineTo(x - 300, 1520);
  ctx.closePath();
  ctx.fill();
  glow(ctx, x, 240, 300, 'rgba(255,240,190,0.95)', 0.9);
  ctx.fillStyle = '#fff8dd';
  ctx.beginPath();
  ctx.arc(x, 240, 54 + Math.sin(t * 1.6) * 5, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

function drawJellyBloomGlow(x, y, t) {
  glow(ctx, x, y, 430, 'rgba(255,122,198,0.55)', 0.5 + Math.sin(t * 1.2) * 0.12);
}

function drawForeground(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,16,30,0.88)';
  const rng = makeRng(99);
  for (let i = 0; i < 8; i++) {
    const fx = camera.x - 760 + i * 220 + rng() * 90;
    const fh = 80 + rng() * 130;
    const fy = camera.y + VIEW_H / camera.zoom / 2 + 130;
    ctx.beginPath();
    ctx.moveTo(fx - 90, fy);
    ctx.quadraticCurveTo(fx - 30, fy - fh, fx + Math.sin(t * 0.7 + i) * 12, fy - fh - 40);
    ctx.quadraticCurveTo(fx + 44, fy - fh * 0.6, fx + 96, fy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawObjectiveArrow() {
  if (state.finished) return;
  const lev = LEVIATHANS[state.questIndex];
  const [sx, sy] = worldToScreen(lev.x, lev.y);
  if (sx > 60 && sx < VIEW_W - 60 && sy > 60 && sy < VIEW_H - 60) return;
  const cx = Math.max(56, Math.min(VIEW_W - 56, sx));
  const cy = Math.max(176, Math.min(VIEW_H - 56, sy));
  const ang = Math.atan2(sy - cy, sx - cx);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = 'rgba(255,209,102,0.9)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -12);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function render() {
  drawBackground();
  drawWorld();
  // vignette
  const vig = ctx.createRadialGradient(640, 360, 330, 640, 360, 780);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,6,16,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawObjectiveArrow();
  drawQuestPanel(ctx, state);
  drawMinimap(ctx, state, state.t);
  drawMeters(ctx, {
    ...state,
    motesTotal: motes.length,
    depth: Math.round(state.player.y / 9),
  });
  drawTitleCard(ctx, state.titleAlpha);
  drawWakeBanner(ctx, state.banner.text, state.banner.sub, state.banner.alpha);
  if (state.messageAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.messageAlpha);
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.shadowColor = 'rgba(0,20,40,0.95)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#eafcff';
    ctx.fillText(state.message, 640, 664);
    ctx.restore();
  }
  if (state.chartOpen) drawFullChart(ctx, state, state.t);
}

// ---------- screenshot staging (?shot=cover|ride|chart|choir) ----------
function stageShot(name) {
  state.titleAlpha = name === 'cover' ? 0.95 : 0;
  // keep ambient life from photobombing the staged scenes
  creatures.squid.forEach((sq, i) => { sq.x = 1500 + i * 430; sq.y = 620 + (i % 3) * 130; });
  creatures.turtles.forEach((tu, i) => { tu.x = 1900 + i * 520; tu.y = 560 + (i % 2) * 160; });
  if (name === 'cover') {
    // Riding Aria past the Drowned Cathedral, Vesper asleep ahead,
    // golden route and quest HUD all in frame.
    state.player.x = 470; state.player.y = 1110; state.player.facing = 1;
    state.riding = true;
    state.manta.x = 470; state.manta.y = 1168; state.manta.facing = 1;
    camera = { x: 830, y: 1390, zoom: 0.68 };
  } else if (name === 'ride') {
    // Surging through the Ember Chimneys, Cinderjaw ahead.
    state.questIndex = 3;
    state.awake = [true, true, true, false, false];
    state.motesTaken = 9; state.stonesLit = 3;
    state.player.x = 3060; state.player.y = 1480; state.player.facing = 1;
    state.riding = true;
    state.manta.x = 3060; state.manta.y = 1538; state.manta.facing = 1;
    camera = { x: 3300, y: 1520, zoom: 0.82 };
    for (let i = 0; i < 40; i++) {
      state.bubbles.push({
        x: 2900 + Math.random() * 520, y: 1300 + Math.random() * 420,
        r: 2 + Math.random() * 5, vy: -60, wob: Math.random() * 6.28,
      });
    }
  } else if (name === 'chart') {
    state.questIndex = 2;
    state.awake = [true, true, false, false, false];
    state.motesTaken = 7; state.stonesLit = 2;
    state.player.x = 2140; state.player.y = 1220;
    state.riding = true;
    state.manta.x = 2140; state.manta.y = 1278;
    camera = { x: 2440, y: 1020, zoom: 0.92 };
    state.chartOpen = true;
  } else if (name === 'choir') {
    // The Titan wakes: song rings, banner, the whole choir lit.
    state.questIndex = 5;
    state.awake = [true, true, true, true, true];
    state.finished = true;
    state.motesTaken = 16; state.stonesLit = 5;
    state.player.x = 4620; state.player.y = 1580; state.player.facing = 1;
    state.riding = true;
    state.manta.x = 4620; state.manta.y = 1638; state.manta.facing = 1;
    camera = { x: 4880, y: 1740, zoom: 0.78 };
    state.banner = { text: '♪ THE TITAN AWAKES ♪', sub: 'The whole choir sings — swim to the Bright Above', alpha: 1.4 };
    for (let i = 0; i < 3; i++) {
      state.songRings.push({ x: 4660, y: 1570, r: 90 + i * 110, note: i, alpha: 0.95 - i * 0.22 });
    }
    for (let i = 0; i < 70; i++) {
      burst(4620 + Math.random() * 700, 1400 + Math.random() * 420, 1,
        ['#ffd166', '#8ef4ff', '#ff7ac6'][i % 3], 60);
    }
  }
  // settle the simulation a touch so fins, wings and plankton are alive
  for (let i = 0; i < 26; i++) update(1 / 30);
  if (name === 'cover') { camera = { x: 830, y: 1390, zoom: 0.68 }; state.titleAlpha = 0.95; }
  if (name === 'ride') camera = { x: 3300, y: 1520, zoom: 0.82 };
  if (name === 'choir') {
    camera = { x: 4880, y: 1740, zoom: 0.78 };
    state.banner.alpha = 1.4;
  }
}

if (SHOT) stageShot(SHOT);
else {
  camera = { x: state.player.x + 160, y: state.player.y, zoom: 1 };
  showMessage('Press E to ride Aria, then follow the golden route');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt);
  else state.t += dt; // keep the staged scene breathing for the shutter
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
