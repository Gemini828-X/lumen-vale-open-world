// audio.js — every sound in Leviathan Choir is synthesized live with
// WebAudio. No audio files, no network, works fully offline.
//
// V4 expansion (this file only):
//   * 4 region music layers with crossfades — Sunlit Shallows (harp
//     harmonics), Ember Abyss (low drone + deep drums), Frozen Crown
//     (wind + wind-chimes), Sky-Sea / 天空之海 (choir pad).
//   * 10 leviathan voices, each with its own timbre; 5 mount calls.
//   * Boss music in 3 intensity phases that ducks the region layer.
//   * SFX families: fishing, mining, forging/crafting, achievements,
//     shop/coins, UI, inventory, gates, damage/heal, breath warning.
//   * Song judging feedback: correct notes climb in pitch with the
//     combo, wrong notes sink with a low dissonant hum.
//   * Dynamic mix: depth-driven lowpass + reverb, distance attenuation
//     and stereo pan for positional one-shots, master/music/sfx volume.
//
// Backward compatible: every v3 export keeps its name and call shape
// (ensureAudio, NOTE_FREQS, playSongNote, playSonar, playLeviathanAnswer,
// playMoteChime, playSting, playSplash, playFanfare). New parameters are
// always optional. Every function is a safe no-op when WebAudio is
// unavailable (Node, old browser) or before the first user gesture.
//
// Autoplay policy: browsers start AudioContext suspended. Call
// ensureAudio() (or installAudioUnlock()) from any click/key handler;
// a one-time gesture listener is also installed automatically so the
// context resumes on the first pointer/key interaction. Before the
// first gesture nothing creates a context: region/boss/depth/volume
// calls just remember their state and take effect on unlock.
//
// V4 second wave (real-machine verified, chrome-headless-shell +
// analyser tap; see v4-notes-audio.md): one-shot node cleanup now
// disconnects the whole chain (send/panner/filter nodes used to leak
// ~1-2 per sound), faded-out region layers are parked disconnected,
// the scheduler survives stopAllAudio()/suspend without catch-up
// bursts, bell partials are clamped below Nyquist, and region/boss
// gains were rebalanced from measured RMS so music never covers SFX.

// ---------------------------------------------------------------- state

let ctx = null;
let master = null;        // master gain -> depth filter -> compressor -> out
let depthFilter = null;   // dynamic-mix lowpass (depth)
let musicBus = null;      // region layers + boss music
let sfxBus = null;        // one-shots
let reverb = null;        // convolver send
let reverbGain = null;
let echoDelay = null;     // underwater echo send
let noiseBuffer = null;
let unlockInstalled = false;

const mix = {
  // Real-machine levels (chrome-headless-shell, analyser tap, 2026-12-26):
  // region layers sat at -24..-29 dB RMS vs song-judge max -13.5 dB, with
  // the abyss ~4-5 dB hotter than the other seas. Music bus trimmed and
  // master given a little more headroom so stacked SFX don't clip.
  master: 0.46,
  music: 0.85,
  sfx: 1.0,
  muted: false,
  depth: 0.35,            // 0 = surface, 1 = deepest trench
};

let currentRegion = 'shallows';
const regionLayers = new Map(); // id -> { gain, started }
let bossPhase = 0;              // 0 = off, 1..3
let schedulerTimer = null;
let nextRegionEvent = 0;
let nextBossBeat = 0;
let bossBeatCount = 0;
let regionStep = 0;
const rngState = { s: 20261226 };
function rng() { // deterministic, so generative music never surprises tests
  rngState.s = (rngState.s * 1664525 + 1013904223) >>> 0;
  return rngState.s / 4294967296;
}

const clamp = (v, lo, hi) =>
  Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;
const lerp = (a, b, t) => a + (b - a) * t;
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const now = () => (ctx ? ctx.currentTime : 0);

// ------------------------------------------------------------- lifecycle

/**
 * Create (once) and resume the AudioContext. Safe to call from any
 * handler, any number of times. Returns the context or null.
 * ensureAudio() -> AudioContext|null
 */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') {
      const p = ctx.resume();
      if (p && p.then) p.then(resetSchedulerTimes).catch(() => {});
    }
    startScheduler(); // restart after stopAllAudio() cleared the timer
    return ctx;
  }
  // Don't create a suspended context before the first user gesture:
  // Chrome logs an autoplay warning and any notes scheduled into the
  // frozen clock would burst out on unlock. Remember state, install the
  // unlock listeners, and let the first gesture create it for real.
  // (Browsers without userActivation keep the old create-anyway path.)
  const ua = typeof navigator !== 'undefined' && navigator.userActivation;
  if (ua && !ua.hasBeenActive && !ua.isActive) {
    installAudioUnlock();
    return null;
  }
  const AC = typeof window !== 'undefined' &&
    (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch (e) {
    return null;
  }
  buildGraph();
  installAudioUnlock();
  if (ctx.state === 'suspended') {
    const p = ctx.resume();
    if (p && p.then) p.then(resetSchedulerTimes).catch(() => {});
  }
  startRegionLayer(currentRegion);
  applyRegionGains(0.01);
  startScheduler();
  return ctx;
}

/**
 * Install one-time pointer/key listeners that unlock audio on the first
 * user gesture (autoplay policy). Called automatically by ensureAudio();
 * call it early (e.g. on load) if you want the very first click anywhere
 * to also start the music. installAudioUnlock() -> void
 */
export function installAudioUnlock() {
  if (unlockInstalled || typeof window === 'undefined' ||
      !window.addEventListener) return;
  unlockInstalled = true;
  const unlock = () => {
    ensureAudio();
    if (ctx && ctx.state === 'running') {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    }
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  window.addEventListener('touchstart', unlock);
}

/** Stop the generative scheduler and suspend output. stopAllAudio() */
export function stopAllAudio() {
  if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
  if (ctx && ctx.suspend) ctx.suspend();
}

/** Snapshot for HUD/debug/tests. getAudioState() -> object */
export function getAudioState() {
  return {
    ready: !!ctx,
    state: ctx ? ctx.state : 'unavailable',
    region: currentRegion,
    bossPhase,
    depth: mix.depth,
    muted: mix.muted,
    volumes: { master: mix.master, music: mix.music, sfx: mix.sfx },
    layersStarted: [...regionLayers.keys()],
    layersConnected: [...regionLayers.entries()]
      .filter(([, l]) => l.connected).map(([id]) => id),
    schedulerRunning: !!schedulerTimer,
  };
}

function buildGraph() {
  const comp = ctx.createDynamicsCompressor
    ? ctx.createDynamicsCompressor() : null;
  if (comp) {
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 8;
    comp.attack.value = 0.004;
    comp.release.value = 0.24;
    comp.connect(ctx.destination);
  }
  depthFilter = ctx.createBiquadFilter();
  depthFilter.type = 'lowpass';
  depthFilter.Q.value = 0.4;
  depthFilter.connect(comp || ctx.destination);

  master = ctx.createGain();
  master.gain.value = mix.muted ? 0 : mix.master;
  master.connect(depthFilter);

  musicBus = ctx.createGain();
  musicBus.gain.value = mix.music;
  musicBus.connect(master);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = mix.sfx;
  sfxBus.connect(master);

  // Generated-impulse reverb: 2.8s of decaying noise, darker as it fades.
  reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(2.8, 2.6);
  reverbGain = ctx.createGain();
  reverbGain.gain.value = 0.35;
  reverb.connect(reverbGain).connect(master);

  // Soft underwater echo (feedback delay) for sonar / song notes.
  echoDelay = ctx.createDelay(1.0);
  echoDelay.delayTime.value = 0.27;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = 'lowpass'; echoFilter.frequency.value = 1400;
  const echoOut = ctx.createGain(); echoOut.gain.value = 0.5;
  echoDelay.connect(echoFilter).connect(fb).connect(echoDelay);
  echoFilter.connect(echoOut).connect(master);

  noiseBuffer = makeNoiseBuffer(3);
  applyDepthMix(0.01);
}

function makeNoiseBuffer(seconds) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    // Slightly pink-ish: white noise softened by a one-pole filter.
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last * 2.2;
  }
  return buffer;
}

function makeImpulse(seconds, decay) {
  const rate = ctx.sampleRate;
  const len = Math.max(1, Math.floor(rate * seconds));
  const buffer = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.82 + white * 0.18; // darken the tail
      data[i] = last * Math.pow(1 - i / len, decay) * 1.6;
    }
  }
  return buffer;
}

// ------------------------------------------------------------ primitives
// opts shared by one-shots:
//   delay    seconds from now
//   pan      -1 (left) .. 1 (right)
//   distance world units; attenuates + darkens (see distanceGain)
//   reverb   0..1 send amount (default small), echo 0..1 send amount

/** Distance attenuation curve. distanceGain(distance, maxDistance=1400) */
export function distanceGain(distance, maxDistance = 1400) {
  if (!distance || distance <= 0) return 1;
  const t = clamp(distance / Math.max(1, maxDistance), 0, 1.6);
  return 1 / (1 + Math.pow(t * 2.4, 1.6));
}

