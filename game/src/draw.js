// Procedural canvas painters for every creature and building in Lumen Vale.
const TAU = Math.PI * 2;

export function shadow(g, x, y, rx, ry = rx * 0.34) {
  g.fillStyle = 'rgba(25,40,30,0.28)';
  g.beginPath(); g.ellipse(x + rx * 0.18, y, rx, ry, 0, 0, TAU); g.fill();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function drawTree(g, t, time) {
  const s = t.s, sway = Math.sin(time * 0.9 + t.x * 0.01) * 2.2 * s;
  shadow(g, t.x, t.y, 30 * s);
  g.fillStyle = '#6b4632';
  g.fillRect(t.x - 4.5 * s, t.y - 26 * s, 9 * s, 28 * s);
  if (t.kind === 'pine') {
    const greens = ['#1e5631', '#27693c', '#2f7d46'];
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, yBase = t.y - (18 + i * 30) * s, yTop = yBase - 52 * s;
      g.fillStyle = greens[i];
      g.beginPath();
      g.moveTo(t.x - w / 2 + sway * i * 0.4, yBase);
      g.lineTo(t.x + sway * (i + 1) * 0.4, yTop);
      g.lineTo(t.x + w / 2 + sway * i * 0.4, yBase);
      g.closePath(); g.fill();
      if (t.snow) {
        g.fillStyle = 'rgba(245,250,255,0.85)';
        g.beginPath();
        g.moveTo(t.x - w * 0.2 + sway * i * 0.4, yBase - 30 * s);
        g.lineTo(t.x + sway * (i + 1) * 0.4, yTop);
        g.lineTo(t.x + w * 0.2 + sway * i * 0.4, yBase - 30 * s);
        g.closePath(); g.fill();
      }
    }
  } else {
    const cols = t.hue < 0.25 ? ['#e88ca0', '#f2a7bb', '#f7c3d0']       // blossom
      : t.hue < 0.4 ? ['#d98e4a', '#e8a95c', '#f2c078']                 // amber
      : ['#3e7d3a', '#4f9a48', '#67b45c'];
    const blobs = [[0, -62, 34], [-26, -44, 25], [26, -44, 25], [0, -40, 27]];
    blobs.forEach(([dx, dy, r], i) => {
      g.fillStyle = cols[i % 3];
      g.beginPath(); g.arc(t.x + dx * s + sway, t.y + dy * s, r * s, 0, TAU); g.fill();
    });
    g.fillStyle = 'rgba(255,255,230,0.20)';
    g.beginPath(); g.arc(t.x - 10 * s + sway, t.y - 70 * s, 15 * s, 0, TAU); g.fill();
  }
}

export function drawRock(g, r) {
  shadow(g, r.x, r.y, 24 * r.s);
  g.save(); g.translate(r.x, r.y); g.rotate(r.rot); g.scale(r.s, r.s);
  g.fillStyle = '#8d99ae';
  g.beginPath(); g.moveTo(-24, 4); g.lineTo(-14, -16); g.lineTo(4, -24); g.lineTo(22, -8); g.lineTo(24, 6); g.closePath(); g.fill();
  g.fillStyle = r.snow ? '#f2f7ff' : '#aebacd';
  g.beginPath(); g.moveTo(-14, -16); g.lineTo(4, -24); g.lineTo(16, -12); g.lineTo(-2, -8); g.closePath(); g.fill();
  g.restore();
}

export function drawCactus(g, c) {
  shadow(g, c.x, c.y, 18 * c.s);
  g.strokeStyle = '#3f7d4e'; g.lineCap = 'round';
  g.lineWidth = 15 * c.s;
  g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x, c.y - 58 * c.s); g.stroke();
  g.lineWidth = 10 * c.s;
  g.beginPath(); g.moveTo(c.x, c.y - 34 * c.s); g.lineTo(c.x - 20 * c.s, c.y - 34 * c.s); g.lineTo(c.x - 20 * c.s, c.y - 52 * c.s); g.stroke();
  g.beginPath(); g.moveTo(c.x, c.y - 24 * c.s); g.lineTo(c.x + 19 * c.s, c.y - 24 * c.s); g.lineTo(c.x + 19 * c.s, c.y - 40 * c.s); g.stroke();
  g.fillStyle = '#ff8fab';
  g.beginPath(); g.arc(c.x, c.y - 62 * c.s, 5 * c.s, 0, TAU); g.fill();
}

export function drawCrystal(g, c, time) {
  const pulse = 0.75 + Math.sin(time * 2 + c.x) * 0.25;
  shadow(g, c.x, c.y, 16 * c.s);
  const cols = ['#a78bfa', '#67e8f9', '#f0abfc'];
  g.fillStyle = cols[Math.floor(c.hue * 3) % 3];
  g.globalAlpha = 0.9;
  g.beginPath();
  g.moveTo(c.x - 11 * c.s, c.y); g.lineTo(c.x - 3 * c.s, c.y - 46 * c.s);
  g.lineTo(c.x + 7 * c.s, c.y - 30 * c.s); g.lineTo(c.x + 12 * c.s, c.y);
  g.closePath(); g.fill();
  g.globalAlpha = 1;
  g.fillStyle = `rgba(220,200,255,${0.35 * pulse})`;
  g.beginPath(); g.arc(c.x, c.y - 22 * c.s, 26 * c.s, 0, TAU); g.fill();
}

