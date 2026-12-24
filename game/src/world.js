// Lumen Vale world data: geography, landmarks, roads, quests and generation.
export const W = 5200, H = 3800;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LANDMARKS = [
  { id: 'village',    name: 'Clocktower Village', x: 2600, y: 1950, icon: '⌂', color: '#ffd98a' },
  { id: 'elderglow',  name: 'Elderglow Tree',     x: 1450, y: 1550, icon: '✿', color: '#9fe8a8' },
  { id: 'crystal',    name: 'Crystal Cave',       x: 780,  y: 720,  icon: '◆', color: '#b7a6ff' },
  { id: 'observatory',name: 'Starpeak Observatory', x: 3950, y: 620, icon: '★', color: '#a8d8ff' },
  { id: 'windmill',   name: 'Windmill Fields',    x: 3550, y: 2150, icon: '✦', color: '#ffe3a3' },
  { id: 'lighthouse', name: 'Lumen Lighthouse',   x: 2050, y: 2900, icon: '☀', color: '#ffb3a0' },
  { id: 'harbor',     name: 'Harbor Dock',        x: 3150, y: 2960, icon: '⚓', color: '#8ad8e8' },
  { id: 'oasis',      name: 'Dune Oasis',         x: 4650, y: 2320, icon: '☾', color: '#ffd27a' },
];
export const lm = id => LANDMARKS.find(l => l.id === id);

export const ROADS = [
  [[2600,1980],[2130,1760],[1900,1650],[1450,1580],[1100,1200],[800,780]],
  [[2600,1900],[3000,1500],[3450,1050],[3920,700]],
  [[2650,2000],[3100,2080],[3550,2180],[4100,2250],[4620,2320]],
  [[2600,2050],[2750,2450],[3000,2800],[3150,2940]],
  [[3150,2940],[2650,2870],[2080,2920]],
  [[1450,1620],[1600,2250],[1850,2700],[2030,2900]],
  [[3550,2200],[3500,2600],[3250,2900]],
];
export const RIVER = [[2050,120],[1930,480],[2015,850],[1955,1250],[2065,1550],[2120,1760],[2045,2120],[2145,2520],[2290,2950]];
export const LAKE = { x: 2650, y: 3320, rx: 980, ry: 440 };
export const BRIDGE = { x: 1975, y: 1710, w: 300, h: 100 };
export const DOCK = { x: 3040, y: 2860, w: 230, h: 260 };

export const QUESTS = [
  { from: 'village', to: 'lighthouse', item: 'a parcel of lamp oil', reward: 60,
    text: 'Deliver lamp oil to the Lumen Lighthouse keeper.' },
  { from: 'lighthouse', to: 'harbor', item: 'a crate of signal flares', reward: 55,
    text: 'Carry signal flares east along the shore to Harbor Dock.' },
  { from: 'harbor', to: 'windmill', item: 'a sack of golden grain', reward: 70,
    text: 'Take golden grain north to the Windmill Fields.' },
  { from: 'windmill', to: 'observatory', item: 'a polished telescope lens', reward: 110,
    text: 'Climb to Starpeak Observatory with a new telescope lens.' },
  { from: 'observatory', to: 'crystal', item: 'a star chart in a brass tube', reward: 130,
    text: 'Cross the vale to the Crystal Cave with the star chart.' },
  { from: 'crystal', to: 'elderglow', item: 'a vial of crystal dew', reward: 150,
    text: 'Bring crystal dew to the Elderglow Tree to end the festival run.' },
];

export const SHARD_SPOTS = [
  [2600,1500],[1750,1150],[950,1050],[3300,900],[4300,900],[4650,2050],
  [4200,2750],[3400,3200],[1800,3200],[1150,2450],[700,1900],[2900,2250],
];
export const BEACON_SPOTS = [
  [2420,1620],[1620,1400],[3780,780],[2220,2800],[4480,2120],
];

export const NPC_DEFS = [
  { name: 'Mira',  home: [2480,2070], color: '#e86a92', lines: ['The clocktower chimes at dawn!', 'Have you seen the Elderglow bloom?', 'Fresh bread at the plaza today!'] },
  { name: 'Old Bram', home: [2720,1880], color: '#7a9e7e', lines: ['Mind the river bridge, courier.', 'Star shards hum when you are near.', 'I lit a beacon once, long ago.'] },
  { name: 'Pip',   home: [2550,2150], color: '#f2b04a', lines: ['Race you to the windmill!', 'Your Vale Runner is so fast!', 'I counted twelve star shards!'] },
  { name: 'Sera',  home: [2120,2820], color: '#5aa7d6', lines: ['The lighthouse beam guides us home.', 'Gulls stole my sandwich again.', 'Dusk on the lake is pure gold.'] },
  { name: 'Tomas', home: [3480,2280], color: '#b08968', lines: ['Wind is perfect for milling today.', 'Grain sacks are heavy, take the car!', 'Fields turn gold by midsummer.'] },
  { name: 'Nova',  home: [3860,740],  color: '#9b8cf2', lines: ['The aurora dances over Starpeak.', 'Bring me a lens and I will show you Saturn.', 'Cold air, clear stars. Perfect.'] },
  { name: 'Wren',  home: [1520,1680], color: '#66c2a5', lines: ['The Elderglow remembers everything.', 'Fireflies gather under the old tree.', 'Walk softly in the pinewood.'] },
];