function outputChain({ pan = 0, distance = 0, maxDistance, reverb: wet = 0.18,
                       echo = 0, music = false } = {}) {
  const input = ctx.createGain();
  input.gain.value = distanceGain(distance, maxDistance);
  // Every node in the chain is tracked so cleanup can disconnect ALL of
  // them. Disconnecting only the input (the old code) left the panner /
  // distance filter / reverb+echo sends wired into the graph forever —
  // measured ~1-2 retained nodes per one-shot, thousands over a session.
  const nodes = [input];
  let head = input;
  if (distance > 350) { // far sounds lose their top end first
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = clamp(5200 - distance * 3.2, 420, 5200);
    head.connect(f); head = f; nodes.push(f);
  }
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    head.connect(p); head = p; nodes.push(p);
  }
  head.connect(music ? musicBus : sfxBus);
  if (wet > 0 && reverb) {
    const send = ctx.createGain(); send.gain.value = wet;
    head.connect(send); send.connect(reverb); nodes.push(send);
  }
  if (echo > 0 && echoDelay) {
    const send = ctx.createGain(); send.gain.value = echo;
    head.connect(send); send.connect(echoDelay); nodes.push(send);
  }
  input.__chainNodes = nodes;
  return input;
}

// Disconnect a one-shot's whole node set (source, envelope, LFOs, chain).
// Safe to call twice; reverb/echo tails keep ringing inside the shared
// convolver/delay after their send is cut, so nothing audible is lost.
function cleanupNodes(nodes, chain) {
  for (const n of nodes) { try { n.disconnect(); } catch (e) {} }
  if (chain) {
    const all = chain.__chainNodes || [chain];
    for (const n of all) { try { n.disconnect(); } catch (e) {} }
  }
}

// Keep oscillator frequencies inside the audible/Nyquist range: bell
// partials of high notes (e.g. 3136 * 8.9) used to exceed Nyquist and
// make Chrome log a clamping warning on every ice-break.
const safeFreq = (f) => clamp(f, 1, ctx ? ctx.sampleRate * 0.45 : 18000);

function envelope(gainNode, t0, peak, dur, attack = 0.04) {
  const g = gainNode.gain;
  g.setValueAtTime(0.0001, t0);
  g.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.min(attack, dur * 0.5));
  g.exponentialRampToValueAtTime(0.0001, t0 + Math.max(dur, attack + 0.02));
}

// One oscillator voice. glideTo bends pitch; vibrato adds an LFO on detune.
function tone(freq, { type = 'sine', dur = 0.8, gain = 0.2, glideTo = null,
                      delay = 0, attack = 0.04, vibrato = 0, vibratoRate = 5,
                      detune = 0, ...out } = {}) {
  if (!ensureAudio() || !(freq > 0)) return null;
  const t0 = now() + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(safeFreq(freq), t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(safeFreq(glideTo), t0 + dur);
  if (detune) osc.detune.value = detune;
  const extras = [osc];
  if (vibrato > 0) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = vibratoRate;
    const lg = ctx.createGain();
    lg.gain.setValueAtTime(0, t0);
    lg.gain.linearRampToValueAtTime(vibrato, t0 + Math.min(0.5, dur * 0.4));
    lfo.connect(lg); lg.connect(osc.detune);
    lfo.start(t0); lfo.stop(t0 + dur + 0.05);
    extras.push(lfo, lg);
  }
  const g = ctx.createGain();
  envelope(g, t0, gain, dur, attack);
  const chain = outputChain(out);
  osc.connect(g); g.connect(chain);
  extras.push(g);
  osc.onended = () => cleanupNodes(extras, chain);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
  return osc;
}

// Filtered noise burst: splashes, drums' skin, forge hiss, wind gusts.
function noise({ dur = 0.4, gain = 0.15, delay = 0, type = 'bandpass',
                 freq = 800, glideTo = null, q = 0.8, attack = 0.02,
                 ...out } = {}) {
  if (!ensureAudio()) return null;
  const t0 = now() + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  src.playbackRate.value = 0.7 + rng() * 0.6;
  const f = ctx.createBiquadFilter();
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (glideTo) f.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo), t0 + dur);
  const g = ctx.createGain();
  envelope(g, t0, gain, dur, attack);
  const chain = outputChain(out);
  src.connect(f); f.connect(g); g.connect(chain);
  src.onended = () => cleanupNodes([src, f, g], chain);
  src.start(t0); src.stop(t0 + dur + 0.05);
  return src;
}

// Plucked string / harp harmonic: bright attack, long exponential decay,
// a touch of the octave and twelfth above.
function pluck(freq, { dur = 1.6, gain = 0.14, delay = 0, ...out } = {}) {
  tone(freq, { type: 'triangle', dur, gain, delay, attack: 0.005, ...out });
  tone(freq * 2, { dur: dur * 0.55, gain: gain * 0.35, delay, attack: 0.003, ...out });
  tone(freq * 3.01, { dur: dur * 0.3, gain: gain * 0.12, delay, attack: 0.002, ...out });
}

// Inharmonic bell / wind-chime partials.
function bell(freq, { dur = 2.2, gain = 0.12, delay = 0, ...out } = {}) {
  [[1, 1], [2.76, 0.42], [5.4, 0.16], [8.9, 0.05]].forEach(([ratio, amp]) =>
    tone(freq * ratio, { dur: dur * (1.1 - amp * 0.5), gain: gain * amp,
                         delay, attack: 0.002, ...out }));
}

// Deep drum: pitch-dropping sine body + noise skin.
function drum({ freq = 72, dur = 0.9, gain = 0.4, delay = 0, ...out } = {}) {
  tone(freq, { dur, gain, glideTo: freq * 0.45, delay, attack: 0.004,
               reverb: 0.3, ...out });
  noise({ dur: Math.min(0.22, dur), gain: gain * 0.35, delay,
          type: 'lowpass', freq: 420, attack: 0.002, ...out });
}

// Choir-ish sustained note: detuned triangles through a soft lowpass,
// slow swell, gentle vibrato. Used by the sky-sea layer and fanfares.
function choirNote(freq, { dur = 4, gain = 0.05, delay = 0, ...out } = {}) {
  if (!ensureAudio()) return;
  const t0 = now() + delay;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.3;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + dur * 0.3);
  g.gain.setValueAtTime(gain, t0 + dur * 0.62);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const chain = outputChain({ reverb: 0.55, ...out });
  f.connect(g); g.connect(chain);
  // One shared vibrato LFO for the three detuned voices (was one LFO +
  // gain per voice: 4 extra nodes per choir note, and the sky layer
  // stacks ~10 notes). Cleanup hangs off the oscillators' ended events,
  // not a wall-clock setTimeout, so a suspended/backgrounded context
  // can't tear the note down before it has sounded.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 4.6 + rng() * 0.9;
  const lg = ctx.createGain(); lg.gain.value = 7;
  lfo.connect(lg);
  lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  const nodes = [f, g, lfo, lg];
  let live = 3;
  [-6, 0, 5].forEach((det) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = safeFreq(freq);
    osc.detune.value = det;
    lg.connect(osc.detune);
    osc.connect(f);
    nodes.push(osc);
    osc.onended = () => { if (--live <= 0) cleanupNodes(nodes, chain); };
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  });
}

// ----------------------------------------------------------- dynamic mix

function applyDepthMix(ramp = 0.6) {
  if (!ctx || !depthFilter) return;
  const d = mix.depth;
  // Surface is bright and airy; the trench is a muffled heartbeat.
  // Curve softened after real-machine measurement: at the default depth
  // 0.35 the old curve already cut everything above ~3 kHz, dulling song
  // notes and bells in the shallows. Now ~4.1 kHz at 0.35, 520 Hz trench.
  const cutoff = Math.exp(lerp(Math.log(12000), Math.log(520), d));
  const t = now();
  depthFilter.frequency.cancelScheduledValues(t);
  depthFilter.frequency.setTargetAtTime(cutoff, t, Math.max(0.03, ramp / 3));
  if (reverbGain) {
    reverbGain.gain.setTargetAtTime(lerp(0.22, 0.55, d), t, 0.4);
  }
}

/**
 * Depth-driven mix. Accepts depth01 (0 surface .. 1 deepest) or a world
 * y in pixels (>1 is treated as y, mapped over 0..3000). Call it when
 * the player moves (throttle to ~4x/sec is plenty).
 * setDepthMix(depthOrY) -> void     alias: setListenerDepth
 */
export function setDepthMix(depthOrY) {
  if (typeof depthOrY !== 'number' || Number.isNaN(depthOrY)) return;
  mix.depth = clamp(depthOrY > 1 ? depthOrY / 3000 : depthOrY, 0, 1);
  if (ctx) applyDepthMix(); // never create a context just to set depth
}
export const setListenerDepth = setDepthMix;

/**
 * One call per frame/tick to keep the whole mix in sync. All fields
 * optional: updateAudioMix({ depth, y, region, bossPhase, muted })
 */
export function updateAudioMix({ depth, y, region, bossPhase: bp, muted } = {}) {
  if (depth !== undefined) setDepthMix(depth);
  else if (y !== undefined) setDepthMix(y);
  if (region !== undefined) setRegionMusic(region);
  if (bp !== undefined) setBossMusic(bp);
  if (muted !== undefined) setMuted(muted);
}

