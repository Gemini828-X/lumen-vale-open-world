// world.js — the drowned open world of Leviathan Choir: geography, landmarks,
// sleeping leviathans, currents, collectibles and ambient life. Pure data and
// seeded generation; nothing here touches the canvas.

export const WORLD = { w: 5800, h: 2600, surface: 120 };

// A tiny deterministic RNG so every visit (and every screenshot) sees the
// same ocean.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The seabed rolls in long swells, with a deep trench in the east.
export function seabedY(x) {
  const swell =
    Math.sin(x * 0.0016) * 130 +
    Math.sin(x * 0.0042 + 1.7) * 62 +
    Math.sin(x * 0.011 + 0.4) * 22;
  const trench = x > 4300 ? Math.min(420, (x - 4300) * 0.42) : 0;
  const shelf = x < 500 ? (500 - x) * 0.35 : 0;
  return 2050 + swell + trench - shelf;
}

// Seven landmarks strung west to east along the song-route. Five of them
// guard a sleeping leviathan that only a three-note song can wake.
export const LANDMARKS = [
  { id: 'cathedral', name: 'The Drowned Cathedral', x: 760, y: 1330, hue: 199, icon: 'tower' },
  { id: 'whalefall', name: 'Whalefall Garden', x: 1620, y: 1760, hue: 150, icon: 'ribs' },
  { id: 'jellybloom', name: 'Moon Jelly Bloom', x: 2440, y: 980, hue: 322, icon: 'jelly' },
  { id: 'vents', name: 'Ember Chimneys', x: 3260, y: 1880, hue: 24, icon: 'vent' },
  { id: 'throne', name: 'The Coral Throne', x: 4060, y: 1420, hue: 276, icon: 'throne' },
  { id: 'titan', name: 'The Sleeping Titan', x: 4860, y: 1960, hue: 187, icon: 'eye' },
  { id: 'bright', name: 'The Bright Above', x: 5480, y: 560, hue: 46, icon: 'sun' },
];

// The five leviathans and the song each one dreams in. Notes are 0,1,2 =
// the three song keys (1 / 2 / 3). Waking one opens a warm current.
export const LEVIATHANS = [
  { name: 'Vesper, the Bell-Whale', landmark: 'cathedral', x: 980, y: 1180, song: [0, 1, 2], hue: 199, scale: 1.0 },
  { name: 'Ossuary, Mother of Ribs', landmark: 'whalefall', x: 1840, y: 1620, song: [2, 1, 0], hue: 150, scale: 1.15 },
  { name: 'Lunaria, the Moon Mother', landmark: 'jellybloom', x: 2620, y: 860, song: [1, 2, 1], hue: 322, scale: 0.95 },
  { name: 'Cinderjaw, the Ember Eel', landmark: 'vents', x: 3440, y: 1720, song: [0, 0, 2], hue: 24, scale: 1.05 },
  { name: 'The Titan, First Singer', landmark: 'titan', x: 4920, y: 1830, song: [2, 0, 1], hue: 187, scale: 1.7 },
];

export const NOTE_NAMES = ['DO', 'MI', 'SOL'];
export const NOTE_COLORS = ['#ffd166', '#4be1c3', '#ff7ac6'];

// The golden song-route: a chain of waypoints the HUD threads through the
// world so the next objective is always readable at a glance.
export const ROUTE = [
  { x: 360, y: 1080 }, { x: 760, y: 1180 }, { x: 980, y: 1180 },
  { x: 1400, y: 1420 }, { x: 1840, y: 1620 }, { x: 2240, y: 1180 },
  { x: 2620, y: 860 }, { x: 3020, y: 1300 }, { x: 3440, y: 1720 },
  { x: 3860, y: 1400 }, { x: 4060, y: 1420 }, { x: 4520, y: 1700 },
  { x: 4920, y: 1830 }, { x: 5280, y: 1100 }, { x: 5480, y: 560 },
];

// Warm currents that push the swimmer once their leviathan wakes; before
// that they sleep as faint ribbons.
export const CURRENTS = LEVIATHANS.map((lev, i) => ({
  x: lev.x + 120, y: lev.y - 60, r: 620, angle: -0.32, power: 210, gate: i,
}));

