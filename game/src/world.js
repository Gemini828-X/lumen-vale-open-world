// world.js — the drowned open world of Leviathan Choir, round-3 expansion:
// three regions (Sunlit Shallows, Ember Abyss, Frozen Crown), fifteen
// landmarks, eight sleeping leviathans, three rideable mounts, side quests,
// collectibles and ambient life. Pure data + seeded generation; no canvas.

export const WORLD = { w: 9800, h: 3000, surface: 120 };

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const REGIONS = [
  { id: 'shallows', name: 'I · The Sunlit Shallows', x0: 0, x1: 3300, hue: 190,
    blurb: 'Coral gardens and the drowned kingdom' },
  { id: 'abyss', name: 'II · The Ember Abyss', x0: 3300, x1: 6600, hue: 24,
    blurb: 'Black smokers, forges and the trench of the Titan' },
  { id: 'frozen', name: 'III · The Frozen Crown', x0: 6600, x1: 9800, hue: 205,
    blurb: 'Aurora ice, crystal caverns and the last light' },
];
export function regionAt(x) {
  return REGIONS.find((r) => x >= r.x0 && x < r.x1) || REGIONS[2];
}

export function seabedY(x) {
  const swell =
    Math.sin(x * 0.0016) * 130 +
    Math.sin(x * 0.0042 + 1.7) * 62 +
    Math.sin(x * 0.011 + 0.4) * 22;
  const trench = x > 4300 && x < 6600 ? Math.min(430, (x - 4300) * 0.4) : 0;
  const rise = x >= 6600 ? Math.min(520, (x - 6600) * 0.22) : 0;
  const shelf = x < 500 ? (500 - x) * 0.35 : 0;
  return 2250 + swell + trench - rise - shelf;
}

export const LANDMARKS = [
  { id: 'cathedral', name: 'The Drowned Cathedral', x: 760, y: 1500, hue: 199, icon: 'tower', region: 'shallows' },
  { id: 'library', name: 'The Sunken Library', x: 1340, y: 1720, hue: 46, icon: 'book', region: 'shallows' },
  { id: 'whalefall', name: 'Whalefall Garden', x: 1980, y: 1880, hue: 150, icon: 'ribs', region: 'shallows' },
  { id: 'pearlgate', name: 'The Pearl Gate', x: 2520, y: 1240, hue: 322, icon: 'pearl', region: 'shallows' },
  { id: 'jellybloom', name: 'Moon Jelly Bloom', x: 3080, y: 1020, hue: 322, icon: 'jelly', region: 'shallows' },
  { id: 'vents', name: 'Ember Chimneys', x: 3740, y: 1980, hue: 24, icon: 'vent', region: 'abyss' },
  { id: 'forge', name: 'The Obsidian Forge', x: 4460, y: 1760, hue: 12, icon: 'forge', region: 'abyss' },
  { id: 'throne', name: 'The Coral Throne', x: 5080, y: 1520, hue: 276, icon: 'throne', region: 'abyss' },
  { id: 'graveyard', name: 'Leviathan Graveyard', x: 5620, y: 2040, hue: 170, icon: 'bone', region: 'abyss' },
  { id: 'titan', name: 'The Sleeping Titan', x: 6180, y: 2100, hue: 187, icon: 'eye', region: 'abyss' },
  { id: 'icegate', name: 'Aurora Ice Gate', x: 6880, y: 900, hue: 160, icon: 'aurora', region: 'frozen' },
  { id: 'lighthouse', name: 'The Frozen Lighthouse', x: 7580, y: 1560, hue: 205, icon: 'light', region: 'frozen' },
  { id: 'crystal', name: 'Crystal Trench', x: 8280, y: 1900, hue: 265, icon: 'crystal', region: 'frozen' },
  { id: 'crown', name: 'Crown of Ice', x: 8960, y: 1240, hue: 195, icon: 'crown', region: 'frozen' },
  { id: 'bright', name: 'The Bright Above', x: 9500, y: 560, hue: 46, icon: 'sun', region: 'frozen' },
];