/** setMasterVolume(0..1) / setMusicVolume(0..1) / setSfxVolume(0..1) */
export function setMasterVolume(v) {
  mix.master = clamp(v, 0, 1);
  if (ctx && master) master.gain.setTargetAtTime(mix.muted ? 0 : mix.master, now(), 0.05);
}
export function setMusicVolume(v) {
  mix.music = clamp(v, 0, 1);
  if (ctx && musicBus) musicBus.gain.setTargetAtTime(mix.music, now(), 0.05);
}
export function setSfxVolume(v) {
  mix.sfx = clamp(v, 0, 1);
  if (ctx && sfxBus) sfxBus.gain.setTargetAtTime(mix.sfx, now(), 0.05);
}
/** setMuted(bool) / toggleMute() -> bool (new muted state) */
export function setMuted(m) {
  mix.muted = !!m;
  if (ctx && master) master.gain.setTargetAtTime(mix.muted ? 0 : mix.master, now(), 0.03);
  return mix.muted;
}
export function toggleMute() { return setMuted(!mix.muted); }

// ---------------------------------------------------------- region music
// Four generative layers. Continuous pads/noise are built once per
// region and crossfaded; melodic events come from one lookahead
// scheduler so CPU stays flat no matter how many layers exist.

export const REGION_IDS = ['shallows', 'abyss', 'frozen', 'sky'];
const REGION_ALIASES = {
  shallows: 'shallows', sunlit: 'shallows', shallow: 'shallows',
  'sunlit-shallows': 'shallows', '浅海': 'shallows', coral: 'shallows',
  abyss: 'abyss', ember: 'abyss', deep: 'abyss', trench: 'abyss',
  'ember-abyss': 'abyss', '深渊': 'abyss', forge: 'abyss',
  frozen: 'frozen', ice: 'frozen', crown: 'frozen', aurora: 'frozen',
  'frozen-crown': 'frozen', '冰原': 'frozen', '冰冠': 'frozen',
  sky: 'sky', skysea: 'sky', 'sky-sea': 'sky', skyward: 'sky',
  'skyward-sea': 'sky', heaven: 'sky',
  above: 'sky', bright: 'sky', '天空之海': 'sky', '天空': 'sky',
};
export function normalizeRegionId(id) {
  if (typeof id === 'number') return REGION_IDS[clamp(id | 0, 0, 3)];
  const key = String(id || '').toLowerCase();
  return REGION_ALIASES[key] || REGION_ALIASES[String(id || '')] || null;
}

// Chord/scale material per region (MIDI notes).
const REGION_MUSIC = {
  shallows: { // C major pentatonic harp over a warm pad
    pad: [48, 55, 60, 64], scale: [72, 74, 76, 79, 81, 84, 88],
    step: 0.85, kind: 'harp',
  },
  abyss: { // D minor drone, sparse ember notes
    pad: [38, 45, 50, 53], scale: [62, 65, 69, 70, 74],
    step: 2.3, kind: 'drum',
  },
  frozen: { // A minor-ish glass: wind chimes, lots of air
    pad: [45, 52, 57, 60], scale: [81, 84, 88, 91, 93, 96],
    step: 1.65, kind: 'chime',
  },
  sky: { // F major choir pad, slow chord drift
    pad: [53, 57, 60, 65], scale: [77, 81, 84, 89, 93],
    step: 2.6, kind: 'choir',
    chords: [[53, 57, 60, 65], [50, 53, 57, 62], [48, 53, 57, 60],
             [55, 59, 62, 67]],
  },
};

function padVoice(freqs, { gain = 0.035, cutoff = 700, type = 'sine',
                           detuneSpread = 5 } = {}) {
  const out = ctx.createGain(); out.gain.value = gain;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.4;
  f.connect(out);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06 + rng() * 0.05;
  const lg = ctx.createGain(); lg.gain.value = cutoff * 0.35;
  lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  freqs.forEach((fr, i) => {
    const osc = ctx.createOscillator();
    osc.type = type; osc.frequency.value = fr;
    osc.detune.value = (i - (freqs.length - 1) / 2) * detuneSpread;
    osc.connect(f); osc.start();
  });
  return out;
}

function noiseLoop({ gain = 0.012, type = 'bandpass', freq = 520, q = 0.6,
                     swellRate = 0.1, swellDepth = 0.6, wander = 0 } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer; src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); src.start();
  const lfo = ctx.createOscillator(); lfo.frequency.value = swellRate;
  const lg = ctx.createGain(); lg.gain.value = gain * swellDepth;
  lfo.connect(lg); lg.connect(g.gain); lfo.start();
  if (wander > 0) {
    const w = ctx.createOscillator(); w.frequency.value = 0.045;
    const wg = ctx.createGain(); wg.gain.value = wander;
    w.connect(wg); wg.connect(f.frequency); w.start();
  }
  return g;
}

function buildRegionLayer(id) {
  const layerGain = ctx.createGain();
  layerGain.gain.value = 0;
  layerGain.connect(musicBus);
  const wet = ctx.createGain(); wet.gain.value = 0.4;
  layerGain.connect(wet); wet.connect(reverb);
  const spec = REGION_MUSIC[id];
  const padFreqs = spec.pad.map(midi);
  // Layer gains balanced from measured RMS (see mix note): abyss was
  // ~4-5 dB hotter than the other seas, frozen/sky a touch quiet.
  if (id === 'shallows') {
    padVoice(padFreqs, { gain: 0.048, cutoff: 900 }).connect(layerGain);
    noiseLoop({ gain: 0.013, freq: 640, swellRate: 0.11 }).connect(layerGain);
  } else if (id === 'abyss') {
    padVoice(padFreqs, { gain: 0.046, cutoff: 320, detuneSpread: 3 }).connect(layerGain);
    // Sub heartbeat under everything.
    const sub = ctx.createOscillator(); sub.type = 'sine';
    sub.frequency.value = midi(26);
    const sg = ctx.createGain(); sg.gain.value = 0.032;
    const pulse = ctx.createOscillator(); pulse.frequency.value = 0.42;
    const pg = ctx.createGain(); pg.gain.value = 0.02;
    pulse.connect(pg); pg.connect(sg.gain);
    sub.connect(sg); sg.connect(layerGain);
    sub.start(); pulse.start();
    noiseLoop({ gain: 0.01, type: 'lowpass', freq: 240, swellRate: 0.07 })
      .connect(layerGain);
  } else if (id === 'frozen') {
    padVoice(padFreqs, { gain: 0.042, cutoff: 1100, detuneSpread: 8 }).connect(layerGain);
    // Wind: bandpassed noise whose centre wanders like gusts over ice.
    // Trimmed a little: broadband wind masks quiet SFX more than its
    // RMS suggests.
    noiseLoop({ gain: 0.018, freq: 900, q: 1.4, swellRate: 0.08,
                swellDepth: 0.85, wander: 420 }).connect(layerGain);
  } else { // sky — choir pad bed (chords also drift via scheduler)
    padVoice(padFreqs, { gain: 0.045, cutoff: 1500, type: 'triangle',
                         detuneSpread: 7 }).connect(layerGain);
    noiseLoop({ gain: 0.006, type: 'highpass', freq: 3200, swellRate: 0.05 })
      .connect(layerGain);
  }
  return { gain: layerGain, wet, connected: true };
}

function startRegionLayer(id) {
  if (!ctx || regionLayers.has(id)) return;
  regionLayers.set(id, buildRegionLayer(id));
}

function applyRegionGains(fade = 2.6) {
  if (!ctx) return;
  // Region layer ducks harder as the boss fight escalates.
  const duck = [1, 0.45, 0.32, 0.22][bossPhase] ?? 1;
  regionLayers.forEach((layer, id) => {
    const active = id === currentRegion;
    if (active && !layer.connected) {
      // Reconnect a layer that was parked after its fade-out.
      layer.gain.connect(musicBus);
      layer.gain.connect(layer.wet);
      layer.connected = true;
    }
    if (!active && !layer.connected) return; // already parked at 0
    const target = active ? duck : 0;
    const g = layer.gain.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now());
    else { g.cancelScheduledValues(now()); g.setValueAtTime(g.value, now()); }
    g.linearRampToValueAtTime(target, now() + fade);
    if (!active && typeof setTimeout !== 'undefined') {
      // Park the faded-out layer: disconnect it from the graph so its
      // ~7-9 pad/noise sources stop being rendered at gain 0 forever
      // (31 permanent sources across 4 layers before this). The check
      // re-reads currentRegion, so rapid switching never parks the
      // layer the player just came back to.
      setTimeout(() => {
        if (id !== currentRegion && layer.connected) {
          try { layer.gain.disconnect(); } catch (e) {}
          layer.connected = false;
        }
      }, (fade + 0.15) * 1000);
    }
  });
}

/**
 * Crossfade the ambient music to a region. Accepts 'shallows' | 'abyss'
 * | 'frozen' | 'sky' (天空之海), common aliases, Chinese names, or 0..3.
 * Unknown ids are ignored (returns false) so callers never crash.
 * setRegionMusic(regionId, { fade = 2.6 } = {}) -> bool
 */