// Scattered set dressing, generated once from the seed.
export function buildScenery() {
  const rng = makeRng(20261225);
  const coral = [];
  for (let i = 0; i < 340; i++) {
    const x = 60 + rng() * (WORLD.w - 120);
    coral.push({
      x, y: seabedY(x), s: 0.5 + rng() * 1.5,
      hue: [322, 276, 24, 150, 199, 46][Math.floor(rng() * 6)],
      kind: Math.floor(rng() * 4), phase: rng() * 6.28,
    });
  }
  const kelp = [];
  for (let i = 0; i < 130; i++) {
    const x = 80 + rng() * (WORLD.w - 160);
    kelp.push({ x, y: seabedY(x), h: 180 + rng() * 340, phase: rng() * 6.28, hue: 140 + rng() * 50 });
  }
  const rocks = [];
  for (let i = 0; i < 90; i++) {
    const x = 40 + rng() * (WORLD.w - 80);
    rocks.push({ x, y: seabedY(x), s: 0.6 + rng() * 2.2, seed: rng() * 10 });
  }
  const arches = [];
  for (let i = 0; i < 9; i++) {
    const x = 520 + i * 610 + rng() * 180;
    arches.push({ x, y: seabedY(x), w: 260 + rng() * 200, h: 300 + rng() * 260 });
  }
  const plankton = [];
  for (let i = 0; i < 420; i++) {
    plankton.push({
      x: rng() * WORLD.w, y: 160 + rng() * 2100,
      r: 0.8 + rng() * 2.2, phase: rng() * 6.28,
      hue: [190, 160, 320, 45][Math.floor(rng() * 4)],
    });
  }
  return { coral, kelp, rocks, arches, plankton };
}

// Eighteen lumen motes drift along the route; gathering them feeds the
// diver's breath and lights the song-stones.
export function buildMotes() {
  const rng = makeRng(777);
  const motes = [];
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const seg = Math.min(ROUTE.length - 2, Math.floor(t * (ROUTE.length - 1)));
    const a = ROUTE[seg], b = ROUTE[seg + 1];
    const f = t * (ROUTE.length - 1) - seg;
    motes.push({
      x: a.x + (b.x - a.x) * f + (rng() - 0.5) * 260,
      y: a.y + (b.y - a.y) * f + (rng() - 0.5) * 260,
      taken: false, phase: rng() * 6.28,
    });
  }
  return motes;
}

// Six song-stones: optional shrines that chime when a sonar pulse finds them.
export const SONG_STONES = [
  { x: 520, y: 1560 }, { x: 1380, y: 980 }, { x: 2180, y: 1700 },
  { x: 2980, y: 760 }, { x: 3760, y: 1860 }, { x: 4620, y: 1180 },
].map((s, i) => ({ ...s, lit: false, hue: [199, 150, 322, 24, 276, 187][i] }));

// Ambient life: turtles, squid and one very patient anglerfish.
export function buildCreatures() {
  const rng = makeRng(4242);
  const turtles = [];
  for (let i = 0; i < 7; i++) {
    turtles.push({
      x: 400 + rng() * 5000, y: 500 + rng() * 1100,
      dir: rng() > 0.5 ? 1 : -1, speed: 22 + rng() * 26,
      s: 0.7 + rng() * 0.8, phase: rng() * 6.28,
    });
  }
  const squid = [];
  for (let i = 0; i < 9; i++) {
    squid.push({
      x: 300 + rng() * 5200, y: 700 + rng() * 1300,
      phase: rng() * 6.28, s: 0.6 + rng() * 0.9,
      hue: [276, 322, 199][Math.floor(rng() * 3)],
    });
  }
  const jellies = [];
  for (let i = 0; i < 26; i++) {
    const nearBloom = i < 14;
    jellies.push({
      x: nearBloom ? 2150 + rng() * 700 : 300 + rng() * 5200,
      y: nearBloom ? 520 + rng() * 900 : 500 + rng() * 1400,
      s: 0.6 + rng() * 1.1, phase: rng() * 6.28,
      hue: [322, 276, 199][Math.floor(rng() * 3)],
    });
  }
  return { turtles, squid, jellies };
}

// Depth tint: the water darkens and shifts hue the deeper you dive.
export function depthTint(y) {
  const t = Math.max(0, Math.min(1, (y - 200) / 2100));
  return {
    top: `rgb(${4 + t * 2},${38 - t * 26},${72 - t * 44})`,
    bottom: `rgb(${2},${16 - t * 10},${38 - t * 24})`,
    dark: t,
  };
}