export const LEVIATHANS = [
  { name: 'Vesper, the Bell-Whale', landmark: 'cathedral', x: 1000, y: 1300, song: [0, 1, 2], hue: 199, scale: 1.0 },
  { name: 'Ossuary, Mother of Ribs', landmark: 'whalefall', x: 2200, y: 1720, song: [2, 1, 0], hue: 150, scale: 1.15 },
  { name: 'Lunaria, the Moon Mother', landmark: 'jellybloom', x: 3280, y: 900, song: [1, 2, 1], hue: 322, scale: 0.95 },
  { name: 'Cinderjaw, the Ember Eel', landmark: 'vents', x: 3940, y: 1820, song: [0, 0, 2, 1], hue: 24, scale: 1.05 },
  { name: 'Regalia, Queen of Coral', landmark: 'throne', x: 5240, y: 1400, song: [2, 2, 1, 0], hue: 276, scale: 1.2 },
  { name: 'The Titan, First Singer', landmark: 'titan', x: 6240, y: 1940, song: [2, 0, 1, 2], hue: 187, scale: 1.7 },
  { name: 'Halcyon, Keeper of the Light', landmark: 'lighthouse', x: 7760, y: 1420, song: [1, 0, 2, 1, 2], hue: 205, scale: 1.25 },
  { name: 'Aurora, the Ice Serpent', landmark: 'crown', x: 9080, y: 1120, song: [2, 1, 2, 0, 1], hue: 160, scale: 1.45 },
];

export const NOTE_NAMES = ['DO', 'MI', 'SOL'];
export const NOTE_COLORS = ['#ffd166', '#4be1c3', '#ff7ac6'];

export const ROUTE = [
  { x: 360, y: 1180 }, { x: 760, y: 1300 }, { x: 1000, y: 1300 },
  { x: 1340, y: 1560 }, { x: 1980, y: 1720 }, { x: 2200, y: 1720 },
  { x: 2520, y: 1240 }, { x: 3080, y: 980 }, { x: 3280, y: 900 },
  { x: 3740, y: 1820 }, { x: 3940, y: 1820 }, { x: 4460, y: 1620 },
  { x: 5080, y: 1420 }, { x: 5240, y: 1400 }, { x: 5620, y: 1880 },
  { x: 6240, y: 1940 }, { x: 6620, y: 1280 }, { x: 6880, y: 900 },
  { x: 7580, y: 1420 }, { x: 7760, y: 1420 }, { x: 8280, y: 1740 },
  { x: 8960, y: 1140 }, { x: 9080, y: 1120 }, { x: 9500, y: 560 },
];

export const CURRENTS = LEVIATHANS.map((lev, i) => ({
  x: lev.x + 140, y: lev.y - 60, r: 640, angle: -0.3, power: 220, gate: i,
}));

// Three mounts, different handling. Q calls the next mount, E mounts.
// Nila's tusk breaks ice gates; Boro restores breath; Aria glides fastest.
export const MOUNTS = [
  { id: 'aria', name: 'Aria', species: 'star-spotted manta', x: 300, y: 1260,
    thrust: 400, surge: 600, drag: 0.5, breathCost: 0.11, rideLift: 58, hue: 199 },
  { id: 'boro', name: 'Boro', species: 'ancient sea turtle', x: 1420, y: 1500,
    thrust: 300, surge: 420, drag: 0.72, breathCost: 0.05, rideLift: 66, hue: 150 },
  { id: 'nila', name: 'Nila', species: 'aurora narwhal', x: 6680, y: 1080,
    thrust: 440, surge: 760, drag: 0.42, breathCost: 0.15, rideLift: 44, hue: 205 },
];

export const ICE_GATES = [
  { x: 6620, top: 240, bottom: 2380, broken: false },
  { x: 7340, top: 240, bottom: 2240, broken: false },
  { x: 8060, top: 240, bottom: 2120, broken: false },
];

export const SIDE_QUESTS = [
  { id: 'escort', name: 'Escort the turtle calf home', kind: 'escort', goal: 1 },
  { id: 'rings', name: 'Thread the Pearl Gate rings', kind: 'race', goal: 10 },
  { id: 'pearls', name: 'Gather the lost pearls', kind: 'collect', goal: 14 },
  { id: 'stones', name: 'Light every song-stone', kind: 'puzzle', goal: 12 },
  { id: 'shark', name: 'Sing the reef sharks away', kind: 'repel', goal: 3 },
];

