// art.js — all of Leviathan Choir is painted procedurally on canvas:
// the manta Aria, the diver, coral gardens, the drowned cathedral, whale
// ribs, jellyfish, ember vents and the sleeping leviathans themselves.

export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Aria, the giant manta you ride: vast flapping wings, a starfield of
// glowing spots, a long ribbon tail. Drawn facing +x, scaled by s.
export function drawManta(ctx, x, y, s, flap, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const wing = Math.sin(flap) * 0.55;
  // tail ribbon
  ctx.strokeStyle = 'rgba(70,190,230,0.65)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-95, 6);
  for (let i = 1; i <= 5; i++) {
    ctx.lineTo(-95 - i * 34, 6 + Math.sin(t * 2.2 - i * 0.9) * 14 * i * 0.4);
  }
  ctx.stroke();
  // far wing (darker, behind)
  drawWing(ctx, wing * 0.8 + 0.25, '#0d3d63', -1);
  // body
  const bodyGrad = ctx.createLinearGradient(0, -34, 0, 40);
  bodyGrad.addColorStop(0, '#2b7fb8');
  bodyGrad.addColorStop(0.55, '#155e8f');
  bodyGrad.addColorStop(1, '#0a3a5e');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(118, 2);
  ctx.bezierCurveTo(80, -34, -30, -40, -98, -6);
  ctx.bezierCurveTo(-60, 26, 40, 38, 118, 2);
  ctx.fill();
  // near wing (bright, in front)
  drawWing(ctx, wing, '#1a6ea8', 1);
  // glowing star spots across the back
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const px = -80 + ((i * 53) % 175);
    const py = -22 + ((i * 37) % 44) + Math.sin(t * 2 + i) * 2;
    const r = 2 + ((i * 29) % 4);
    ctx.fillStyle = i % 3 ? 'rgba(140,240,255,0.9)' : 'rgba(255,209,102,0.95)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
  // head, eye and cephalic fins
  ctx.fillStyle = '#2b7fb8';
  ctx.beginPath();
  ctx.ellipse(104, -2, 30, 17, 0.1, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,230,255,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(122, 8);
  ctx.quadraticCurveTo(142, 16 + Math.sin(t * 3) * 4, 132, 30);
  ctx.stroke();
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.arc(108, -8, 5.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#06263f';
  ctx.beginPath();
  ctx.arc(110, -8, 2.8, 0, 6.29);
  ctx.fill();
  // saddle blanket where the diver sits
  ctx.fillStyle = '#8e2a5c';
  ctx.beginPath();
  ctx.ellipse(-6, -26, 34, 10, -0.06, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-6, -26, 34, 10, -0.06, 0, 6.29);
  ctx.stroke();
  ctx.restore();
}

function drawWing(ctx, bend, color, side) {
  ctx.save();
  ctx.scale(1, side);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(60, -6);
  ctx.bezierCurveTo(10, -58 - bend * 74, -58, -96 - bend * 104, -126, -70 - bend * 96);
  ctx.bezierCurveTo(-94, -32 - bend * 32, -40, 2, 60, -6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,230,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(50, -10);
  ctx.bezierCurveTo(0, -52 - bend * 68, -54, -88 - bend * 98, -118, -66 - bend * 90);
  ctx.stroke();
  ctx.restore();
}

// The diver: brass helmet, teal suit, kicking fins, a lantern that throws
// a warm cone of light into the dark.
export function drawDiver(ctx, x, y, s, facing, kick, t, riding) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  ctx.rotate(riding ? -0.08 : Math.sin(t * 1.6) * 0.08);
  // lantern light cone
  const cone = ctx.createLinearGradient(26, 0, 240, 0);
  cone.addColorStop(0, 'rgba(255,209,102,0.34)');
  cone.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(26, -4);
  ctx.lineTo(245, -72);
  ctx.lineTo(245, 78);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // legs and fins
  ctx.strokeStyle = '#0e5a63';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const k1 = Math.sin(kick) * (riding ? 4 : 16);
  const k2 = Math.sin(kick + 3.14) * (riding ? 4 : 16);
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.lineTo(-44, 16 + k1 * 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, 14);
  ctx.lineTo(-42, 26 + k2 * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#ffb703';
  drawFin(ctx, -44, 16 + k1 * 0.4, k1 * 0.02);
  drawFin(ctx, -42, 26 + k2 * 0.4, k2 * 0.02);
  // torso
  const suit = ctx.createLinearGradient(0, -24, 0, 24);
  suit.addColorStop(0, '#17a2a8');
  suit.addColorStop(1, '#0b5e6b');
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.ellipse(2, 2, 30, 17, 0.25, 0, 6.29);
  ctx.fill();
  // oxygen tank
  ctx.fillStyle = '#c8d6dd';
  ctx.beginPath();
  ctx.ellipse(-6, -16, 20, 8, 0.3, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-24, -21, 7, 9);
  // arm reaching to the lantern
  ctx.strokeStyle = '#12808a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, 8);
  ctx.quadraticCurveTo(30, 14, 38, 6 + Math.sin(t * 2) * 2);
  ctx.stroke();
  // brass helmet with a glowing porthole
  const helm = ctx.createRadialGradient(24, -18, 3, 28, -12, 24);
  helm.addColorStop(0, '#ffe9a8');
  helm.addColorStop(0.6, '#d9a441');
  helm.addColorStop(1, '#8a5a1d');
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.arc(28, -12, 19, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#bff3ff';
  ctx.beginPath();
  ctx.arc(34, -12, 10.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#123a4d';
  ctx.beginPath();
  ctx.arc(37, -13, 4.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(31, -17, 3, 0, 6.29);
  ctx.fill();
  // lantern
  ctx.fillStyle = '#5a3a12';
  ctx.fillRect(36, -2 + Math.sin(t * 2) * 2, 9, 13);
  glow(ctx, 41, 4 + Math.sin(t * 2) * 2, 34, 'rgba(255,190,80,0.9)', 0.8);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(41, 4 + Math.sin(t * 2) * 2, 4.5, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

function drawFin(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-26, -7);
  ctx.lineTo(-30, 3);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A sleeping (or waking) leviathan: a vast curved body, closed or open eye,
// runes along the flank that light up with its song.
export function drawLeviathan(ctx, lev, awake, t, songProgress) {
  const { x, y, scale: s, hue } = lev;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5 + x) * 10);
  ctx.scale(s, s);
  const body = ctx.createLinearGradient(0, -130, 0, 130);
  body.addColorStop(0, `hsl(${hue} 55% ${awake ? 34 : 24}%)`);
  body.addColorStop(1, `hsl(${hue} 65% 12%)`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-330, 30);
  ctx.bezierCurveTo(-240, -120, 60, -150, 240, -70);
  ctx.bezierCurveTo(330, -30, 340, 40, 250, 84);
  ctx.bezierCurveTo(60, 140, -240, 130, -330, 30);
  ctx.fill();
  // pale belly and glowing flank spots
  ctx.fillStyle = `hsla(${hue},70%,72%,0.28)`;
  ctx.beginPath();
  ctx.ellipse(10, 74, 250, 52, 0, 0, 6.29);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) {
    const px = -270 + ((i * 61) % 540);
    const py = -70 + ((i * 43) % 150);
    ctx.fillStyle = `hsla(${hue},100%,80%,${awake ? 0.85 : 0.4})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.4 + ((i * 17) % 4), 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
  // gill arcs and a gentle mouth line
  ctx.strokeStyle = `hsla(${hue},80%,78%,0.5)`;
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(150 - i * 26, 6, 62 - i * 8, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(230,250,255,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(238, 52);
  ctx.quadraticCurveTo(300, 66, 332, 34);
  ctx.stroke();
  // dorsal ridge plates
  ctx.fillStyle = `hsl(${hue} 60% ${awake ? 46 : 32}%)`;
  for (let i = 0; i < 7; i++) {
    const px = -230 + i * 72;
    const py = -104 + Math.abs(i - 3) * 13;
    ctx.beginPath();
    ctx.moveTo(px - 26, py + 26);
    ctx.lineTo(px, py - 26 - (awake ? Math.sin(t * 2 + i) * 5 : 0));
    ctx.lineTo(px + 26, py + 26);
    ctx.closePath();
    ctx.fill();
  }
  // tail fluke
  ctx.fillStyle = `hsl(${hue} 55% 20%)`;
  ctx.beginPath();
  ctx.moveTo(-320, 26);
  ctx.quadraticCurveTo(-430, -60 + Math.sin(t * 0.8) * 16, -452, 6);
  ctx.quadraticCurveTo(-420, 40, -448, 96 + Math.sin(t * 0.8) * 12);
  ctx.quadraticCurveTo(-380, 84, -320, 52);
  ctx.closePath();
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.moveTo(60, 78);
  ctx.quadraticCurveTo(10, 190 + Math.sin(t * 1.1) * 14, -70, 196);
  ctx.quadraticCurveTo(-10, 120, 10, 70);
  ctx.closePath();
  ctx.fill();
  // song runes along the flank
  for (let i = 0; i < 3; i++) {
    const lit = awake || i < songProgress;
    const rx = -60 + i * 84, ry = 6;
    if (lit) glow(ctx, rx, ry, 52, `hsla(${hue},100%,70%,0.9)`, 0.75);
    ctx.strokeStyle = lit ? '#ffe9a8' : 'rgba(190,230,255,0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(rx, ry, 24, 0, 6.29);
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffd166' : 'rgba(190,230,255,0.35)';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(['♪', '♫', '♬'][i], rx, ry + 2);
  }
  // the great eye
  const ex = 232, ey = -18;
  if (awake) {
    glow(ctx, ex, ey, 90, 'rgba(255,220,130,0.95)', 0.8);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 30, 22, 0, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#1a2b3a';
    ctx.beginPath();
    ctx.arc(ex + 6, ey, 11, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex + 10, ey - 5, 4, 0, 6.29);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 30, ey);
    ctx.quadraticCurveTo(ex, ey + 20, ex + 30, ey);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(ex + i * 18, ey + 12 - Math.abs(i) * 5);
      ctx.lineTo(ex + i * 20, ey + 24 - Math.abs(i) * 5);
      ctx.stroke();
    }
    // drifting Z of deep sleep, drawn as bubbles
    for (let i = 0; i < 3; i++) {
      const bt = (t * 0.35 + i * 0.33) % 1;
      ctx.strokeStyle = `rgba(190,235,255,${0.65 * (1 - bt)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ex + 40 + bt * 60, ey - 30 - bt * 130, 5 + bt * 13, 0, 6.29);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The Drowned Cathedral: twin spires, arched windows, a rose window that
// still burns with stained-glass light.
export function drawCathedral(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  const stone = ctx.createLinearGradient(0, -640, 0, 0);
  stone.addColorStop(0, '#2c4a63');
  stone.addColorStop(1, '#12283c');
  ctx.fillStyle = stone;
  // nave
  ctx.fillRect(-190, -330, 380, 330);
  ctx.beginPath();
  ctx.moveTo(-205, -330);
  ctx.lineTo(0, -470);
  ctx.lineTo(205, -330);
  ctx.closePath();
  ctx.fill();
  // twin spires
  for (const sx of [-238, 238]) {
    ctx.fillRect(sx - 52, -470, 104, 470);
    ctx.beginPath();
    ctx.moveTo(sx - 62, -470);
    ctx.lineTo(sx, -660);
    ctx.lineTo(sx + 62, -470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(sx, -668, 7, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = stone;
  }
  // arched windows, warm with light
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const wx = i * 72;
    glow(ctx, wx, -190, 56, 'rgba(255,180,90,0.85)', 0.55);
    ctx.fillStyle = '#ffca7a';
    ctx.beginPath();
    ctx.moveTo(wx - 17, -110);
    ctx.lineTo(wx - 17, -230);
    ctx.quadraticCurveTo(wx, -272, wx + 17, -230);
    ctx.lineTo(wx + 17, -110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,10,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, -262);
    ctx.lineTo(wx, -110);
    ctx.stroke();
  }
  // rose window
  glow(ctx, 0, -330, 150, 'rgba(120,200,255,0.9)', 0.7);
  const roseHues = [199, 322, 46, 276, 150, 24];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.29 + t * 0.02;
    ctx.fillStyle = `hsla(${roseHues[i % 6]},90%,68%,0.92)`;
    ctx.beginPath();
    ctx.moveTo(0, -330);
    ctx.arc(0, -330, 74, a, a + 0.42);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#0d2233';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -330, 76, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(0, -330, 17, 0, 6.29);
  ctx.fill();
  // great door, ajar with light spilling out
  glow(ctx, 0, -60, 120, 'rgba(255,200,110,0.9)', 0.6);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(-38, -120);
  ctx.quadraticCurveTo(0, -168, 38, -120);
  ctx.lineTo(38, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Whalefall Garden: the ribcage of an ancient whale, now a garden.
export function drawWhalefall(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  ctx.strokeStyle = '#d8e4e2';
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const rx = -300 + i * 84;
    const h = 330 - Math.abs(i - 3.5) * 42;
    ctx.lineWidth = 17 - Math.abs(i - 3.5);
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.quadraticCurveTo(rx + 16, -h * 0.72, rx + 118, -h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160,190,190,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(rx + 4, -6);
    ctx.quadraticCurveTo(rx + 20, -h * 0.72, rx + 118, -h + 4);
    ctx.stroke();
    ctx.strokeStyle = '#d8e4e2';
  }
  // skull
  ctx.fillStyle = '#cfdedb';
  ctx.beginPath();
  ctx.ellipse(392, -52, 120, 58, -0.12, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(470, -30);
  ctx.lineTo(596, 6);
  ctx.lineTo(466, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0d2b3a';
  ctx.beginPath();
  ctx.arc(420, -66, 21, 0, 6.29);
  ctx.fill();
  glow(ctx, 420, -66, 60, 'rgba(120,255,200,0.8)', 0.5);
  ctx.restore();
}

// Ember Chimneys: black smokers pouring orange-lit plumes.
export function drawVents(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  const chimneys = [[-210, 300], [-70, 430], [80, 360], [220, 260]];
  for (const [cx, h] of chimneys) {
    const grad = ctx.createLinearGradient(cx, -h, cx, 0);
    grad.addColorStop(0, '#4a2c20');
    grad.addColorStop(1, '#170d0a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - 58, 0);
    ctx.lineTo(cx - 20, -h);
    ctx.lineTo(cx + 24, -h - 14);
    ctx.lineTo(cx + 62, 0);
    ctx.closePath();
    ctx.fill();
    glow(ctx, cx, -h - 8, 92, 'rgba(255,130,40,0.95)', 0.85);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.ellipse(cx + 2, -h - 10, 21, 8, 0, 0, 6.29);
    ctx.fill();
    // rising plume particles
    for (let i = 0; i < 14; i++) {
      const pt = (t * 0.24 + i / 14 + cx * 0.001) % 1;
      const px = cx + Math.sin(pt * 9 + i) * 26 * pt;
      const py = -h - 16 - pt * 330;
      ctx.fillStyle = `hsla(${28 - pt * 10},95%,${64 - pt * 26}%,${0.75 * (1 - pt)})`;
      ctx.beginPath();
      ctx.arc(px, py, 4 + pt * 17, 0, 6.29);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The Coral Throne: a seat grown from a thousand years of coral.
export function drawThrone(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  const hues = [322, 276, 24, 46];
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    const bx = Math.cos(a) * 215;
    const by = -Math.abs(Math.sin(a)) * 330 - 60;
    drawCoralBranch(ctx, bx, 0, by, hues[i % 4], 1.6, t, i);
  }
  // seat and steps
  ctx.fillStyle = '#3d1d4e';
  ctx.fillRect(-120, -128, 240, 128);
  ctx.fillStyle = '#5b2a72';
  ctx.fillRect(-150, -64, 300, 64);
  ctx.fillRect(-186, -28, 372, 28);
  glow(ctx, 0, -190, 130, 'rgba(255,122,198,0.9)', 0.65);
  ctx.fillStyle = '#ff7ac6';
  ctx.beginPath();
  ctx.arc(0, -196, 26 + Math.sin(t * 2) * 3, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff0f8';
  ctx.beginPath();
  ctx.arc(-8, -204, 9, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

export function drawCoralBranch(ctx, x, y, topY, hue, s, t, seed = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = `hsl(${hue} 68% 56%)`;
  ctx.lineCap = 'round';
  const sway = Math.sin(t * 0.9 + seed * 1.7) * 7;
  const branch = (bx, by, len, ang, w, depth) => {
    if (depth === 0 || len < 9) {
      ctx.fillStyle = `hsl(${hue} 95% 78%)`;
      ctx.beginPath();
      ctx.arc(bx, by, w * 1.15, 0, 6.29);
      ctx.fill();
      return;
    }
    const nx = bx + Math.sin(ang) * len + sway * depth * 0.24;
    const ny = by - Math.cos(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    branch(nx, ny, len * 0.74, ang - 0.42, w * 0.72, depth - 1);
    branch(nx, ny, len * 0.74, ang + 0.38, w * 0.72, depth - 1);
    if (depth > 2) branch(nx, ny, len * 0.66, ang + 0.05, w * 0.66, depth - 1);
  };
  branch(0, 0, Math.abs(topY) * 0.34 * s, 0, 11 * s, 4);
  ctx.restore();
}

export function drawCoralCluster(ctx, c, t) {
  const { x, y, s, hue, kind, phase } = c;
  ctx.save();
  ctx.translate(x, y);
  if (kind === 0) {
    drawCoralBranch(ctx, 0, 0, -86 * s, hue, s, t, phase);
  } else if (kind === 1) {
    // fan coral
    ctx.fillStyle = `hsla(${hue},70%,58%,0.42)`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 74 * s, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `hsla(${hue},90%,76%,0.8)`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.16 + i * 0.115);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 74 * s, Math.sin(a) * 74 * s);
      ctx.stroke();
    }
  } else if (kind === 2) {
    // anemone with waving tentacles
    ctx.fillStyle = `hsl(${hue} 70% 42%)`;
    ctx.beginPath();
    ctx.ellipse(0, -8 * s, 30 * s, 15 * s, 0, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = `hsl(${hue} 92% 72%)`;
    ctx.lineWidth = 3.4 * s;
    ctx.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const bx = -26 * s + i * 5.2 * s;
      const sway = Math.sin(t * 2.1 + phase + i * 0.7) * 8 * s;
      ctx.beginPath();
      ctx.moveTo(bx, -14 * s);
      ctx.quadraticCurveTo(bx + sway * 0.4, -38 * s, bx + sway, -56 * s);
      ctx.stroke();
    }
  } else {
    // brain coral dome with glowing grooves
    const grad = ctx.createRadialGradient(-12 * s, -30 * s, 6, 0, -16 * s, 52 * s);
    grad.addColorStop(0, `hsl(${hue} 80% 66%)`);
    grad.addColorStop(1, `hsl(${hue} 72% 34%)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 46 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `hsla(${hue},95%,84%,0.75)`;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 2, (14 + i * 10) * s, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawKelp(ctx, k, t) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.strokeStyle = `hsla(${k.hue},72%,42%,0.85)`;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let i = 1; i <= 6; i++) {
    const f = i / 6;
    ctx.lineTo(Math.sin(t * 0.8 + k.phase + f * 3.4) * 34 * f, -k.h * f);
  }
  ctx.stroke();
  ctx.fillStyle = `hsla(${k.hue},80%,54%,0.8)`;
  for (let i = 1; i <= 5; i++) {
    const f = i / 5;
    const lx = Math.sin(t * 0.8 + k.phase + f * 3.4) * 34 * f;
    ctx.save();
    ctx.translate(lx, -k.h * f);
    ctx.rotate(Math.sin(t + k.phase + i) * 0.5 + (i % 2 ? 0.8 : -0.8));
    ctx.beginPath();
    ctx.ellipse(16, 0, 20, 6, 0, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawJellyfish(ctx, j, t) {
  const bob = Math.sin(t * 1.3 + j.phase) * 16;
  const pulse = 1 + Math.sin(t * 2.6 + j.phase) * 0.09;
  ctx.save();
  ctx.translate(j.x, j.y + bob);
  ctx.scale(j.s * pulse, j.s / pulse);
  glow(ctx, 0, 0, 78, `hsla(${j.hue},95%,72%,0.9)`, 0.55);
  const bell = ctx.createRadialGradient(0, -16, 4, 0, 0, 52);
  bell.addColorStop(0, `hsla(${j.hue},95%,86%,0.95)`);
  bell.addColorStop(0.65, `hsla(${j.hue},90%,66%,0.75)`);
  bell.addColorStop(1, `hsla(${j.hue},90%,56%,0.25)`);
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.arc(0, 4, 46, Math.PI, 0);
  ctx.quadraticCurveTo(30, 22, 0, 16);
  ctx.quadraticCurveTo(-30, 22, -46, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `hsla(${j.hue},95%,80%,0.85)`;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const tx = -32 + i * 10.5;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(tx, 16);
    for (let seg = 1; seg <= 4; seg++) {
      ctx.lineTo(tx + Math.sin(t * 2 + j.phase + seg * 1.2 + i) * 9, 16 + seg * 24);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTurtle(ctx, turtle, t) {
  ctx.save();
  ctx.translate(turtle.x, turtle.y + Math.sin(t * 0.9 + turtle.phase) * 12);
  ctx.scale(turtle.dir * turtle.s, turtle.s);
  const paddle = Math.sin(t * 2.4 + turtle.phase) * 0.5;
  ctx.fillStyle = '#2e7d6b';
  for (const [fx, fy, ph] of [[34, 20, 0], [-34, 20, 3.14]]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(paddle * (ph ? -1 : 1) + (ph ? 0.5 : -0.5));
    ctx.beginPath();
    ctx.ellipse(16, 0, 24, 9, 0, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }
  const shell = ctx.createRadialGradient(-8, -18, 8, 0, 0, 62);
  shell.addColorStop(0, '#4fae8d');
  shell.addColorStop(1, '#1d5c4a');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 34, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,235,0.5)';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 20, -4, 15, 22, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d9678';
  ctx.beginPath();
  ctx.arc(66, -4, 15, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#0a2e26';
  ctx.beginPath();
  ctx.arc(72, -8, 3.4, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

export function drawSquid(ctx, squid, t) {
  const bob = Math.sin(t * 1.7 + squid.phase) * 20;
  ctx.save();
  ctx.translate(squid.x, squid.y + bob);
  ctx.scale(squid.s, squid.s);
  glow(ctx, 0, -30, 62, `hsla(${squid.hue},95%,72%,0.9)`, 0.5);
  const mantle = ctx.createLinearGradient(0, -96, 0, 10);
  mantle.addColorStop(0, `hsl(${squid.hue} 85% 72%)`);
  mantle.addColorStop(1, `hsl(${squid.hue} 80% 44%)`);
  ctx.fillStyle = mantle;
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.bezierCurveTo(30, -70, 34, -16, 20, 8);
  ctx.lineTo(-20, 8);
  ctx.bezierCurveTo(-34, -16, -30, -70, 0, -104);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-11, -14, 8, 0, 6.29);
  ctx.arc(11, -14, 8, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#14202e';
  ctx.beginPath();
  ctx.arc(-11, -14, 4, 0, 6.29);
  ctx.arc(11, -14, 4, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = `hsl(${squid.hue} 88% 70%)`;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const tx = -18 + i * 7.2;
    ctx.beginPath();
    ctx.moveTo(tx, 8);
    ctx.quadraticCurveTo(
      tx + Math.sin(t * 2.6 + squid.phase + i) * 14, 44,
      tx + Math.sin(t * 2.6 + squid.phase + i * 1.4) * 22, 76);
    ctx.stroke();
  }
  ctx.restore();
}

// A school of silver fish wheeling as one ribbon.
export function drawFishSchool(ctx, cx, cy, t, hue) {
  ctx.save();
  ctx.fillStyle = `hsla(${hue},90%,82%,0.9)`;
  for (let i = 0; i < 34; i++) {
    const a = t * 0.55 + i * 0.42;
    const r = 60 + (i % 7) * 26;
    const fx = cx + Math.cos(a) * r * 1.7;
    const fy = cy + Math.sin(a * 1.3) * r * 0.55;
    const dir = Math.cos(a) > 0 ? 1 : -1;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-8, -4.5);
    ctx.lineTo(-13, 0);
    ctx.lineTo(-8, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// The anglerfish that haunts the trench, lure first.
export function drawAnglerfish(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.4) * 60, y + Math.sin(t * 0.7) * 26);
  const dir = Math.cos(t * 0.4) > 0 ? 1 : -1;
  ctx.scale(dir, 1);
  glow(ctx, 96, -64, 84, 'rgba(160,255,220,0.95)', 0.8);
  ctx.fillStyle = '#1b2436';
  ctx.beginPath();
  ctx.ellipse(0, 0, 88, 62, 0, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.lineTo(-140, -44);
  ctx.lineTo(-132, 0);
  ctx.lineTo(-140, 44);
  ctx.closePath();
  ctx.fill();
  // teeth
  ctx.fillStyle = '#e8f4f2';
  for (let i = 0; i < 7; i++) {
    const tx = 34 + i * 11;
    ctx.beginPath();
    ctx.moveTo(tx, 16);
    ctx.lineTo(tx + 5, 40 - (i % 2) * 9);
    ctx.lineTo(tx + 10, 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(44, -22, 7, 0, 6.29);
  ctx.fill();
  // lure stalk and light
  ctx.strokeStyle = '#2c3a52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, -52);
  ctx.quadraticCurveTo(70, -96, 96, -64);
  ctx.stroke();
  ctx.fillStyle = '#c8ffe9';
  ctx.beginPath();
  ctx.arc(96, -64, 10 + Math.sin(t * 3) * 2, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// ---------- round-3 expansion art: mounts, predators, new landmarks ----------

// Nila the aurora narwhal: pale body, spiral tusk, aurora ribbons.
export function drawNarwhal(ctx, x, y, s, facing, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6) * 8);
  ctx.scale(facing * s, s);
  glow(ctx, 0, 0, 150, 'rgba(140,255,210,0.55)', 0.45);
  const body = ctx.createLinearGradient(0, -46, 0, 46);
  body.addColorStop(0, '#d9f2ff');
  body.addColorStop(0.55, '#8fc7e8');
  body.addColorStop(1, '#4a86b8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(120, 0);
  ctx.bezierCurveTo(70, -44, -40, -50, -110, -18);
  ctx.bezierCurveTo(-140, -4, -140, 8, -108, 20);
  ctx.bezierCurveTo(-30, 50, 76, 42, 120, 0);
  ctx.fill();
  // tail fluke
  ctx.fillStyle = '#6fa8d4';
  const wag = Math.sin(t * 3.2) * 12;
  ctx.beginPath();
  ctx.moveTo(-118, 0);
  ctx.lineTo(-176, -38 + wag);
  ctx.lineTo(-162, 2 + wag);
  ctx.lineTo(-176, 40 + wag);
  ctx.closePath();
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.ellipse(28, 38, 40, 13, 0.6 + Math.sin(t * 2.4) * 0.18, 0, 6.29);
  ctx.fill();
  // spiral tusk
  ctx.save();
  ctx.translate(112, -6);
  ctx.rotate(-0.06);
  const tusk = ctx.createLinearGradient(0, 0, 190, 0);
  tusk.addColorStop(0, '#fff6dd');
  tusk.addColorStop(1, '#ffd166');
  ctx.fillStyle = tusk;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(196, 0);
  ctx.lineTo(0, 9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,140,60,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 24, -9 + i * 1.05);
    ctx.lineTo(i * 24 + 12, 9 - i * 1.05);
    ctx.stroke();
  }
  ctx.restore();
  // aurora spots and eye
  ctx.fillStyle = 'rgba(120,255,205,0.85)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(-80 + i * 22, -26 + Math.sin(i * 1.7) * 12, 4.5, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = '#0a2438';
  ctx.beginPath();
  ctx.arc(88, -12, 6, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(90, -14, 2.2, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Boro the ancient turtle, big enough to ride, garden on his shell.
export function drawTurtleMount(ctx, x, y, s, facing, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.9) * 7);
  ctx.scale(facing * s, s);
  const paddle = Math.sin(t * 2.1) * 0.45;
  ctx.fillStyle = '#2e7d6b';
  for (const [fx, fy, ph] of [[52, 30, 0], [-52, 30, 3.14]]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(paddle * (ph ? -1 : 1) + (ph ? 0.5 : -0.5));
    ctx.beginPath();
    ctx.ellipse(24, 0, 36, 13, 0, 0, 6.29);
    ctx.fill();
    ctx.restore();
  }
  const shell = ctx.createRadialGradient(-12, -28, 10, 0, 0, 96);
  shell.addColorStop(0, '#5cb894');
  shell.addColorStop(1, '#1d5c4a');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 52, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,235,0.55)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 26, -6, 19, 32, 0, 0, 6.29);
    ctx.stroke();
  }
  // coral garden and a tiny lantern on the shell
  ctx.strokeStyle = '#ff7ac6';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [cx, ch] of [[-46, 34], [-18, 46], [16, 30]]) {
    ctx.beginPath();
    ctx.moveTo(cx, -40);
    ctx.quadraticCurveTo(cx + Math.sin(t * 1.4 + cx) * 6, -40 - ch * 0.6, cx + 8, -40 - ch);
    ctx.stroke();
  }
  glow(ctx, 44, -62, 52, 'rgba(255,209,102,0.95)', 0.85);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(44, -62, 9, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, -44);
  ctx.lineTo(44, -54);
  ctx.stroke();
  // head
  ctx.fillStyle = '#3d9678';
  ctx.beginPath();
  ctx.arc(104, -6, 23, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#0a2e26';
  ctx.beginPath();
  ctx.arc(114, -12, 5, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,46,38,0.8)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(112, 2, 9, 0.2, 1.7);
  ctx.stroke();
  ctx.restore();
}

// Reef shark: grey torpedo, white belly, rows of teeth.
export function drawShark(ctx, shark, t) {
  ctx.save();
  ctx.translate(shark.x, shark.y + Math.sin(t * 1.3 + shark.phase) * 14);
  ctx.scale(shark.dir, 1);
  const wag = Math.sin(t * 4.4 + shark.phase) * 14;
  ctx.fillStyle = '#5a6d80';
  ctx.beginPath();
  ctx.moveTo(-96, 0);
  ctx.lineTo(-158, -52 + wag);
  ctx.lineTo(-142, 2 + wag);
  ctx.lineTo(-156, 48 + wag);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(0, -42, 0, 42);
  body.addColorStop(0, '#7d93a8');
  body.addColorStop(0.6, '#54687c');
  body.addColorStop(1, '#e8f2f6');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(150, 2);
  ctx.bezierCurveTo(90, -40, -40, -46, -104, -14);
  ctx.bezierCurveTo(-124, 0, -104, 18, -40, 34);
  ctx.bezierCurveTo(50, 46, 120, 30, 150, 2);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = '#54687c';
  ctx.beginPath();
  ctx.moveTo(-6, -38);
  ctx.lineTo(22, -86);
  ctx.lineTo(46, -34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(52, 40, 44, 13, 0.55, 0, 6.29);
  ctx.fill();
  // gills, eye, teeth
  ctx.strokeStyle = 'rgba(20,36,52,0.65)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(72 - i * 13, 0, 26, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#0a1622';
  ctx.beginPath();
  ctx.arc(108, -12, 6, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 8; i++) {
    const tx = 96 + i * 7;
    ctx.beginPath();
    ctx.moveTo(tx, 18);
    ctx.lineTo(tx + 3.5, 32);
    ctx.lineTo(tx + 7, 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// A robed NPC singer with a lantern; name plate drawn by caller.
export function drawNpc(ctx, npc, t) {
  ctx.save();
  ctx.translate(npc.x, npc.y + Math.sin(t * 1.2 + npc.x) * 9);
  glow(ctx, 34, 6, 66, 'rgba(255,220,150,0.9)', 0.7);
  ctx.fillStyle = `hsl(${npc.hue} 55% 34%)`;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.bezierCurveTo(26, -30, 30, 34, 40, 78);
  ctx.quadraticCurveTo(0, 92, -40, 78);
  ctx.bezierCurveTo(-30, 34, -26, -30, 0, -52);
  ctx.fill();
  ctx.strokeStyle = `hsl(${npc.hue} 90% 74%)`;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-24, 66);
  ctx.quadraticCurveTo(0, 78, 24, 66);
  ctx.stroke();
  // head inside a glass helmet
  ctx.fillStyle = 'rgba(190,240,255,0.28)';
  ctx.beginPath();
  ctx.arc(0, -58, 27, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,250,255,0.85)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = '#f2c9a4';
  ctx.beginPath();
  ctx.arc(0, -56, 16, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#26303c';
  ctx.beginPath();
  ctx.arc(-6, -59, 2.6, 0, 6.29);
  ctx.arc(6, -59, 2.6, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -50, 6, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // lantern arm
  ctx.strokeStyle = `hsl(${npc.hue} 55% 30%)`;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.quadraticCurveTo(34, -6, 34, 4);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(34, 14, 9 + Math.sin(t * 3.1) * 1.4, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Sunken Library: colonnade, glowing shelves, drifting pages.
export function drawLibrary(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -190, 330, 'rgba(255,200,110,0.5)', 0.5);
  ctx.fillStyle = '#274b5e';
  ctx.fillRect(-250, -46, 500, 46);
  for (let i = -3; i <= 3; i++) {
    const cx = i * 72;
    const grad = ctx.createLinearGradient(cx - 17, 0, cx + 17, 0);
    grad.addColorStop(0, '#3d6d84');
    grad.addColorStop(0.5, '#7fb2c9');
    grad.addColorStop(1, '#2c5468');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 17, -330, 34, 286);
    ctx.fillRect(cx - 25, -352, 50, 24);
    ctx.fillRect(cx - 25, -70, 50, 24);
  }
  ctx.fillStyle = '#335f76';
  ctx.beginPath();
  ctx.moveTo(-286, -352);
  ctx.lineTo(0, -452);
  ctx.lineTo(286, -352);
  ctx.closePath();
  ctx.fill();
  // glowing book shelves between columns
  const rngCols = [322, 46, 199, 150, 276, 24];
  for (let s = 0; s < 6; s++) {
    const sx = -216 + s * 72;
    for (let row = 0; row < 4; row++) {
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = `hsla(${rngCols[(s + row + b) % 6]},80%,${58 + ((s * 7 + row * 3 + b) % 3) * 9}%,0.92)`;
        ctx.fillRect(sx + b * 13, -300 + row * 58, 10, 42);
      }
    }
  }
  // drifting pages
  ctx.fillStyle = 'rgba(255,246,220,0.9)';
  for (let i = 0; i < 12; i++) {
    const px = Math.sin(t * 0.4 + i * 2.3) * 260;
    const py = -140 - ((t * 22 + i * 67) % 300);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.sin(t + i) * 0.7);
    ctx.fillRect(-13, -9, 26, 18);
    ctx.restore();
  }
  ctx.restore();
}

// Pearl Gate: twin shell towers and a giant glowing pearl.
export function drawPearlGate(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -430, 300, 'rgba(255,180,225,0.65)', 0.65);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 210, 0);
    ctx.scale(side, 1);
    const shell = ctx.createRadialGradient(0, -160, 20, 0, -160, 260);
    shell.addColorStop(0, '#ffd9ef');
    shell.addColorStop(0.6, '#c97bb0');
    shell.addColorStop(1, '#7c4470');
    ctx.fillStyle = shell;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-90, -120, -70, -330, 30, -470);
    ctx.bezierCurveTo(90, -330, 80, -120, 40, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,248,0.65)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-30 + i * 16, -20);
      ctx.quadraticCurveTo(-40 + i * 20, -240, 24, -440 + i * 8);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = '#a86a9c';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -180, 215, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  const pearl = ctx.createRadialGradient(-24, -462, 8, 0, -430, 78);
  pearl.addColorStop(0, '#ffffff');
  pearl.addColorStop(0.55, '#ffe3f4');
  pearl.addColorStop(1, '#e79ac9');
  ctx.fillStyle = pearl;
  ctx.beginPath();
  ctx.arc(0, -430 + Math.sin(t * 1.3) * 7, 66, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Obsidian Forge: black anvil hall, lava channels, hammer silhouette.
export function drawForge(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -170, 360, 'rgba(255,110,40,0.6)', 0.6);
  ctx.fillStyle = '#1c1a24';
  ctx.beginPath();
  ctx.moveTo(-300, 0);
  ctx.lineTo(-250, -300);
  ctx.lineTo(-90, -390);
  ctx.lineTo(120, -390);
  ctx.lineTo(270, -280);
  ctx.lineTo(300, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2735';
  ctx.fillRect(-70, -520, 64, 150);
  ctx.fillRect(90, -470, 48, 110);
  // lava door and channels
  const lava = ctx.createLinearGradient(0, -260, 0, 0);
  lava.addColorStop(0, '#ffd166');
  lava.addColorStop(0.5, '#ff7a2a');
  lava.addColorStop(1, '#c93a12');
  ctx.fillStyle = lava;
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.lineTo(-64, -190);
  ctx.quadraticCurveTo(0, -252, 64, -190);
  ctx.lineTo(64, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,140,50,0.9)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 70, -8);
    ctx.quadraticCurveTo(side * 190, -26, side * 320, -4);
    ctx.stroke();
  }
  // sparks
  ctx.fillStyle = '#ffcf87';
  for (let i = 0; i < 22; i++) {
    const sx = Math.sin(i * 12.9) * 190;
    const sy = -((t * 90 + i * 53) % 430);
    ctx.globalAlpha = 0.9 - Math.abs(sy) / 520;
    ctx.beginPath();
    ctx.arc(sx + Math.sin(t * 2 + i) * 16, sy - 30, 2.6, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // giant hammer resting beside the hall
  ctx.save();
  ctx.translate(238, -120);
  ctx.rotate(0.72);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(-11, -190, 22, 300);
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(-74, -238, 148, 62);
  ctx.fillStyle = '#59637a';
  ctx.fillRect(-74, -238, 148, 16);
  ctx.restore();
  ctx.restore();
}

// Leviathan Graveyard: ribcage arches and a skull half-buried in silt.
export function drawGraveyard(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  ctx.strokeStyle = '#cfd8cf';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const rx = -330 + i * 108;
    const rh = 300 - Math.abs(i - 3) * 34;
    ctx.lineWidth = 21 - Math.abs(i - 3) * 2;
    ctx.beginPath();
    ctx.moveTo(rx, 6);
    ctx.quadraticCurveTo(rx + 26, -rh, rx + 118, -rh * 0.55);
    ctx.stroke();
  }
  ctx.strokeStyle = '#aebba9';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(-360, -118);
  ctx.quadraticCurveTo(0, -238, 380, -104);
  ctx.stroke();
  // skull
  ctx.save();
  ctx.translate(360, -58);
  ctx.rotate(-0.16);
  ctx.fillStyle = '#e3ead9';
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 82, 0, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(70, 26);
  ctx.lineTo(196, 52);
  ctx.lineTo(74, 74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20303a';
  ctx.beginPath();
  ctx.arc(38, -18, 27, 0, 6.29);
  ctx.fill();
  glow(ctx, 38, -18, 44, 'rgba(140,255,220,0.8)', 0.55 + Math.sin(t * 1.8) * 0.18);
  ctx.fillStyle = '#e3ead9';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(92 + i * 17, 52);
    ctx.lineTo(99 + i * 17, 82);
    ctx.lineTo(106 + i * 17, 52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// Frozen Lighthouse: striped tower in ice, rotating beam.
export function drawLighthouse(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -560, 320, 'rgba(255,240,190,0.75)', 0.7);
  // beam
  ctx.save();
  ctx.translate(0, -560);
  ctx.rotate(Math.sin(t * 0.42) * 0.5);
  const beam = ctx.createLinearGradient(0, 0, 760, 0);
  beam.addColorStop(0, 'rgba(255,244,200,0.55)');
  beam.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(780, -120);
  ctx.lineTo(780, 120);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const w0 = 118 - i * 11, w1 = 118 - (i + 1) * 11;
    const y0 = -i * 86, y1 = -(i + 1) * 86;
    ctx.fillStyle = i % 2 ? '#e8f4fb' : '#c94f5e';
    ctx.beginPath();
    ctx.moveTo(-w0 / 2, y0);
    ctx.lineTo(w0 / 2, y0);
    ctx.lineTo(w1 / 2, y1);
    ctx.lineTo(-w1 / 2, y1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(190,230,255,0.5)';
    ctx.fillRect(-w0 / 2, y0 - 12, w0, 12);
  }
  ctx.fillStyle = '#274b63';
  ctx.fillRect(-46, -586, 92, 66);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(0, -553, 27 + Math.sin(t * 2.2) * 2.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#1c3648';
  ctx.beginPath();
  ctx.moveTo(-58, -586);
  ctx.lineTo(0, -646);
  ctx.lineTo(58, -586);
  ctx.closePath();
  ctx.fill();
  // ice floes at the base
  ctx.fillStyle = 'rgba(205,238,255,0.92)';
  for (const [fx, fw] of [[-190, 170], [150, 210], [-30, 150]]) {
    ctx.beginPath();
    ctx.moveTo(fx - fw / 2, 4);
    ctx.lineTo(fx - fw / 4, -34);
    ctx.lineTo(fx + fw / 3, -26);
    ctx.lineTo(fx + fw / 2, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Crystal Trench cluster and Crown of Ice spires.
export function drawCrystalCluster(ctx, c, t) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.s, c.s);
  glow(ctx, 0, -70, 120, `hsla(${c.hue},95%,75%,0.8)`, 0.55);
  for (const [ox, h, lean] of [[-34, 120, -0.34], [0, 190, 0.05], [36, 140, 0.36], [14, 92, 0.6]]) {
    ctx.save();
    ctx.translate(ox, 0);
    ctx.rotate(lean + Math.sin(t * 0.8 + c.phase) * 0.015);
    const grad = ctx.createLinearGradient(0, -h, 0, 0);
    grad.addColorStop(0, `hsla(${c.hue},95%,86%,0.95)`);
    grad.addColorStop(1, `hsla(${c.hue},85%,48%,0.9)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawCrownOfIce(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -330, 400, 'rgba(150,240,255,0.55)', 0.55);
  const spires = [[-300, 330], [-190, 520], [-70, 660], [60, 560], [180, 700], [300, 420]];
  for (const [sx, sh] of spires) {
    const grad = ctx.createLinearGradient(sx, -sh, sx, 0);
    grad.addColorStop(0, 'rgba(235,250,255,0.96)');
    grad.addColorStop(0.6, 'rgba(150,210,240,0.9)');
    grad.addColorStop(1, 'rgba(70,140,190,0.92)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sx - 62, 0);
    ctx.lineTo(sx + Math.sin(t * 0.5 + sx) * 4, -sh);
    ctx.lineTo(sx + 62, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sx, -sh);
    ctx.lineTo(sx - 18, 0);
    ctx.stroke();
  }
  // aurora ribbons above the crown
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let band = 0; band < 3; band++) {
    ctx.strokeStyle = ['rgba(90,255,190,0.5)', 'rgba(120,200,255,0.42)', 'rgba(255,140,230,0.34)'][band];
    ctx.lineWidth = 26 - band * 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let px = -460; px <= 460; px += 46) {
      const py = -760 - band * 54 + Math.sin(px * 0.008 + t * 0.7 + band * 1.6) * 52;
      if (px === -460) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// Ice ceiling with hanging icicles (Frozen Crown surface).
export function drawIceCeiling(ctx, camera, viewW, t, icicles) {
  ctx.save();
  const x0 = camera.x - viewW / camera.zoom;
  const x1 = camera.x + viewW / camera.zoom;
  if (x1 < 6500) { ctx.restore(); return; }
  const grad = ctx.createLinearGradient(0, 60, 0, 330);
  grad.addColorStop(0, 'rgba(225,246,255,0.97)');
  grad.addColorStop(1, 'rgba(140,205,240,0.88)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(Math.max(x0, 6500), 40);
  for (let x = Math.max(x0, 6500); x <= x1; x += 90) {
    ctx.lineTo(x, 238 + Math.sin(x * 0.006) * 42 + Math.sin(x * 0.017) * 18);
  }
  ctx.lineTo(x1, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(190,232,255,0.95)';
  for (const ic of icicles) {
    if (ic.x < x0 - 80 || ic.x > x1 + 80) continue;
    const topY = 238 + Math.sin(ic.x * 0.006) * 42;
    ctx.beginPath();
    ctx.moveTo(ic.x - ic.w / 2, topY);
    ctx.lineTo(ic.x, topY + ic.len);
    ctx.lineTo(ic.x + ic.w / 2, topY);
    ctx.closePath();
    ctx.fill();
  }
  // aurora light leaking through cracks
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const cx = 6800 + i * 640 + Math.sin(t * 0.3 + i * 2) * 60;
    if (cx < x0 || cx > x1) continue;
    glow(ctx, cx, 250, 240, i % 2 ? 'rgba(120,255,200,0.5)' : 'rgba(255,150,235,0.42)', 0.5);
  }
  ctx.restore();
}

// A breakable ice gate wall.
export function drawIceGate(ctx, gate, t) {
  if (gate.broken) {
    ctx.save();
    ctx.fillStyle = 'rgba(190,232,255,0.75)';
    for (let i = 0; i < 7; i++) {
      const fy = gate.top + 160 + i * 290;
      ctx.beginPath();
      ctx.moveTo(gate.x - 54, fy);
      ctx.lineTo(gate.x + 30, fy + 70);
      ctx.lineTo(gate.x - 40, fy + 130);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  ctx.save();
  const grad = ctx.createLinearGradient(gate.x - 60, 0, gate.x + 60, 0);
  grad.addColorStop(0, 'rgba(120,195,235,0.92)');
  grad.addColorStop(0.5, 'rgba(225,248,255,0.97)');
  grad.addColorStop(1, 'rgba(110,180,225,0.92)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(gate.x - 52, gate.top);
  for (let y = gate.top; y <= gate.bottom; y += 120) {
    ctx.lineTo(gate.x - 52 + Math.sin(y * 0.01 + t * 0.2) * 14, y);
  }
  ctx.lineTo(gate.x + 52, gate.bottom);
  for (let y = gate.bottom; y >= gate.top; y -= 120) {
    ctx.lineTo(gate.x + 52 + Math.cos(y * 0.012) * 14, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const cy = gate.top + 220 + i * 330;
    ctx.beginPath();
    ctx.moveTo(gate.x - 30, cy);
    ctx.lineTo(gate.x + 6, cy + 90);
    ctx.lineTo(gate.x - 16, cy + 170);
    ctx.stroke();
  }
  ctx.fillStyle = '#eafcff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,40,70,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillText('ICE GATE', gate.x, gate.top + 130);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('narwhal surge breaks it', gate.x, gate.top + 158);
  ctx.restore();
}
