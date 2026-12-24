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