export function drawHouse(g, h, night) {
  const { x, y, w } = h, hh = h.h;
  shadow(g, x, y + 6, w * 0.62);
  g.fillStyle = h.wall; rr(g, x - w / 2, y - hh, w, hh, 5); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x - w / 2, y - 12, w, 12);
  // roof
  g.fillStyle = h.roof;
  g.beginPath();
  g.moveTo(x - w / 2 - 13, y - hh + 4); g.lineTo(x, y - hh - w * 0.42); g.lineTo(x + w / 2 + 13, y - hh + 4);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath(); g.moveTo(x - w / 2 - 13, y - hh + 4); g.lineTo(x, y - hh - w * 0.42); g.lineTo(x, y - hh + 4); g.closePath(); g.fill();
  // chimney
  g.fillStyle = '#9a8c7a'; g.fillRect(x + w * 0.24, y - hh - w * 0.34, 13, 30);
  // door + windows
  g.fillStyle = '#6b4632'; rr(g, x - 11, y - 40, 22, 40, 8); g.fill();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x + 6, y - 20, 2.6, 0, TAU); g.fill();
  for (const dx of [-w * 0.32, w * 0.32]) {
    g.fillStyle = night > 0.35 ? '#ffd98a' : '#bfe3f2';
    rr(g, x + dx - 10, y - hh + 18, 20, 22, 3); g.fill();
    g.strokeStyle = 'rgba(90,60,40,0.6)'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.moveTo(x + dx, y - hh + 18); g.lineTo(x + dx, y - hh + 40); g.stroke();
    if (night > 0.35) {
      g.fillStyle = `rgba(255,205,110,${0.22 * night})`;
      g.beginPath(); g.arc(x + dx, y - hh + 29, 30, 0, TAU); g.fill();
    }
  }
  // flower box
  g.fillStyle = '#588157'; g.fillRect(x - w / 2 + 6, y - 10, w - 12, 8);
  g.fillStyle = '#ff8fab';
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x - w / 2 + 14 + i * (w - 28) / 5, y - 11, 3.4, 0, TAU); g.fill(); }
}

export function drawClocktower(g, x, y, time, night) {
  shadow(g, x, y + 8, 74);
  g.fillStyle = '#e8dcc4'; rr(g, x - 42, y - 215, 84, 215, 6); g.fill();
  g.fillStyle = '#d9c8a6'; g.fillRect(x + 14, y - 215, 28, 215);
  g.fillStyle = '#b08968';
  for (let i = 0; i < 5; i++) g.fillRect(x - 42, y - 190 + i * 42, 84, 5);
  // arched door + windows
  g.fillStyle = '#5d4037'; rr(g, x - 17, y - 62, 34, 62, 15); g.fill();
  for (const wy of [-150, -105]) {
    g.fillStyle = night > 0.35 ? '#ffd98a' : '#a8d8ea';
    rr(g, x - 11, y + wy, 22, 32, 10); g.fill();
  }
  // clock face
  g.fillStyle = '#fff8e7'; g.beginPath(); g.arc(x, y - 178, 31, 0, TAU); g.fill();
  g.strokeStyle = '#8a5a44'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#5d4037';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    g.beginPath(); g.arc(x + Math.sin(a) * 24, y - 178 - Math.cos(a) * 24, i % 3 ? 1.8 : 3, 0, TAU); g.fill();
  }
  const mins = (time % 1) * TAU, hrs = ((time * 12) % 1) * TAU;
  g.strokeStyle = '#3e2723'; g.lineCap = 'round';
  g.lineWidth = 4.5; g.beginPath(); g.moveTo(x, y - 178); g.lineTo(x + Math.sin(hrs) * 15, y - 178 - Math.cos(hrs) * 15); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 178); g.lineTo(x + Math.sin(mins) * 23, y - 178 - Math.cos(mins) * 23); g.stroke();
  // spire
  g.fillStyle = '#38618c';
  g.beginPath(); g.moveTo(x - 52, y - 212); g.lineTo(x, y - 305); g.lineTo(x + 52, y - 212); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath(); g.moveTo(x - 52, y - 212); g.lineTo(x, y - 305); g.lineTo(x, y - 212); g.closePath(); g.fill();
  g.strokeStyle = '#8a5a44'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x, y - 305); g.lineTo(x, y - 332); g.stroke();
  g.fillStyle = '#e63946';
  const wave = Math.sin(time * 6) * 4;
  g.beginPath(); g.moveTo(x, y - 332); g.lineTo(x + 30, y - 324 + wave); g.lineTo(x, y - 314); g.closePath(); g.fill();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x, y - 307, 5, 0, TAU); g.fill();
}