export const RACE_RINGS = [
  [1560, 1080], [1820, 880], [2080, 1120], [2300, 860], [2520, 1080],
  [2740, 820], [2960, 1060], [3180, 760], [3400, 1020], [3620, 820],
].map(([x, y], i) => ({ x, y, r: 86, hit: false, index: i }));

export const NPCS = [
  { id: 'librarian', name: 'Maren, the Librarian', x: 1340, y: 1520, hue: 46,
    lines: ['Every drowned book still hums its first page.',
      'Sing the stones in the order the chart remembers.',
      'Boro the turtle naps by my shelves — he loves company.'] },
  { id: 'smith', name: 'Karg, Forge-Smith', x: 4460, y: 1560, hue: 24,
    lines: ['The forge never cooled. Neither did I.',
      'Cinderjaw stole my best hammer. Sing him awake and ask.',
      'Mind the vents — they erupt when the deep breathes.'] },
  { id: 'keeper', name: 'Siv, Lighthouse Keeper', x: 7580, y: 1340, hue: 205,
    lines: ['I keep the light for ships that sank a century ago.',
      'Only Nila\'s tusk breaks the ice gates, diver.',
      'Aurora sleeps under the Crown. Her song is five notes long.'] },
  { id: 'calf', name: 'Pip, the Turtle Calf', x: 1660, y: 1420, hue: 150,
    lines: ['I lost Mama somewhere past the Pearl Gate…',
      'Swim slow and I will follow your light!'] },
];

export function buildScenery() {
  const rng = makeRng(20261226);
  const coral = [];
  for (let i = 0; i < 560; i++) {
    const x = 60 + rng() * (WORLD.w - 120);
    const region = regionAt(x).id;
    coral.push({
      x, y: seabedY(x), s: 0.5 + rng() * 1.5,
      hue: region === 'frozen' ? [195, 205, 265, 160][Math.floor(rng() * 4)]
        : region === 'abyss' ? [24, 12, 276, 46][Math.floor(rng() * 4)]
        : [322, 276, 24, 150, 199, 46][Math.floor(rng() * 6)],
      kind: Math.floor(rng() * 4), phase: rng() * 6.28,
    });
  }
  const kelp = [];
  for (let i = 0; i < 200; i++) {
    const x = 80 + rng() * 6200;
    kelp.push({ x, y: seabedY(x), h: 180 + rng() * 340, phase: rng() * 6.28, hue: 140 + rng() * 50 });
  }
  const rocks = [];
  for (let i = 0; i < 150; i++) {
    const x = 40 + rng() * (WORLD.w - 80);
    rocks.push({ x, y: seabedY(x), s: 0.6 + rng() * 2.2, seed: rng() * 10 });
  }
  const arches = [];
  for (let i = 0; i < 15; i++) {
    const x = 520 + i * 640 + rng() * 200;
    arches.push({ x, y: seabedY(x), w: 260 + rng() * 220, h: 300 + rng() * 280 });
  }
  const plankton = [];
  for (let i = 0; i < 700; i++) {
    plankton.push({
      x: rng() * WORLD.w, y: 160 + rng() * 2500,
      r: 0.8 + rng() * 2.2, phase: rng() * 6.28,
      hue: [190, 160, 320, 45][Math.floor(rng() * 4)],
    });
  }
  const icicles = [];
  for (let i = 0; i < 130; i++) {
    icicles.push({ x: 6560 + rng() * 3200, len: 90 + rng() * 300, w: 16 + rng() * 34, phase: rng() * 6.28 });
  }
  const crystals = [];
  for (let i = 0; i < 90; i++) {
    const x = 7800 + rng() * 1900;
    crystals.push({ x, y: seabedY(x), s: 0.6 + rng() * 1.6, hue: [265, 205, 160, 322][Math.floor(rng() * 4)], phase: rng() * 6.28 });
  }
  return { coral, kelp, rocks, arches, plankton, icicles, crystals };
}