export function setRegionMusic(regionId, { fade = 2.6 } = {}) {
  const id = normalizeRegionId(regionId);
  if (!id) return false;
  const changed = id !== currentRegion;
  currentRegion = id;
  if (!ensureAudio()) return true; // remembered; starts on first gesture
  startRegionLayer(id);
  if (changed) { nextRegionEvent = now() + 0.4; regionStep = 0; }
  applyRegionGains(fade);
  return true;
}

// ------------------------------------------------------------- scheduler

function resetSchedulerTimes() {
  if (!ctx) return;
  nextRegionEvent = now() + 0.3;
  nextBossBeat = now() + 0.3;
}

function startScheduler() {
  if (schedulerTimer || typeof setInterval === 'undefined') return;
  resetSchedulerTimes();
  schedulerTimer = setInterval(schedulerTick, 200);
}

function schedulerTick() {
  if (!ctx || ctx.state !== 'running' || mix.muted) {
    // Keep event times pinned near the (possibly frozen) clock so a
    // long suspension / mute never turns into a catch-up burst of
    // notes all scheduled in the past on resume.
    if (ctx) resetSchedulerTimes();
    return;
  }
  if (nextRegionEvent < now() - 1) nextRegionEvent = now() + 0.1;
  if (bossPhase > 0 && nextBossBeat < now() - 1) nextBossBeat = now() + 0.1;
  const horizon = now() + 0.55;
  let guard = 0;
  while (nextRegionEvent < horizon && guard++ < 8) {
    scheduleRegionEvent(currentRegion, Math.max(0, nextRegionEvent - now()));
    const spec = REGION_MUSIC[currentRegion];
    nextRegionEvent += spec.step * (0.75 + rng() * 0.6);
    regionStep++;
  }
  guard = 0;
  while (bossPhase > 0 && nextBossBeat < horizon && guard++ < 16) {
    scheduleBossBeat(Math.max(0, nextBossBeat - now()));
    nextBossBeat += 60 / 132 / 2; // eighth notes at 132bpm
    bossBeatCount++;
  }
  if (bossPhase === 0) nextBossBeat = now() + 0.3;
}

function scheduleRegionEvent(id, delay) {
  const spec = REGION_MUSIC[id];
  const pick = () => spec.scale[Math.floor(rng() * spec.scale.length)];
  if (spec.kind === 'harp') {
    // Shallows: harp harmonics, sometimes a two-note ripple + a bubble.
    const m = pick();
    pluck(midi(m), { gain: 0.06, dur: 2.4, delay, music: true, reverb: 0.4 });
    if (rng() < 0.45) {
      pluck(midi(m + [4, 7, 12][Math.floor(rng() * 3)]),
            { gain: 0.035, dur: 2.0, delay: delay + 0.16, music: true, reverb: 0.4 });
    }
    if (rng() < 0.3) {
      tone(600 + rng() * 500, { dur: 0.35, gain: 0.016, delay: delay + 0.3,
                                glideTo: 1100 + rng() * 700, music: true });
    }
  } else if (spec.kind === 'drum') {
    // Abyss: a deep drum, ember crackle, rare mournful fifth.
    drum({ freq: 58 + rng() * 14, gain: 0.12, dur: 1.6, delay, music: true });
    for (let i = 0; i < 3; i++) {
      if (rng() < 0.6) noise({ dur: 0.05, gain: 0.02, delay: delay + rng() * 1.4,
                               type: 'highpass', freq: 2600, music: true });
    }
    if (rng() < 0.4) {
      tone(midi(pick()), { type: 'triangle', dur: 2.6, gain: 0.03,
                           delay: delay + 0.5, attack: 0.4, music: true, reverb: 0.5 });
    }
  } else if (spec.kind === 'chime') {
    // Frozen: wind chimes — inharmonic bells, sparse, very reverberant.
    const m = pick();
    bell(midi(m), { gain: 0.058, dur: 3.2, delay, music: true, reverb: 0.65,
                    pan: rng() * 1.4 - 0.7 });
    if (rng() < 0.5) {
      bell(midi(m + [7, 12, -5][Math.floor(rng() * 3)]),
           { gain: 0.03, dur: 2.8, delay: delay + 0.35 + rng() * 0.4,
             music: true, reverb: 0.65, pan: rng() * 1.4 - 0.7 });
    }
  } else { // sky choir: chord drift + shimmering top note
    const chord = spec.chords[regionStep % spec.chords.length];
    // 5.6s notes on a ~2.6s step: ~2 chords overlap (was 6.5s, stacking
    // higher and holding ~50 live choir sources in this layer alone).
    chord.forEach((m) => choirNote(midi(m), { dur: 5.6, gain: 0.026,
                                              delay, music: true }));
    if (rng() < 0.7) {
      pluck(midi(pick() + 12), { gain: 0.025, dur: 2.6, delay: delay + 1.2,
                                 music: true, reverb: 0.6 });
    }
  }
}

// ------------------------------------------------------------ boss music

/**
 * Boss music intensity. phase: 0 = off (region music returns),
 * 1 = looming (slow drums + drone), 2 = fighting (driving bass/ostinato),
 * 3 = enraged/final (double-time hats, choir stabs, dissonance).
 * setBossMusic(phase) -> void   aliases: startBossMusic(phase=1),
 * stopBossMusic()
 */
export function setBossMusic(phase) {
  const p = clamp(Math.round(phase || 0), 0, 3);
  if (p === bossPhase) return;
  const wasOff = bossPhase === 0;
  bossPhase = p;
  if (!ensureAudio()) return;
  if (p > 0 && wasOff) { bossBeatCount = 0; nextBossBeat = now() + 0.15; }
  applyRegionGains(p > 0 ? 1.2 : 2.2);
  if (p > 0) drum({ freq: 52, gain: 0.5, dur: 1.8, music: true });
}
export function startBossMusic(phase = 1) { setBossMusic(phase); }
export function stopBossMusic() { setBossMusic(0); }

const BOSS_BASS = [38, 38, 41, 38, 36, 36, 43, 41]; // D D F D C C G F
function scheduleBossBeat(delay) {
  const beat = bossBeatCount % 8;
  const bar = Math.floor(bossBeatCount / 8) % 4;
  // Measured RMS was nearly identical across phases (-23.9/-23.7/-23.6
  // dB): the fight didn't *sound* like it escalated. Drum/bass gains now
  // step up per phase (and the region duck deepens, see applyRegionGains).
  const drumGain = [0, 0.25, 0.32, 0.38][bossPhase];
  if (bossPhase >= 1 && beat % 4 === 0) {
    drum({ freq: 56, gain: drumGain, dur: 1.1, delay, music: true });
  }
  if (bossPhase >= 1 && beat === 6) { // answering low tom
    drum({ freq: 82, gain: drumGain * 0.55, dur: 0.7, delay, music: true });
  }
  if (bossPhase >= 2) {
    tone(midi(BOSS_BASS[beat]), { type: 'sawtooth', dur: 0.24,
                                  gain: bossPhase >= 3 ? 0.09 : 0.07,
                                  delay, attack: 0.008, music: true, reverb: 0.12 });
    if (beat % 2 === 0) {
      tone(midi(BOSS_BASS[beat] + 19), { type: 'square', dur: 0.16, gain: 0.028,
                                         delay, attack: 0.005, music: true,
                                         reverb: 0 }); // dry: fewer nodes/beat
    }
  }
  if (bossPhase >= 3) {
    noise({ dur: 0.05, gain: beat % 2 ? 0.05 : 0.025, delay,
            type: 'highpass', freq: 5200, music: true, reverb: 0 }); // hat
    if (beat === 0 && bar % 2 === 1) { // choir stab, minor 2nd bite
      [62, 63, 69].forEach((m) => choirNote(midi(m), { dur: 1.4, gain: 0.05,
                                                        delay, music: true }));
    }
    if (beat === 4) {
      tone(midi(74 + bar), { type: 'sawtooth', dur: 0.5, gain: 0.035,
                             glideTo: midi(73 + bar), delay, music: true, reverb: 0.4 });
    }
  }
}