export function drawLighthouse(g, x, y, time, night) {
  // rotating beam first (behind tower, over the lake)
  const a = time * 0.55;
  const beam = Math.max(0.14, night);
  for (const dir of [a, a + Math.PI]) {
    const grad = g.createLinearGradient(x, y - 185, x + Math.cos(dir) * 560, y - 185 + Math.sin(dir) * 560);
    grad.addColorStop(0, `rgba(255,240,180,${0.5 * beam})`);
    grad.addColorStop(1, 'rgba(255,240,180,0)');
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(x, y - 185);
    g.lineTo(x + Math.cos(dir - 0.09) * 560, y - 185 + Math.sin(dir - 0.09) * 560);
    g.lineTo(x + Math.cos(dir + 0.09) * 560, y - 185 + Math.sin(dir + 0.09) * 560);
    g.closePath(); g.fill();
  }
  shadow(g, x, y + 6, 56);
  // striped tapered tower
  for (let i = 0; i < 5; i++) {
    const wBot = 66 - i * 6, wTop = 66 - (i + 1) * 6, yBot = y - i * 34, yTop = yBot - 34;
    g.fillStyle = i % 2 ? '#f4f1de' : '#e63946';
    g.beginPath();
    g.moveTo(x - wBot / 2, yBot); g.lineTo(x - wTop / 2, yTop);
    g.lineTo(x + wTop / 2, yTop); g.lineTo(x + wBot / 2, yBot);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#5d4037'; rr(g, x - 11, y - 42, 22, 42, 9); g.fill();
  g.fillStyle = night > 0.3 ? '#ffd98a' : '#a8d8ea';
  rr(g, x - 8, y - 108, 16, 22, 7); g.fill();
  // gallery + lamp room
  g.fillStyle = '#37474f'; rr(g, x - 30, y - 182, 60, 12, 4); g.fill();
  g.fillStyle = '#ffe9a8'; rr(g, x - 17, y - 208, 34, 28, 4); g.fill();
  g.strokeStyle = '#37474f'; g.lineWidth = 3; g.stroke();
  g.fillStyle = `rgba(255,236,170,${0.55 * beam})`;
  g.beginPath(); g.arc(x, y - 194, 42, 0, TAU); g.fill();
  g.fillStyle = '#e63946';
  g.beginPath(); g.moveTo(x - 24, y - 206); g.lineTo(x, y - 238); g.lineTo(x + 24, y - 206); g.closePath(); g.fill();
  // keeper's cottage
  drawHouse(g, { x: x + 105, y: y + 16, w: 86, h: 64, wall: '#fdf0d5', roof: '#38618c' }, night);
}

export function drawWindmill(g, x, y, time, night) {
  shadow(g, x, y + 6, 62);
  g.fillStyle = '#f0e2c8';
  g.beginPath(); g.moveTo(x - 44, y); g.lineTo(x - 27, y - 150); g.lineTo(x + 27, y - 150); g.lineTo(x + 44, y); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.07)';
  g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 27, y - 150); g.lineTo(x + 44, y); g.closePath(); g.fill();
  g.fillStyle = '#8a5a44';
  g.beginPath(); g.moveTo(x - 34, y - 146); g.lineTo(x, y - 196); g.lineTo(x + 34, y - 146); g.closePath(); g.fill();
  g.fillStyle = '#5d4037'; rr(g, x - 13, y - 50, 26, 50, 10); g.fill();
  g.fillStyle = night > 0.35 ? '#ffd98a' : '#bfe3f2';
  rr(g, x - 10, y - 118, 20, 24, 8); g.fill();
  // sails
  const hubY = y - 158, a0 = time * 0.7;
  g.strokeStyle = '#7c5433'; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = a0 + i * Math.PI / 2;
    const ex = x + Math.cos(a) * 108, ey = hubY + Math.sin(a) * 108;
    g.lineWidth = 6; g.beginPath(); g.moveTo(x, hubY); g.lineTo(ex, ey); g.stroke();
    const px = Math.cos(a + Math.PI / 2), py = Math.sin(a + Math.PI / 2);
    g.fillStyle = 'rgba(253,246,227,0.95)';
    g.beginPath();
    g.moveTo(x + Math.cos(a) * 26, hubY + Math.sin(a) * 26);
    g.lineTo(ex, ey);
    g.lineTo(ex + px * 30, ey + py * 30);
    g.lineTo(x + Math.cos(a) * 26 + px * 30, hubY + Math.sin(a) * 26 + py * 30);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(124,84,51,0.5)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#7c5433';
  }
  g.fillStyle = '#5d4037'; g.beginPath(); g.arc(x, hubY, 10, 0, TAU); g.fill();
  // hay bales
  for (const [dx, dy] of [[-95, 26], [88, 34], [120, 6]]) {
    shadow(g, x + dx, y + dy + 8, 24);
    g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(x + dx, y + dy - 12, 21, 0, TAU); g.fill();
    g.strokeStyle = '#c89b3c'; g.lineWidth = 3;
    g.beginPath(); g.arc(x + dx, y + dy - 12, 13, 0, TAU); g.stroke();
    g.beginPath(); g.arc(x + dx, y + dy - 12, 6, 0, TAU); g.stroke();
  }
}

