// quests.js — side quests, upgrades, achievements and the codex for
// Leviathan Choir: escort, ring race, pearl hunt, song-stone puzzle and
// shark repelling beside the main eight-leviathan song.

import { SIDE_QUESTS, LEVIATHANS, LANDMARKS, REGIONS } from './world.js';

export function makeQuestState() {
  return {
    progress: { escort: 0, rings: 0, pearls: 0, stones: 0, shark: 0 },
    done: { escort: false, rings: false, pearls: false, stones: false, shark: false },
    raceStartedAt: null,
    raceBest: null,
    calfFollowing: false,
    calfHome: false,
  };
}

// Returns a banner message when a side quest completes, else null.
export function bumpQuest(qs, id, amount = 1) {
  if (qs.done[id]) return null;
  qs.progress[id] += amount;
  const def = SIDE_QUESTS.find((q) => q.id === id);
  if (qs.progress[id] >= def.goal) {
    qs.done[id] = true;
    return `✦ Side quest complete: ${def.name} ✦`;
  }
  return null;
}

export function questLines(qs) {
  return SIDE_QUESTS.map((q) => ({
    name: q.name,
    progress: Math.min(qs.progress[q.id], q.goal),
    goal: q.goal,
    done: qs.done[q.id],
  }));
}

// Upgrade ladder fed by lumen motes: breath, speed and sonar grow in tiers.
export const UPGRADES = [
  { id: 'breath', name: 'Deep Lungs', tiers: [6, 14, 24], desc: 'Breath drains slower' },
  { id: 'speed', name: 'Swift Fins', tiers: [8, 18, 30], desc: 'Swim and surge faster' },
  { id: 'sonar', name: 'Far Song', tiers: [5, 12, 22], desc: 'Sonar reaches farther' },
];

export function upgradeLevels(motesTaken) {
  const levels = {};
  for (const up of UPGRADES) {
    levels[up.id] = up.tiers.filter((need) => motesTaken >= need).length;
  }
  return levels;
}

export function nextUpgrade(motesTaken) {
  let best = null;
  for (const up of UPGRADES) {
    for (const need of up.tiers) {
      if (motesTaken < need && (!best || need < best.need)) {
        best = { name: up.name, need, desc: up.desc };
      }
    }
  }
  return best;
}

// Achievements shown in the codex (C key).
export const ACHIEVEMENTS = [
  { id: 'first-song', name: 'First Song', desc: 'Wake your first leviathan',
    test: (s) => s.awake.filter(Boolean).length >= 1 },
  { id: 'half-choir', name: 'Half the Choir', desc: 'Wake four leviathans',
    test: (s) => s.awake.filter(Boolean).length >= 4 },
  { id: 'full-choir', name: 'The Choir Awake', desc: 'Wake all eight leviathans',
    test: (s) => s.awake.every(Boolean) },
  { id: 'three-mounts', name: 'Friend of Beasts', desc: 'Ride Aria, Boro and Nila',
    test: (s) => s.mountsRidden.size >= 3 },
  { id: 'icebreaker', name: 'Icebreaker', desc: 'Shatter an ice gate with Nila',
    test: (s) => s.gatesBroken >= 1 },
  { id: 'pearl-diver', name: 'Pearl Diver', desc: 'Gather all 14 lost pearls',
    test: (s) => s.quests.progress.pearls >= 14 },
  { id: 'ring-runner', name: 'Ring Runner', desc: 'Thread all 10 race rings',
    test: (s) => s.quests.progress.rings >= 10 },
  { id: 'stone-singer', name: 'Stone Singer', desc: 'Light all 12 song-stones',
    test: (s) => s.stonesLit >= 12 },
  { id: 'shark-whisperer', name: 'Shark Whisperer', desc: 'Sing three sharks away',
    test: (s) => s.quests.progress.shark >= 3 },
  { id: 'calf-guardian', name: 'Calf Guardian', desc: 'Escort Pip home',
    test: (s) => s.quests.done.escort },
  { id: 'explorer', name: 'Three Seas', desc: 'Visit all three regions',
    test: (s) => s.regionsVisited.size >= 3 },
  { id: 'mote-hoard', name: 'Hoard of Light', desc: 'Gather 30 lumen motes',
    test: (s) => s.motesTaken >= 30 },
];

export function codexData(state) {
  return {
    regions: REGIONS.map((r) => ({
      name: r.name, blurb: r.blurb, visited: state.regionsVisited.has(r.id),
      landmarks: LANDMARKS.filter((l) => l.region === r.id).map((l) => l.name),
    })),
    leviathans: LEVIATHANS.map((lev, i) => ({
      name: lev.name, awake: state.awake[i], notes: lev.song.length,
    })),
    achievements: ACHIEVEMENTS.map((a) => ({
      name: a.name, desc: a.desc, earned: a.test(state),
    })),
    quests: questLines(state.quests),
    upgrades: UPGRADES.map((up) => ({
      name: up.name, desc: up.desc,
      level: upgradeLevels(state.motesTaken)[up.id], max: up.tiers.length,
    })),
  };
}