/** Boss took a hit. playBossHit({ heavy=false, ...pos } = {}) */
export function playBossHit({ heavy = false, ...pos } = {}) {
  drum({ freq: heavy ? 46 : 64, gain: heavy ? 0.5 : 0.3, dur: 0.8, ...pos });
  noise({ dur: 0.18, gain: 0.12, type: 'lowpass', freq: 900, ...pos });
  tone(heavy ? 98 : 147, { type: 'sawtooth', dur: 0.4, gain: 0.09,
                           glideTo: 55, ...pos });
}
/** Boss roar / phase-change sting. playBossRoar({ phase=1, ...pos }) */
export function playBossRoar({ phase = 1, ...pos } = {}) {
  const base = 72 - phase * 6;
  tone(base, { type: 'sawtooth', dur: 1.8, gain: 0.2, glideTo: base * 1.6,
               attack: 0.12, vibrato: 55, vibratoRate: 9, reverb: 0.5, ...pos });
  tone(base * 1.5, { type: 'square', dur: 1.5, gain: 0.07,
                     glideTo: base * 2.2, delay: 0.08, vibrato: 40,
                     vibratoRate: 11, ...pos });
  noise({ dur: 1.4, gain: 0.1, type: 'bandpass', freq: 380, glideTo: 900,
          q: 1.2, attack: 0.15, ...pos });
  drum({ freq: 48, gain: 0.45, dur: 1.6, delay: 0.05, ...pos });
}
/** Boss defeated: collapse + resolving choir. playBossDefeat() */
export function playBossDefeat() {
  setBossMusic(0);
  tone(196, { type: 'sawtooth', dur: 2.4, gain: 0.14, glideTo: 49,
              attack: 0.05, reverb: 0.5 });
  noise({ dur: 2.0, gain: 0.16, type: 'lowpass', freq: 1600, glideTo: 160,
          attack: 0.05 });
  [60, 64, 67, 72].forEach((m, i) =>
    choirNote(midi(m), { dur: 4.5, gain: 0.05, delay: 0.7 + i * 0.22 }));
  playFanfare({ delay: 1.1 });
}

// --------------------------------------------------------- song & judging

// The three song notes: DO, MI, SOL — a bright major triad that reads
// clearly over the ambient pad. (v3 export, unchanged values.)
export const NOTE_FREQS = [523.25, 659.25, 783.99];

/**
 * Sing one note. v3 call playSongNote(note) is unchanged; pass combo to
 * make a streak climb: each consecutive correct note raises the pitch a
 * semitone (capped at +7), so a long streak literally sings higher.
 * playSongNote(note 0..2, { combo=0, ...pos } = {})
 */
export function playSongNote(note, { combo = 0, ...pos } = {}) {
  const base = NOTE_FREQS[clamp(note | 0, 0, 2)];
  const f = base * Math.pow(2, clamp(combo, 0, 7) / 12);
  tone(f, { dur: 1.1, gain: 0.22, echo: 0.35, ...pos });
  tone(f * 2, { dur: 0.7, gain: 0.06, echo: 0.25, ...pos });
  tone(f / 2, { type: 'triangle', dur: 1.2, gain: 0.1, ...pos });
  if (combo >= 3) { // sparkle layer once the streak is real
    tone(f * 3, { dur: 0.5, gain: 0.035, delay: 0.05, echo: 0.4, ...pos });
  }
}

/**
 * Judging feedback for one sung note.
 * playSongJudge({ correct, combo=0, note=0, perfect=false, ...pos })
 * Correct: bright chime pitched by combo. Perfect adds a bell octave.
 * Wrong: low dissonant hum that sinks — unmistakable, not punishing.
 */
export function playSongJudge({ correct, combo = 0, note = 0,
                                perfect = false, ...pos } = {}) {
  if (correct) {
    playSongNote(note, { combo, ...pos });
    const f = NOTE_FREQS[clamp(note | 0, 0, 2)] *
      Math.pow(2, clamp(combo, 0, 7) / 12);
    tone(f * 2, { dur: 0.9, gain: 0.09, delay: 0.06, echo: 0.4, ...pos });
    if (perfect) bell(f * 2, { dur: 1.8, gain: 0.07, delay: 0.1, ...pos });
    if (combo > 0 && combo % 4 === 0) playComboMilestone(combo, pos);
  } else {
    playWrongNote(pos);
  }
}

/** Correct-note chime on its own. playCorrectNote(combo=0, pos={}) */
export function playCorrectNote(combo = 0, pos = {}) {
  const f = 659.25 * Math.pow(2, clamp(combo, 0, 12) / 12);
  tone(f, { dur: 0.8, gain: 0.14, echo: 0.3, ...pos });
  tone(f * 1.5, { dur: 0.7, gain: 0.07, delay: 0.07, echo: 0.3, ...pos });
}

/** Wrong note: two detuned lows beating against each other, sinking. */
export function playWrongNote(pos = {}) {
  tone(138.6, { type: 'triangle', dur: 0.9, gain: 0.16, glideTo: 110,
                attack: 0.02, ...pos });
  tone(146.8, { type: 'triangle', dur: 0.9, gain: 0.13, glideTo: 116.5,
                attack: 0.02, ...pos }); // minor-2nd clash
  noise({ dur: 0.35, gain: 0.05, type: 'lowpass', freq: 500, ...pos });
}

/** Every 4-streak: rising arpeggio whose height grows with the combo. */
export function playComboMilestone(combo = 4, pos = {}) {
  const lift = clamp(Math.floor(combo / 4), 1, 4);
  [0, 4, 7, 12].forEach((semi, i) =>
    tone(523.25 * Math.pow(2, (semi + (lift - 1) * 2) / 12),
         { dur: 0.9, gain: 0.11, delay: i * 0.09, echo: 0.35, ...pos }));
}

/** Whole song sung correctly. playSongComplete({ notes=3 } = {}) */
export function playSongComplete({ notes = 3 } = {}) {
  NOTE_FREQS.concat([1046.5]).forEach((f, i) => {
    tone(f, { dur: 1.6, gain: 0.16, delay: i * 0.16, echo: 0.4 });
    tone(f / 2, { type: 'triangle', dur: 1.8, gain: 0.09, delay: i * 0.16 });
  });
  if (notes >= 5) bell(1568, { dur: 2.4, gain: 0.08, delay: 0.7 });
}

// A sonar ping: short, high, with a long echo tail. (v3, +pos opts)
export function playSonar(pos = {}) {
  tone(1568, { dur: 0.5, gain: 0.12, glideTo: 1175, echo: 0.5, ...pos });
  tone(1568, { dur: 0.9, gain: 0.04, glideTo: 1047, delay: 0.28, echo: 0.5, ...pos });
  tone(784, { dur: 1.2, gain: 0.035, glideTo: 659, delay: 0.55, ...pos });
}

// ------------------------------------------------------- leviathan voices
// Ten distinct voices. The first eight match world.js LEVIATHANS order;
// 9/10 are the v4 additions (sky-sea singer + abyss boss leviathan) —
// if the world team names them differently, pass index or any string:
// unknown ids still get a deterministic voice derived from the name.

export const LEVIATHAN_VOICES = [
  { id: 'vesper',   name: 'Vesper, the Bell-Whale',       hue: 199, base: 196, kind: 'bell' },
  { id: 'ossuary',  name: 'Ossuary, Mother of Ribs',      hue: 150, base: 98,  kind: 'bone' },
  { id: 'lunaria',  name: 'Lunaria, the Moon Mother',     hue: 322, base: 262, kind: 'moon' },
  { id: 'cinderjaw',name: 'Cinderjaw, the Ember Eel',     hue: 24,  base: 82,  kind: 'ember' },
  { id: 'regalia',  name: 'Regalia, Queen of Coral',      hue: 276, base: 175, kind: 'coral' },
  { id: 'titan',    name: 'The Titan, First Singer',      hue: 187, base: 55,  kind: 'titan' },
  { id: 'halcyon',  name: 'Halcyon, Keeper of the Light', hue: 205, base: 147, kind: 'horn' },
  { id: 'aurora',   name: 'Aurora, the Ice Serpent',      hue: 160, base: 220, kind: 'ice' },
  { id: 'seraphine',name: 'Seraphine, Singer of the Sky-Sea', hue: 46, base: 294, kind: 'sky' },
  { id: 'abyssal',  name: 'The Abyssal Maw (boss)',       hue: 0,   base: 65,  kind: 'maw' },
];

function resolveLeviathan(ref) {
  if (ref && typeof ref === 'object') {
    if (ref.id) return resolveLeviathan(ref.id);
    if (typeof ref.index === 'number') return LEVIATHAN_VOICES[clamp(ref.index | 0, 0, 9)];
    if (typeof ref.hue === 'number') return resolveLeviathan(ref.hue);
    if (ref.name) return resolveLeviathan(ref.name);
  }
  if (typeof ref === 'number') {
    if (ref >= 0 && ref <= 9 && Number.isInteger(ref)) return LEVIATHAN_VOICES[ref];
    // v3 passed a hue (e.g. 210): pick the voice whose hue is closest.
    let best = LEVIATHAN_VOICES[0], bestD = 1e9;
    LEVIATHAN_VOICES.forEach((v) => {
      const d = Math.min(Math.abs(v.hue - ref), 360 - Math.abs(v.hue - ref));
      if (d < bestD) { bestD = d; best = v; }
    });
    return best;
  }
  const key = String(ref || '').toLowerCase();
  const hit = LEVIATHAN_VOICES.find((v) =>
    v.id === key || v.name.toLowerCase().startsWith(key));
  if (hit) return hit;
  // Unknown name: deterministic fallback so new beasts still sing.
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  const kinds = ['bell', 'moon', 'coral', 'horn', 'ice', 'sky'];
  return { id: key || 'unknown', name: key, hue: h % 360,
           base: 90 + (h % 160), kind: kinds[h % kinds.length] };
}

/**
 * A leviathan answers your song, in its own voice.
 * playLeviathanAnswer(ref, { ...pos } = {})
 * ref: index 0..9 | id string ('vesper'…'abyssal') | leviathan object
 *      {id|index|hue|name} | legacy v3 hue number (e.g. 210).
 */