export function drawObservatory(g, x, y, time, night) {
  shadow(g, x, y + 8, 92);
  g.fillStyle = '#dfe7f2'; rr(g, x - 72, y - 88, 144, 88, 8); g.fill();
  g.fillStyle = '#c3d2e6'; g.fillRect(x + 30, y - 88, 42, 88);
  g.fillStyle = '#5d4037'; rr(g, x - 14, y - 52, 28, 52, 11); g.fill();
  for (const dx of [-48, 48]) {
    g.fillStyle = night > 0.3 ? '#ffd98a' : '#a8d8ea';
    rr(g, x + dx - 11, y - 68, 22, 26, 4); g.fill();
    if (night > 0.3) {
      g.fillStyle = `rgba(255,205,110,${0.2 * night})`;
      g.beginPath(); g.arc(x + dx, y - 55, 32, 0, TAU); g.fill();
    }
  }
  // dome with open slit + telescope
  g.fillStyle = '#8fb3d9';
  g.beginPath(); g.arc(x, y - 88, 66, Math.PI, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.arc(x - 18, y - 112, 34, Math.PI * 0.9, Math.PI * 1.7); g.lineTo(x - 18, y - 88); g.closePath(); g.fill();
  g.fillStyle = '#24425f';
  g.beginPath();
  g.moveTo(x + 6, y - 88); g.lineTo(x + 34, y - 148); g.lineTo(x + 56, y - 136); g.lineTo(x + 34, y - 88);
  g.closePath(); g.fill();
  g.save(); g.translate(x + 26, y - 118); g.rotate(-0.62);
  g.fillStyle = '#e8b64c'; rr(g, -8, -11, 92, 22, 9); g.fill();
  g.fillStyle = '#37474f'; rr(g, 74, -13, 16, 26, 5); g.fill();
  g.fillStyle = '#bfe3f2'; g.beginPath(); g.ellipse(90, 0, 4, 10, 0, 0, TAU); g.fill();
  g.restore();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x, y - 158, 5, 0, TAU); g.fill();
  if (night > 0.4) {
    g.fillStyle = `rgba(255,220,130,${0.3 * night})`;
    g.beginPath(); g.arc(x, y - 158, 20 + Math.sin(time * 3) * 4, 0, TAU); g.fill();
  }
}

export function drawCrystalCave(g, x, y, time) {
  shadow(g, x, y + 10, 120);
  g.fillStyle = '#6d7c93';
  g.beginPath();
  g.moveTo(x - 150, y + 6); g.lineTo(x - 118, y - 105); g.lineTo(x - 40, y - 165);
  g.lineTo(x + 55, y - 150); g.lineTo(x + 130, y - 80); g.lineTo(x + 152, y + 6);
  g.closePath(); g.fill();
  g.fillStyle = '#8798b0';
  g.beginPath();
  g.moveTo(x - 118, y - 105); g.lineTo(x - 40, y - 165); g.lineTo(x + 10, y - 60); g.lineTo(x - 60, y + 6); g.lineTo(x - 150, y + 6);
  g.closePath(); g.fill();
  g.fillStyle = '#f2f7ff';
  g.beginPath(); g.moveTo(x - 78, y - 132); g.lineTo(x - 40, y - 165); g.lineTo(x + 2, y - 138);
  g.lineTo(x - 22, y - 148); g.lineTo(x - 42, y - 134); g.lineTo(x - 60, y - 148); g.closePath(); g.fill();
  // cave mouth with inner glow
  const glow = 0.7 + Math.sin(time * 2.2) * 0.3;
  const grad = g.createRadialGradient(x, y - 40, 8, x, y - 40, 85);
  grad.addColorStop(0, `rgba(190,160,255,${0.95 * glow})`);
  grad.addColorStop(0.55, 'rgba(90,60,160,0.95)');
  grad.addColorStop(1, '#241b3a');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x - 52, y + 4); g.quadraticCurveTo(x - 58, y - 92, x, y - 100);
  g.quadraticCurveTo(x + 58, y - 92, x + 52, y + 4);
  g.closePath(); g.fill();
  g.fillStyle = `rgba(190,160,255,${0.22 * glow})`;
  g.beginPath(); g.ellipse(x, y + 8, 95, 24, 0, 0, TAU); g.fill();
}

