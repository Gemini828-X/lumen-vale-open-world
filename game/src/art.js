// art.js — all of Leviathan Choir is painted procedurally on canvas:
// the manta Aria, the diver, coral gardens, the drowned cathedral, whale
// ribs, jellyfish, ember vents and the sleeping leviathans themselves.
// Round-4 art pass (bottom of file): god rays / volumetric light, region
// tints, parallax silhouettes, ambient particle fields (plankton, bubbles,
// ember ash, aurora shards, golden song-dust), the Skyward Sea (floating
// islands, waterfalls, cloud sea, sunken city), two new mounts
// ('vesper-fish' flying-fish glider, 'lumen-squid' glass squid), leviathan
// variant overlays for the two new giants, the final-chorus boss set-piece
// and small UI drawing helpers. Every round-3 export keeps its signature.

// Exposure pass (v4 wave 2): every glow in the game funnels through here,
// so this is the master tone-map. 'screen' instead of 'lighter' stops
// stacked glows (boss heart + aura + choir orbs + god rays) clipping to
// white, and a soft knee compresses hot alphas: 0.5 -> 0.40, 0.95 -> 0.56.
export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha <= 0.5 ? alpha * 0.8 : 0.4 + (alpha - 0.5) * 0.36;
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Silhouette helpers (v4 wave 2): a dark ink outline + soft drop shadow
// under every mount / giant so overlapping bodies stay separable against
// bright sky, cloud sea and each other, even at codex/minimap scale.
// Call ink() immediately after fill() — the current path is still live.
const INK = 'rgba(4,24,42,0.58)';
function ink(ctx, w = 5) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}
function dropShadow(ctx, x, y, rx, ry, alpha = 0.3) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(2,14,28,${alpha})`);
  g.addColorStop(1, 'rgba(2,14,28,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Aria, the giant manta you ride: vast flapping wings, a starfield of
// glowing spots, a long ribbon tail. Drawn facing +x, scaled by s.
export function drawManta(ctx, x, y, s, flap, facing, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.7) * 5);
  // breathing: the whole body swells a touch on a slow cycle
  ctx.scale(facing * s, s * (1 + Math.sin(t * 1.7) * 0.022));
  dropShadow(ctx, -6, 58, 150, 34, 0.32);
  const wing = Math.sin(flap) * 0.55;
  // tail ribbon, wagging in a travelling wave
  ctx.strokeStyle = 'rgba(70,190,230,0.65)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-95, 6);
  for (let i = 1; i <= 8; i++) {
    ctx.lineTo(-95 - i * 24, 6 + Math.sin(t * 2.6 - i * 0.75) * 7.5 * i * 0.42);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,245,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-95, 3);
  for (let i = 1; i <= 8; i++) {
    ctx.lineTo(-95 - i * 24, 3 + Math.sin(t * 2.6 - i * 0.75) * 7.5 * i * 0.42);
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
  ink(ctx, 5.5);
  // near wing (bright, in front)
  drawWing(ctx, wing, '#1a6ea8', 1);
  // glowing star spots across the back
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i++) {
    const px = -80 + ((i * 53) % 175);
    const py = -22 + ((i * 37) % 44) + Math.sin(t * 2 + i) * 2;
    const r = 2 + ((i * 29) % 4);
    ctx.fillStyle = i % 3 ? 'rgba(140,240,255,0.62)' : 'rgba(255,209,102,0.68)';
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
  ink(ctx, 4);
  ctx.strokeStyle = 'rgba(160,230,255,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(122, 8);
  ctx.quadraticCurveTo(142, 16 + Math.sin(t * 3) * 4, 132, 30);
  ctx.stroke();
  // eye, with a slow blink and a rim-light crescent on the head
  const mantaBlink = 1 - blinkAmount(t, 0.13) * 0.88;
  ctx.strokeStyle = 'rgba(190,240,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(104, -2, 27, -2.2, -0.5);
  ctx.stroke();
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.ellipse(108, -8, 5.5, 5.5 * mantaBlink, 0, 0, 6.29);
  ctx.fill();
  if (mantaBlink > 0.35) {
    ctx.fillStyle = '#06263f';
    ctx.beginPath();
    ctx.ellipse(110, -8, 2.8, 2.8 * mantaBlink, 0, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(111, -10, 1.2, 0, 6.29);
    ctx.fill();
  }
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
  ink(ctx, 5);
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
  ctx.translate(x, y + Math.sin(t * 1.9) * 3.5);
  ctx.scale(facing * s, s * (1 + Math.sin(t * 1.9) * 0.015));
  // exhale bubbles drifting up from the helmet valve
  ctx.strokeStyle = 'rgba(210,245,255,0.7)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const bt = (t * 0.42 + i * 0.2) % 1;
    ctx.globalAlpha = 0.75 * (1 - bt);
    ctx.beginPath();
    ctx.arc(20 + Math.sin(t * 3 + i * 2.1) * 7 * bt, -30 - bt * 86, 2 + bt * 4.5, 0, 6.29);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.rotate(riding ? -0.08 : Math.sin(t * 1.6) * 0.08);
  // lantern light cone
  const cone = ctx.createLinearGradient(26, 0, 240, 0);
  cone.addColorStop(0, 'rgba(255,209,102,0.2)');
  cone.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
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
  ink(ctx, 3.6);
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
  ink(ctx, 3.6);
  ctx.fillStyle = '#bff3ff';
  ctx.beginPath();
  ctx.arc(34, -12, 10.5, 0, 6.29);
  ctx.fill();
  // the diver's eye behind the porthole glass, blinking now and then
  const diverBlink = 1 - blinkAmount(t, 0.47) * 0.9;
  ctx.fillStyle = '#123a4d';
  ctx.beginPath();
  ctx.ellipse(37, -13, 4.5, 4.5 * diverBlink, 0, 0, 6.29);
  ctx.fill();
  // a red scarf streaming behind the helmet, fluttering with the current
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -2);
  for (let i = 1; i <= 4; i++) {
    ctx.lineTo(14 - i * 15, -2 + Math.sin(t * 4.2 - i * 1.1) * 5.5 * i * 0.5 + i * 2.4);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(31, -17, 3, 0, 6.29);
  ctx.fill();
  // lantern
  ctx.fillStyle = '#5a3a12';
  ctx.fillRect(36, -2 + Math.sin(t * 2) * 2, 9, 13);
  glow(ctx, 41, 4 + Math.sin(t * 2) * 2, 30, 'rgba(255,190,80,0.9)', 0.5);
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
  if (!lev) return;
  const x = lev.x || 0, y = lev.y || 0;
  const s = lev.scale || 1, hue = lev.hue != null ? lev.hue : 199;
  const progress = songProgress || 0;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5 + x) * 10);
  // slow giant breathing; a touch quicker once awake and singing
  const breath = 1 + Math.sin(t * (awake ? 0.85 : 0.42) + x * 0.01) * (awake ? 0.02 : 0.013);
  ctx.scale(s, s * breath);
  // song aura: expanding rings while notes land or the giant sings awake
  if (awake || progress > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const rt = (t * 0.22 + i / 3) % 1;
      ctx.strokeStyle = `hsla(${hue},100%,78%,${(awake ? 0.2 : 0.13) * (1 - rt)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 300 + rt * 260, 150 + rt * 130, 0, 0, 6.29);
      ctx.stroke();
    }
    ctx.restore();
  }
  const body = ctx.createLinearGradient(0, -130, 0, 130);
  body.addColorStop(0, `hsl(${hue} 58% ${awake ? 30 : 21}%)`);
  body.addColorStop(1, `hsl(${hue} 65% 12%)`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-330, 30);
  ctx.bezierCurveTo(-240, -120, 60, -150, 240, -70);
  ctx.bezierCurveTo(330, -30, 340, 40, 250, 84);
  ctx.bezierCurveTo(60, 140, -240, 130, -330, 30);
  ctx.fill();
  ink(ctx, 8);
  // rim light along the back so the giant lifts off dark water / bright sky
  ctx.save();
  ctx.strokeStyle = `hsla(${hue},90%,82%,0.5)`;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-300, -38);
  ctx.bezierCurveTo(-200, -118, 80, -146, 236, -72);
  ctx.stroke();
  ctx.restore();
  // pale belly and glowing flank spots
  ctx.fillStyle = `hsla(${hue},70%,72%,0.2)`;
  ctx.beginPath();
  ctx.ellipse(10, 74, 250, 52, 0, 0, 6.29);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 30; i++) {
    const px = -270 + ((i * 61) % 540);
    const py = -70 + ((i * 43) % 150);
    ctx.fillStyle = `hsla(${hue},100%,80%,${awake ? 0.55 : 0.3})`;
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
    ink(ctx, 4);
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
  ink(ctx, 6);
  // pectoral fin
  ctx.beginPath();
  ctx.moveTo(60, 78);
  ctx.quadraticCurveTo(10, 190 + Math.sin(t * 1.1) * 14, -70, 196);
  ctx.quadraticCurveTo(-10, 120, 10, 70);
  ctx.closePath();
  ctx.fill();
  ink(ctx, 6);
  // song runes along the flank
  for (let i = 0; i < 3; i++) {
    const lit = awake || i < progress;
    const rx = -60 + i * 84, ry = 6;
    if (lit) glow(ctx, rx, ry, 46, `hsla(${hue},100%,70%,0.9)`, 0.45);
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
    glow(ctx, ex, ey, 72, 'rgba(255,220,130,0.95)', 0.45);
    const levBlink = 1 - blinkAmount(t, (x % 97) / 97) * 0.92;
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 30, 22 * levBlink, 0, 0, 6.29);
    ctx.fill();
    if (levBlink > 0.3) {
      ctx.fillStyle = '#1a2b3a';
      ctx.beginPath();
      ctx.ellipse(ex + 6, ey, 11, 11 * levBlink, 0, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + 10, ey - 5 * levBlink, 4, 0, 6.29);
      ctx.fill();
    }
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
  // round-4 variant dressing (cloud mane, prism spines, ember cracks, ...)
  drawLeviathanVariantLocal(ctx, lev, awake, t, progress);
  ctx.restore();
}