export function playLeviathanAnswer(ref, pos = {}) {
  const v = resolveLeviathan(ref);
  const b = v.base;
  const P = { reverb: 0.5, echo: 0.25, ...pos };
  switch (v.kind) {
    case 'bell': // Vesper: cathedral bell-whale, FM-ish partials
      bell(b * 2, { dur: 3.4, gain: 0.16, ...P });
      tone(b, { dur: 3.0, gain: 0.22, glideTo: b * 1.5, attack: 0.15, ...P });
      break;
    case 'bone': // Ossuary: hollow rib-knocks under a low moan
      [0, 0.32, 0.71].forEach((d, i) =>
        noise({ dur: 0.12, gain: 0.16 - i * 0.03, delay: d, type: 'bandpass',
                freq: 340 - i * 60, q: 6, attack: 0.002, ...P }));
      tone(b, { type: 'triangle', dur: 3.2, gain: 0.24, glideTo: b * 1.33,
                attack: 0.3, vibrato: 18, vibratoRate: 3.2, ...P });
      break;
    case 'moon': // Lunaria: silvery vibrato glissando, jellyfish shimmer
      tone(b, { dur: 2.8, gain: 0.18, glideTo: b * 2, attack: 0.25,
                vibrato: 32, vibratoRate: 5.5, ...P });
      [1, 1.5, 2, 3].forEach((r, i) =>
        tone(b * 2 * r, { dur: 1.6, gain: 0.05, delay: 0.4 + i * 0.24, ...P }));
      break;
    case 'ember': // Cinderjaw: saw growl + ember crackle
      tone(b, { type: 'sawtooth', dur: 2.2, gain: 0.16, glideTo: b * 1.8,
                attack: 0.1, vibrato: 45, vibratoRate: 8, ...P });
      for (let i = 0; i < 7; i++) {
        noise({ dur: 0.05, gain: 0.05, delay: rng() * 1.6,
                type: 'highpass', freq: 2400, ...P });
      }
      drum({ freq: 62, gain: 0.22, dur: 1.0, delay: 0.1, ...P });
      break;
    case 'coral': // Regalia: regal harp chord, queenly arpeggio
      [0, 4, 7, 12, 16].forEach((semi, i) =>
        pluck(b * 2 * Math.pow(2, semi / 12),
              { dur: 2.6, gain: 0.11, delay: i * 0.17, ...P }));
      tone(b, { type: 'triangle', dur: 3.0, gain: 0.18, glideTo: b * 1.5,
                attack: 0.2, ...P });
      break;
    case 'titan': // Titan: sub-bass first singer, felt more than heard
      tone(b, { dur: 4.2, gain: 0.42, glideTo: b * 1.5, attack: 0.5, ...P });
      tone(b * 2, { dur: 3.6, gain: 0.16, glideTo: b * 3, delay: 0.3,
                    attack: 0.4, ...P });
      drum({ freq: 44, gain: 0.4, dur: 2.2, delay: 0.2, ...P });
      break;
    case 'horn': // Halcyon: lighthouse fog-horn, warm and guiding
      [1, 1.5].forEach((r, i) =>
        tone(b * r, { type: 'triangle', dur: 2.6, gain: 0.16 - i * 0.05,
                      attack: 0.35, vibrato: 12, vibratoRate: 4, ...P }));
      tone(b * 2, { dur: 2.0, gain: 0.07, delay: 0.9, attack: 0.3, ...P });
      break;
    case 'ice': // Aurora: crystal glissando over a cold pure tone
      [0, 7, 12, 19, 24].forEach((semi, i) =>
        bell(b * Math.pow(2, semi / 12),
             { dur: 2.4, gain: 0.08, delay: i * 0.14, ...P }));
      tone(b / 2, { dur: 3.2, gain: 0.18, glideTo: b * 0.75, attack: 0.3, ...P });
      break;
    case 'sky': // Seraphine: choir-voiced sky singer
      [0, 4, 7, 12].forEach((semi, i) =>
        choirNote(b * Math.pow(2, semi / 12),
                  { dur: 3.6, gain: 0.07, delay: i * 0.2, ...P }));
      tone(b / 2, { dur: 3.4, gain: 0.16, glideTo: b, attack: 0.35, ...P });
      break;
    default: // 'maw': dissonant boss leviathan
      tone(b, { type: 'sawtooth', dur: 3.0, gain: 0.22, glideTo: b * 1.41,
                attack: 0.2, vibrato: 60, vibratoRate: 7, ...P });
      tone(b * 1.06, { type: 'sawtooth', dur: 3.0, gain: 0.15,
                       glideTo: b * 1.5, attack: 0.2, ...P });
      drum({ freq: 40, gain: 0.45, dur: 2.0, ...P });
  }
  // Every leviathan still echoes the three song notes back (v3 signature).
  NOTE_FREQS.forEach((f, i) =>
    tone(f, { dur: 1.4, gain: 0.07, delay: 0.9 + i * 0.24, echo: 0.3, ...pos }));
}

/**
 * Other leviathan moods. playLeviathanVoice(ref, kind, pos)
 * kind: 'answer' | 'call' (distant, attenuated) | 'grumble' | 'sleep'
 */
export function playLeviathanVoice(ref, kind = 'answer', pos = {}) {
  const v = resolveLeviathan(ref);
  if (kind === 'call') {
    playLeviathanAnswer(v.id, { distance: 900, reverb: 0.7, ...pos });
  } else if (kind === 'grumble') {
    tone(v.base * 0.8, { type: 'triangle', dur: 1.4, gain: 0.2,
                         glideTo: v.base * 0.65, attack: 0.15,
                         vibrato: 28, vibratoRate: 6, reverb: 0.4, ...pos });
  } else if (kind === 'sleep') { // slow breathing, barely there
    noise({ dur: 2.4, gain: 0.05, type: 'lowpass', freq: 420, attack: 0.9,
            reverb: 0.4, ...pos });
    tone(v.base / 2, { dur: 2.4, gain: 0.08, attack: 0.9, ...pos });
  } else {
    playLeviathanAnswer(v.id, pos);
  }
}

// ------------------------------------------------------------ mount calls
// Five mounts. First three match world.js MOUNTS; 4/5 are v4 additions
// (hippocamp + sky-ray). Unknown ids get a deterministic call too.

export const MOUNT_CALLS = [
  { id: 'aria', name: 'Aria', species: 'star-spotted manta' },
  { id: 'boro', name: 'Boro', species: 'ancient sea turtle' },
  { id: 'nila', name: 'Nila', species: 'aurora narwhal' },
  { id: 'sol', name: 'Sol', species: 'golden hippocamp' },
  { id: 'kaze', name: 'Kaze', species: 'sky-ray of the sky-sea' },
];