export function drawElderglow(g, x, y, time, night) {
  shadow(g, x, y + 10, 105);
  // gnarled trunk
  g.fillStyle = '#5d4037';
  g.beginPath();
  g.moveTo(x - 34, y + 6); g.quadraticCurveTo(x - 20, y - 90, x - 30, y - 150);
  g.lineTo(x - 8, y - 118); g.lineTo(x + 2, y - 175); g.lineTo(x + 16, y - 120);
  g.lineTo(x + 34, y - 148); g.quadraticCurveTo(x + 24, y - 80, x + 36, y + 6);
  g.quadraticCurveTo(x, y - 14, x - 34, y + 6);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,214,140,0.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x - 6, y - 4); g.quadraticCurveTo(x + 4, y - 70, x - 2, y - 128); g.stroke();
  // glowing canopy
  const sway = Math.sin(time * 0.7) * 4;
  const blobs = [[0, -215, 88], [-78, -172, 62], [78, -172, 62], [-38, -248, 58], [42, -244, 56], [0, -165, 66]];
  const cols = ['#2f7d46', '#3e9a52', '#57b368'];
  blobs.forEach(([dx, dy, r], i) => {
    g.fillStyle = cols[i % 3];
    g.beginPath(); g.arc(x + dx + sway * (i % 2 ? 1 : 0.5), y + dy, r, 0, TAU); g.fill();
  });
  // luminous fruit / blossoms
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399, r = 34 + (i * 37) % 95;
    const fx = x + Math.cos(a) * r + sway, fy = y - 205 + Math.sin(a) * r * 0.72;
    const tw = 0.55 + 0.45 * Math.sin(time * 2.4 + i * 1.7);
    g.fillStyle = `rgba(255,225,150,${(0.35 + 0.65 * night) * tw})`;
    g.beginPath(); g.arc(fx, fy, 4.6, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,225,150,${0.16 * tw * (0.4 + night)})`;
    g.beginPath(); g.arc(fx, fy, 13, 0, TAU); g.fill();
  }
  // hanging lanterns
  for (const dx of [-88, -30, 44, 92]) {
    const ly = y - 128 + Math.sin(time * 1.3 + dx) * 4;
    g.strokeStyle = 'rgba(70,50,30,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + dx, y - 168); g.lineTo(x + dx, ly - 10); g.stroke();
    g.fillStyle = '#ffb703'; rr(g, x + dx - 8, ly - 10, 16, 20, 6); g.fill();
    g.fillStyle = `rgba(255,190,80,${0.25 + 0.3 * night})`;
    g.beginPath(); g.arc(x + dx, ly, 26, 0, TAU); g.fill();
  }
}

export function drawHarbor(g, x, y, time, night) {
  // moored sailboats bobbing beside the dock
  for (const [dx, dy, hull, sail] of [[-120, 95, '#e63946', '#fff8e7'], [130, 130, '#38618c', '#fde2e4'], [-95, 185, '#2a9d8f', '#ffffff']]) {
    const bob = Math.sin(time * 1.6 + dx) * 3;
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(x + dx, y + dy + 14, 52, 10, 0, 0, TAU); g.fill();
    g.fillStyle = hull;
    g.beginPath();
    g.moveTo(x + dx - 46, y + dy + bob); g.lineTo(x + dx + 46, y + dy + bob);
    g.lineTo(x + dx + 30, y + dy + 18 + bob); g.lineTo(x + dx - 30, y + dy + 18 + bob);
    g.closePath(); g.fill();
    g.strokeStyle = '#6b4632'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + dx, y + dy + bob); g.lineTo(x + dx, y + dy - 78 + bob); g.stroke();
    g.fillStyle = sail;
    g.beginPath(); g.moveTo(x + dx + 4, y + dy - 76 + bob); g.lineTo(x + dx + 4, y + dy - 6 + bob); g.lineTo(x + dx + 40, y + dy - 8 + bob); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.beginPath(); g.moveTo(x + dx - 4, y + dy - 68 + bob); g.lineTo(x + dx - 4, y + dy - 6 + bob); g.lineTo(x + dx - 30, y + dy - 8 + bob); g.closePath(); g.fill();
  }
  // crates & barrels on the dock
  for (const [dx, dy] of [[-52, -6], [-24, 4], [44, 2], [66, 16]]) {
    shadow(g, x + dx, y + dy + 16, 20);
    g.fillStyle = '#c89b6a'; rr(g, x + dx - 16, y + dy - 16, 32, 32, 3); g.fill();
    g.strokeStyle = '#9a6b45'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(x + dx - 16, y + dy - 16); g.lineTo(x + dx + 16, y + dy + 16);
    g.moveTo(x + dx + 16, y + dy - 16); g.lineTo(x + dx - 16, y + dy + 16); g.stroke();
  }
  drawLampPost(g, x - 72, y + 30, night);
  drawLampPost(g, x + 78, y + 90, night);
}

export function drawLampPost(g, x, y, night) {
  shadow(g, x, y, 13);
  g.strokeStyle = '#37474f'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 62); g.stroke();
  g.fillStyle = night > 0.25 ? '#ffe9a8' : '#d7e6ee';
  g.beginPath(); g.arc(x, y - 70, 9, 0, TAU); g.fill();
  g.strokeStyle = '#37474f'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#37474f';
  g.beginPath(); g.moveTo(x - 12, y - 76); g.lineTo(x, y - 90); g.lineTo(x + 12, y - 76); g.closePath(); g.fill();
  if (night > 0.15) {
    const grad = g.createRadialGradient(x, y - 70, 4, x, y - 70, 78);
    grad.addColorStop(0, `rgba(255,220,140,${0.5 * night})`);
    grad.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y - 70, 78, 0, TAU); g.fill();
  }
}

export function drawBeacon(g, b, time, night) {
  const { x, y } = b;
  if (b.lit) {
    const grad = g.createLinearGradient(x, y - 40, x, y - 620);
    grad.addColorStop(0, 'rgba(160,230,255,0.75)');
    grad.addColorStop(1, 'rgba(160,230,255,0)');
    g.fillStyle = grad;
    const wob = Math.sin(time * 2.4 + x) * 5;
    g.beginPath();
    g.moveTo(x - 13, y - 40); g.lineTo(x - 30 + wob, y - 620);
    g.lineTo(x + 30 + wob, y - 620); g.lineTo(x + 13, y - 40);
    g.closePath(); g.fill();
  }
  shadow(g, x, y + 4, 34);
  g.fillStyle = '#7d8aa0';
  g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 15, y - 78); g.lineTo(x + 15, y - 78); g.lineTo(x + 26, y); g.closePath(); g.fill();
  g.fillStyle = '#97a7bd';
  g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 15, y - 78); g.lineTo(x, y - 78); g.lineTo(x, y); g.closePath(); g.fill();
  g.fillStyle = '#5d6b82'; rr(g, x - 20, y - 92, 40, 15, 4); g.fill();
  const pulse = b.lit ? 0.8 + Math.sin(time * 3 + x) * 0.2 : 0.25;
  g.fillStyle = b.lit ? '#aef1ff' : '#5a6b80';
  g.beginPath(); g.moveTo(x, y - 128); g.lineTo(x + 13, y - 104); g.lineTo(x, y - 90); g.lineTo(x - 13, y - 104); g.closePath(); g.fill();
  g.fillStyle = `rgba(160,230,255,${0.35 * pulse * (0.4 + night)})`;
  g.beginPath(); g.arc(x, y - 108, 34, 0, TAU); g.fill();
}

export function drawShard(g, s, time) {
  if (s.taken) return;
  const bob = Math.sin(time * 2.6 + s.x * 0.05) * 6;
  const rot = time * 1.8 + s.x;
  shadow(g, s.x, s.y + 12, 15);
  g.save(); g.translate(s.x, s.y - 26 + bob); g.rotate(Math.sin(rot) * 0.35);
  g.scale(Math.abs(Math.cos(rot)) * 0.55 + 0.45, 1);
  g.fillStyle = '#ffe066';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 21;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fill();
  g.strokeStyle = '#e0a800'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(-4, -5, 5, 0, TAU); g.fill();
  g.restore();
  g.fillStyle = `rgba(255,224,102,${0.22 + Math.sin(time * 3 + s.x) * 0.1})`;
  g.beginPath(); g.arc(s.x, s.y - 26 + bob, 36, 0, TAU); g.fill();
}

export function drawPerson(g, p, time) {
  const walk = p.moving ? Math.sin(p.stepPhase) : 0;
  const bob = p.moving ? Math.abs(Math.cos(p.stepPhase)) * 3 : Math.sin(time * 2 + p.x * 0.01) * 1.2;
  shadow(g, p.x, p.y + 2, 17);
  const y = p.y - bob;
  // legs
  g.strokeStyle = p.pants || '#3d405b'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(p.x - 5, y - 22); g.lineTo(p.x - 5 + walk * 11 * p.faceX, y - 1 - Math.max(0, walk) * 4); g.stroke();
  g.beginPath(); g.moveTo(p.x + 5, y - 22); g.lineTo(p.x + 5 - walk * 11 * p.faceX, y - 1 - Math.max(0, -walk) * 4); g.stroke();
  // boots
  g.fillStyle = '#5d4037';
  g.beginPath(); g.ellipse(p.x - 5 + walk * 11 * p.faceX + 2, y - 1 - Math.max(0, walk) * 4, 6, 3.6, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(p.x + 5 - walk * 11 * p.faceX + 2, y - 1 - Math.max(0, -walk) * 4, 6, 3.6, 0, 0, TAU); g.fill();
  // torso / coat
  g.fillStyle = p.color;
  rr(g, p.x - 13, y - 52, 26, 34, 9); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)'; rr(g, p.x - 13, y - 52, 11, 34, 8); g.fill();
  // satchel for the courier
  if (p.satchel) {
    g.fillStyle = '#a9713f'; rr(g, p.x + 6 * p.faceX - 8, y - 34, 17, 15, 4); g.fill();
    g.fillStyle = '#ffd166'; g.fillRect(p.x + 6 * p.faceX - 8, y - 34, 17, 5);
  }
  // arms swinging
  g.strokeStyle = p.color; g.lineWidth = 7.5;
  g.beginPath(); g.moveTo(p.x - 12, y - 46); g.lineTo(p.x - 17 - walk * 9, y - 24); g.stroke();
  g.beginPath(); g.moveTo(p.x + 12, y - 46); g.lineTo(p.x + 17 + walk * 9, y - 24); g.stroke();
  g.fillStyle = p.skin || '#f2c09a';
  g.beginPath(); g.arc(p.x - 17 - walk * 9, y - 22, 4.4, 0, TAU); g.fill();
  g.beginPath(); g.arc(p.x + 17 + walk * 9, y - 22, 4.4, 0, TAU); g.fill();
  // head + hair + scarf
  g.fillStyle = p.skin || '#f2c09a';
  g.beginPath(); g.arc(p.x, y - 64, 12.5, 0, TAU); g.fill();
  g.fillStyle = p.hair || '#5d4037';
  g.beginPath(); g.arc(p.x, y - 68, 13, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill();
  g.beginPath(); g.arc(p.x - 11, y - 62, 5.5, 0, TAU); g.fill();
  if (p.scarf) {
    g.fillStyle = '#e63946'; rr(g, p.x - 11, y - 56, 22, 8, 4); g.fill();
    const flap = Math.sin(time * 5 + p.stepPhase) * 4;
    g.beginPath();
    g.moveTo(p.x - 9 * p.faceX, y - 52);
    g.lineTo(p.x - 26 * p.faceX, y - 42 + flap);
    g.lineTo(p.x - 10 * p.faceX, y - 38);
    g.closePath(); g.fill();
  }
  // face (eyes look toward facing)
  g.fillStyle = '#33302e';
  const ex = p.faceX * 3.4;
  g.beginPath(); g.arc(p.x - 4.5 + ex, y - 63, 1.7, 0, TAU); g.fill();
  g.beginPath(); g.arc(p.x + 4.5 + ex, y - 63, 1.7, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(120,70,50,0.8)'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(p.x + ex, y - 58.5, 3.6, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = 'rgba(244,140,150,0.5)';
  g.beginPath(); g.arc(p.x - 8 + ex, y - 58, 3, 0, TAU); g.fill();
  g.beginPath(); g.arc(p.x + 8 + ex, y - 58, 3, 0, TAU); g.fill();
}

export function drawCar(g, car, time) {
  g.save(); g.translate(car.x, car.y); g.rotate(car.angle);
  g.fillStyle = 'rgba(25,40,30,0.32)';
  g.beginPath(); g.ellipse(4, 10, 58, 30, 0, 0, TAU); g.fill();
  // wheels
  g.fillStyle = '#263238';
  for (const [dx, dy] of [[-34, -26], [34, -26], [-34, 26], [34, 26]]) {
    rr(g, dx - 13, dy - 8, 26, 16, 6); g.fill();
    g.fillStyle = '#90a4ae'; g.beginPath(); g.arc(dx, dy, 5.5, 0, TAU); g.fill();
    g.fillStyle = '#263238';
  }
  // body
  const grad = g.createLinearGradient(0, -30, 0, 30);
  grad.addColorStop(0, '#ff9e5e'); grad.addColorStop(0.5, '#f4843c'); grad.addColorStop(1, '#d96a28');
  g.fillStyle = grad; rr(g, -56, -29, 112, 58, 16); g.fill();
  g.fillStyle = '#fff3e0'; g.fillRect(-56, -6, 112, 12);           // racing stripe
  g.fillStyle = '#37474f'; rr(g, 42, -24, 14, 48, 6); g.fill();      // grille
  g.fillStyle = '#ffe9a8';
  g.beginPath(); g.arc(54, -17, 6.5, 0, TAU); g.fill();
  g.beginPath(); g.arc(54, 17, 6.5, 0, TAU); g.fill();
  g.fillStyle = '#c62828';
  g.beginPath(); g.arc(-54, -17, 5, 0, TAU); g.fill();
  g.beginPath(); g.arc(-54, 17, 5, 0, TAU); g.fill();
  // cabin + glass
  g.fillStyle = '#2b4a5e'; rr(g, -30, -24, 56, 48, 13); g.fill();
  g.fillStyle = 'rgba(180,225,245,0.9)'; rr(g, 2, -20, 20, 40, 8); g.fill();
  g.fillStyle = 'rgba(140,195,225,0.75)'; rr(g, -26, -20, 22, 40, 8); g.fill();
  // driver silhouette
  if (car.occupied) {
    g.fillStyle = '#f2c09a'; g.beginPath(); g.arc(-6, 0, 9, 0, TAU); g.fill();
    g.fillStyle = '#5d4037'; g.beginPath(); g.arc(-8, -2, 9.5, Math.PI * 0.6, Math.PI * 1.7); g.fill();
    g.fillStyle = '#e63946'; g.beginPath(); g.arc(-14, 3, 5, 0, TAU); g.fill();
  }
  // roof rack + parcel
  g.strokeStyle = '#5d4037'; g.lineWidth = 3.5;
  g.strokeRect(-24, -17, 34, 34);
  g.fillStyle = '#c89b6a'; rr(g, -20, -13, 26, 26, 3); g.fill();
  g.strokeStyle = '#9a6b45'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-7, -13); g.lineTo(-7, 13); g.moveTo(-20, 0); g.lineTo(6, 0); g.stroke();
  // spare wheel
  g.fillStyle = '#263238'; g.beginPath(); g.arc(-58, 0, 12, 0, TAU); g.fill();
  g.fillStyle = '#90a4ae'; g.beginPath(); g.arc(-58, 0, 5, 0, TAU); g.fill();
  g.restore();
  // headlight glow
  if (car.occupied) {
    const hx = car.x + Math.cos(car.angle) * 60, hy = car.y + Math.sin(car.angle) * 60;
    const grad2 = g.createRadialGradient(hx, hy, 6, hx + Math.cos(car.angle) * 130, hy + Math.sin(car.angle) * 130, 150);
    grad2.addColorStop(0, 'rgba(255,240,190,0.30)'); grad2.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = grad2;
    g.beginPath(); g.moveTo(hx, hy);
    g.lineTo(hx + Math.cos(car.angle - 0.32) * 190, hy + Math.sin(car.angle - 0.32) * 190);
    g.lineTo(hx + Math.cos(car.angle + 0.32) * 190, hy + Math.sin(car.angle + 0.32) * 190);
    g.closePath(); g.fill();
  }
}

export function drawBalloon(g, b, time) {
  const bob = Math.sin(time * 0.5 + b.phase) * 10;
  const x = b.x, y = b.y + bob;
  g.fillStyle = 'rgba(25,40,30,0.18)';
  g.beginPath(); g.ellipse(x + 46, y + 235, 44, 13, 0, 0, TAU); g.fill();
  const stripes = ['#e63946', '#f4a261', '#ffd166', '#2a9d8f', '#457b9d', '#9b5de5'];
  for (let i = 0; i < 6; i++) {
    g.fillStyle = stripes[i];
    g.beginPath();
    g.ellipse(x, y, 58, 68, 0, Math.PI * (0.5 + i / 6), Math.PI * (0.5 + (i + 1) / 6));
    g.lineTo(x, y + 58);
    g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.beginPath(); g.ellipse(x - 22, y - 26, 17, 30, -0.4, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(90,60,40,0.8)'; g.lineWidth = 2.5;
  for (const dx of [-26, 26]) { g.beginPath(); g.moveTo(x + dx, y + 52); g.lineTo(x + dx * 0.55, y + 96); g.stroke(); }
  g.fillStyle = '#a9713f'; rr(g, x - 19, y + 94, 38, 28, 4); g.fill();
  g.strokeStyle = '#7c5433'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(x - 19, y + 104); g.lineTo(x + 19, y + 104); g.moveTo(x - 19, y + 113); g.lineTo(x + 19, y + 113); g.stroke();
  g.fillStyle = '#f2c09a'; g.beginPath(); g.arc(x + 4, y + 88, 8, 0, TAU); g.fill();
  g.fillStyle = '#38618c'; g.beginPath(); g.arc(x + 4, y + 84, 8.5, Math.PI, TAU); g.fill();
}

export function drawAnimal(g, a, time) {
  const hop = Math.abs(Math.sin(a.phase)) * (a.kind === 'rabbit' ? 12 : 7);
  shadow(g, a.x, a.y + 2, a.kind === 'deer' ? 24 : 13);
  const y = a.y - hop, f = a.faceX;
  if (a.kind === 'rabbit') {
    g.fillStyle = '#e8e3da';
    g.beginPath(); g.ellipse(a.x, y - 10, 15, 10.5, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(a.x + 13 * f, y - 17, 8.5, 0, TAU); g.fill();
    g.save(); g.translate(a.x + 11 * f, y - 24); g.rotate(-0.25 * f);
    g.fillStyle = '#e8e3da'; g.beginPath(); g.ellipse(0, -11, 4, 13, 0, 0, TAU); g.fill();
    g.fillStyle = '#f4b8c8'; g.beginPath(); g.ellipse(0, -11, 2, 9, 0, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a.x - 15 * f, y - 13, 5.5, 0, TAU); g.fill();
    g.fillStyle = '#33302e'; g.beginPath(); g.arc(a.x + 16 * f, y - 19, 1.8, 0, TAU); g.fill();
    g.fillStyle = '#f28bab'; g.beginPath(); g.arc(a.x + 21 * f, y - 15.5, 2, 0, TAU); g.fill();
  } else {
    g.strokeStyle = '#8a5a44'; g.lineWidth = 5; g.lineCap = 'round';
    const legSwing = Math.sin(a.phase * 2) * 8;
    for (const [dx, sw] of [[-16, legSwing], [-9, -legSwing], [13, -legSwing], [20, legSwing]]) {
      g.beginPath(); g.moveTo(a.x + dx * f, y - 24); g.lineTo(a.x + (dx + sw * 0.5) * f, y - 1); g.stroke();
    }
    g.fillStyle = '#b07d54';
    g.beginPath(); g.ellipse(a.x, y - 34, 30, 17, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,245,225,0.75)';
    for (const [dx, dy] of [[-12, -40], [2, -30], [14, -42], [-2, -44]])
      { g.beginPath(); g.arc(a.x + dx * f, y + dy, 3.4, 0, TAU); g.fill(); }
    g.strokeStyle = '#b07d54'; g.lineWidth = 11;
    g.beginPath(); g.moveTo(a.x + 24 * f, y - 42); g.lineTo(a.x + 38 * f, y - 62); g.stroke();
    g.fillStyle = '#b07d54';
    g.beginPath(); g.ellipse(a.x + 43 * f, y - 66, 12, 8.5, 0.35 * f, 0, TAU); g.fill();
    g.fillStyle = '#8a5a44';
    g.beginPath(); g.ellipse(a.x + 36 * f, y - 74, 7, 3.6, -0.6 * f, 0, TAU); g.fill();
    g.strokeStyle = '#d9c8a6'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(a.x + 38 * f, y - 72); g.lineTo(a.x + 32 * f, y - 92);
    g.moveTo(a.x + 35 * f, y - 82); g.lineTo(a.x + 25 * f, y - 88); g.stroke();
    g.fillStyle = '#33302e'; g.beginPath(); g.arc(a.x + 47 * f, y - 68, 2, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a.x - 30 * f, y - 40, 6, 0, TAU); g.fill();
  }
}

export function drawBird(g, b, time) {
  const flap = Math.sin(time * 9 + b.phase) * 9;
  g.strokeStyle = b.color; g.lineWidth = 3.4; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(b.x - 15, b.y - flap);
  g.quadraticCurveTo(b.x - 6, b.y + 3, b.x, b.y);
  g.quadraticCurveTo(b.x + 6, b.y + 3, b.x + 15, b.y - flap);
  g.stroke();
  g.fillStyle = b.color;
  g.beginPath(); g.ellipse(b.x, b.y + 1, 6.5, 3.6, 0, 0, TAU); g.fill();
}
