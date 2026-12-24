// audio.js — every sound in Leviathan Choir is synthesized live with
// WebAudio: the three song notes, sonar pings, whale answers and the deep
// ambient hum. No audio files, no network.

let ctx = null;
let master = null;
let ambientStarted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startAmbient();
  return ctx;
}

// A slow breathing pad: two detuned sines through a wandering lowpass,
// plus filtered noise that swells like distant surf.
function startAmbient() {
  if (ambientStarted || !ctx) return;
  ambientStarted = true;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.05;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  [65.4, 98.0, 130.8].forEach((f, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.detune.value = i * 4 - 4;
    osc.connect(filter);
    osc.start();
  });
  filter.connect(padGain).connect(master);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  const noiseLen = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 520;
  noiseFilter.Q.value = 0.6;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.012;
  noise.connect(noiseFilter).connect(noiseGain).connect(master);
  noise.start();
  const swell = ctx.createOscillator();
  swell.frequency.value = 0.11;
  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.008;
  swell.connect(swellGain).connect(noiseGain.gain);
  swell.start();
}

function tone(freq, { type = 'sine', dur = 0.8, gain = 0.2, glideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// The three song notes: DO, MI, SOL — a bright major triad that reads
// clearly over the ambient pad.
export const NOTE_FREQS = [523.25, 659.25, 783.99];

export function playSongNote(note) {
  const f = NOTE_FREQS[note];
  tone(f, { dur: 1.1, gain: 0.22 });
  tone(f * 2, { dur: 0.7, gain: 0.06 });
  tone(f / 2, { type: 'triangle', dur: 1.2, gain: 0.1 });
}

// A sonar ping: short, high, with a long echo tail.
export function playSonar() {
  tone(1568, { dur: 0.5, gain: 0.12, glideTo: 1175 });
  tone(1568, { dur: 0.9, gain: 0.04, glideTo: 1047, delay: 0.28 });
}

// The leviathan answers: a low whale glide that bends up to meet your song.
export function playLeviathanAnswer(hue) {
  const base = 110 + (hue % 90);
  tone(base, { dur: 2.6, gain: 0.3, glideTo: base * 1.9 });
  tone(base * 2.02, { dur: 2.2, gain: 0.1, glideTo: base * 3.4, delay: 0.15 });
  NOTE_FREQS.forEach((f, i) => tone(f, { dur: 1.4, gain: 0.1, delay: 0.5 + i * 0.22 }));
}

export function playMoteChime(count) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  tone(scale[count % scale.length], { dur: 0.7, gain: 0.14 });
}

export function playSting() {
  tone(196, { type: 'sawtooth', dur: 0.35, gain: 0.08, glideTo: 98 });
}

export function playSplash() {
  tone(392, { type: 'triangle', dur: 0.4, gain: 0.1, glideTo: 587 });
}

export function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { dur: 1.2, gain: 0.16, delay: i * 0.18 }));
  tone(130.8, { dur: 2.4, gain: 0.22, glideTo: 261.6 });
}