function resolveMount(ref) {
  if (ref && typeof ref === 'object') {
    if (ref.id) return resolveMount(ref.id);
    if (ref.name) return resolveMount(ref.name);
  }
  if (typeof ref === 'number') return MOUNT_CALLS[clamp(ref | 0, 0, 4)];
  const key = String(ref || '').toLowerCase();
  return MOUNT_CALLS.find((m) => m.id === key ||
    m.name.toLowerCase() === key || m.species.includes(key)) ||
    MOUNT_CALLS[[...key].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
}

/**
 * Call a mount: each species answers in its own voice.
 * playMountCall(ref, { ...pos } = {})  ref: index 0..4 | id | mount obj
 */
export function playMountCall(ref, pos = {}) {
  const m = resolveMount(ref);
  const P = { reverb: 0.35, echo: 0.2, ...pos };
  if (m.id === 'aria') { // manta: soft whoosh + two-note whistle
    noise({ dur: 0.7, gain: 0.1, type: 'bandpass', freq: 700, glideTo: 1600,
            q: 1.1, attack: 0.12, ...P });
    tone(880, { dur: 0.45, gain: 0.1, glideTo: 1318, delay: 0.15, ...P });
    tone(1318, { dur: 0.6, gain: 0.08, glideTo: 1046, delay: 0.55, ...P });
  } else if (m.id === 'boro') { // turtle: deep friendly grunt, shell knock
    tone(110, { type: 'triangle', dur: 0.9, gain: 0.22, glideTo: 87,
                attack: 0.08, vibrato: 16, vibratoRate: 5, ...P });
    noise({ dur: 0.1, gain: 0.12, delay: 0.5, type: 'bandpass', freq: 300,
            q: 5, attack: 0.002, ...P });
    tone(98, { type: 'triangle', dur: 0.8, gain: 0.16, delay: 0.62,
               glideTo: 82, ...P });
  } else if (m.id === 'nila') { // narwhal: bright chirp clicks + whistle
    [0, 0.09, 0.18].forEach((d) =>
      tone(2400, { dur: 0.06, gain: 0.07, glideTo: 1700, delay: d, ...P }));
    tone(1175, { dur: 0.7, gain: 0.11, glideTo: 1760, delay: 0.25,
                 vibrato: 24, vibratoRate: 7, ...P });
    bell(2349, { dur: 1.2, gain: 0.045, delay: 0.7, ...P });
  } else if (m.id === 'sol') { // hippocamp: neigh-like whinny gliss
    tone(587, { type: 'sawtooth', dur: 0.85, gain: 0.07, glideTo: 880,
                attack: 0.06, vibrato: 70, vibratoRate: 13, ...P });
    tone(880, { type: 'triangle', dur: 0.6, gain: 0.1, glideTo: 659,
                delay: 0.5, vibrato: 40, vibratoRate: 11, ...P });
    noise({ dur: 0.4, gain: 0.05, delay: 0.1, type: 'bandpass', freq: 1200,
            glideTo: 600, ...P });
  } else { // kaze sky-ray: wind rush + soaring fifth
    noise({ dur: 1.1, gain: 0.12, type: 'bandpass', freq: 500, glideTo: 2200,
            q: 0.9, attack: 0.25, ...P });
    tone(659, { dur: 1.1, gain: 0.1, glideTo: 988, delay: 0.2,
                attack: 0.2, ...P });
    tone(988, { dur: 1.2, gain: 0.07, glideTo: 1318, delay: 0.75,
                attack: 0.2, ...P });
  }
}

/** Mount arrived / you climbed on. playMountArrive(ref, pos) */
export function playMountArrive(ref, pos = {}) {
  playSplash(pos);
  tone(392, { type: 'triangle', dur: 0.7, gain: 0.1, glideTo: 587,
              delay: 0.08, ...pos });
  if (ref !== undefined) {
    const m = resolveMount(ref);
    if (m.id === 'boro') {
      noise({ dur: 0.1, gain: 0.1, delay: 0.3, type: 'bandpass', freq: 280,
              q: 5, ...pos });
    } else if (m.id === 'nila') {
      tone(1760, { dur: 0.4, gain: 0.06, glideTo: 2349, delay: 0.3, ...pos });
    }
  }
}

/** Surge/dash whoosh. playMountDash({ speed=1, ...pos } = {}) */
export function playMountDash({ speed = 1, ...pos } = {}) {
  const s = clamp(speed, 0.4, 2.5);
  noise({ dur: 0.55, gain: 0.13, type: 'bandpass', freq: 400 * s,
          glideTo: 1800 * s, q: 1.0, attack: 0.06, ...pos });
  tone(220 * s, { type: 'triangle', dur: 0.5, gain: 0.06,
                  glideTo: 440 * s, ...pos });
}

// ------------------------------------------------------------- SFX: life

export function playMoteChime(count, pos = {}) { // v3 (+pos)
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  tone(scale[Math.abs(count | 0) % scale.length],
       { dur: 0.7, gain: 0.14, echo: 0.3, ...pos });
  tone(scale[Math.abs(count | 0) % scale.length] * 2,
       { dur: 0.45, gain: 0.045, delay: 0.05, ...pos });
}

export function playSting(pos = {}) { // v3: danger / shark
  tone(196, { type: 'sawtooth', dur: 0.35, gain: 0.08, glideTo: 98, ...pos });
  tone(207.7, { type: 'sawtooth', dur: 0.35, gain: 0.05, glideTo: 103.8, ...pos });
}

export function playSplash(pos = {}) { // v3: surface / mount / dive
  noise({ dur: 0.45, gain: 0.12, type: 'bandpass', freq: 900, glideTo: 380,
          q: 0.7, attack: 0.03, ...pos });
  tone(392, { type: 'triangle', dur: 0.4, gain: 0.08, glideTo: 587, ...pos });
  [0.12, 0.24].forEach((d) =>
    tone(700 + rng() * 500, { dur: 0.18, gain: 0.03, delay: d,
                              glideTo: 1200, ...pos })); // droplets
}

export function playFanfare({ delay = 0 } = {}) { // v3 (+delay)
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { dur: 1.2, gain: 0.16, delay: delay + i * 0.18, echo: 0.3 }));
  tone(130.8, { dur: 2.4, gain: 0.22, glideTo: 261.6, delay });
  [60, 64, 67].forEach((m) =>
    choirNote(midi(m), { dur: 3.2, gain: 0.04, delay: delay + 0.9 }));
}

/** Bubble pop / ambient bubble. playBubble({ size=1, ...pos }) */
export function playBubble({ size = 1, ...pos } = {}) {
  const f = 500 / clamp(size, 0.4, 2.5);
  tone(f, { dur: 0.22, gain: 0.07, glideTo: f * 2.1, attack: 0.01, ...pos });
}
/** Breath running low: soft double pulse. playBreathWarning() */
export function playBreathWarning() {
  [0, 0.28].forEach((d) =>
    tone(440, { type: 'triangle', dur: 0.22, gain: 0.09, glideTo: 415,
                delay: d }));
  noise({ dur: 0.5, gain: 0.05, type: 'bandpass', freq: 700, attack: 0.1 });
}
/** Took damage. playDamage({ heavy=false, ...pos }) */
export function playDamage({ heavy = false, ...pos } = {}) {
  tone(heavy ? 160 : 220, { type: 'sawtooth', dur: 0.3, gain: 0.12,
                            glideTo: 82, ...pos });
  noise({ dur: 0.2, gain: 0.1, type: 'lowpass', freq: 800, ...pos });
}
/** Healed / breath restored. playHeal(pos) */
export function playHeal(pos = {}) {
  [659.25, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { dur: 1.0, gain: 0.09, delay: i * 0.12, echo: 0.35, ...pos }));
}
/** Ice gate shatters (Nila's tusk). playIceBreak(pos) */
export function playIceBreak(pos = {}) {
  noise({ dur: 0.7, gain: 0.18, type: 'highpass', freq: 1800, attack: 0.005, ...pos });
  [2093, 2637, 3136, 1568].forEach((f, i) =>
    bell(f, { dur: 1.4, gain: 0.05, delay: i * 0.07, ...pos }));
  drum({ freq: 70, gain: 0.2, dur: 0.7, ...pos });
}
/** Checkpoint / song-stone lit. playCheckpoint(pos) */
export function playCheckpoint(pos = {}) {
  bell(1046.5, { dur: 2.2, gain: 0.1, ...pos });
  tone(523.25, { dur: 1.6, gain: 0.1, delay: 0.1, echo: 0.4, ...pos });
}

// ---------------------------------------------------------- SFX: fishing

/** Cast the line: whoosh + plop. playFishingCast(pos) */
export function playFishingCast(pos = {}) {
  noise({ dur: 0.5, gain: 0.09, type: 'bandpass', freq: 600, glideTo: 2000,
          q: 1.2, attack: 0.08, ...pos });
  tone(500, { dur: 0.3, gain: 0.08, glideTo: 240, delay: 0.45, ...pos }); // plop
  noise({ dur: 0.3, gain: 0.07, delay: 0.45, type: 'bandpass', freq: 800,
          glideTo: 350, ...pos });
}
/** Fish nibbling / bite alert. playFishingBite({ strong=false, ...pos }) */
export function playFishingBite({ strong = false, ...pos } = {}) {
  tone(1568, { dur: 0.18, gain: 0.1, glideTo: 2093, ...pos });
  if (strong) {
    tone(2093, { dur: 0.25, gain: 0.1, delay: 0.14, glideTo: 2637, ...pos });
    playSplash(pos);
  }
}
/** Reel tick; pitch rises with line tension 0..1. playFishingReel(tension) */
export function playFishingReel(tension = 0.5, pos = {}) {
  const t = clamp(tension, 0, 1);
  noise({ dur: 0.05, gain: 0.06, type: 'highpass', freq: 3000, attack: 0.002, ...pos });
  tone(900 + t * 1400, { type: 'square', dur: 0.06, gain: 0.025, ...pos });
  if (t > 0.8) tone(2400, { dur: 0.2, gain: 0.04, glideTo: 2900, ...pos }); // strain
}
/** Caught it. rarity: 0 common .. 3 legendary. playFishCaught(rarity, pos) */
export function playFishCaught(rarity = 0, pos = {}) {
  playSplash(pos);
  const r = clamp(rarity | 0, 0, 3);
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.slice(0, 3 + r).forEach((f, i) =>
    pluck(f, { dur: 1.2, gain: 0.1, delay: 0.1 + i * 0.11, ...pos }));
  if (r >= 2) bell(2093, { dur: 2.0, gain: 0.07, delay: 0.55, ...pos });
  if (r >= 3) playFanfare({ delay: 0.6 });
}
/** It got away. playFishEscape(pos) */
export function playFishEscape(pos = {}) {
  tone(784, { dur: 0.7, gain: 0.1, glideTo: 392, ...pos });
  playSplash(pos);
}

// ----------------------------------------------------------- SFX: mining