// The Drowned Cathedral: twin spires, arched windows, a rose window that
// still burns with stained-glass light.
export function drawCathedral(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  // far silhouette layer: drowned spires + a sleeping giant's back behind
  // the cathedral, so the cover shot reads in three depths
  ctx.save();
  ctx.fillStyle = 'rgba(10,34,56,0.55)';
  for (const [sx, sh] of [[-430, 420], [430, 500], [-330, 300], [340, 340]]) {
    ctx.beginPath();
    ctx.moveTo(sx - 46, 0); ctx.lineTo(sx - 30, -sh);
    ctx.lineTo(sx, -sh - 90); ctx.lineTo(sx + 30, -sh);
    ctx.lineTo(sx + 46, 0); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(8,30,50,0.62)';
  ctx.beginPath(); // giant silhouette cresting behind the roofline
  ctx.moveTo(-560, -300);
  ctx.bezierCurveTo(-320, -470, 260, -500, 560, -330);
  ctx.bezierCurveTo(300, -380, -300, -370, -560, -300);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) { // dorsal plates on the silhouette
    const px = -330 + i * 128, py = -428 + Math.abs(i - 2.5) * 22;
    ctx.beginPath();
    ctx.moveTo(px - 30, py + 26); ctx.lineTo(px, py - 34); ctx.lineTo(px + 30, py + 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const stone = ctx.createLinearGradient(0, -640, 0, 0);
  stone.addColorStop(0, '#24425c');
  stone.addColorStop(1, '#0c1f31');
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
  // ink outlines so the masonry separates from the dark water
  ctx.save();
  ctx.strokeStyle = 'rgba(3,16,30,0.65)';
  ctx.lineWidth = 5;
  ctx.strokeRect(-190, -330, 380, 330);
  ctx.beginPath();
  ctx.moveTo(-205, -330); ctx.lineTo(0, -470); ctx.lineTo(205, -330);
  ctx.stroke();
  for (const sx of [-238, 238]) {
    ctx.strokeRect(sx - 52, -470, 104, 470);
    ctx.beginPath();
    ctx.moveTo(sx - 62, -470); ctx.lineTo(sx, -660); ctx.lineTo(sx + 62, -470);
    ctx.stroke();
  }
  // rim light down the sunward edges
  ctx.strokeStyle = 'rgba(150,220,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-190, -330); ctx.lineTo(-190, 0);
  ctx.moveTo(-290, -470); ctx.lineTo(-238, -660);
  ctx.stroke();
  ctx.restore();
  // arched windows, warm with light
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const wx = i * 72;
    glow(ctx, wx, -190, 48, 'rgba(255,180,90,0.85)', 0.4);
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
    ctx.moveTo(wx - 17, -190);
    ctx.lineTo(wx + 17, -190);
    ctx.stroke();
  }
  // rose window
  glow(ctx, 0, -330, 132, 'rgba(120,200,255,0.9)', 0.45);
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
  // tracery: dark spokes + inner ring + gold rim over the coloured glass
  ctx.strokeStyle = '#0d2233';
  ctx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.29 + t * 0.02;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 17, -330 + Math.sin(a) * 17);
    ctx.lineTo(Math.cos(a) * 74, -330 + Math.sin(a) * 74);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -330, 46, 0, 6.29); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, -330, 76, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -330, 83, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(0, -330, 13, 0, 6.29);
  ctx.fill();
  ink(ctx, 3.4);
  // volumetric shaft spilling from the rose window into the nave gloom
  drawLightShaft(ctx, 0, -330, 430, 150, Math.PI / 2 + 0.32,
    'rgba(150,215,255,0.55)', 0.44 + Math.sin(t * 0.6) * 0.05, t);
  // stained-glass colour spilling with the shaft + a pool where it lands
  for (const [hue, off] of [[322, -0.13], [46, 0], [199, 0.13]]) {
    drawLightShaft(ctx, 0, -330, 470, 64, Math.PI / 2 + 0.32 + off,
      `hsla(${hue},92%,72%,0.5)`, 0.27, t);
  }
  // dust motes drifting down the rose-window shaft
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 22; i++) {
    const f = (i / 22 + t * 0.018) % 1;
    const mx = 8 + f * 138 + Math.sin(t * 0.8 + i * 2.3) * 26 * f;
    const my = -322 + f * 300;
    ctx.fillStyle = `rgba(255,232,180,${0.5 * Math.sin(f * Math.PI)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.6 + (i % 3), 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  const pool = ctx.createRadialGradient(150, -6, 8, 150, -6, 210);
  pool.addColorStop(0, 'rgba(255,214,150,0.34)');
  pool.addColorStop(0.6, 'rgba(150,215,255,0.16)');
  pool.addColorStop(1, 'rgba(150,215,255,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(150, -6, 210, 34, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
  // great door, ajar with light spilling out
  glow(ctx, 0, -60, 104, 'rgba(255,200,110,0.9)', 0.42);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(-38, -120);
  ctx.quadraticCurveTo(0, -168, 38, -120);
  ctx.lineTo(38, 0);
  ctx.closePath();
  ctx.fill();
  // near silhouette fringe: dark rocks + kelp hugging the base corners
  ctx.fillStyle = 'rgba(2,14,26,0.9)';
  for (const [fx, fh] of [[-330, 150], [-250, 92], [268, 118], [348, 170]]) {
    ctx.beginPath();
    ctx.moveTo(fx - 78, 6);
    ctx.quadraticCurveTo(fx - 24, -fh, fx + Math.sin(t * 0.7 + fx) * 10, -fh - 30);
    ctx.quadraticCurveTo(fx + 40, -fh * 0.55, fx + 82, 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(3,26,36,0.9)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const fx of [-292, 308]) {
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.quadraticCurveTo(fx + Math.sin(t * 0.9 + fx) * 26, -150,
      fx + Math.sin(t * 0.9 + fx + 1) * 42, -268);
    ctx.stroke();
  }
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
    // grey volcanic ash drifting sideways out of the plume
    for (let i = 0; i < 10; i++) {
      const at = (t * 0.11 + i / 10 + cx * 0.002) % 1;
      ctx.fillStyle = `rgba(190,180,175,${0.5 * (1 - at)})`;
      ctx.beginPath();
      ctx.arc(cx + at * 240 + Math.sin(t + i * 2.4) * 18,
        -h - 40 - at * 260 + Math.cos(t * 0.8 + i) * 14, 2.2 + at * 3.4, 0, 6.29);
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
  dropShadow(ctx, -4, 52, 138, 30, 0.3);
  glow(ctx, 0, 0, 128, 'rgba(140,255,210,0.55)', 0.28);
  const body = ctx.createLinearGradient(0, -46, 0, 46);
  body.addColorStop(0, '#a8d4f0');
  body.addColorStop(0.55, '#5f9fc9');
  body.addColorStop(1, '#2f6391');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(120, 0);
  ctx.bezierCurveTo(70, -44, -40, -50, -110, -18);
  ctx.bezierCurveTo(-140, -4, -140, 8, -108, 20);
  ctx.bezierCurveTo(-30, 50, 76, 42, 120, 0);
  ctx.fill();
  ink(ctx, 5.5);
  // tail fluke
  ctx.fillStyle = '#4a86b8';
  const wag = Math.sin(t * 3.2) * 12;
  ctx.beginPath();
  ctx.moveTo(-118, 0);
  ctx.lineTo(-176, -38 + wag);
  ctx.lineTo(-162, 2 + wag);
  ctx.lineTo(-176, 40 + wag);
  ctx.closePath();
  ctx.fill();
  ink(ctx, 4.5);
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
  const nilaBlink = 1 - blinkAmount(t, 0.71) * 0.9;
  ctx.fillStyle = '#0a2438';
  ctx.beginPath();
  ctx.ellipse(88, -12, 6, 6 * nilaBlink, 0, 0, 6.29);
  ctx.fill();
  if (nilaBlink > 0.35) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(90, -14, 2.2, 0, 6.29);
    ctx.fill();
  }
  // saddle blanket
  ctx.fillStyle = '#14586e';
  ctx.beginPath();
  ctx.ellipse(-8, -40, 34, 10, -0.05, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#8dffc8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-8, -40, 34, 10, -0.05, 0, 6.29);
  ctx.stroke();
  ctx.restore();
}

// Boro the ancient turtle, big enough to ride, garden on his shell.
export function drawTurtleMount(ctx, x, y, s, facing, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.9) * 7);
  ctx.scale(facing * s, s);
  dropShadow(ctx, 0, 60, 118, 30, 0.32);
  const paddle = Math.sin(t * 2.1) * 0.45;
  ctx.fillStyle = '#2e7d6b';
  for (const [fx, fy, ph] of [[52, 30, 0], [-52, 30, 3.14]]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(paddle * (ph ? -1 : 1) + (ph ? 0.5 : -0.5));
    ctx.beginPath();
    ctx.ellipse(24, 0, 36, 13, 0, 0, 6.29);
    ctx.fill();
    ink(ctx, 4);
    ctx.restore();
  }
  const shell = ctx.createRadialGradient(-12, -28, 10, 0, 0, 96);
  shell.addColorStop(0, '#5cb894');
  shell.addColorStop(1, '#1d5c4a');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 52, 0, 0, 6.29);
  ctx.fill();
  ink(ctx, 6);
  ctx.strokeStyle = 'rgba(220,255,235,0.34)';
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
  glow(ctx, 44, -62, 44, 'rgba(255,209,102,0.95)', 0.5);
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
  ctx.arc(104, -6 + Math.sin(t * 1.3) * 2.5, 23, 0, 6.29);
  ctx.fill();
  ink(ctx, 4.5);
  const boroBlink = 1 - blinkAmount(t, 0.29) * 0.9;
  ctx.fillStyle = '#0a2e26';
  ctx.beginPath();
  ctx.ellipse(114, -12 + Math.sin(t * 1.3) * 2.5, 5, 5 * boroBlink, 0, 0, 6.29);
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

// Ice ceiling with hanging icicles (Frozen Crown surface). Round-4: the
// ceiling is capped at the Frozen Crown's east edge so it never roofs
// over the Skyward Sea; pass opts {x0, x1} if world.js moves the region.
export function drawIceCeiling(ctx, camera, viewW, t, icicles, opts = {}) {
  ctx.save();
  const ceilX0 = opts.x0 != null ? opts.x0 : 6500;
  const ceilX1 = opts.x1 != null ? opts.x1 : 9950;
  const x0 = Math.max(camera.x - viewW / camera.zoom, ceilX0);
  const x1 = Math.min(camera.x + viewW / camera.zoom, ceilX1);
  if (x1 <= x0) { ctx.restore(); return; }
  const grad = ctx.createLinearGradient(0, 60, 0, 330);
  grad.addColorStop(0, 'rgba(225,246,255,0.97)');
  grad.addColorStop(1, 'rgba(140,205,240,0.88)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x0, 40);
  for (let x = x0; x <= x1; x += 90) {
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

// ================= round-4 expansion art =================
// Everything below is additive. Screen-space helpers take (ctx, viewW,
// viewH, ...) and are meant to be called outside the world transform;
// world-space helpers take world coordinates like the round-3 landmarks.
// Region ids: 'shallows' | 'abyss' | 'frozen' | 'skyward' (aliases and
// unknown ids are normalised defensively). Mount ids: 'aria' | 'boro' |
// 'nila' | 'vesper-fish' | 'lumen-squid' (aliases likewise).

const TAU = 6.283185307;

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// 0 = eyes open, 1 = fully blinked shut. A short blink every ~4.3s.
export function blinkAmount(t, phase = 0) {
  const c = ((t * 0.23 + phase) % 1 + 1) % 1;
  return c < 0.035 ? Math.sin((c / 0.035) * Math.PI) : 0;
}
export function breathScale(t, rate = 1, amp = 0.02, phase = 0) {
  return 1 + Math.sin(t * rate + phase) * amp;
}

export function normalizeRegionId(id) {
  if (!id) return 'shallows';
  const s = String(id).toLowerCase();
  if (s.includes('sky') || s.includes('cloud') || s.includes('above')) return 'skyward';
  if (s.includes('froz') || s.includes('ice') || s.includes('aurora') || s.includes('crown')) return 'frozen';
  if (s.includes('abyss') || s.includes('ember') || s.includes('trench') || s.includes('forge')) return 'abyss';
  return 'shallows';
}

export const REGION_ART = {
  shallows: {
    id: 'shallows', hue: 190, ray: '150,225,255', rayAlpha: 0.1,
    tintTop: 'rgba(30,140,190,0.10)', tintBottom: 'rgba(2,30,58,0.30)',
    far: 'rgba(10,58,92,0.55)', mid: 'rgba(6,40,68,0.72)', accent: '#8ef4ff',
    particle: 'plankton',
  },
  abyss: {
    id: 'abyss', hue: 24, ray: '255,170,100', rayAlpha: 0.055,
    tintTop: 'rgba(90,40,20,0.12)', tintBottom: 'rgba(4,6,20,0.46)',
    far: 'rgba(24,16,34,0.62)', mid: 'rgba(12,8,22,0.80)', accent: '#ff9a4d',
    particle: 'ash',
  },
  frozen: {
    id: 'frozen', hue: 205, ray: '170,240,220', rayAlpha: 0.11,
    tintTop: 'rgba(90,200,230,0.10)', tintBottom: 'rgba(4,26,56,0.34)',
    far: 'rgba(16,62,96,0.55)', mid: 'rgba(8,42,72,0.74)', accent: '#8dffc8',
    particle: 'shards',
  },
  skyward: {
    id: 'skyward', hue: 46, ray: '255,226,160', rayAlpha: 0.115,
    tintTop: 'rgba(70,120,175,0.08)', tintBottom: 'rgba(14,42,82,0.36)',
    far: 'rgba(44,82,128,0.55)', mid: 'rgba(22,52,92,0.74)', accent: '#ffd166',
    particle: 'songdust',
  },
};
export function getRegionArt(id) { return REGION_ART[normalizeRegionId(id)]; }

// Screen-space regional colour grade. Call after the world, before HUD.
// depth01: 0 at the surface, 1 in the trench (darkens + cools the grade).
export function drawRegionTint(ctx, viewW, viewH, regionId, depth01 = 0, t = 0, alpha = 1) {
  const art = getRegionArt(regionId);
  const d = clamp01(depth01);
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, art.tintTop);
  grad.addColorStop(1, art.tintBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);
  if (d > 0.05) {
    ctx.fillStyle = `rgba(1,8,22,${(d * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  // a breathing wash of the region accent from the top edge
  const wash = ctx.createLinearGradient(0, 0, 0, viewH * 0.42);
  wash.addColorStop(0, `hsla(${art.hue},95%,72%,${0.022 + Math.sin(t * 0.5) * 0.008})`);
  wash.addColorStop(1, 'hsla(0,0%,0%,0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, viewW, viewH * 0.42);
  ctx.restore();
}

export function drawVignette(ctx, viewW, viewH, strength = 0.5, regionId = 'shallows') {
  const art = getRegionArt(regionId);
  const k = art.id === 'skyward' ? 1.35 : 1.12;
  ctx.save();
  const vig = ctx.createRadialGradient(
    viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.36,
    viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.6);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.62, `hsla(${art.hue},80%,4%,${clamp01(strength * 0.32 * k)})`);
  vig.addColorStop(1, `hsla(${art.hue},80%,4%,${clamp01(strength * k)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}
export const drawArtVignette = drawVignette;

// One soft volumetric shaft in world space. angle 0 = pointing +x,
// Math.PI/2 = straight down. Nested passes fake a soft edge.
export function drawLightShaft(ctx, x, y, length, width, angle, color, alpha = 0.3, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.sin(t * 0.4 + x * 0.01) * 0.03);
  ctx.globalCompositeOperation = 'screen';
  alpha *= 0.62;
  for (let pass = 0; pass < 3; pass++) {
    const w = width * (1 - pass * 0.26);
    const grad = ctx.createLinearGradient(0, 0, length, 0);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * (0.4 + pass * 0.3);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.22);
    ctx.lineTo(length, -w * 0.62);
    ctx.lineTo(length, w * 0.62);
    ctx.lineTo(0, w * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Screen-space god rays slanting from the surface. Replaces / augments the
// inline rays in main.js drawBackground; brightness follows region + depth
// so the Abyss stays moody and the Skyward Sea glows gold. opts: {alpha,
// count, slant}. camera may be null (treated as origin).
export function drawGodRays(ctx, camera, viewW, viewH, t, regionId, opts = {}) {
  const art = getRegionArt(regionId);
  const camX = camera ? camera.x || 0 : 0;
  const camY = camera ? camera.y || 0 : 0;
  const depthFade = clamp01(1.25 - camY / 2600);
  const baseAlpha = (opts.alpha != null ? opts.alpha : art.rayAlpha) * depthFade;
  if (baseAlpha <= 0.004) return;
  const count = opts.count || (art.id === 'skyward' ? 6 : 6);
  const slant = opts.slant != null ? opts.slant : (art.id === 'skyward' ? 240 : 150);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const span = viewW + 420;
    const rx = (((i * 263 + hash01(i * 7 + 1) * 120 - camX * 0.22) % span) + span) % span - 210;
    const sway = Math.sin(t * 0.24 + i * 1.9) * 38;
    const flicker = 0.72 + 0.28 * Math.sin(t * 0.37 + i * 2.6);
    for (let pass = 0; pass < 3; pass++) {
      const w = (86 - pass * 24) * (0.8 + hash01(i * 13) * 0.5);
      const grad = ctx.createLinearGradient(rx, 0, rx + slant * 0.4, viewH);
      grad.addColorStop(0, `rgba(${art.ray},${(baseAlpha * flicker * (0.22 + pass * 0.2)).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${art.ray},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx - w / 2, -24);
      ctx.lineTo(rx + w / 2, -24);
      ctx.lineTo(rx + w / 2 + slant + sway, viewH + 24);
      ctx.lineTo(rx - w / 2 + slant + sway, viewH + 24);
      ctx.closePath();
      ctx.fill();
    }
    // dust motes drifting inside the beam
    ctx.fillStyle = `rgba(${art.ray},${Math.min(0.35, baseAlpha * 1.6).toFixed(3)})`;
    for (let m = 0; m < 5; m++) {
      const f = (hash01(i * 31 + m * 7) + t * 0.014 * (1 + m * 0.2)) % 1;
      const mx = rx + slant * f + sway * f + Math.sin(t + m * 2.2 + i) * 14;
      ctx.beginPath();
      ctx.arc(mx, f * viewH, 1.4 + hash01(m + i) * 2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Aurora curtains for the Frozen Crown (and a faint echo in Skyward).
export function drawAuroraCurtain(ctx, camera, viewW, viewH, t, alpha = 0.5) {
  const camX = camera ? camera.x || 0 : 0;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.lineCap = 'round';
  const bands = [
    ['90,255,190', 0.34, 30], ['120,200,255', 0.26, 22], ['255,140,230', 0.18, 15],
  ];
  bands.forEach(([rgb, a, w], band) => {
    ctx.strokeStyle = `rgba(${rgb},${(a * alpha).toFixed(3)})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let sx = -40; sx <= viewW + 40; sx += 46) {
      const wx = sx + camX * 0.12;
      const py = viewH * 0.1 + band * 44
        + Math.sin(wx * 0.004 + t * 0.55 + band * 1.6) * 42
        + Math.sin(wx * 0.011 - t * 0.3) * 16;
      if (sx === -40) ctx.moveTo(sx, py);
      else ctx.lineTo(sx, py);
    }
    ctx.stroke();
    // hanging rays under the band
    ctx.lineWidth = 3;
    for (let sx = 20; sx < viewW; sx += 92) {
      const wx = sx + camX * 0.12;
      const top = viewH * 0.1 + band * 44 + Math.sin(wx * 0.004 + t * 0.55 + band * 1.6) * 42;
      const len = 70 + hash01(sx + band * 99) * 110 + Math.sin(t * 0.8 + sx) * 18;
      ctx.strokeStyle = `rgba(${rgb},${(a * alpha * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(sx, top);
      ctx.lineTo(sx + 12, top + len);
      ctx.stroke();
    }
  });
  ctx.restore();
}

// ---- parallax silhouettes (screen space, behind the world) ----
function silhouetteShip(ctx, x, y, s, color, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 0.3 + x) * 0.012 - 0.05);
  ctx.fillStyle = color;
  ctx.beginPath(); // hull
  ctx.moveTo(-120, 0); ctx.lineTo(118, 0); ctx.lineTo(82, 44); ctx.lineTo(-78, 44);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-86, -34, 52, 36); // stern castle
  ctx.fillRect(58, -24, 40, 26);
  for (const mx of [-38, 6, 48]) { // masts + torn sails
    ctx.fillRect(mx - 3, -168, 6, 168);
    ctx.beginPath();
    ctx.moveTo(mx, -162);
    ctx.quadraticCurveTo(mx + 46, -118, mx + 4, -72);
    ctx.quadraticCurveTo(mx + 22, -118, mx, -162);
    ctx.fill();
  }
  ctx.restore();
}
function silhouetteTower(ctx, x, y, w, h, color, litRgb, seed, t) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h);
  ctx.lineTo(x - w * 0.1, y - h - 26 - hash01(seed) * 30);
  ctx.lineTo(x + w / 2, y - h + 8);
  ctx.closePath(); ctx.fill();
  if (litRgb) {
    for (let r = 0; r < Math.floor(h / 34); r++) {
      for (let c = 0; c < Math.max(1, Math.floor(w / 26)); c++) {
        if (hash01(seed * 17 + r * 7 + c * 3) < 0.42) continue;
        const flick = 0.55 + 0.45 * Math.sin(t * 1.7 + seed + r * 2 + c);
        ctx.fillStyle = `rgba(${litRgb},${(0.75 * flick).toFixed(3)})`;
        ctx.fillRect(x - w / 2 + 8 + c * 26, y - h + 16 + r * 34, 9, 13);
      }
    }
  }
  ctx.restore();
}

// Four depth layers: far ridge, mid landmarks-by-region (wrecked galleon,
// vent chimneys, icebergs, floating isles + drowned towers), mist/cloud
// band, and a near bottom fringe. Alphas are kept low so gameplay reads.
export function drawParallaxBackground(ctx, camera, viewW, viewH, t, regionId) {
  const art = getRegionArt(regionId);
  const camX = camera ? camera.x || 0 : 0;
  const camY = camera ? camera.y || 1100 : 1100;
  const yOff = Math.max(-130, Math.min(170, (camY - 1100) * 0.16));
  ctx.save();
  // far ridge / island chain
  ctx.fillStyle = art.far;
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let sx = 0; sx <= viewW; sx += 56) {
    const wx = camX * 0.18 + sx;
    const h = Math.sin(wx * 0.0016 + 2.1) * 96 + Math.sin(wx * 0.0052) * 46
      + hash01(Math.floor(wx / 56)) * 22;
    ctx.lineTo(sx, viewH * 0.74 + h * 0.7 + yOff * 0.5);
  }
  ctx.lineTo(viewW, viewH);
  ctx.closePath();
  ctx.fill();
  // mid layer: one feature per ~560px of parallax space
  const spacing = 560;
  const startSeg = Math.floor((camX * 0.38 - 320) / spacing);
  for (let seg = startSeg; seg < startSeg + Math.ceil(viewW / spacing) + 2; seg++) {
    const fx = seg * spacing - camX * 0.38 + hash01(seg * 3) * 190;
    const baseY = viewH * 0.86 + yOff + hash01(seg * 5) * 30;
    const kind = Math.floor(hash01(seg * 11) * 3);
    if (art.id === 'skyward') {
      if (kind === 0) drawFloatingIsland(ctx, fx, baseY - 300 - hash01(seg) * 130,
        0.62 + hash01(seg * 7) * 0.4, t, { silhouette: art.mid, waterfall: true });
      else silhouetteTower(ctx, fx, baseY + 60, 74 + hash01(seg) * 46,
        300 + hash01(seg * 9) * 260, art.mid, '255,214,150', seg, t);
    } else if (art.id === 'frozen') {
      ctx.fillStyle = art.mid;
      ctx.beginPath(); // iceberg shard
      const ih = 190 + hash01(seg * 7) * 240;
      ctx.moveTo(fx - 110, baseY + 40);
      ctx.lineTo(fx - 30, baseY - ih);
      ctx.lineTo(fx + 26, baseY - ih * 0.62);
      ctx.lineTo(fx + 104, baseY + 40);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200,240,255,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx - 30, baseY - ih);
      ctx.lineTo(fx - 6, baseY + 30);
      ctx.stroke();
    } else if (art.id === 'abyss') {
      if (kind === 0) silhouetteShip(ctx, fx, baseY - 60, 0.9, art.mid, t);
      else { // black-smoker cone with a faint ember crown
        ctx.fillStyle = art.mid;
        const ch = 240 + hash01(seg * 7) * 220;
        ctx.beginPath();
        ctx.moveTo(fx - 96, baseY + 50);
        ctx.lineTo(fx - 18, baseY - ch);
        ctx.lineTo(fx + 30, baseY - ch + 16);
        ctx.lineTo(fx + 100, baseY + 50);
        ctx.closePath(); ctx.fill();
        glow(ctx, fx + 4, baseY - ch, 54, 'rgba(255,130,40,0.8)',
          0.4 + Math.sin(t * 1.6 + seg) * 0.14);
      }
    } else {
      if (kind === 0) silhouetteShip(ctx, fx, baseY - 46, 1.0, art.mid, t);
      else { // drowned arch
        ctx.strokeStyle = art.mid;
        ctx.lineWidth = 34;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(fx, baseY + 30, 130 + hash01(seg) * 60, Math.PI, 0);
        ctx.stroke();
      }
    }
  }
  // mist / cloud-sea band
  const bandY = viewH * (art.id === 'skyward' ? 0.8 : 0.9) + yOff * 0.6;
  const mist = ctx.createLinearGradient(0, bandY - 70, 0, bandY + 130);
  mist.addColorStop(0, 'rgba(190,230,255,0)');
  mist.addColorStop(0.55, art.id === 'skyward' ? 'rgba(225,240,252,0.18)' : 'rgba(160,215,245,0.1)');
  mist.addColorStop(1, 'rgba(190,230,255,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, bandY - 70, viewW, 200);
  if (art.id === 'skyward') {
    for (let i = 0; i < 9; i++) {
      const cx = (((i * 211 - camX * 0.5 + Math.sin(t * 0.16 + i) * 22) % (viewW + 340))
        + viewW + 340) % (viewW + 340) - 170;
      drawCloud(ctx, cx, bandY + 26 + hash01(i * 3) * 44, 0.9 + hash01(i) * 0.9, 0.34, t, i * 1.7);
    }
  }
  ctx.restore();
}
export const drawFarSilhouettes = drawParallaxBackground;

// Near foreground fringe (screen space, after the world): dark kelp / rock /
// cloud silhouettes hugging the bottom corners so the centre stays clear.
export function drawForegroundSilhouettes(ctx, camera, viewW, viewH, t, regionId) {
  const art = getRegionArt(regionId);
  const camX = camera ? camera.x || 0 : 0;
  ctx.save();
  if (art.id === 'skyward') {
    for (const [fx, s] of [[40, 1.5], [viewW - 30, 1.8], [viewW * 0.16, 1.0], [viewW * 0.86, 1.1]]) {
      drawCloud(ctx, fx + Math.sin(t * 0.22 + fx) * 14, viewH + 26, s, 0.6, t, fx * 0.01);
    }
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(2,16,30,0.82)';
  for (let i = 0; i < 9; i++) {
    const fx = (((i * 237 - camX * 1.22) % (viewW + 360)) + viewW + 360) % (viewW + 360) - 180;
    const edge = Math.min(fx, viewW - fx);
    if (edge > viewW * 0.34 && i % 2 === 0) continue; // keep the middle open
    const fh = 70 + hash01(i * 7 + Math.floor(camX / 237)) * 120;
    ctx.beginPath();
    ctx.moveTo(fx - 86, viewH + 10);
    ctx.quadraticCurveTo(fx - 26, viewH - fh, fx + Math.sin(t * 0.7 + i * 1.8) * 13, viewH - fh - 34);
    ctx.quadraticCurveTo(fx + 42, viewH - fh * 0.55, fx + 92, viewH + 10);
    ctx.closePath();
    ctx.fill();
    if (art.id !== 'abyss') { // kelp fronds off the rocks
      ctx.strokeStyle = 'rgba(4,34,44,0.85)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, viewH - fh * 0.5);
      ctx.quadraticCurveTo(fx + Math.sin(t * 0.9 + i) * 26, viewH - fh - 70,
        fx + Math.sin(t * 0.9 + i + 1) * 40, viewH - fh - 138);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- ambient particle fields ----
// Deterministic screen-space fields: no state to update, wrap by camera
// parallax + time. Kind by region: shallows = plankton + bubbles,
// abyss = ember ash + bubbles, frozen = aurora shards, skyward = golden
// song-dust. Pass a field from createAmbientParticles to control density.
export function createAmbientParticles(count = 130, regionId = 'shallows', seed = 7) {
  const art = getRegionArt(regionId);
  const out = [];
  for (let i = 0; i < count; i++) {
    const roll = hash01(seed * 101 + i * 3);
    let kind = art.particle;
    if (roll > 0.82) kind = 'bubble';
    else if (roll > 0.68 && art.id !== 'skyward') kind = 'plankton';
    out.push({
      u: hash01(seed * 57 + i * 5), v: hash01(seed * 71 + i * 9),
      r: 0.9 + hash01(i * 13 + seed) * 2.4, phase: hash01(i * 17) * TAU,
      speed: 0.5 + hash01(i * 19) * 1.1, kind,
      hue: [190, 160, 320, 45][Math.floor(hash01(i * 23) * 4)],
    });
  }
  return out;
}

const defaultParticleFields = {};
export function drawAmbientParticles(ctx, camera, viewW, viewH, t, regionId, particles) {
  const art = getRegionArt(regionId);
  const camX = camera ? camera.x || 0 : 0;
  const camY = camera ? camera.y || 0 : 0;
  const field = particles && particles.length
    ? particles
    : (defaultParticleFields[art.id]
      || (defaultParticleFields[art.id] = createAmbientParticles(90, art.id, 7)));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const p of field) {
    const drift = p.kind === 'bubble' ? -t * 0.045 * p.speed
      : p.kind === 'ash' ? -t * 0.02 * p.speed
      : p.kind === 'shards' ? t * 0.016 * p.speed
      : Math.sin(t * 0.3 + p.phase) * 0.012;
    const sway = Math.sin(t * (0.6 + p.speed * 0.4) + p.phase) * 15;
    const px = (((p.u * viewW - camX * 0.34 + sway) % viewW) + viewW) % viewW;
    const py = (((p.v + drift) % 1 + 1) % 1) * viewH
      + Math.cos(t * 0.45 + p.phase) * 9 - ((camY * 0.05) % 40);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + p.phase));
    if (p.kind === 'bubble') {
      ctx.strokeStyle = `rgba(210,245,255,${0.55 * tw})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(px, py, p.r * 1.9, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${0.5 * tw})`;
      ctx.beginPath();
      ctx.arc(px - p.r * 0.6, py - p.r * 0.7, p.r * 0.45, 0, TAU);
      ctx.fill();
    } else if (p.kind === 'ash') {
      const ember = hash01(p.phase * 91) > 0.55;
      ctx.fillStyle = ember
        ? `hsla(${26 + tw * 14},96%,${52 + tw * 22}%,${0.85 * tw})`
        : `rgba(185,175,170,${0.42 * tw})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r * (ember ? 0.9 : 1.25), 0, TAU);
      ctx.fill();
    } else if (p.kind === 'shards') {
      // tiny aurora diamond, slowly rotating as it sinks
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 0.7 * p.speed + p.phase);
      ctx.fillStyle = `hsla(${150 + (p.hue % 90)},95%,80%,${0.8 * tw})`;
      const r = p.r * 2.1;
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.45, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.45, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (p.kind === 'songdust') {
      ctx.fillStyle = `rgba(255,214,120,${0.5 * tw})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r * 1.15, 0, TAU);
      ctx.fill();
      if (hash01(p.phase * 57) > 0.86) { // the odd drifting note glyph
        ctx.fillStyle = `rgba(255,233,168,${0.45 * tw})`;
        ctx.font = `${11 + p.r * 4}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♪', px + 7, py - 6);
      }
    } else { // plankton
      ctx.fillStyle = `hsla(${p.hue},95%,82%,${0.72 * tw})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
export const drawPlanktonField = drawAmbientParticles;
export const drawParticleField = drawAmbientParticles;

// World-space bubble column (vents, helmet, squid ink-sparkle, ...).
export function drawBubbleStream(ctx, x, y, t, count = 14, spread = 26, rise = 280) {
  ctx.save();
  ctx.strokeStyle = 'rgba(210,245,255,0.72)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < count; i++) {
    const bt = (t * 0.3 + i / count + hash01(i * 7 + x) * 0.1) % 1;
    const bx = x + Math.sin(t * 2.4 + i * 2.1) * spread * bt + (hash01(i * 3) - 0.5) * spread;
    const by = y - bt * rise;
    ctx.globalAlpha = 0.85 * (1 - bt * 0.8);
    ctx.beginPath();
    ctx.arc(bx, by, 2.4 + bt * 6, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(bx - 1.6, by - 2, 1.3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Golden song-dust orbiting a point in world space (boss, awake giants).
export function drawGoldenSongDust(ctx, cx, cy, radius, t, count = 42) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const a = t * (0.24 + hash01(i * 7) * 0.3) + i * 2.4;
    const r = radius * (0.35 + hash01(i * 11) * 0.75) + Math.sin(t * 1.3 + i) * 16;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.62 - ((t * 26 + i * 37) % 90);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2 + i * 1.7));
    ctx.fillStyle = `rgba(255,214,120,${0.55 * tw})`;
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + hash01(i * 3) * 2.6, 0, TAU);
    ctx.fill();
    if (i % 7 === 0) {
      ctx.fillStyle = `rgba(255,240,200,${0.55 * tw})`;
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(['♪', '♫', '♬'][i % 3], px + 12, py - 8);
    }
  }
  ctx.restore();
}

// ---- Skyward Sea: floating islands, waterfalls, cloud sea, sunken city ----
export function drawCloud(ctx, x, y, s = 1, alpha = 0.9, t = 0, phase = 0) {
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.24 + phase) * 9 * s, y + Math.sin(t * 0.4 + phase * 2) * 4 * s);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  const puffs = [[-72, 8, 46], [-30, -14, 58], [22, -20, 64], [70, 4, 48], [0, 12, 56]];
  ctx.fillStyle = 'rgba(168,202,230,0.92)'; // shaded belly
  for (const [px, py, r] of puffs) {
    ctx.beginPath(); ctx.ellipse(px, py + 13, r, r * 0.52, 0, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(232,244,253,0.96)';
  for (const [px, py, r] of puffs) {
    ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.56, 0, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,232,180,0.26)'; // sun-kissed tops
  for (const [px, py, r] of puffs.slice(1, 4)) {
    ctx.beginPath(); ctx.ellipse(px - 8, py - r * 0.3, r * 0.62, r * 0.26, -0.15, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// A row of clouds forming the sea surface of the Skyward Sea (world space).
export function drawCloudSea(ctx, x0, x1, y, t, scale = 1) {
  ctx.save();
  const mist = ctx.createLinearGradient(0, y - 40, 0, y + 300 * scale);
  mist.addColorStop(0, 'rgba(240,248,255,0)');
  mist.addColorStop(0.4, 'rgba(220,238,252,0.24)');
  mist.addColorStop(1, 'rgba(200,228,250,0.08)');
  ctx.fillStyle = mist;
  ctx.fillRect(x0, y - 40, x1 - x0, 340 * scale);
  const step = 168 * scale;
  const start = Math.floor(x0 / step);
  for (let i = start; i * step < x1 + step; i++) {
    const cx = i * step + hash01(i * 7) * 70;
    drawCloud(ctx, cx, y + hash01(i * 3) * 46 * scale,
      scale * (0.95 + hash01(i * 5) * 0.85), 0.86, t, i * 1.31);
  }
  ctx.restore();
}

export function drawWaterfall(ctx, x, y, length = 440, width = 54, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  const body = ctx.createLinearGradient(0, 0, 0, length);
  body.addColorStop(0, 'rgba(205,238,252,0.7)');
  body.addColorStop(0.7, 'rgba(125,205,242,0.42)');
  body.addColorStop(1, 'rgba(190,240,255,0.12)');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-width / 2, 0);
  ctx.quadraticCurveTo(-width * 0.34, length * 0.55, -width * 0.52, length);
  ctx.lineTo(width * 0.52, length);
  ctx.quadraticCurveTo(width * 0.34, length * 0.55, width / 2, 0);
  ctx.closePath();
  ctx.fill();
  // falling streaks
  ctx.strokeStyle = 'rgba(240,250,255,0.5)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const sx = -width / 2 + (i / 8) * width + Math.sin(i * 7.3) * 4;
    const off = (t * 340 + i * 83) % 150;
    ctx.lineWidth = 2.4 + hash01(i * 3) * 2.4;
    for (let seg = -1; seg < length / 150; seg++) {
      const sy = seg * 150 + off;
      ctx.globalAlpha = 0.7 * (1 - sy / (length + 120));
      ctx.beginPath();
      ctx.moveTo(sx, Math.max(0, sy));
      ctx.lineTo(sx + Math.sin(sy * 0.02 + i) * 3, Math.min(length, sy + 74));
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // foam + mist where it lands
  glow(ctx, 0, length, width * 1.5, 'rgba(220,248,255,0.9)', 0.35);
  ctx.fillStyle = 'rgba(235,246,253,0.82)';
  for (let i = 0; i < 7; i++) {
    const fx = (hash01(i * 9) - 0.5) * width * 1.7;
    const fr = 11 + hash01(i * 4) * 17 + Math.sin(t * 2.6 + i * 1.9) * 3;
    ctx.beginPath();
    ctx.ellipse(fx, length + 4, fr, fr * 0.42, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Floating island: grass cap, tapered rock keel, tree, shrine, waterfall.
// opts: {waterfall, silhouette (flat colour for parallax), tree, shrine}
export function drawFloatingIsland(ctx, x, y, s = 1, t = 0, opts = {}) {
  const bob = Math.sin(t * 0.55 + x * 0.01) * 11;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  const flat = opts.silhouette || null;
  if (opts.waterfall !== false) {
    drawWaterfall(ctx, 96, 26, opts.waterfallLength || 400, 42, t);
  }
  // rock keel
  const rock = ctx.createLinearGradient(0, 0, 0, 300);
  rock.addColorStop(0, flat || '#5d7d94');
  rock.addColorStop(1, flat || '#233d54');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(-168, 0);
  ctx.quadraticCurveTo(-120, 120, -34, 238);
  ctx.quadraticCurveTo(-8, 288, 6, 306);
  ctx.quadraticCurveTo(30, 240, 92, 128);
  ctx.quadraticCurveTo(140, 62, 168, 0);
  ctx.closePath();
  ctx.fill();
  if (!flat) ink(ctx, 5);
  if (!flat) { // strata + hanging crystals and roots
    ctx.strokeStyle = 'rgba(190,230,250,0.35)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const sy = 52 + i * 52, sw = 140 - i * 30;
      ctx.beginPath();
      ctx.moveTo(-sw, sy);
      ctx.quadraticCurveTo(0, sy + 24, sw, sy - 6);
      ctx.stroke();
    }
    for (const [cx, cl] of [[-72, 62], [44, 84], [104, 48]]) {
      const cg = ctx.createLinearGradient(cx, 90, cx, 90 + cl);
      cg.addColorStop(0, 'rgba(160,240,255,0.95)');
      cg.addColorStop(1, 'rgba(255,180,235,0.85)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cx - 11, 92); ctx.lineTo(cx, 92 + cl); ctx.lineTo(cx + 11, 92);
      ctx.closePath(); ctx.fill();
    }
    glow(ctx, 44, 150, 52, 'rgba(150,240,255,0.8)', 0.26 + Math.sin(t * 1.8) * 0.08);
    ctx.strokeStyle = 'rgba(46,94,62,0.9)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const rx = -120 + i * 56;
      ctx.beginPath();
      ctx.moveTo(rx, 6);
      ctx.quadraticCurveTo(rx + Math.sin(t * 0.9 + i) * 12, 66, rx + Math.sin(t * 0.9 + i + 1) * 18, 112);
      ctx.stroke();
    }
  }
  // grass cap
  const grass = ctx.createLinearGradient(0, -44, 0, 16);
  grass.addColorStop(0, flat || '#5fb586');
  grass.addColorStop(1, flat || '#2e8a63');
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.ellipse(0, -6, 176, 42, 0, 0, TAU);
  ctx.fill();
  if (!flat) ink(ctx, 4.5);
  if (!flat) {
    ctx.fillStyle = 'rgba(255,244,190,0.3)';
    ctx.beginPath();
    ctx.ellipse(-40, -26, 104, 20, -0.08, 0, TAU);
    ctx.fill();
    // flowers
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = ['#ff7ac6', '#ffd166', '#ffffff', '#b79aff'][i % 4];
      ctx.beginPath();
      ctx.arc(-140 + hash01(i * 7 + x) * 280, -26 + hash01(i * 3) * 26, 3.6, 0, TAU);
      ctx.fill();
    }
  }
  if (opts.tree !== false) { // wind-bent tree with a round canopy
    ctx.strokeStyle = flat || '#4a3423';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-58, -26);
    ctx.quadraticCurveTo(-48, -96, -22 + Math.sin(t * 0.8) * 5, -138);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-40, -92);
    ctx.quadraticCurveTo(-78, -116, -104, -104 + Math.sin(t * 1.1) * 5);
    ctx.stroke();
    const leaf = flat || '#2e8559';
    ctx.fillStyle = leaf;
    for (const [lx, ly, lr] of [[-24, -162, 52], [-76, -128, 38], [22, -138, 40], [-16, -118, 44]]) {
      ctx.beginPath();
      ctx.arc(lx + Math.sin(t * 0.9 + lx) * 4, ly, lr, 0, TAU);
      ctx.fill();
      if (!flat) ink(ctx, 3.6);
    }
    if (!flat) {
      ctx.fillStyle = 'rgba(190,255,205,0.38)';
      for (const [lx, ly, lr] of [[-40, -182, 26], [6, -152, 20]]) {
        ctx.beginPath(); ctx.arc(lx, ly, lr, 0, TAU); ctx.fill();
      }
    }
  }
  if (opts.shrine !== false && !flat) { // tiny song-shrine
    ctx.fillStyle = '#e8f2f6';
    ctx.fillRect(58, -84, 10, 58);
    ctx.fillRect(104, -84, 10, 58);
    ctx.fillStyle = '#c94f5e';
    ctx.beginPath();
    ctx.moveTo(44, -84); ctx.lineTo(86, -122); ctx.lineTo(128, -84);
    ctx.closePath(); ctx.fill();
    glow(ctx, 86, -58, 38, 'rgba(255,209,102,0.95)', 0.45);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', 86, -48 + Math.sin(t * 2) * 3);
  }
  ctx.restore();
}
export const drawSkyIsland = drawFloatingIsland;

export function drawRainbowArc(ctx, x, y, r, t, alpha = 0.4) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  alpha *= 0.68;
  ctx.lineCap = 'round';
  const hues = [0, 32, 52, 130, 199, 276];
  hues.forEach((hue, i) => {
    ctx.strokeStyle = `hsla(${hue},95%,72%,${alpha * (0.85 - i * 0.09)})`;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(x, y, r - i * 14, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
  });
  ctx.restore();
  void t;
}

// The Sunken City: drowned high-rises with lit windows, a sky-bridge,
// antenna beacons and vines — Skyward Sea's answer to the cathedral.
export function drawSunkenCity(ctx, x, seabed, t, opts = {}) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -330, 380, 'rgba(255,205,130,0.5)', 0.28);
  const towers = [
    [-330, 96, 430, -0.03], [-212, 78, 610, 0.015], [-96, 104, 520, 0],
    [28, 84, 700, -0.012], [148, 98, 470, 0.04], [262, 76, 580, -0.02], [362, 88, 380, 0.05],
  ];
  for (const [tx, tw, th, tilt] of towers) {
    ctx.save();
    ctx.translate(tx, 0);
    ctx.rotate(tilt);
    const grad = ctx.createLinearGradient(-tw / 2, -th, tw / 2, 0);
    grad.addColorStop(0, '#4a6d8c');
    grad.addColorStop(0.55, '#2c4a63');
    grad.addColorStop(1, '#16293e');
    ctx.fillStyle = grad;
    ctx.fillRect(-tw / 2, -th, tw, th);
    // broken crown
    ctx.beginPath();
    ctx.moveTo(-tw / 2, -th);
    ctx.lineTo(-tw * 0.16, -th - 34 - hash01(tx) * 30);
    ctx.lineTo(tw * 0.2, -th - 10);
    ctx.lineTo(tw / 2, -th - 44);
    ctx.lineTo(tw / 2, -th);
    ctx.closePath();
    ctx.fill();
    // lit windows, warm and cyan
    for (let r = 0; r < Math.floor(th / 42); r++) {
      for (let c = 0; c < Math.floor(tw / 27); c++) {
        const h = hash01(tx * 3 + r * 11 + c * 7);
        if (h < 0.46) continue;
        const flick = 0.6 + 0.4 * Math.sin(t * 1.4 + h * 40);
        ctx.fillStyle = h > 0.82
          ? `rgba(150,240,255,${0.72 * flick})` : `rgba(255,205,130,${0.74 * flick})`;
        ctx.fillRect(-tw / 2 + 10 + c * 27, -th + 22 + r * 42, 13, 19);
      }
    }
    // vines / coral creeping up one face
    ctx.strokeStyle = 'rgba(63,174,114,0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-tw / 2 + 8, 0);
    for (let i = 1; i <= 5; i++) {
      ctx.lineTo(-tw / 2 + 8 + Math.sin(i * 1.8 + tx) * 15, -th * 0.13 * i);
    }
    ctx.stroke();
    ctx.restore();
  }
  // sky-bridge between the two tallest towers, lanterns strung along it
  ctx.strokeStyle = '#33566f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-212, -540);
  ctx.quadraticCurveTo(-60, -478, 28, -624);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const f = i / 8;
    const bx = -212 + (28 + 212) * f;
    const by = -540 + (-624 + 540) * f + Math.sin(f * Math.PI) * 34 + 20;
    glow(ctx, bx, by, 26, 'rgba(255,209,102,0.95)', 0.42);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, TAU);
    ctx.fill();
  }
  // antenna beacon on the tallest tower
  ctx.strokeStyle = '#9fc6dd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, -706);
  ctx.lineTo(28, -806);
  ctx.stroke();
  const beacon = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.9));
  glow(ctx, 28, -812, 64, 'rgba(255,110,110,0.95)', beacon);
  ctx.fillStyle = '#ff8a8a';
  ctx.beginPath();
  ctx.arc(28, -812, 8, 0, TAU);
  ctx.fill();
  // waterfall spilling off a broken tower into the cloud sea
  drawWaterfall(ctx, 262, -560, 520, 38, t);
  ctx.restore();
  void opts;
}
export const drawDrownedCity = drawSunkenCity;

// Composite Skyward Sea landmark: city behind, floating islands above,
// waterfalls into a cloud sea, rainbow + golden dust. (x, seabed) anchors
// the cloud-sea line; islands float ~700-1000px above it.
export function drawSkywardSea(ctx, x, seabed, t) {
  ctx.save();
  drawRainbowArc(ctx, x + 120, seabed - 180, 760, t, 0.22);
  drawSunkenCity(ctx, x + 330, seabed + 60, t);
  drawFloatingIsland(ctx, x - 430, seabed - 760, 1.15, t, { waterfallLength: 560 });
  drawFloatingIsland(ctx, x + 60, seabed - 980, 0.85, t + 2,
    { shrine: false, waterfallLength: 980 });
  drawFloatingIsland(ctx, x + 560, seabed - 700, 0.7, t + 4,
    { tree: false, waterfallLength: 820 });
  drawCloudSea(ctx, x - 900, x + 900, seabed - 90, t, 1.15);
  drawGoldenSongDust(ctx, x, seabed - 620, 520, t, 20);
  // god-ray fan from the bright above
  for (const off of [-300, 220]) {
    drawLightShaft(ctx, x + off, seabed - 1250, 1150, 150, Math.PI / 2 + 0.24,
      'rgba(255,226,160,0.6)', 0.16, t);
  }
  ctx.restore();
}

// ---- round-4 mounts ----
// Same calling convention as drawNarwhal / drawTurtleMount:
// (ctx, x, y, s, facing, t). world.js rideLift: sora 38 (saddle blanket
// at -38), lumen 52 (diver in front of the mantle, holding the ring).

// Vesper, the flying-fish glider: iridescent sail-wings that beat then
// hold a glide, forked tail, crest fin, sparkle wake. Extra arg `flap`
// (mount.flap phase) is optional; falls back to a time-based beat.
export function drawVesperFish(ctx, x, y, s, facing, t, flap) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.1) * 7);
  ctx.scale(facing * s, s * breathScale(t, 2.1, 0.018));
  dropShadow(ctx, -8, 54, 142, 30, 0.32);
  glow(ctx, 0, -6, 124, 'rgba(255,190,220,0.5)', 0.24);
  const beat = Math.sin(flap != null ? flap : t * 3.4);
  const glide = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.55)); // beat/glide cycle
  const wingLift = beat * 46 * glide;
  // sparkle wake streaming off the tail
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 12; i++) {
    const wt = (t * 0.7 + i / 12) % 1;
    ctx.fillStyle = `rgba(255,205,235,${0.5 * (1 - wt)})`;
    ctx.beginPath();
    ctx.arc(-128 - wt * 190, Math.sin(t * 3 - wt * 9) * 20 * wt, 3.2 * (1 - wt) + 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // far glider wing (behind body, darker)
  drawGliderWing(ctx, -6, 2, 0.82, wingLift * 0.8 + 16, 'rgba(70,110,190,0.55)', t);
  // forked tail, wagging
  const wag = Math.sin(t * 4.6) * 15;
  const tailGrad = ctx.createLinearGradient(-90, 0, -180, 0);
  tailGrad.addColorStop(0, '#3d8fc9');
  tailGrad.addColorStop(1, 'rgba(255,150,220,0.85)');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-88, 0);
  ctx.quadraticCurveTo(-140, -34 + wag, -182, -58 + wag * 1.3);
  ctx.quadraticCurveTo(-152, -6 + wag, -168, 4 + wag);
  ctx.quadraticCurveTo(-152, 16 + wag, -180, 62 + wag * 1.3);
  ctx.quadraticCurveTo(-138, 36 + wag, -88, 8);
  ctx.fill();
  ink(ctx, 4.5);
  // sleek body, silver belly to teal-violet back
  const body = ctx.createLinearGradient(0, -40, 0, 42);
  body.addColorStop(0, '#5f45b8');
  body.addColorStop(0.38, '#1f86b4');
  body.addColorStop(0.72, '#6fc6de');
  body.addColorStop(1, '#bfe9f4');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(132, 2);
  ctx.bezierCurveTo(84, -38, -30, -44, -96, -12);
  ctx.bezierCurveTo(-112, 0, -96, 16, -40, 30);
  ctx.bezierCurveTo(40, 44, 108, 30, 132, 2);
  ctx.fill();
  ink(ctx, 5.5);
  // scale shimmer arcs
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(66 - i * 26, 2, 17, -1.15, 1.15);
    ctx.stroke();
  }
  // crest sail fin along the back
  const crest = ctx.createLinearGradient(0, -86, 0, -30);
  crest.addColorStop(0, 'rgba(255,150,220,0.92)');
  crest.addColorStop(1, 'rgba(120,90,220,0.75)');
  ctx.fillStyle = crest;
  ctx.beginPath();
  ctx.moveTo(52, -32);
  ctx.quadraticCurveTo(6, -92 - Math.sin(t * 2.6) * 6, -58, -40);
  ctx.quadraticCurveTo(-6, -52, 52, -32);
  ctx.closePath();
  ctx.fill();
  ink(ctx, 4);
  ctx.strokeStyle = 'rgba(255,230,250,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(38 - i * 22, -36);
    ctx.lineTo(16 - i * 20, -74 + Math.abs(i - 2) * 9);
    ctx.stroke();
  }
  // near glider wing (in front, iridescent)
  drawGliderWing(ctx, 4, 10, 1, wingLift, 'rgba(140,220,255,0.5)', t);
  // head: big eye with blink, smiling mouth, gill blush
  const blink = 1 - blinkAmount(t, 0.58) * 0.9;
  ctx.fillStyle = 'rgba(255,160,205,0.55)';
  ctx.beginPath();
  ctx.ellipse(84, 12, 13, 8, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(96, -10, 11, 11 * blink, 0, 0, TAU);
  ctx.fill();
  if (blink > 0.3) {
    ctx.fillStyle = '#1a2b4a';
    ctx.beginPath();
    ctx.ellipse(99, -10, 5.6, 5.6 * blink, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(101, -13, 2, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(16,52,80,0.8)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(116, 6, 12, 0.3, 1.9);
  ctx.stroke();
  // saddle blanket on the back, ahead of the crest
  ctx.fillStyle = '#8e2a5c';
  ctx.beginPath();
  ctx.ellipse(30, -38, 30, 9, -0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(30, -38, 30, 9, -0.1, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
function drawGliderWing(ctx, ox, oy, scale, lift, fill, t) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  const grad = ctx.createLinearGradient(0, -lift - 60, -190, 60);
  grad.addColorStop(0, 'rgba(255,190,235,0.62)');
  grad.addColorStop(0.5, fill);
  grad.addColorStop(1, 'rgba(120,255,225,0.34)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(34, -8);
  ctx.bezierCurveTo(-30, -66 - lift, -132, -88 - lift * 1.25, -196, -52 - lift * 1.35);
  ctx.bezierCurveTo(-150, -8 - lift * 0.5, -70, 30, 20, 18);
  ctx.quadraticCurveTo(36, 6, 34, -8);
  ctx.closePath();
  ctx.fill();
  ink(ctx, 4);
  // wing veins fanning from the shoulder
  ctx.strokeStyle = 'rgba(230,248,255,0.4)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const f = i / 4;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.quadraticCurveTo(-70 - f * 60, -44 - lift - f * 18,
      -120 - f * 72, -34 - lift * 1.3 + f * 34 + Math.sin(t * 3 + i) * 3);
    ctx.stroke();
  }
  ctx.restore();
}
export const drawFlyingFishMount = drawVesperFish;
export const drawGliderFish = drawVesperFish;

// Lumen, the glass squid: transparent mantle with glowing organs inside,
// fluttering side fins, eight waving arms + two long tentacles, a saddle
// ring the diver holds. Ink-sparkle trail instead of ink.
export function drawLumenSquid(ctx, x, y, s, facing, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.8) * 9);
  ctx.scale(facing * s, s * breathScale(t, 2.3, 0.03));
  dropShadow(ctx, 0, 168, 92, 26, 0.3);
  glow(ctx, 0, -34, 138, 'rgba(150,230,255,0.55)', 0.3);
  const pulse = 1 + Math.sin(t * 2.3) * 0.05;
  // sparkle trail below
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 10; i++) {
    const wt = (t * 0.5 + i / 10) % 1;
    ctx.fillStyle = `rgba(170,240,255,${0.7 * (1 - wt)})`;
    ctx.beginPath();
    ctx.arc(Math.sin(t * 2 + i * 2.4) * 30 * wt, 96 + wt * 150, 3 * (1 - wt) + 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // arms + tentacles behind the mantle rim
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const tx = -42 + i * 12;
    const sway = Math.sin(t * 2.7 + i * 0.9) * 17;
    ctx.strokeStyle = `hsla(${195 + i * 9},88%,${56 - (i % 3) * 5}%,0.92)`;
    ctx.lineWidth = 7 - Math.abs(i - 3.5) * 0.5;
    ctx.beginPath();
    ctx.moveTo(tx, 34);
    ctx.quadraticCurveTo(tx + sway * 0.5, 92, tx + sway, 138 + Math.sin(t * 2.2 + i) * 12);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,245,0.9)';
    ctx.beginPath();
    ctx.arc(tx + sway, 138 + Math.sin(t * 2.2 + i) * 12, 4.4, 0, TAU);
    ctx.fill();
  }
  for (const side of [-1, 1]) { // two long feeding tentacles with clubs
    const sway = Math.sin(t * 2 + side * 2) * 26;
    ctx.strokeStyle = 'rgba(190,240,255,0.8)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(side * 16, 38);
    ctx.quadraticCurveTo(side * 44 + sway * 0.4, 118, side * 30 + sway, 196);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,170,225,0.92)';
    ctx.beginPath();
    ctx.ellipse(side * 30 + sway, 204, 10, 17, sway * 0.01, 0, TAU);
    ctx.fill();
  }
  // glass mantle: layered translucent dome
  const mantle = ctx.createRadialGradient(-24, -96, 12, 0, -40, 138);
  mantle.addColorStop(0, 'rgba(214,242,252,0.66)');
  mantle.addColorStop(0.5, 'rgba(120,200,238,0.36)');
  mantle.addColorStop(1, 'rgba(84,138,220,0.48)');
  ctx.fillStyle = mantle;
  ctx.beginPath();
  ctx.moveTo(0, -152 * pulse);
  ctx.bezierCurveTo(56, -118, 66, -30, 48, 38);
  ctx.quadraticCurveTo(0, 56, -48, 38);
  ctx.bezierCurveTo(-66, -30, -56, -118, 0, -152 * pulse);
  ctx.fill();
  ink(ctx, 5);
  ctx.strokeStyle = 'rgba(230,252,255,0.7)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // fluttering side fins near the tip
  for (const side of [-1, 1]) {
    const flutter = Math.sin(t * 6.2 + side) * 0.28;
    ctx.save();
    ctx.translate(side * 30, -108);
    ctx.rotate(side * (0.7 + flutter));
    ctx.fillStyle = 'rgba(255,180,235,0.55)';
    ctx.beginPath();
    ctx.ellipse(side * 34, 0, 40, 15, side * 0.35, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // glowing organs inside the glass
  const heart = 1 + Math.sin(t * 3.6) * 0.16;
  glow(ctx, 0, -52, 52, 'rgba(255,150,205,0.95)', 0.48);
  ctx.fillStyle = '#ff9fd2';
  ctx.beginPath();
  ctx.ellipse(0, -52, 17 * heart, 23 * heart, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(-19, -92, 11, 15, 0.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8ef4ff';
  ctx.beginPath();
  ctx.ellipse(20, -88, 10, 14, -0.4, 0, TAU);
  ctx.fill();
  // brain squiggle + nerve cord
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const bx = -20 + i * 3.4;
    const by = -122 + Math.sin(i * 1.7 + t * 2) * 5;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.quadraticCurveTo(7, -60, 0, -8);
  ctx.stroke();
  // chasing bioluminescent spots around the rim
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const chase = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.2 - i * 0.85));
    ctx.fillStyle = `hsla(${185 + i * 8},100%,80%,${chase})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 52, -34 + Math.sin(a) * 76, 3.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // big glassy eyes with blink
  const blink = 1 - blinkAmount(t, 0.83) * 0.9;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(side * 27, 8, 14, 15 * blink, 0, 0, TAU);
    ctx.fill();
    if (blink > 0.3) {
      ctx.fillStyle = '#14263e';
      ctx.beginPath();
      ctx.ellipse(side * 27 + 3, 8, 7, 7.6 * blink, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(side * 27 + 6, 3, 2.6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(20,60,90,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 30, 10, 0.35, Math.PI - 0.35);
  ctx.stroke();
  // saddle ring around the mantle the diver holds onto
  ctx.strokeStyle = '#c94f5e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(0, -66, 58, 17, 0, 0.12, Math.PI - 0.12);
  ctx.stroke();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, -66, 58, 17, 0, 0.12, Math.PI - 0.12);
  ctx.stroke();
  // glass highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6, -58, 52, Math.PI * 1.12, Math.PI * 1.48);
  ctx.stroke();
  ctx.restore();
}
export const drawGlassSquidMount = drawLumenSquid;
export const drawGlassSquid = drawLumenSquid;

// Canonical art ids, plus the ids world.js actually ships ('sora' the
// flying-fish glider, 'lumen' the glass squid) — both resolve below.
export const MOUNT_ART_IDS = ['aria', 'boro', 'nila', 'vesper-fish', 'lumen-squid'];
export const MOUNT_WORLD_IDS = ['aria', 'boro', 'nila', 'sora', 'lumen'];
export function normalizeMountId(id) {
  const s = String(id || '').toLowerCase();
  if (s.includes('sora') || s.includes('vesper') || s.includes('flying')
    || s.includes('glider') || s === 'fish') return 'vesper-fish';
  if (s.includes('lumen') || s.includes('squid') || s.includes('glass')) return 'lumen-squid';
  if (s.includes('boro') || s.includes('turtle')) return 'boro';
  if (s.includes('nila') || s.includes('narwhal')) return 'nila';
  return 'aria';
}
// One-call mount dispatch for main.js. `mount` may be an id string or a
// mount object ({id, x, y, facing, flap}); explicit x/y/s/facing win.
export function drawMount(ctx, mount, x, y, s = 1, facing, t = 0, flap) {
  const m = mount && typeof mount === 'object' ? mount : { id: mount };
  const id = normalizeMountId([m.id, m.species, m.name].filter(Boolean).join(' '));
  const mx = x != null ? x : m.x || 0;
  const my = y != null ? y : m.y || 0;
  const mf = facing != null ? facing : m.facing || 1;
  const mflap = flap != null ? flap : m.flap;
  if (id === 'vesper-fish') drawVesperFish(ctx, mx, my, s, mf, t, mflap);
  else if (id === 'lumen-squid') drawLumenSquid(ctx, mx, my, s, mf, t);
  else if (id === 'boro') drawTurtleMount(ctx, mx, my, s, mf, t);
  else if (id === 'nila') drawNarwhal(ctx, mx, my, s, mf, t);
  else drawManta(ctx, mx, my, s, mflap != null ? mflap : t * 3, mf, t);
  return id;
}
// Mini mount portrait for HUD / codex. s ~ 0.3 fits a ~90px badge.
export function drawMountIcon(ctx, id, x, y, s = 0.32, t = 0) {
  drawMount(ctx, id, x, y, s, 1, t, t * 3);
}

// ---- leviathan variants (the two new giants + dressing for the old) ----
// Detected from lev.variant / lev.kind / lev.id / lev.name, so world.js
// only has to name the new giants suggestively (cloud/storm/sky/feather
// -> cloud-whale; glass/prism/crystal/lumen -> prism-serpent) or set an
// explicit variant field. Unknown giants get the classic look.
export function leviathanVariant(lev) {
  if (!lev) return 'classic';
  const tag = [lev.variant, lev.kind, lev.id, lev.name, lev.landmark]
    .filter(Boolean).join(' ').toLowerCase();
  if (/dawn|solenne|sunrise|dawnspire/.test(tag)) return 'dawn';
  if (/cloud|storm|sky|feather|zephyr|nimbus|cumulus|koi/.test(tag)) return 'cloud';
  if (/prism|glass|crystal|lumen|shard|refract/.test(tag)) return 'prism';
  if (/ember|cinder|forge|magma/.test(tag)) return 'ember';
  if (/coral|regal|throne/.test(tag)) return 'coral';
  if (/aurora|ice|frozen|crown|serpent/.test(tag)) return 'aurora';
  if (/rib|bone|ossuar|graveyard/.test(tag)) return 'bone';
  if (/moon|jelly|lunaria|bloom/.test(tag)) return 'moon';
  if (/titan|first/.test(tag)) return 'titan';
  if (/bell|vesper|cathedral/.test(tag)) return 'bell';
  if (/light|halcyon|lighthouse|lantern/.test(tag)) return 'lantern';
  return 'classic';
}

// Dressing drawn in drawLeviathan's local space (body spans roughly
// x -450..340, y -160..200). Exported for the boss set-piece / codex.
export function drawLeviathanVariantLocal(ctx, lev, awake, t, songProgress = 0) {
  const variant = leviathanVariant(lev);
  const hue = lev && lev.hue != null ? lev.hue : 199;
  ctx.save();
  if (variant === 'dawn') {
    // Solenne, the Dawn Leviathan: sun-ray crown, golden feather mane,
    // a halo that brightens with every note of the final song.
    glow(ctx, 210, -70, 220, 'rgba(255,214,120,0.85)', awake ? 0.45 : 0.28);
    ctx.save();
    ctx.translate(214, -76);
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + t * 0.12;
      const len = 118 + Math.sin(t * 1.7 + i * 1.3) * 22 + (awake ? 34 : 0);
      ctx.strokeStyle = `rgba(255,220,140,${awake ? 0.42 : 0.26})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.lineTo(Math.cos(a) * (62 + len), Math.sin(a) * (62 + len));
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(240,196,102,0.88)'; // feather mane down the back
    for (let i = 0; i < 8; i++) {
      const px = 150 - i * 56;
      const py = -104 + i * 5 + Math.sin(t * 1.5 + i) * 5;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.7 + Math.sin(t * 1.8 + i * 0.9) * 0.08);
      ctx.beginPath();
      ctx.ellipse(-44, 0, 58, 14, 0, 0, TAU);
      ctx.fill();
      ink(ctx, 3.4);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,233,168,0.7)'; // halo
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(224, -150, 74, 20, -0.1, 0, TAU);
    ctx.stroke();
    drawGoldenSongDust(ctx, 40, -40, 360, t, awake ? 22 : 12);
    if (awake) drawRainbowArc(ctx, 30, 90, 420, t, 0.2);
  } else if (variant === 'cloud') {
    // cloud mane puffs along the back + feather fins + golden antlers
    for (let i = 0; i < 9; i++) {
      const px = -250 + i * 62;
      const py = -108 + Math.abs(i - 4) * 12 + Math.sin(t * 0.9 + i * 1.4) * 6;
      drawCloud(ctx, px, py, 0.48 + hash01(i * 7) * 0.22, awake ? 0.84 : 0.72, t, i * 1.3);
    }
    ctx.fillStyle = 'rgba(236,226,200,0.9)';
    for (const side of [-1, 1]) { // feathered pectoral fans
      ctx.save();
      ctx.translate(46, 84);
      ctx.scale(1, side);
      for (let f = 0; f < 5; f++) {
        ctx.save();
        ctx.rotate(0.5 + f * 0.24 + Math.sin(t * 1.6 + f) * 0.05);
        ctx.beginPath();
        ctx.ellipse(-64, 0, 72, 15, 0, 0, TAU);
        ctx.fill();
        ink(ctx, 3.4);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) { // branching antlers
      ctx.beginPath();
      ctx.moveTo(196, -84);
      ctx.quadraticCurveTo(226, -150, 268 + side * 10, -196);
      ctx.stroke();
      ctx.lineWidth = 6;
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        ctx.moveTo(216 + b * 16, -122 - b * 24);
        ctx.quadraticCurveTo(240 + b * 14, -150 - b * 26, 232 + b * 20, -186 - b * 22);
        ctx.stroke();
      }
      ctx.lineWidth = 9;
    }
    if (awake) { // halo of song
      ctx.strokeStyle = 'rgba(255,220,130,0.65)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(232, -128, 62, 17, -0.12, 0, TAU);
      ctx.stroke();
      drawGoldenSongDust(ctx, 60, -60, 330, t, 14);
    }
  } else if (variant === 'prism') {
    // translucent crystal spines refracting rainbow light
    for (let i = 0; i < 8; i++) {
      const px = -252 + i * 66;
      const py = -96 + Math.abs(i - 3.5) * 11;
      const h = 92 + Math.sin(i * 1.3) * 30 + (awake ? Math.sin(t * 2 + i) * 7 : 0);
      const grad = ctx.createLinearGradient(px, py - h, px, py + 26);
      grad.addColorStop(0, `hsla(${(hue + i * 34) % 360},96%,86%,0.95)`);
      grad.addColorStop(1, `hsla(${(hue + i * 34) % 360},88%,52%,0.72)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(px - 24, py + 28);
      ctx.lineTo(px + Math.sin(t * 0.8 + i) * 4, py - h);
      ctx.lineTo(px + 24, py + 28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, py - h);
      ctx.lineTo(px, py + 26);
      ctx.stroke();
    }
    // shard fins + forehead prism
    ctx.fillStyle = 'rgba(170,240,255,0.6)';
    for (let f = 0; f < 4; f++) {
      ctx.beginPath();
      ctx.moveTo(30 - f * 22, 96);
      ctx.lineTo(-52 - f * 30, 196 + Math.sin(t * 1.8 + f) * 10);
      ctx.lineTo(6 - f * 18, 122);
      ctx.closePath();
      ctx.fill();
    }
    glow(ctx, 238, -88, 72, 'rgba(200,240,255,0.95)', awake ? 0.5 : 0.3);
    ctx.fillStyle = 'rgba(235,252,255,0.95)';
    ctx.beginPath();
    ctx.moveTo(238, -132); ctx.lineTo(266, -84); ctx.lineTo(238, -44); ctx.lineTo(210, -84);
    ctx.closePath(); ctx.fill();
    if (awake) drawRainbowArc(ctx, 40, 60, 360, t, 0.18);
  } else if (variant === 'ember') {
    ctx.strokeStyle = `rgba(255,${awake ? 170 : 120},60,${awake ? 0.95 : 0.6})`;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { // glowing magma cracks
      const sx = -240 + i * 84;
      ctx.beginPath();
      ctx.moveTo(sx, -52 + hash01(i * 7) * 40);
      ctx.lineTo(sx + 26, -6 + hash01(i * 3) * 30);
      ctx.lineTo(sx + 8, 44 + hash01(i * 5) * 36);
      ctx.stroke();
    }
    glow(ctx, -40, 10, 260, 'rgba(255,110,40,0.6)', awake ? 0.32 : 0.18);
    ctx.fillStyle = '#2b1a14'; // obsidian horn
    ctx.beginPath();
    ctx.moveTo(206, -78);
    ctx.quadraticCurveTo(262, -138, 316, -128);
    ctx.quadraticCurveTo(262, -96, 232, -58);
    ctx.closePath(); ctx.fill();
  } else if (variant === 'coral') {
    for (let i = 0; i < 5; i++) {
      drawCoralBranch(ctx, -170 + i * 82, -92 + Math.abs(i - 2) * 14,
        -196, [322, 276, 24, 46, 150][i], 1.05, t, i * 1.7);
    }
  } else if (variant === 'aurora') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';
    ['rgba(90,255,190,0.34)', 'rgba(120,200,255,0.28)', 'rgba(255,140,230,0.22)']
      .forEach((color, band) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 13 - band * 3;
        ctx.beginPath();
        for (let px = -330; px <= 300; px += 52) {
          const py = -196 - band * 36 + Math.sin(px * 0.012 + t * 0.8 + band * 1.6) * 30;
          if (px === -330) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });
    ctx.restore();
    ctx.fillStyle = 'rgba(220,248,255,0.92)'; // ice horns
    for (const [hx, hh] of [[196, 92], [150, 64]]) {
      ctx.beginPath();
      ctx.moveTo(hx - 15, -72);
      ctx.lineTo(hx + 8, -72 - hh);
      ctx.lineTo(hx + 20, -66);
      ctx.closePath(); ctx.fill();
    }
  } else if (variant === 'bone') {
    ctx.strokeStyle = 'rgba(232,240,226,0.8)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { // pale rib arcs over the flank
      ctx.lineWidth = 11 - Math.abs(i - 2.5);
      ctx.beginPath();
      ctx.arc(-190 + i * 74, 118, 148 - Math.abs(i - 2.5) * 12, Math.PI * 1.14, Math.PI * 1.78);
      ctx.stroke();
    }
  } else if (variant === 'moon') {
    // crescent moon on the brow + jelly fringe under the belly
    glow(ctx, 222, -96, 64, 'rgba(255,200,240,0.9)', awake ? 0.48 : 0.28);
    ctx.fillStyle = '#ffe9f6';
    ctx.beginPath();
    ctx.arc(222, -96, 30, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `hsl(${hue} 55% ${awake ? 34 : 24}%)`;
    ctx.beginPath();
    ctx.arc(238, -106, 26, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,235,0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const tx = -220 + i * 52;
      ctx.beginPath();
      ctx.moveTo(tx, 104);
      ctx.quadraticCurveTo(tx + Math.sin(t * 2 + i) * 16, 156, tx + Math.sin(t * 2 + i * 1.3) * 24, 204);
      ctx.stroke();
    }
  } else if (variant === 'titan') {
    ctx.fillStyle = 'rgba(70,96,110,0.9)'; // stone plates
    for (let i = 0; i < 6; i++) {
      const px = -230 + i * 82, py = -102 + Math.abs(i - 2.5) * 12;
      ctx.beginPath();
      ctx.moveTo(px - 38, py + 30);
      ctx.lineTo(px - 12, py - 34);
      ctx.lineTo(px + 34, py - 22);
      ctx.lineTo(px + 40, py + 30);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = awake ? 'rgba(255,220,130,0.95)' : 'rgba(160,225,255,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(60, -6, 128 + Math.sin(t * 1.2) * 5, 0, TAU);
    ctx.stroke();
  } else if (variant === 'bell') {
    // the great bell slung under the chin, tolling rings when awake
    ctx.strokeStyle = 'rgba(220,190,130,0.9)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(196, 66);
    ctx.lineTo(196, 104 + Math.sin(t * 1.6) * 4);
    ctx.stroke();
    const bellGrad = ctx.createLinearGradient(160, 100, 232, 190);
    bellGrad.addColorStop(0, '#ffe9a8');
    bellGrad.addColorStop(1, '#b9822e');
    ctx.fillStyle = bellGrad;
    ctx.save();
    ctx.translate(196, 104 + Math.sin(t * 1.6) * 4);
    ctx.rotate(Math.sin(t * 1.6) * (awake ? 0.16 : 0.05));
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-40, 34, -46, 72);
    ctx.lineTo(46, 72);
    ctx.quadraticCurveTo(40, 34, 14, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-52, 72, 104, 13);
    ctx.beginPath();
    ctx.arc(0, 98, 11, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (awake) {
      ctx.strokeStyle = 'rgba(255,220,130,0.55)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const rt = (t * 0.4 + i / 3) % 1;
        ctx.globalAlpha = 0.6 * (1 - rt);
        ctx.beginPath();
        ctx.arc(196, 196, 40 + rt * 150, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  } else if (variant === 'lantern') {
    glow(ctx, 214, -118, 92, 'rgba(255,240,190,0.95)', awake ? 0.5 : 0.3);
    ctx.fillStyle = '#274b63';
    ctx.fillRect(196, -146, 38, 46);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(215, -123, 15 + Math.sin(t * 2.2) * 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c3648';
    ctx.beginPath();
    ctx.moveTo(188, -146); ctx.lineTo(215, -178); ctx.lineTo(242, -146);
    ctx.closePath(); ctx.fill();
    if (awake) {
      drawLightShaft(ctx, 230, -123, 520, 130,
        Math.sin(t * 0.42) * 0.4, 'rgba(255,244,200,0.6)', 0.4, t);
    }
  }
  ctx.restore();
  void songProgress;
}
export function drawCloudWhale(ctx, lev, awake, t, songProgress) {
  drawLeviathan(ctx, { ...(lev || {}), variant: 'cloud' }, awake, t, songProgress);
}
export function drawPrismSerpent(ctx, lev, awake, t, songProgress) {
  drawLeviathan(ctx, { ...(lev || {}), variant: 'prism' }, awake, t, songProgress);
}

// ---- final chorus boss set-piece (world space) ----
export function drawSongNote(ctx, x, y, size = 24, color = '#ffd166', alpha = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.26;
  ctx.fillText('♪', 0, 0);
  ctx.restore();
}

export function drawHarmonyBeam(ctx, x1, y1, x2, y2, t, color = '255,214,120', width = 7) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 3; pass++) {
    ctx.strokeStyle = `rgba(${color},${0.09 + pass * 0.13})`;
    ctx.lineWidth = width * (2.0 - pass * 0.6);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const mx = (x1 + x2) / 2 + Math.sin(t * 2.2 + x1 * 0.01) * 22;
    const my = (y1 + y2) / 2 + Math.cos(t * 1.9 + y1 * 0.01) * 22;
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }
  // notes travelling along the beam
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.36 + i / 3) % 1;
    drawSongNote(ctx, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f - 14,
      17, `rgba(${color},1)`, 0.55 * Math.sin(f * Math.PI), Math.sin(t * 3 + i) * 0.3);
  }
  ctx.restore();
}

export function drawBossAura(ctx, x, y, r, t, progress = 0, awake = false) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  glow(ctx, x, y, r * 1.3, 'rgba(255,214,120,0.75)', awake ? 0.36 : 0.22);
  for (let i = 0; i < 3; i++) {
    const rt = (t * (awake ? 0.34 : 0.2) + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,220,140,${(awake ? 0.34 : 0.22) * (1 - rt)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, r * (0.55 + rt * 0.95), 0, TAU);
    ctx.stroke();
  }
  // progress arc: how much of the final song has landed (0..1)
  if (progress > 0) {
    ctx.strokeStyle = 'rgba(255,233,168,0.8)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.08, -Math.PI / 2, -Math.PI / 2 + clamp01(progress) * TAU);
    ctx.stroke();
  }
  ctx.restore();
}

// Ring of choir voices around a centre: halo orbs + note glyphs, slowly
// rotating, each voice a different hue. count defaults to ten giants.
export function drawChoirRing(ctx, cx, cy, r, t, count = 10, progress = 0) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(255,224,150,0.3)';
  ctx.lineWidth = 3.4;
  ctx.setLineDash([5, 17]);
  ctx.lineDashOffset = -t * 54;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.66, 0, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  const litCount = Math.round(clamp01(progress) * count);
  for (let i = 0; i < count; i++) {
    const a = t * 0.16 + (i / count) * TAU;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.66 + Math.sin(t * 1.4 + i * 1.9) * 9;
    const hue = (i * 36 + 24) % 360;
    const lit = progress >= 1 || i < litCount;
    glow(ctx, px, py, lit ? 54 : 36, `hsla(${hue},100%,74%,0.9)`, lit ? 0.45 : 0.24);
    ctx.fillStyle = `hsla(${hue},92%,${lit ? 70 : 54}%,${lit ? 0.95 : 0.62})`;
    ctx.beginPath();
    ctx.arc(px, py, lit ? 14 : 9.5, 0, TAU);
    ctx.fill();
    ink(ctx, 3);
    drawSongNote(ctx, px, py - 34 - Math.sin(t * 2 + i) * 5, lit ? 23 : 18,
      `hsl(${hue} 92% 76%)`, lit ? 0.85 : 0.45, Math.sin(t * 1.8 + i) * 0.24);
    if (lit) drawHarmonyBeam(ctx, px, py, cx, cy, t + i * 0.7, '255,186,74', 3.2);
  }
  ctx.restore();
}

function choirSilhouette(ctx, x, y, s, angle, hue, t, phase, flip = 1) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.7 + phase) * 10);
  ctx.rotate(angle);
  ctx.scale(s * flip, s);
  ctx.fillStyle = `hsla(${hue},52%,13%,0.92)`;
  ctx.beginPath();
  ctx.moveTo(-150, 14);
  ctx.bezierCurveTo(-100, -58, 40, -72, 118, -30);
  ctx.bezierCurveTo(158, -8, 156, 26, 108, 44);
  ctx.bezierCurveTo(20, 72, -110, 62, -150, 14);
  ctx.fill();
  ink(ctx, 5);
  ctx.save(); // rim light + pale belly so each giant reads as a body
  ctx.strokeStyle = `hsla(${hue},90%,80%,0.55)`;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-128, -16);
  ctx.bezierCurveTo(-70, -56, 50, -68, 116, -30);
  ctx.stroke();
  ctx.fillStyle = `hsla(${hue},70%,66%,0.22)`;
  ctx.beginPath();
  ctx.ellipse(0, 34, 104, 24, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.beginPath(); // tail fluke
  ctx.moveTo(-142, 12);
  ctx.lineTo(-198, -34 + Math.sin(t * 1.1 + phase) * 10);
  ctx.lineTo(-186, 14);
  ctx.lineTo(-196, 56);
  ctx.closePath(); ctx.fill();
  ink(ctx, 4.5);
  // dorsal + pectoral fins so the ring reads as giants, not fish ovals
  ctx.fillStyle = `hsla(${hue},52%,13%,0.92)`;
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.quadraticCurveTo(6, -104, 44, -56);
  ctx.quadraticCurveTo(4, -44, -30, -58);
  ctx.closePath(); ctx.fill(); ink(ctx, 4);
  ctx.beginPath();
  ctx.moveTo(30, 44);
  ctx.quadraticCurveTo(-6, 104 + Math.sin(t * 1.2 + phase) * 8, -58, 98);
  ctx.quadraticCurveTo(-22, 58, -6, 40);
  ctx.closePath(); ctx.fill(); ink(ctx, 4);
  ctx.fillStyle = `hsla(${hue},100%,84%,0.95)`; // one lit eye
  ctx.beginPath();
  ctx.arc(104, -12, 7.5, 0, TAU);
  ctx.fill();
  ink(ctx, 3);
  ctx.fillStyle = '#0a1c2c';
  ctx.beginPath();
  ctx.arc(107, -12, 3.4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// The Final Chorus: light pillar, rotating rune rings, ten giant
// silhouettes circling, cloud ring at the base, golden song-dust.
// opts: {r, progress (0..1 of final song), awake, count}
export function drawFinalChorus(ctx, cx, cy, t, opts = {}) {
  const r = opts.r || 620;
  const progress = clamp01(opts.progress || 0);
  const awake = !!opts.awake || progress >= 1;
  const count = opts.count || 10;
  ctx.save();
  // pillar of light to the Bright Above
  drawLightShaft(ctx, cx, cy - r * 1.9, r * 2.1, r * 0.5, Math.PI / 2,
    'rgba(255,232,170,0.65)', awake ? 0.27 : 0.17, t);
  drawBossAura(ctx, cx, cy, r * 0.62, t, progress, awake);
  // circling giant silhouettes, tangent to the ring
  for (let i = 0; i < count; i++) {
    const a = t * 0.07 + (i / count) * TAU;
    const px = cx + Math.cos(a) * r * 1.18;
    const py = cy + Math.sin(a) * r * 0.74;
    const flip = Math.cos(a) > 0 ? -1 : 1; // heads turned toward the heart
    choirSilhouette(ctx, px, py, 0.86 + hash01(i * 7) * 0.3,
      Math.sin(a) * 0.18 * flip, (i * 36 + 190) % 360, t, i * 1.7, flip);
  }
  // double rotating rune ring with note glyphs
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [rr, dir, w] of [[r * 0.8, 1, 4], [r * 0.66, -1, 3]]) {
    ctx.strokeStyle = 'rgba(255,224,150,0.38)';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rr, rr * 0.68, 0, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = dir * t * 0.22 + (i / 12) * TAU;
      drawSongNote(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.68,
        20, '#ffe9a8', 0.55, Math.sin(t * 2 + i) * 0.3);
    }
  }
  ctx.restore();
  drawChoirRing(ctx, cx, cy, r * 0.94, t, count, progress);
  // heart of the chorus: a great golden note
  // dark heart-disc behind the note: contrast anchor instead of a white core
  ctx.save();
  const heart = ctx.createRadialGradient(cx, cy, 10, cx, cy, 150);
  heart.addColorStop(0, 'rgba(24,44,74,0.55)');
  heart.addColorStop(1, 'rgba(24,44,74,0)');
  ctx.fillStyle = heart;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 150, 118, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  glow(ctx, cx, cy, 158, 'rgba(255,220,130,0.95)', awake ? 0.58 : 0.4);
  ctx.save(); // gold heart-ring framing the note
  ctx.strokeStyle = 'rgba(255,209,102,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 92, 76, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 108, 90, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
  drawSongNote(ctx, cx, cy + Math.sin(t * 1.5) * 12, awake ? 126 : 104,
    '#ffd97a', 0.97, Math.sin(t * 0.9) * 0.08);
  // cloud ring at the base + dust
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + t * 0.03;
    drawCloud(ctx, cx + Math.cos(a) * r * 0.92, cy + r * 0.68 + Math.sin(a) * 26,
      0.85, 0.55, t, i * 1.4);
  }
  drawGoldenSongDust(ctx, cx, cy, r * 0.9, t, 26);
  ctx.restore();
}
export const drawFinalChoir = drawFinalChorus;

// ---- UI drawing helpers (screen or world space, caller's transform) ----
// Parchment name plate with gold trim. opts: {font, pad, alpha, accent}
export function drawNamePlate(ctx, text, x, y, opts = {}) {
  ctx.save();
  ctx.globalAlpha = opts.alpha != null ? opts.alpha : 1;
  ctx.font = opts.font || 'bold 19px Georgia, serif';
  const pad = opts.pad || 15;
  const w = ctx.measureText(text).width + pad * 2;
  const h = 34;
  ctx.fillStyle = 'rgba(4,26,44,0.72)';
  ctx.strokeStyle = opts.accent || 'rgba(255,209,102,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 17);
  else ctx.rect(x - w / 2, y - h / 2, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4fbff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,20,40,0.9)';
  ctx.shadowBlur = 6;
  ctx.fillText(text, x, y + 1);
  ctx.restore();
  return w;
}

// Row of progress pips (song notes, quest steps, mount stamina...).
export function drawProgressPips(ctx, x, y, total, filled, opts = {}) {
  const r = opts.r || 9;
  const gap = opts.gap || r * 2.9;
  const colors = opts.colors || ['#ffd166', '#4be1c3', '#ff7ac6'];
  ctx.save();
  for (let i = 0; i < total; i++) {
    const px = x + (i - (total - 1) / 2) * gap;
    const lit = i < filled;
    if (lit) glow(ctx, px, y, r * 3.1, 'rgba(255,220,140,0.9)', 0.75);
    ctx.fillStyle = lit ? colors[i % colors.length] : 'rgba(150,200,230,0.28)';
    ctx.strokeStyle = lit ? '#fff3cf' : 'rgba(190,230,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (opts.notes) {
      ctx.fillStyle = lit ? '#20303c' : 'rgba(220,245,255,0.75)';
      ctx.font = `bold ${r * 1.5}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♪', px, y + 1);
    }
  }
  ctx.restore();
}

const NOTE_ART_COLORS = ['#ffd166', '#4be1c3', '#ff7ac6'];
export function drawNoteIcon(ctx, x, y, note = 0, size = 20, lit = true, t = 0) {
  const color = NOTE_ART_COLORS[((note % 3) + 3) % 3];
  ctx.save();
  if (lit) glow(ctx, x, y, size * 2.1, 'rgba(255,225,160,0.85)', 0.7);
  ctx.fillStyle = lit ? 'rgba(10,44,68,0.88)' : 'rgba(10,34,54,0.62)';
  ctx.strokeStyle = lit ? color : 'rgba(170,215,240,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.fill();
  ctx.stroke();
  drawSongNote(ctx, x, y + Math.sin(t * 2.4 + note) * 2, size * 1.25,
    lit ? color : 'rgba(200,235,255,0.65)', 1, 0);
  ctx.restore();
}

export function drawGlowBadge(ctx, x, y, r, text, opts = {}) {
  ctx.save();
  glow(ctx, x, y, r * 2.2, opts.glow || 'rgba(140,230,255,0.8)', 0.6);
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r);
  grad.addColorStop(0, opts.top || '#2b7fb8');
  grad.addColorStop(1, opts.bottom || '#0d3d63');
  ctx.fillStyle = grad;
  ctx.strokeStyle = opts.ring || '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
  if (text) {
    ctx.fillStyle = '#f4fbff';
    ctx.font = opts.font || `bold ${Math.round(r * 0.92)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
  }
  ctx.restore();
}

export function drawCompassRose(ctx, x, y, r, t = 0, heading = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.sin(t * 0.6) * 0.04);
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0;
    ctx.save();
    ctx.rotate((i / 8) * TAU);
    ctx.fillStyle = i === 0 ? '#ffd166' : 'rgba(190,235,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -r * (long ? 1 : 0.62));
    ctx.lineTo(r * 0.13, 0);
    ctx.lineTo(-r * 0.13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// Small region glyph for banners / chart legend.
export function drawRegionIcon(ctx, regionId, x, y, s = 1, t = 0) {
  const art = getRegionArt(regionId);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (art.id === 'skyward') {
    drawCloud(ctx, 0, 12, 0.42, 0.95, t, 0);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -20, 13, 0, TAU);
    ctx.fill();
  } else if (art.id === 'frozen') {
    ctx.strokeStyle = '#c8f2ff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 0.15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 17, Math.sin(a) * 17);
      ctx.lineTo(Math.cos(a + 0.6) * 24, Math.sin(a + 0.6) * 24);
      ctx.stroke();
    }
  } else if (art.id === 'abyss') {
    glow(ctx, 0, 4, 40, 'rgba(255,130,40,0.95)', 0.85);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(0, -28 + Math.sin(t * 5) * 3);
    ctx.quadraticCurveTo(18, 2, 10, 22);
    ctx.quadraticCurveTo(0, 30, -10, 22);
    ctx.quadraticCurveTo(-18, 0, 0, -28);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#8ef4ff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const off of [-14, 4]) {
      ctx.beginPath();
      for (let px = -28; px <= 28; px += 7) {
        const py = off + Math.sin(px * 0.16 + t * 2.4) * 6;
        if (px === -28) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- Skyward Sea landmarks (ids as shipped in world.js round 4) ----
// The Skyfall Stair: floating steps climbing east, a waterfall that
// pours *up* them in defiance of the deep. (x, y) = lowest step.
export function drawSkyfallStair(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    const sx = i * 128 - 300;
    const sy = -i * 92 + Math.sin(t * 0.6 + i * 1.2) * 8;
    drawFloatingIsland(ctx, sx, sy, 0.52 - i * 0.02, t + i,
      { tree: i % 2 === 0, shrine: i === 5, waterfallLength: 300 });
  }
  // the climbing waterfall: streaks racing upward step to step
  ctx.strokeStyle = 'rgba(220,248,255,0.8)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const f = (t * 0.24 + i / 7) % 1;
    const px = -300 + f * 640 + Math.sin(f * 20) * 16;
    const py = -f * 460 + 60;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.85 * Math.sin(f * Math.PI);
    ctx.beginPath();
    ctx.moveTo(px, py + 44);
    ctx.quadraticCurveTo(px + 16, py + 10, px + 30, py - 30);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawGoldenSongDust(ctx, 20, -220, 380, t, 16);
  ctx.restore();
}

// The Drifting Isles: a cluster of three islands over a cloud sea.
// (x, y) = centre island.
export function drawDriftingIsles(ctx, x, y, t) {
  drawFloatingIsland(ctx, x - 430, y + 120, 0.8, t + 1, { waterfallLength: 620 });
  drawFloatingIsland(ctx, x + 450, y + 70, 0.68, t + 3, { tree: false, waterfallLength: 560 });
  drawFloatingIsland(ctx, x, y, 1.2, t, { waterfallLength: 760 });
  drawCloudSea(ctx, x - 880, x + 880, y + 640, t, 1.05);
  drawRainbowArc(ctx, x + 80, y + 560, 680, t, 0.2);
}

// A docked sky-airship for the Cloud Harbor.
export function drawAirship(ctx, x, y, s, t, hue = 322) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.8 + x * 0.01) * 9);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 0.6) * 0.03);
  // balloon envelope with stripes
  const env = ctx.createLinearGradient(0, -120, 0, 10);
  env.addColorStop(0, `hsl(${hue} 78% 72%)`);
  env.addColorStop(1, `hsl(${hue} 70% 44%)`);
  ctx.fillStyle = env;
  ctx.beginPath();
  ctx.ellipse(0, -58, 132, 62, 0, 0, TAU);
  ctx.fill();
  ink(ctx, 4.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 5;
  for (const off of [-78, -38, 0, 38, 78]) {
    ctx.beginPath();
    ctx.ellipse(off * 0.4, -58, Math.abs(off) + 16, 60, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(0, -58, 132, 15, 0, 0, TAU);
  ctx.fill();
  // rigging + boat hull gondola
  ctx.strokeStyle = 'rgba(70,50,30,0.9)';
  ctx.lineWidth = 3.4;
  for (const rx of [-76, -30, 30, 76]) {
    ctx.beginPath();
    ctx.moveTo(rx, -16);
    ctx.lineTo(rx * 0.62, 42);
    ctx.stroke();
  }
  const hull = ctx.createLinearGradient(0, 36, 0, 96);
  hull.addColorStop(0, '#8a5a34');
  hull.addColorStop(1, '#4a2f1a');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-92, 42);
  ctx.lineTo(96, 42);
  ctx.quadraticCurveTo(72, 92, 0, 98);
  ctx.quadraticCurveTo(-70, 92, -92, 42);
  ctx.fill();
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(-92, 42, 188, 11);
  // cabin, lanterns, propeller
  ctx.fillStyle = '#e8dcc4';
  ctx.fillRect(-34, 8, 68, 36);
  ctx.fillStyle = '#ffca7a';
  for (let i = 0; i < 3; i++) ctx.fillRect(-24 + i * 22, 18, 13, 15);
  for (const lx of [-96, 100]) {
    glow(ctx, lx, 58, 30, 'rgba(255,209,102,0.95)', 0.45);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(lx, 58, 6, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(-108, 62);
  ctx.rotate(t * 9);
  ctx.fillStyle = 'rgba(220,235,245,0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -22, 6, 24, 0, 0, TAU);
  ctx.ellipse(0, 22, 6, 24, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// The Cloud Harbor: main island, docked airships, lantern strings.
export function drawCloudHarbor(ctx, x, y, t) {
  drawAirship(ctx, x - 480, y - 190, 0.82, t, 199);
  drawAirship(ctx, x + 520, y - 260, 0.62, t + 2, 24);
  drawFloatingIsland(ctx, x, y, 1.3, t, { waterfallLength: 720 });
  // lantern string sagging between two masts over the dock
  ctx.save();
  ctx.strokeStyle = 'rgba(60,44,26,0.9)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - 240, y - 150);
  ctx.quadraticCurveTo(x, y - 56, x + 240, y - 150);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const f = i / 10;
    const lx = x - 240 + f * 480;
    const ly = y - 150 + Math.sin(f * Math.PI) * 62 + 14;
    glow(ctx, lx, ly, 26, 'rgba(255,209,102,0.95)', 0.42);
    ctx.fillStyle = ['#ffd166', '#ff7ac6', '#8ef4ff'][i % 3];
    ctx.beginPath();
    ctx.arc(lx, ly, 6.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  drawCloudSea(ctx, x - 900, x + 900, y + 620, t, 1.1);
}

// The Prism Reef: crystal spires splitting dawn light into rainbows.
export function drawPrismReef(ctx, x, seabed, t) {
  ctx.save();
  drawRainbowArc(ctx, x, seabed - 60, 620, t, 0.26);
  drawRainbowArc(ctx, x - 60, seabed - 20, 440, t, 0.18);
  for (const [off, s, hue] of [[-360, 1.7, 322], [-150, 2.5, 199], [90, 3.1, 265],
    [320, 2.0, 150], [470, 1.3, 46]]) {
    drawCrystalCluster(ctx, { x: x + off, y: seabed, s, hue, phase: off * 0.01 }, t);
  }
  // refraction beams fanning from the tallest spire
  for (let i = 0; i < 5; i++) {
    drawLightShaft(ctx, x + 90, seabed - 560, 620, 66,
      -0.5 + i * 0.34 + Math.sin(t * 0.5 + i) * 0.05,
      `hsla(${i * 64},96%,76%,0.7)`, 0.2, t);
  }
  drawGoldenSongDust(ctx, x, seabed - 380, 460, t, 16);
  ctx.restore();
}

// The Dawnspire: last tower of the sky on a floating keel, golden beacon,
// choir ring waiting at its crown. (x, y) = tower base.
export function drawDawnspire(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5) * 8);
  drawLightShaft(ctx, 0, -760, 980, 230, Math.PI / 2 + 0.18,
    'rgba(255,232,170,0.6)', 0.24, t);
  // floating keel
  const keel = ctx.createLinearGradient(0, 0, 0, 330);
  keel.addColorStop(0, '#6d8aa3');
  keel.addColorStop(1, '#2a4258');
  ctx.fillStyle = keel;
  ctx.beginPath();
  ctx.moveTo(-150, 0);
  ctx.quadraticCurveTo(-80, 190, 0, 330);
  ctx.quadraticCurveTo(80, 190, 150, 0);
  ctx.closePath();
  ctx.fill();
  drawWaterfall(ctx, 108, 30, 560, 36, t);
  drawWaterfall(ctx, -118, 20, 440, 28, t + 1);
  // tower
  const tower = ctx.createLinearGradient(-64, -640, 64, 0);
  tower.addColorStop(0, '#8fb2c9');
  tower.addColorStop(0.55, '#4a6d8c');
  tower.addColorStop(1, '#2c4a63');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(-66, 6);
  ctx.lineTo(-40, -560);
  ctx.lineTo(40, -560);
  ctx.lineTo(66, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.92)'; // lit windows spiralling up
  for (let i = 0; i < 11; i++) {
    const wy = -60 - i * 46;
    const wx = Math.sin(i * 1.15) * (44 - i * 1.6);
    ctx.fillRect(wx - 8, wy, 16, 24);
  }
  // crown: open ring + beacon + great note
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.ellipse(0, -612, 96, 30, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#c94f5e';
  ctx.beginPath();
  ctx.moveTo(-52, -560); ctx.lineTo(0, -700); ctx.lineTo(52, -560);
  ctx.closePath(); ctx.fill();
  glow(ctx, 0, -706, 124, 'rgba(255,226,160,0.95)', 0.5);
  drawSongNote(ctx, 0, -716 + Math.sin(t * 1.6) * 8, 74, '#ffe9a8', 0.98, Math.sin(t) * 0.07);
  ctx.restore();
  drawCloudSea(ctx, x - 760, x + 760, y + 520, t, 1);
  drawGoldenSongDust(ctx, x, y - 420, 480, t, 18);
}

// The Aurora Observatory: dome + telescope under the ice (frozen region).
export function drawObservatory(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  glow(ctx, 0, -260, 330, 'rgba(140,255,210,0.5)', 0.5);
  ctx.fillStyle = '#2c4a63';
  ctx.fillRect(-170, -210, 340, 210);
  ctx.fillStyle = '#3d6d84';
  ctx.fillRect(-190, -238, 380, 30);
  const dome = ctx.createRadialGradient(-40, -330, 20, 0, -238, 190);
  dome.addColorStop(0, '#c8ecfa');
  dome.addColorStop(1, '#4a86b8');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(0, -238, 158, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -238, Math.abs(i) * 52 + 8, 158, 0, Math.PI, TAU);
    ctx.stroke();
  }
  // telescope poking through the dome slit, tracking the aurora
  ctx.save();
  ctx.translate(30, -330);
  ctx.rotate(-0.72 + Math.sin(t * 0.24) * 0.1);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(0, -17, 230, 34);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(196, -23, 40, 46);
  ctx.fillStyle = '#bff3ff';
  ctx.beginPath();
  ctx.arc(238, 0, 15, 0, TAU);
  ctx.fill();
  ctx.restore();
  glow(ctx, 196, -452, 70, 'rgba(160,255,220,0.9)', 0.6 + Math.sin(t * 1.8) * 0.2);
  ctx.fillStyle = '#ffca7a'; // warm windows
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    ctx.fillRect(i * 62 - 13, -168, 26, 44);
  }
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-30, -104);
  ctx.quadraticCurveTo(0, -140, 30, -104); ctx.lineTo(30, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// The Kelp Forest: towering swaying fronds with light shafts between.
export function drawKelpForest(ctx, x, seabed, t) {
  ctx.save();
  for (const off of [-260, -60, 150]) {
    drawLightShaft(ctx, x + off, seabed - 780, 760, 120, Math.PI / 2 + 0.2,
      'rgba(150,240,200,0.5)', 0.3, t);
  }
  for (let i = 0; i < 17; i++) {
    const kx = x - 420 + i * 52 + hash01(i * 7) * 30;
    drawKelp(ctx, {
      x: kx, y: seabed + 6, h: 430 + hash01(i * 3) * 330,
      phase: i * 1.37, hue: 128 + hash01(i * 5) * 44,
    }, t);
  }
  glow(ctx, x, seabed - 320, 380, 'rgba(120,255,190,0.45)', 0.42);
  ctx.restore();
}

// The wrecked galleon: tilted hull, torn sails, spilled treasure glow.
export function drawGalleon(ctx, x, seabed, t) {
  ctx.save();
  ctx.translate(x, seabed);
  ctx.rotate(-0.045);
  glow(ctx, 120, -70, 240, 'rgba(255,205,110,0.55)', 0.5);
  const hull = ctx.createLinearGradient(0, -190, 0, 10);
  hull.addColorStop(0, '#5d4230');
  hull.addColorStop(1, '#241811');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-330, -150);
  ctx.lineTo(300, -168);
  ctx.quadraticCurveTo(360, -120, 320, -60);
  ctx.quadraticCurveTo(180, 16, -60, 10);
  ctx.quadraticCurveTo(-280, 2, -330, -150);
  ctx.fill();
  ctx.fillStyle = '#3d2a1c'; // stern + bow castles
  ctx.fillRect(-348, -268, 118, 124);
  ctx.fillRect(238, -238, 92, 78);
  ctx.fillStyle = '#ffca7a'; // stern windows still lit
  for (let i = 0; i < 3; i++) ctx.fillRect(-330 + i * 36, -238, 20, 30);
  ctx.strokeStyle = 'rgba(220,190,150,0.5)';
  ctx.lineWidth = 4;
  for (const py of [-128, -92, -54]) {
    ctx.beginPath();
    ctx.moveTo(-316, py);
    ctx.quadraticCurveTo(0, py + 26, 312, py - 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#17100b'; // cannon ports
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(-220 + i * 82, -104, 13, 0, TAU);
    ctx.fill();
  }
  // masts with torn sails swaying in the current
  for (const [mx, mh] of [[-190, 430], [-10, 540], [168, 460]]) {
    ctx.strokeStyle = '#4a3423';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx, -150);
    ctx.lineTo(mx + Math.sin(t * 0.5 + mx) * 6, -150 - mh);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,220,196,0.82)';
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const topY = -150 - mh + 26 + sIdx * (mh * 0.42);
      const sway = Math.sin(t * 0.9 + mx + sIdx * 2) * 13;
      ctx.beginPath();
      ctx.moveTo(mx - 66, topY);
      ctx.quadraticCurveTo(mx + sway, topY + mh * 0.2, mx + 62, topY + 8);
      ctx.quadraticCurveTo(mx + 30 + sway, topY + mh * 0.34, mx + 8, topY + mh * 0.3);
      ctx.quadraticCurveTo(mx - 34, topY + mh * 0.38, mx - 66, topY);
      ctx.fill();
    }
  }
  // treasure spilling from the broken hull + coral colonising the deck
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.arc(90 + hash01(i * 7) * 230, -16 + hash01(i * 3) * 22, 4.6, 0, TAU);
    ctx.fill();
  }
  drawCoralBranch(ctx, -286, -258, -380, 322, 1.1, t, 2.2);
  drawCoralBranch(ctx, 272, -228, -330, 24, 0.9, t, 4.1);
  drawBubbleStream(ctx, -60, -180, t, 10, 60, 320);
  ctx.restore();
}

// ---- one-call landmark dispatch (old + new ids) ----
// Returns true when the id was painted. Unknown ids paint a song-dust
// marker so a new world.js landmark is never invisible.
export function drawLandmarkArt(ctx, landmark, seabed, t) {
  const lm = typeof landmark === 'string' ? { id: landmark, x: 0 } : landmark || {};
  const id = String(lm.id || '').toLowerCase();
  const x = lm.x || 0;
  const bed = seabed != null ? seabed : lm.y || 0;
  const y = lm.y != null ? lm.y : bed;
  if (id === 'kelpforest' || id === 'kelp-forest') drawKelpForest(ctx, x, bed, t);
  else if (id === 'galleon' || id === 'wreck') drawGalleon(ctx, x, bed, t);
  else if (id === 'cathedral') drawCathedral(ctx, x, bed, t);
  else if (id === 'whalefall') drawWhalefall(ctx, x, bed, t);
  else if (id === 'vents') drawVents(ctx, x, bed, t);
  else if (id === 'throne') drawThrone(ctx, x, bed, t);
  else if (id === 'library') drawLibrary(ctx, x, bed, t);
  else if (id === 'pearlgate') drawPearlGate(ctx, x, bed, t);
  else if (id === 'forge') drawForge(ctx, x, bed, t);
  else if (id === 'graveyard') drawGraveyard(ctx, x, bed, t);
  else if (id === 'lighthouse') drawLighthouse(ctx, x, bed, t);
  else if (id === 'crown') drawCrownOfIce(ctx, x, bed, t);
  else if (id === 'crystal') {
    drawCrystalCluster(ctx, { x, y: bed, s: 2.6, hue: lm.hue || 265, phase: 1 }, t);
  } else if (id === 'skyward' || id === 'skyward-sea' || id === 'skysea') {
    drawSkywardSea(ctx, x, bed, t);
  } else if (id === 'skyfall' || id === 'skyfall-stair' || id === 'stair') {
    drawSkyfallStair(ctx, x, y, t);
  } else if (id === 'isles' || id === 'drifting-isles') {
    drawDriftingIsles(ctx, x, y, t);
  } else if (id === 'cloud-harbor' || id === 'harbor') {
    drawCloudHarbor(ctx, x, y, t);
  } else if (id === 'prism-reef' || id === 'reef') {
    drawPrismReef(ctx, x, bed, t);
  } else if (id === 'dawnspire' || id === 'spire') {
    drawDawnspire(ctx, x, y, t);
  } else if (id === 'observatory' || id === 'dome') {
    drawObservatory(ctx, x, bed, t);
  } else if (id === 'floating-island' || id === 'island' || id === 'sky-island') {
    drawFloatingIsland(ctx, x, y, 1.25, t, { waterfallLength: 640 });
    drawCloudSea(ctx, x - 560, x + 560, y + 560, t, 1);
  } else if (id === 'city' || id === 'sunken-city' || id === 'drowned-city' || id === 'towers') {
    drawSunkenCity(ctx, x, bed, t);
    drawCloudSea(ctx, x - 620, x + 620, bed - 60, t, 0.95);
  } else if (id === 'cloudsea' || id === 'cloud-sea' || id === 'clouds') {
    drawCloudSea(ctx, x - 760, x + 760, y, t, 1.2);
    drawRainbowArc(ctx, x, y + 40, 560, t, 0.36);
  } else if (id === 'waterfall' || id === 'falls') {
    drawFloatingIsland(ctx, x, y, 1.05, t, { waterfallLength: 680 });
  } else if (id === 'chorus' || id === 'final-chorus' || id === 'final-choir' || id === 'boss') {
    drawFinalChorus(ctx, x, y, t, {
      progress: lm.progress || 0, awake: !!lm.awake, count: lm.count || 10,
    });
  } else if (id === 'jellybloom' || id === 'icegate' || id === 'titan') {
    glow(ctx, x, y, 430, 'rgba(255,200,230,0.5)', 0.5 + Math.sin(t * 1.2) * 0.12);
  } else if (id === 'bright') {
    drawLightShaft(ctx, x, 40, 1480, 420, Math.PI / 2,
      'rgba(255,244,200,0.7)', 0.55, t);
    glow(ctx, x, 240, 300, 'rgba(255,240,190,0.95)', 0.9);
    ctx.fillStyle = '#fff8dd';
    ctx.beginPath();
    ctx.arc(x, 240, 54 + Math.sin(t * 1.6) * 5, 0, TAU);
    ctx.fill();
  } else {
    glow(ctx, x, y, 180, 'rgba(255,220,150,0.8)', 0.6);
    drawGoldenSongDust(ctx, x, y, 190, t, 24);
    return false;
  }
  return true;
}