export function buildMotes() {
  const rng = makeRng(777);
  const motes = [];
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const seg = Math.min(ROUTE.length - 2, Math.floor(t * (ROUTE.length - 1)));
    const a = ROUTE[seg], b = ROUTE[seg + 1];
    const f = t * (ROUTE.length - 1) - seg;
    motes.push({
      x: a.x + (b.x - a.x) * f + (rng() - 0.5) * 300,
      y: a.y + (b.y - a.y) * f + (rng() - 0.5) * 300,
      taken: false, phase: rng() * 6.28,
    });
  }
  return motes;
}

export const SONG_STONES = [
  { x: 520, y: 1760 }, { x: 1180, y: 1080 }, { x: 1760, y: 1960 },
  { x: 2340, y: 900 }, { x: 2920, y: 1860 }, { x: 3560, y: 980 },
  { x: 4220, y: 1980 }, { x: 4860, y: 1180 }, { x: 5480, y: 2120 },
  { x: 5980, y: 1320 }, { x: 7120, y: 1760 }, { x: 8620, y: 1500 },
].map((s, i) => ({ ...s, lit: false, hue: [199, 150, 322, 24, 276, 187, 205, 160][i % 8] }));

export function buildPearls() {
  const rng = makeRng(31337);
  const spots = [
    [640, 1960], [1520, 2040], [2140, 760], [2680, 1760], [3220, 1960],
    [3860, 1160], [4580, 2080], [5200, 1960], [5760, 1240], [6360, 1480],
    [7000, 1960], [7720, 1960], [8420, 1180], [9220, 1720],
  ];
  return spots.map(([x, y]) => ({ x, y, taken: false, phase: rng() * 6.28 }));
}

export function buildCreatures() {
  const rng = makeRng(4242);
  const turtles = [];
  for (let i = 0; i < 11; i++) {
    turtles.push({
      x: 400 + rng() * 8800, y: 500 + rng() * 1200,
      dir: rng() > 0.5 ? 1 : -1, speed: 22 + rng() * 26,
      s: 0.7 + rng() * 0.8, phase: rng() * 6.28,
    });
  }
  const squid = [];
  for (let i = 0; i < 14; i++) {
    squid.push({
      x: 300 + rng() * 9000, y: 700 + rng() * 1400,
      phase: rng() * 6.28, s: 0.6 + rng() * 0.9,
      hue: [276, 322, 199][Math.floor(rng() * 3)],
    });
  }
  const jellies = [];
  for (let i = 0; i < 40; i++) {
    const nearBloom = i < 18;
    jellies.push({
      x: nearBloom ? 2720 + rng() * 800 : 300 + rng() * 9000,
      y: nearBloom ? 520 + rng() * 1000 : 500 + rng() * 1500,
      s: 0.6 + rng() * 1.1, phase: rng() * 6.28,
      hue: [322, 276, 199][Math.floor(rng() * 3)],
    });
  }
  const sharks = [
    { x: 4100, y: 1400, home: 4100, dir: 1, phase: 0, flee: 0, repelled: false },
    { x: 5400, y: 1600, home: 5400, dir: -1, phase: 2.1, flee: 0, repelled: false },
    { x: 8000, y: 1300, home: 8000, dir: 1, phase: 4.2, flee: 0, repelled: false },
  ];
  return { turtles, squid, jellies, sharks };
}

export function depthTint(y, x = 0) {
  const t = Math.max(0, Math.min(1, (y - 200) / 2400));
  const region = regionAt(x).id;
  if (region === 'frozen') {
    return {
      top: `rgb(${10 + t * 2},${52 - t * 30},${92 - t * 48})`,
      bottom: `rgb(${4},${26 - t * 14},${54 - t * 28})`,
      dark: t * 0.8,
    };
  }
  if (region === 'abyss') {
    return {
      top: `rgb(${8 + t * 6},${30 - t * 18},${58 - t * 36})`,
      bottom: `rgb(${6},${12 - t * 6},${30 - t * 18})`,
      dark: Math.min(1, t * 1.15),
    };
  }
  return {
    top: `rgb(${4 + t * 2},${44 - t * 28},${80 - t * 46})`,
    bottom: `rgb(${2},${18 - t * 10},${42 - t * 26})`,
    dark: t,
  };
}