/** Pick hit. material: 'stone'|'crystal'|'ice'|'gold'|'bone' */
export function playMiningHit(material = 'stone', pos = {}) {
  const conf = {
    stone:   { freq: 320, q: 3, ring: 0 },
    crystal: { freq: 1900, q: 9, ring: 2637 },
    ice:     { freq: 1300, q: 7, ring: 2093 },
    gold:    { freq: 700, q: 6, ring: 1568 },
    bone:    { freq: 260, q: 5, ring: 0 },
  }[material] || { freq: 320, q: 3, ring: 0 };
  noise({ dur: 0.09, gain: 0.16, type: 'bandpass', freq: conf.freq,
          q: conf.q, attack: 0.002, ...pos });
  tone(conf.freq * 0.6, { type: 'triangle', dur: 0.12, gain: 0.08, ...pos });
  if (conf.ring) bell(conf.ring, { dur: 0.9, gain: 0.035, ...pos });
}
/** Node breaks open. playMiningBreak(material, pos) */
export function playMiningBreak(material = 'stone', pos = {}) {
  noise({ dur: 0.55, gain: 0.2, type: 'lowpass', freq: 1400, glideTo: 240,
          attack: 0.005, ...pos });
  [0.05, 0.16, 0.3].forEach((d) =>
    noise({ dur: 0.08, gain: 0.09, delay: d, type: 'bandpass',
            freq: 500 + rng() * 700, q: 3, ...pos })); // rubble
  if (material === 'crystal' || material === 'ice') playIceBreak(pos);
}
/** Ore / gem collected. playOreCollect({ rare=false, ...pos }) */
export function playOreCollect({ rare = false, ...pos } = {}) {
  pluck(rare ? 1568 : 1046.5, { dur: 1.0, gain: 0.1, ...pos });
  if (rare) bell(2349, { dur: 1.6, gain: 0.06, delay: 0.12, ...pos });
}

// ---------------------------------------------------------- SFX: forging

/** Hammer strike on the anvil. playForgeHammer({ power=1, ...pos }) */
export function playForgeHammer({ power = 1, ...pos } = {}) {
  const p = clamp(power, 0.4, 1.8);
  bell(1180 * p, { dur: 1.1, gain: 0.12 * p, ...pos });
  noise({ dur: 0.07, gain: 0.14 * p, type: 'bandpass', freq: 2400, q: 2,
          attack: 0.001, ...pos });
  drum({ freq: 90, gain: 0.12 * p, dur: 0.35, ...pos });
}
/** Quenching in water: long steam hiss. playForgeQuench(pos) */
export function playForgeQuench(pos = {}) {
  noise({ dur: 1.6, gain: 0.16, type: 'highpass', freq: 2400, attack: 0.03, ...pos });
  noise({ dur: 1.2, gain: 0.1, type: 'bandpass', freq: 900, glideTo: 2400,
          delay: 0.05, ...pos });
  [0.2, 0.5, 0.9].forEach((d) => playBubble({ size: 0.7, delay: d, ...pos }));
}
/** Craft finished. quality: 0 plain .. 3 masterwork. playForgeSuccess(q) */
export function playForgeSuccess(quality = 1, pos = {}) {
  const q = clamp(quality | 0, 0, 3);
  playForgeHammer({ power: 1.2, ...pos });
  [523.25, 659.25, 783.99, 1046.5].slice(0, 2 + q).forEach((f, i) =>
    tone(f, { type: 'triangle', dur: 1.2, gain: 0.11, delay: 0.25 + i * 0.14,
              echo: 0.3, ...pos }));
  if (q >= 3) bell(2093, { dur: 2.4, gain: 0.08, delay: 0.9, ...pos });
}
/** Craft failed / item cracked. playForgeFail(pos) */
export function playForgeFail(pos = {}) {
  noise({ dur: 0.3, gain: 0.14, type: 'bandpass', freq: 900, q: 4,
          attack: 0.002, ...pos });
  tone(330, { type: 'triangle', dur: 0.8, gain: 0.1, glideTo: 196, delay: 0.1, ...pos });
}
/** Generic crafting tick. playCraft(pos) */
export function playCraft(pos = {}) {
  noise({ dur: 0.08, gain: 0.08, type: 'bandpass', freq: 1100, q: 3, ...pos });
  tone(880, { dur: 0.25, gain: 0.05, delay: 0.05, ...pos });
}

// ------------------------------------------- SFX: achievement / progress

/** Achievement unlocked. tier: 0 bronze .. 3 legendary. playAchievement(t) */
export function playAchievement(tier = 0) {
  const t = clamp(tier | 0, 0, 3);
  bell(1318.5, { dur: 2.2, gain: 0.1 });
  [659.25, 783.99, 1046.5, 1318.5].slice(0, 3 + (t > 0 ? 1 : 0))
    .forEach((f, i) => tone(f, { dur: 1.3, gain: 0.12, delay: 0.12 + i * 0.13,
                                 echo: 0.35 }));
  if (t >= 2) [60, 64, 67, 72].forEach((m, i) =>
    choirNote(midi(m), { dur: 3.4, gain: 0.045, delay: 0.6 + i * 0.15 }));
  if (t >= 3) playFanfare({ delay: 1.0 });
}
/** Quest complete. playQuestComplete() */
export function playQuestComplete() {
  [392, 523.25, 659.25, 783.99].forEach((f, i) =>
    pluck(f, { dur: 1.6, gain: 0.11, delay: i * 0.15 }));
  bell(1568, { dur: 2.0, gain: 0.06, delay: 0.65 });
}
/** Level / rank up. playLevelUp() */
export function playLevelUp() {
  [0, 4, 7, 12, 16, 19, 24].forEach((semi, i) =>
    tone(523.25 * Math.pow(2, semi / 12),
         { dur: 1.1, gain: 0.11, delay: i * 0.09, echo: 0.35 }));
  drum({ freq: 65, gain: 0.25, dur: 1.2, delay: 0.55 });
}
/** New region discovered (pairs with setRegionMusic). playRegionDiscover() */
export function playRegionDiscover() {
  [48, 55, 60, 64].forEach((m, i) =>
    choirNote(midi(m + 12), { dur: 3.6, gain: 0.045, delay: i * 0.18 }));
  bell(1568, { dur: 2.6, gain: 0.07, delay: 0.4 });
}

// ------------------------------------------------------------- SFX: shop

/** Coins jingle. playCoin({ count=3, ...pos }) */
export function playCoin({ count = 3, ...pos } = {}) {
  const n = clamp(count | 0, 1, 8);
  for (let i = 0; i < n; i++) {
    bell(2093 + rng() * 700, { dur: 0.7, gain: 0.05, delay: i * 0.06, ...pos });
  }
}
/** Shop opened: little door bell. playShopOpen() */
export function playShopOpen() {
  bell(1568, { dur: 1.4, gain: 0.08 });
  bell(2093, { dur: 1.2, gain: 0.06, delay: 0.16 });
}
/** Bought something. playPurchase({ expensive=false }) */
export function playPurchase({ expensive = false } = {}) {
  playCoin({ count: expensive ? 6 : 3 });
  tone(1046.5, { dur: 0.8, gain: 0.1, delay: 0.22, echo: 0.3 });
  if (expensive) bell(2637, { dur: 1.8, gain: 0.06, delay: 0.4 });
}
/** Sold something. playSell() */
export function playSell() {
  tone(1318.5, { dur: 0.6, gain: 0.09 });
  playCoin({ count: 4 });
}
/** Can't afford / denied. playShopDenied() */
export function playShopDenied() {
  tone(220, { type: 'square', dur: 0.18, gain: 0.05 });
  tone(185, { type: 'square', dur: 0.28, gain: 0.05, delay: 0.16 });
}

// ---------------------------------------------------------------- SFX: UI

export function playUiClick(pos = {}) {
  tone(1175, { dur: 0.12, gain: 0.06, attack: 0.003, ...pos });
}
export function playUiHover(pos = {}) {
  tone(1568, { dur: 0.08, gain: 0.025, attack: 0.003, ...pos });
}
export function playUiConfirm(pos = {}) {
  tone(880, { dur: 0.3, gain: 0.08, ...pos });
  tone(1318.5, { dur: 0.45, gain: 0.08, delay: 0.09, ...pos });
}
export function playUiCancel(pos = {}) {
  tone(659.25, { dur: 0.25, gain: 0.07, glideTo: 523.25, ...pos });
}
/** Picked up an item. playPickup({ rare=false, ...pos }) */
export function playPickup({ rare = false, ...pos } = {}) {
  pluck(rare ? 1318.5 : 880, { dur: 0.9, gain: 0.1, ...pos });
  if (rare) bell(2093, { dur: 1.5, gain: 0.06, delay: 0.1, ...pos });
}
/** Equipped gear. playEquip(pos) */
export function playEquip(pos = {}) {
  noise({ dur: 0.15, gain: 0.09, type: 'bandpass', freq: 1600, q: 2, ...pos });
  bell(1046.5, { dur: 0.9, gain: 0.05, delay: 0.08, ...pos });
}
/** Chest / cache opened. playChestOpen({ rare=false }) */
export function playChestOpen({ rare = false } = {}) {
  noise({ dur: 0.5, gain: 0.1, type: 'bandpass', freq: 300, glideTo: 700,
          q: 3, attack: 0.08 }); // creak
  [523.25, 659.25, 783.99].forEach((f, i) =>
    pluck(f, { dur: 1.4, gain: 0.1, delay: 0.35 + i * 0.13 }));
  playCoin({ count: rare ? 7 : 4 });
  if (rare) bell(2637, { dur: 2.2, gain: 0.07, delay: 0.8 });
}
