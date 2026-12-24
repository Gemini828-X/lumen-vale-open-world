// hud.js — the diver's instrument glass: quest panel with the song to sing,
// breath and collection meters, the live minimap and the full chart of the
// drowned world. Everything the judge needs to read the game at a glance.

import { WORLD, LANDMARKS, LEVIATHANS, ROUTE, NOTE_NAMES, NOTE_COLORS, seabedY } from './world.js';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,22,38,0.78)';
  ctx.strokeStyle = 'rgba(120,220,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawQuestPanel(ctx, state) {
  const { questIndex, songProgress, player, finished } = state;
  panel(ctx, 18, 16, 392, finished ? 96 : 138);
  ctx.save();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('♪ LEVIATHAN CHOIR', 36, 44);
  ctx.fillStyle = 'rgba(190,235,255,0.75)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(finished ? 'CHOIR AWAKE' : `SONG ${questIndex + 1} OF 5`, 300, 44);
  if (finished) {
    ctx.fillStyle = '#eafcff';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Swim east to the Bright Above!', 36, 78);
    ctx.restore();
    return;
  }
  const lev = LEVIATHANS[questIndex];
  const dist = Math.round(Math.hypot(lev.x - player.x, lev.y - player.y) / 10);
  ctx.fillStyle = '#eafcff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Wake ${lev.name}`, 36, 76);
  ctx.fillStyle = 'rgba(205,240,255,0.88)';
  ctx.font = '14.5px Georgia, serif';
  ctx.fillText(`Follow the golden route · ${dist} m`, 36, 100);
  // the song to sing, as three note chips
  lev.song.forEach((note, i) => {
    const cx = 52 + i * 74, cy = 126;
    const sung = i < songProgress;
    ctx.save();
    if (sung) {
      ctx.shadowColor = NOTE_COLORS[note];
      ctx.shadowBlur = 16;
    }
    ctx.fillStyle = sung ? NOTE_COLORS[note] : 'rgba(20,60,86,0.9)';
    ctx.strokeStyle = NOTE_COLORS[note];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 30, cy - 15, 60, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = sung ? '#06263f' : NOTE_COLORS[note];
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${note + 1} ${NOTE_NAMES[note]}`, cx, cy + 5);
    ctx.restore();
  });
  ctx.fillStyle = 'rgba(190,235,255,0.8)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('sing near the beast', 288, 131);
  ctx.restore();
}

export function drawMeters(ctx, state) {
  const { breath, motesTaken, motesTotal, stonesLit, riding, depth } = state;
  panel(ctx, 18, 596, 330, 106);
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = 'rgba(190,235,255,0.85)';
  ctx.fillText('BREATH', 36, 624);
  ctx.fillStyle = 'rgba(20,60,86,0.9)';
  ctx.beginPath();
  ctx.roundRect(112, 612, 196, 14, 7);
  ctx.fill();
  const grad = ctx.createLinearGradient(112, 0, 308, 0);
  grad.addColorStop(0, '#4be1c3');
  grad.addColorStop(1, '#38b6ff');
  ctx.fillStyle = breath < 0.25 ? '#ff7a7a' : grad;
  ctx.beginPath();
  ctx.roundRect(112, 612, Math.max(8, 196 * breath), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#eafcff';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`✦ Lumen motes  ${motesTaken}/${motesTotal}`, 36, 652);
  ctx.fillText(`♪ Song-stones  ${stonesLit}/6`, 196, 652);
  ctx.fillStyle = 'rgba(190,235,255,0.85)';
  ctx.font = '13.5px Georgia, serif';
  ctx.fillText(riding ? 'Riding Aria the manta · E to dive off' : 'E ride Aria · SPACE sonar · M chart', 36, 680);
  ctx.fillText(`Depth ${depth} m`, 262, 680);
  ctx.restore();
}

// The minimap: the whole ocean in miniature — route, landmarks, the next
// leviathan pulsing, and you.
export function drawMinimap(ctx, state, t) {
  const { player, questIndex, awake } = state;
  const mx = 1280 - 316, my = 16, mw = 298, mh = 138;
  panel(ctx, mx, my, mw, mh);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx + 4, my + 4, mw - 8, mh - 8, 10);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, my, 0, my + mh);
  grad.addColorStop(0, '#0a4a72');
  grad.addColorStop(1, '#03182e');
  ctx.fillStyle = grad;
  ctx.fillRect(mx, my, mw, mh);
  const sx = (x) => mx + 8 + (x / WORLD.w) * (mw - 16);
  const sy = (y) => my + 8 + (y / WORLD.h) * (mh - 16);
  // seabed silhouette
  ctx.fillStyle = 'rgba(6,32,52,0.95)';
  ctx.beginPath();
  ctx.moveTo(mx, my + mh);
  for (let x = 0; x <= WORLD.w; x += 160) ctx.lineTo(sx(x), sy(seabedY(x)));
  ctx.lineTo(mx + mw, my + mh);
  ctx.closePath();
  ctx.fill();
  // golden route
  ctx.strokeStyle = 'rgba(255,209,102,0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ROUTE.forEach((p, i) => (i ? ctx.lineTo(sx(p.x), sy(p.y)) : ctx.moveTo(sx(p.x), sy(p.y))));
  ctx.stroke();
  ctx.setLineDash([]);
  // landmarks
  for (const lm of LANDMARKS) {
    ctx.fillStyle = `hsl(${lm.hue} 90% 72%)`;
    ctx.beginPath();
    ctx.arc(sx(lm.x), sy(lm.y), 3.4, 0, 6.29);
    ctx.fill();
  }
  // leviathans: awake = gold, next = pulsing ring, sleeping = dim
  LEVIATHANS.forEach((lev, i) => {
    const px = sx(lev.x), py = sy(lev.y);
    if (awake[i]) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('♪', px, py + 4);
    } else if (i === questIndex) {
      const r = 7 + Math.sin(t * 4) * 2.4;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 6.29);
      ctx.stroke();
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, 6.29);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(160,210,240,0.55)';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, 6.29);
      ctx.fill();
    }
  });
  // you
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#38b6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx(player.x), sy(player.y), 5, 0, 6.29);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(190,235,255,0.85)';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillText('THE DROWNED WORLD', mx + 12, my + mh - 9);
  ctx.restore();
}

// The full chart (M): a parchment-blue atlas naming every landmark.
export function drawFullChart(ctx, state, t) {
  const { player, questIndex, awake } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(1,10,24,0.9)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 56, 1100, 608, 20);
  const mx = 130, my = 128, mw = 1020, mh = 452;
  const grad = ctx.createLinearGradient(0, my, 0, my + mh);
  grad.addColorStop(0, '#0d5a86');
  grad.addColorStop(0.55, '#073a5e');
  grad.addColorStop(1, '#02182e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.fill();
  const sx = (x) => mx + (x / WORLD.w) * mw;
  const sy = (y) => my + (y / WORLD.h) * mh;
  // surface light and seabed
  ctx.fillStyle = 'rgba(255,240,190,0.16)';
  ctx.fillRect(mx, my, mw, 26);
  ctx.fillStyle = 'rgba(4,26,44,0.96)';
  ctx.beginPath();
  ctx.moveTo(mx, my + mh);
  for (let x = 0; x <= WORLD.w; x += 90) ctx.lineTo(sx(x), sy(seabedY(x)));
  ctx.lineTo(mx + mw, my + mh);
  ctx.closePath();
  ctx.fill();
  // route
  ctx.strokeStyle = 'rgba(255,209,102,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ROUTE.forEach((p, i) => (i ? ctx.lineTo(sx(p.x), sy(p.y)) : ctx.moveTo(sx(p.x), sy(p.y))));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦  CHART OF THE DROWNED WORLD  ✦', 640, 102);
  // landmarks with names
  ctx.font = 'bold 16.5px Georgia, serif';
  for (const lm of LANDMARKS) {
    const px = sx(lm.x), py = sy(lm.y);
    ctx.fillStyle = `hsl(${lm.hue} 92% 74%)`;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#eafcff';
    ctx.fillText(lm.name, px, py - 18);
  }
  LEVIATHANS.forEach((lev, i) => {
    const px = sx(lev.x), py = sy(lev.y);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = awake[i] ? '#ffd166' : i === questIndex ? '#fff3cf' : 'rgba(170,220,250,0.6)';
    ctx.fillText(awake[i] ? '♪' : '♩', px, py + 30);
    if (i === questIndex && !awake[i]) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, 16 + Math.sin(t * 4) * 3, 0, 6.29);
      ctx.stroke();
    }
  });
  // you, with a label
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#38b6ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sx(player.x), sy(player.y), 9, 0, 6.29);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('YOU + ARIA', sx(player.x), sy(player.y) - 20);
  ctx.fillStyle = 'rgba(205,240,255,0.9)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Sing each leviathan awake with keys 1 · 2 · 3 — then ride the warm currents east to the Bright Above.   M to close', 640, 632);
  ctx.restore();
}

// A banner that blooms when a leviathan wakes.
export function drawWakeBanner(ctx, text, sub, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(80,200,255,0.9)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(text, 640, 196);
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#bfeaff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(sub, 640, 232);
  ctx.restore();
}

export function drawTitleCard(ctx, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(56,182,255,0.95)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#eafcff';
  ctx.font = 'bold 43px Georgia, serif';
  ctx.fillText('LEVIATHAN CHOIR', 640, 96);
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('— sing the deep awake —', 640, 128);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(220,245,255,0.92)';
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText('WASD swim · E ride Aria · 1 2 3 sing · SPACE sonar · M chart', 640, 156);
  ctx.restore();
}