export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(px, py, ax + t * dx, ay + t * dy);
}
export function distToPolyline(px, py, line) {
  let d = 1e9;
  for (let i = 0; i < line.length - 1; i++)
    d = Math.min(d, distToSeg(px, py, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]));
  return d;
}
export const onRoad = (x, y) => ROADS.some(r => distToPolyline(x, y, r) < 58);
const inRect = (x, y, r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;

export function inWater(x, y) {
  if (inRect(x, y, BRIDGE) || inRect(x, y, DOCK)) return false;
  const e = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (e < 0.96) return true;
  return distToPolyline(x, y, RIVER) < 52;
}
export function biomeAt(x, y) {
  if (y < 900 - Math.sin(x / 700) * 120) return 'snow';
  if (x > 4080 + Math.sin(y / 500) * 140 + Math.max(0, 1300 - y) * 0.38) return 'dune';
  if (x < 1850 && y > 850 && y < 2750) return 'forest';
  if (x < 1500 && y <= 900) return 'pine';
  return 'meadow';
}

// ---- entity generation (seeded, stable between runs) ----
export function generate() {
  const rnd = mulberry(20261224);
  const trees = [], rocks = [], flowers = [], houses = [], lamps = [], cacti = [], crystals = [];
  const clearOf = (x, y, r) =>
    !onRoad(x, y) && !inWater(x, y) &&
    LANDMARKS.every(l => dist(x, y, l.x, l.y) > r) &&
    dist(x, y, 2600, 1980) > 480;

  for (let i = 0; i < 2600 && trees.length < 850; i++) {
    const x = 80 + rnd() * (W - 160), y = 80 + rnd() * (H - 160);
    const b = biomeAt(x, y);
    const density = b === 'forest' ? 0.92 : b === 'pine' ? 0.8 : b === 'meadow' ? 0.3 : b === 'snow' ? 0.22 : 0.02;
    if (rnd() > density || !clearOf(x, y, 130)) continue;
    if (trees.some(t => dist(x, y, t.x, t.y) < 62)) continue;
    trees.push({ x, y, s: 0.75 + rnd() * 0.7, kind: (b === 'forest' || b === 'pine' || b === 'snow') && rnd() < 0.75 ? 'pine' : 'round', hue: rnd(), snow: b === 'snow' });
  }
  for (let i = 0; i < 300; i++) {
    const x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 120);
    if (onRoad(x, y) || inWater(x, y)) continue;
    rocks.push({ x, y, s: 0.35 + rnd() * 0.85, rot: rnd() * 6.28, snow: biomeAt(x, y) === 'snow' });
  }
  for (let i = 0; i < 900; i++) {
    const x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 120);
    const b = biomeAt(x, y);
    if (b === 'snow' || b === 'dune' || onRoad(x, y) || inWater(x, y)) continue;
    flowers.push({ x, y, c: ['#ff8fab', '#ffd166', '#c8b6ff', '#ffffff', '#ff9770'][i % 5], s: 0.7 + rnd() * 0.8 });
  }
  for (let i = 0; i < 160; i++) {
    const x = 4450 + rnd() * 650, y = 300 + rnd() * 3200;
    if (biomeAt(x, y) !== 'dune' || onRoad(x, y)) continue;
    cacti.push({ x, y, s: 0.7 + rnd() * 0.8 });
  }
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 6.28, r = 90 + rnd() * 260;
    crystals.push({ x: 780 + Math.cos(a) * r, y: 760 + Math.sin(a) * r * 0.7, s: 0.5 + rnd() * 1.2, hue: rnd() });
  }
  // village houses in two rings around the plaza
  const wallCols = ['#f6e3c5', '#f9dcc4', '#e8f0d8', '#fde2e4', '#dbe7f3', '#fff3d6'];
  const roofCols = ['#c8553d', '#8a5a44', '#588157', '#bc6c25', '#7f5539', '#9d4edd'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.19;
    const r = i % 2 ? 395 : 300;
    const x = 2600 + Math.cos(a) * r, y = 1980 + Math.sin(a) * r * 0.82;
    if (onRoad(x, y)) continue;
    houses.push({ x, y, w: 92 + rnd() * 34, h: 72 + rnd() * 22, wall: wallCols[i % 6], roof: roofCols[i % 6], flip: rnd() < 0.5 });
  }
  houses.push({ x: 3200, y: 2820, w: 110, h: 80, wall: '#dbe7f3', roof: '#38618c', flip: false }); // harbor house
  houses.push({ x: 4620, y: 2480, w: 96, h: 74, wall: '#f6e3c5', roof: '#bc6c25', flip: true });  // oasis hut
  // lamps along every road
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = dist(ax, ay, bx, by), steps = Math.floor(len / 330);
      for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        lamps.push({ x: ax + (bx - ax) * t + 44, y: ay + (by - ay) * t - 30 });
      }
    }
  }
  return { trees, rocks, flowers, houses, lamps, cacti, crystals };
}

// ---- ground: pre-rendered once at half scale, drawn scaled up ----
export function renderGround() {
  const S = 0.5;
  const c = document.createElement('canvas');
  c.width = W * S; c.height = H * S;
  const g = c.getContext('2d');
  g.scale(S, S);
  const rnd = mulberry(777);

  const base = g.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, '#7fb069'); base.addColorStop(0.45, '#8fbf6f');
  base.addColorStop(0.75, '#a7c957'); base.addColorStop(1, '#90b85c');
  g.fillStyle = base; g.fillRect(0, 0, W, H);

  // painterly meadow patches
  for (let i = 0; i < 700; i++) {
    const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 220;
    g.fillStyle = ['rgba(255,255,190,0.05)', 'rgba(40,90,40,0.06)', 'rgba(190,230,140,0.07)'][i % 3];
    g.beginPath(); g.ellipse(x, y, r, r * 0.55, rnd() * 3, 0, 7); g.fill();
  }
  // forest floor (west)
  let grad = g.createRadialGradient(950, 1750, 200, 950, 1750, 1250);
  grad.addColorStop(0, 'rgba(38,84,52,0.85)'); grad.addColorStop(1, 'rgba(38,84,52,0)');
  g.fillStyle = grad; g.fillRect(0, 400, 2300, 2800);
  // snow north with a wavy treeline
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0);
  for (let x = W; x >= 0; x -= 130) g.lineTo(x, 900 - Math.sin(x / 700) * 120 + (rnd() - 0.5) * 70);
  g.closePath();
  grad = g.createLinearGradient(0, 0, 0, 1050);
  grad.addColorStop(0, '#f4f8ff'); grad.addColorStop(0.8, '#dfeaf5'); grad.addColorStop(1, 'rgba(223,234,245,0)');
  g.fillStyle = grad; g.fill();
  // mountain shading
  for (let i = 0; i < 26; i++) {
    const x = 250 + rnd() * 4800, y = 90 + rnd() * 480, r = 130 + rnd() * 230;
    g.fillStyle = 'rgba(160,185,215,0.35)';
    g.beginPath(); g.moveTo(x - r, y + r * 0.62); g.lineTo(x, y - r * 0.75); g.lineTo(x + r, y + r * 0.62); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.moveTo(x - r * 0.3, y - r * 0.28); g.lineTo(x, y - r * 0.75); g.lineTo(x + r * 0.3, y - r * 0.28);
    g.lineTo(x + r * 0.12, y - r * 0.42); g.lineTo(x, y - r * 0.3); g.lineTo(x - r * 0.14, y - r * 0.44); g.closePath(); g.fill();
  }
  // dunes east
  g.beginPath(); g.moveTo(W, 0); g.lineTo(W, H);
  for (let y = H; y >= 0; y -= 140) g.lineTo(4080 + Math.sin(y / 500) * 140 + Math.max(0, 1300 - y) * 0.38 + (rnd() - 0.5) * 60, y);
  g.closePath();
  grad = g.createLinearGradient(4000, 0, W, 0);
  grad.addColorStop(0, 'rgba(238,205,140,0)'); grad.addColorStop(0.35, '#eed094'); grad.addColorStop(1, '#e3b96e');
  g.fillStyle = grad; g.fill();
  g.strokeStyle = 'rgba(190,140,70,0.35)'; g.lineWidth = 7;
  for (let i = 0; i < 42; i++) {
    const x = 4250 + rnd() * 820, y = rnd() * H;
    g.beginPath(); g.arc(x, y, 70 + rnd() * 130, 0.3, 2.4); g.stroke();
  }
  // crop fields near the windmill
  const fieldCols = ['#e9c46a', '#a7c957', '#dda15e', '#90be6d', '#f4d58d', '#7fb069'];
  for (let i = 0; i < 6; i++) {
    const x = 3220 + (i % 3) * 300, y = 2380 + Math.floor(i / 3) * 260;
    g.fillStyle = fieldCols[i]; g.globalAlpha = 0.75;
    g.beginPath(); g.roundRect(x, y, 270, 225, 26); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(90,70,30,0.18)'; g.lineWidth = 4;
    for (let s = 18; s < 225; s += 24) { g.beginPath(); g.moveTo(x + 8, y + s); g.lineTo(x + 262, y + s); g.stroke(); }
  }
  // oasis pond
  g.fillStyle = '#57b8c9';
  g.beginPath(); g.ellipse(4720, 2220, 150, 88, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.ellipse(4680, 2195, 80, 34, -0.3, 0, 7); g.fill();

  // lake + beach
  g.fillStyle = '#ecd9a8';
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx + 46, LAKE.ry + 40, 0, 0, 7); g.fill();
  grad = g.createRadialGradient(LAKE.x - 260, LAKE.y - 130, 120, LAKE.x, LAKE.y, LAKE.rx);
  grad.addColorStop(0, '#6fd3e7'); grad.addColorStop(0.6, '#3d9dbd'); grad.addColorStop(1, '#2b7ea6');
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); g.fill();
  // river
  const strokeLine = (line, width, style) => {
    g.strokeStyle = style; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(line[0][0], line[0][1]);
    for (let i = 1; i < line.length - 1; i++) {
      const mx = (line[i][0] + line[i + 1][0]) / 2, my = (line[i][1] + line[i + 1][1]) / 2;
      g.quadraticCurveTo(line[i][0], line[i][1], mx, my);
    }
    g.lineTo(line[line.length - 1][0], line[line.length - 1][1]); g.stroke();
  };
  strokeLine(RIVER, 128, '#ecd9a8');
  strokeLine(RIVER, 104, '#45a8c8');
  strokeLine(RIVER, 58, '#63c2dc');

  // roads: dark edge, warm dirt, pale centre
  for (const road of ROADS) {
    strokeLine(road, 96, 'rgba(120,90,55,0.55)');
    strokeLine(road, 78, '#d9b77c');
    strokeLine(road, 52, '#e6c98f');
  }
  // village plaza
  g.fillStyle = '#e8d3a8';
  g.beginPath(); g.ellipse(2600, 1980, 265, 215, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(150,115,70,0.5)'; g.lineWidth = 5;
  for (const r of [70, 140, 210]) { g.beginPath(); g.ellipse(2600, 1980, r * 1.22, r, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#6fc7d9';
  g.beginPath(); g.ellipse(2600, 1980, 52, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#cfd8dc';
  g.beginPath(); g.ellipse(2600, 1980, 60, 47, 0, 0, 7); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;

  // bridge deck + dock planks (drawn over water)
  g.fillStyle = '#c9b18c'; g.fillRect(BRIDGE.x, BRIDGE.y, BRIDGE.w, BRIDGE.h);
  g.fillStyle = '#b89a6e';
  for (let x = BRIDGE.x + 8; x < BRIDGE.x + BRIDGE.w - 8; x += 34) g.fillRect(x, BRIDGE.y + 7, 24, BRIDGE.h - 14);
  g.fillStyle = '#8a6d4b';
  g.fillRect(BRIDGE.x, BRIDGE.y - 7, BRIDGE.w, 11); g.fillRect(BRIDGE.x, BRIDGE.y + BRIDGE.h - 4, BRIDGE.w, 11);
  g.fillStyle = '#e8dcc4';
  for (let x = BRIDGE.x + 12; x < BRIDGE.x + BRIDGE.w - 8; x += 42) {
    g.fillRect(x, BRIDGE.y - 16, 9, 16); g.fillRect(x, BRIDGE.y + BRIDGE.h, 9, 16);
  }
  g.fillStyle = '#9a6b45'; g.fillRect(DOCK.x, DOCK.y, DOCK.w, DOCK.h);
  g.fillStyle = '#b08255';
  for (let y = DOCK.y + 6; y < DOCK.y + DOCK.h - 6; y += 26) g.fillRect(DOCK.x + 6, y, DOCK.w - 12, 18);

  // soft ground speckle
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = rnd() * H;
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,60,30,0.05)';
    g.beginPath(); g.ellipse(x, y, 8 + rnd() * 26, 5 + rnd() * 14, rnd() * 3, 0, 7); g.fill();
  }
  return c;
}
