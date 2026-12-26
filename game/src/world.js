// world.js — the drowned open world of Leviathan Choir, round-4 expansion:
// four regions (Sunlit Shallows, Ember Abyss, Frozen Crown, and the new
// Skyward Sea of floating isles above the surface), twenty-four landmarks,
// ten sleeping leviathans, five rideable mounts, twenty NPCs, twelve side
// quests, collectibles and ambient life. Pure data + seeded generation; no
// canvas. Every round-3 export name and data shape is preserved; new fields
// (landmark anchor/labelLift/desc, mount ability, quest anchor/giver/reward)
// are additive so main/art/hud can adopt them incrementally.

export const WORLD = { w: 13200, h: 3000, surface: 120 };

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
  { id: 'skyward', name: 'IV · The Skyward Sea', x0: 9800, x1: 13200, hue: 46,
    blurb: 'Floating isles, cloud harbors and the city that sank from the sky' },
];
// Clamps at both ends: west of the shallows is still the shallows, and
// anything past the Dawnspire is still the Skyward Sea (round 3 wrongly
// fell back to the Frozen Crown for every out-of-range x).
export function regionAt(x) {
  if (!Number.isFinite(x) || x < REGIONS[0].x0) return REGIONS[0];
  return REGIONS.find((r) => x >= r.x0 && x < r.x1) || REGIONS[REGIONS.length - 1];
}

const smoothstep = (t) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

export function seabedY(x) {
  const swell =
    Math.sin(x * 0.0016) * 130 +
    Math.sin(x * 0.0042 + 1.7) * 62 +
    Math.sin(x * 0.011 + 0.4) * 22;
  // The trench deepens east of 4300 and terraces back up before the ice
  // gate — round 3 cut it off at x=6600, a 430px cliff in the seabed.
  const trench = x > 4300 && x < 6600
    ? Math.min(430, (x - 4300) * 0.4) * (1 - smoothstep((x - 6000) / 600))
    : 0;
  const rise = x >= 6600 ? Math.min(520, (x - 6600) * 0.22) : 0;
  const shelf = x < 500 ? (500 - x) * 0.35 : 0;
  // Skyward Sea: the bed falls away into the deep basin that holds the
  // Sunken City of Vey (x≈11300, bed ≈2400), then terraces back up toward
  // the Dawnspire shelf. Offset is 0 at x=9800, so the frozen/skyward seam
  // and every round-3 coordinate west of it are unchanged.
  let skywardDrop = 0;
  if (x >= 9800 && x < 11300) skywardDrop = 720 * smoothstep((x - 9800) / 1500);
  else if (x >= 11300) skywardDrop = 720 - 540 * smoothstep((x - 11300) / 1900);
  return 2250 + swell + trench - rise - shelf + skywardDrop;
}

// The waterline itself, for art that draws the surface, waterfalls and the
// floating isles that root through it. t is seconds.
export function surfaceY(x, t = 0) {
  return WORLD.surface + Math.sin(x * 0.004 + t * 0.9) * 10
    + Math.sin(x * 0.011 - t * 1.3) * 5;
}

// anchor: where the landmark sits — 'seabed' (draw at seabedY(x)), 'floating'
// (draw at lm.y, an isle/harbor in the air) or 'surface' (draw at the
// waterline). labelLift keeps the round-3 hardcoded values from main.js for
// seabed landmarks; for every floating/surface landmark it follows one
// rule — seabedY(x) - labelLift = lm.y - 200, so the name plate floats
// exactly 200px above the landmark point (wave-2 recheck normalized
// jellybloom/icegate onto the same rule as the skyward four). desc is the
// one-sentence codex line; quests CODEX_LORE carries the longer lore.
export const LANDMARKS = [
  { id: 'cathedral', name: 'The Drowned Cathedral', x: 760, y: 1500, hue: 199, icon: 'tower', region: 'shallows', anchor: 'seabed', labelLift: 742,
    desc: 'Its bell still tolls for a congregation of fish.' },
  { id: 'library', name: 'The Sunken Library', x: 1340, y: 1720, hue: 46, icon: 'book', region: 'shallows', anchor: 'seabed', labelLift: 500,
    desc: 'Every drowned book still hums its first page.' },
  { id: 'kelpforest', name: 'The Glass Kelp Forest', x: 1680, y: 1320, hue: 150, icon: 'kelp', region: 'shallows', anchor: 'seabed', labelLift: 880,
    desc: 'Kelp turned to green glass by a century of sunlight.' },
  { id: 'whalefall', name: 'Whalefall Garden', x: 1980, y: 1880, hue: 150, icon: 'ribs', region: 'shallows', anchor: 'seabed', labelLift: 430,
    desc: 'A garden grows where the old mother whale came to rest.' },
  { id: 'pearlgate', name: 'The Pearl Gate', x: 2520, y: 1240, hue: 322, icon: 'pearl', region: 'shallows', anchor: 'seabed', labelLift: 560,
    desc: 'Thread its rings and the shallows applaud in bubbles.' },
  { id: 'jellybloom', name: 'Moon Jelly Bloom', x: 3080, y: 1020, hue: 322, icon: 'jelly', region: 'shallows', anchor: 'floating', labelLift: 1363,
    desc: 'A slow constellation of moon jellies, stinging and serene.' },
  { id: 'vents', name: 'Ember Chimneys', x: 3740, y: 1980, hue: 24, icon: 'vent', region: 'abyss', anchor: 'seabed', labelLift: 585,
    desc: 'Black smokers that erupt when the deep breathes.' },
  { id: 'forge', name: 'The Obsidian Forge', x: 4460, y: 1760, hue: 12, icon: 'forge', region: 'abyss', anchor: 'seabed', labelLift: 590,
    desc: 'Karg\'s forge never cooled. Neither did Karg.' },
  { id: 'galleon', name: 'The Sunken War Galleon', x: 4820, y: 1960, hue: 24, icon: 'ship', region: 'abyss', anchor: 'seabed', labelLift: 700,
    desc: 'Captain Vane went down with her cannons still loaded.' },
  { id: 'throne', name: 'The Coral Throne', x: 5080, y: 1520, hue: 276, icon: 'throne', region: 'abyss', anchor: 'seabed', labelLift: 545,
    desc: 'Regalia, Queen of Coral, holds court in her sleep.' },
  { id: 'graveyard', name: 'Leviathan Graveyard', x: 5620, y: 2040, hue: 170, icon: 'bone', region: 'abyss', anchor: 'seabed', labelLift: 400,
    desc: 'Ribs like cathedral arches, older than the kingdom.' },
  { id: 'titan', name: 'The Sleeping Titan', x: 6180, y: 2100, hue: 187, icon: 'eye', region: 'abyss', anchor: 'seabed', labelLift: 500,
    desc: 'The First Singer, dreaming the trench deeper.' },
  { id: 'icegate', name: 'Aurora Ice Gate', x: 6880, y: 900, hue: 160, icon: 'aurora', region: 'frozen', anchor: 'surface', labelLift: 1327,
    desc: 'A curtain of aurora frozen mid-fall.' },
  { id: 'observatory', name: 'The Aurora Observatory', x: 7240, y: 1080, hue: 160, icon: 'dome', region: 'frozen', anchor: 'seabed', labelLift: 940,
    desc: 'Noor charts songs the way astronomers chart stars.' },
  { id: 'lighthouse', name: 'The Frozen Lighthouse', x: 7580, y: 1560, hue: 205, icon: 'light', region: 'frozen', anchor: 'seabed', labelLift: 700,
    desc: 'Siv keeps the light for ships that sank a century ago.' },
  { id: 'crystal', name: 'Crystal Trench', x: 8280, y: 1900, hue: 265, icon: 'crystal', region: 'frozen', anchor: 'seabed', labelLift: 560,
    desc: 'Amethyst spires singing faintly in the current.' },
  { id: 'crown', name: 'Crown of Ice', x: 8960, y: 1240, hue: 195, icon: 'crown', region: 'frozen', anchor: 'seabed', labelLift: 800,
    desc: 'Aurora the Ice Serpent sleeps beneath its points.' },
  { id: 'bright', name: 'The Bright Above', x: 9500, y: 560, hue: 46, icon: 'sun', region: 'frozen', anchor: 'surface', labelLift: 1370,
    desc: 'Where the ice thins and the sky begins to leak in.' },
  { id: 'skyfall', name: 'The Skyfall Stair', x: 10120, y: 760, hue: 42, icon: 'stair', region: 'skyward', anchor: 'floating', labelLift: 1186,
    desc: 'A waterfall climbs it, step by step, into the sky.' },
  { id: 'isles', name: 'The Drifting Isles', x: 10680, y: 620, hue: 150, icon: 'island', region: 'skyward', anchor: 'floating', labelLift: 1646,
    desc: 'Islands that forgot the sea and never came back down.' },
  { id: 'sunken-city', name: 'The Sunken City of Vey', x: 11260, y: 1960, hue: 199, icon: 'city', region: 'skyward', anchor: 'seabed', labelLift: 520,
    desc: 'It fell from the isles a thousand years ago. Its lamps still burn.' },
  { id: 'cloud-harbor', name: 'The Cloud Harbor', x: 11840, y: 540, hue: 46, icon: 'harbor', region: 'skyward', anchor: 'floating', labelLift: 2052,
    desc: 'Airships dock here; Alba stamps passports for the wind.' },
  { id: 'prism-reef', name: 'The Prism Reef', x: 12360, y: 1280, hue: 322, icon: 'prism', region: 'skyward', anchor: 'seabed', labelLift: 820,
    desc: 'Crystal spires split the dawn into slow rainbows.' },
  { id: 'dawnspire', name: 'The Dawnspire', x: 12920, y: 480, hue: 42, icon: 'spire', region: 'skyward', anchor: 'floating', labelLift: 1733,
    desc: 'The last tower of the sky, where the choir comes home.' },
];

export const LEVIATHANS = [
  { name: 'Vesper, the Bell-Whale', landmark: 'cathedral', x: 1000, y: 1300, song: [0, 1, 2], hue: 199, scale: 1.0, region: 'shallows' },
  { name: 'Ossuary, Mother of Ribs', landmark: 'whalefall', x: 2200, y: 1720, song: [2, 1, 0], hue: 150, scale: 1.15, region: 'shallows' },
  { name: 'Lunaria, the Moon Mother', landmark: 'jellybloom', x: 3280, y: 900, song: [1, 2, 1], hue: 322, scale: 0.95, region: 'shallows' },
  { name: 'Cinderjaw, the Ember Eel', landmark: 'vents', x: 3940, y: 1820, song: [0, 0, 2, 1], hue: 24, scale: 1.05, region: 'abyss' },
  { name: 'Regalia, Queen of Coral', landmark: 'throne', x: 5240, y: 1400, song: [2, 2, 1, 0], hue: 276, scale: 1.2, region: 'abyss' },
  { name: 'The Titan, First Singer', landmark: 'titan', x: 6240, y: 1940, song: [2, 0, 1, 2], hue: 187, scale: 1.7, region: 'abyss' },
  { name: 'Halcyon, Keeper of the Light', landmark: 'lighthouse', x: 7760, y: 1420, song: [1, 0, 2, 1, 2], hue: 205, scale: 1.25, region: 'frozen' },
  { name: 'Aurora, the Ice Serpent', landmark: 'crown', x: 9080, y: 1120, song: [2, 1, 2, 0, 1], hue: 160, scale: 1.45, region: 'frozen' },
  { name: 'Zephyra, the Sky-Koi', landmark: 'isles', x: 10860, y: 700, song: [0, 2, 1, 2, 0], hue: 42, scale: 1.3, region: 'skyward' },
  { name: 'Solenne, the Dawn Leviathan', landmark: 'dawnspire', x: 12760, y: 760, song: [2, 0, 1, 0, 2, 1], hue: 46, scale: 1.85, region: 'skyward' },
];

export const NOTE_NAMES = ['DO', 'MI', 'SOL'];
export const NOTE_COLORS = ['#ffd166', '#4be1c3', '#ff7ac6'];

// The golden thread: spawn, every leviathan in waking order, the Bright
// Above, then up the Skyfall Stair, a dive into the Sunken City, and home
// to the Dawnspire. x is strictly increasing; every point is inside the
// swim corridor (210 <= y <= seabedY(x) - 70).
export const ROUTE = [
  { x: 360, y: 1180 }, { x: 760, y: 1300 }, { x: 1000, y: 1300 },
  { x: 1340, y: 1560 }, { x: 1980, y: 1720 }, { x: 2200, y: 1720 },
  { x: 2520, y: 1240 }, { x: 3080, y: 980 }, { x: 3280, y: 900 },
  { x: 3740, y: 1820 }, { x: 3940, y: 1820 }, { x: 4460, y: 1620 },
  { x: 5080, y: 1420 }, { x: 5240, y: 1400 }, { x: 5620, y: 1880 },
  { x: 6240, y: 1940 }, { x: 6620, y: 1280 }, { x: 6880, y: 900 },
  { x: 7580, y: 1420 }, { x: 7760, y: 1420 }, { x: 8280, y: 1740 },
  { x: 8960, y: 1140 }, { x: 9080, y: 1120 }, { x: 9500, y: 560 },
  { x: 10120, y: 700 }, { x: 10680, y: 640 }, { x: 10860, y: 700 },
  { x: 11260, y: 1780 }, { x: 11840, y: 620 }, { x: 12360, y: 1180 },
  { x: 12760, y: 760 }, { x: 12920, y: 520 },
];

// Warm currents open east of each awakened leviathan. The two skyward
// currents are stronger and angled up toward the isles.
export const CURRENTS = LEVIATHANS.map((lev, i) => ({
  x: lev.x + 140, y: lev.y - 60,
  r: i >= 8 ? 720 : 640,
  angle: i >= 8 ? -0.52 : -0.3,
  power: i >= 8 ? 270 : 220,
  gate: i,
}));

// Five mounts, five kinds of handling. Q cycles and calls the next mount,
// E mounts. Nila's tusk breaks ice gates; Boro restores breath; Aria is the
// balanced glider; Sora the flying fish is the fastest and thirstiest, built
// for the sky lane; Lumen the glass squid is slow, frugal and carries a
// lantern for the Sunken City dark. ability/abilityDesc let main print a
// generic "Riding X — ..." line instead of a per-id ternary. Ability ids
// use main.js's vocabulary (glide/regen/ice/dash/ink) so its mechanics
// and blurbs light up with zero new code.
export const MOUNTS = [
  { id: 'aria', name: 'Aria', species: 'star-spotted manta', x: 300, y: 1260,
    thrust: 400, surge: 600, drag: 0.5, breathCost: 0.11, rideLift: 58, hue: 199,
    region: 'shallows', ability: 'glide', abilityDesc: 'glides far — SHIFT surge sips breath' },
  { id: 'boro', name: 'Boro', species: 'ancient sea turtle', x: 1420, y: 1500,
    thrust: 300, surge: 420, drag: 0.72, breathCost: 0.05, rideLift: 66, hue: 150,
    region: 'shallows', ability: 'regen', abilityDesc: 'slow, steady, breath restored' },
  { id: 'nila', name: 'Nila', species: 'aurora narwhal', x: 6680, y: 1080,
    thrust: 440, surge: 760, drag: 0.42, breathCost: 0.15, rideLift: 44, hue: 205,
    region: 'frozen', ability: 'ice', abilityDesc: 'SHIFT surge shatters ice gates' },
  { id: 'sora', name: 'Sora', species: 'flying-fish glider', x: 10480, y: 680,
    thrust: 470, surge: 840, drag: 0.34, breathCost: 0.17, rideLift: 38, hue: 42,
    region: 'skyward', ability: 'dash', abilityDesc: 'fastest fins in the sky — surge is a rocket dash' },
  { id: 'lumen', name: 'Lumen', species: 'glass-squid companion', x: 11480, y: 1720,
    thrust: 340, surge: 520, drag: 0.6, breathCost: 0.07, rideLift: 52, hue: 322,
    region: 'skyward', ability: 'ink', abilityDesc: 'ink bursts scatter sharks; her lantern lights the Sunken City' },
];

export const ICE_GATES = [
  { x: 6620, top: 240, bottom: 2380, broken: false },
  { x: 7340, top: 240, bottom: 2240, broken: false },
  { x: 8060, top: 240, bottom: 2120, broken: false },
];

// Curtains of sideways wind guarding the sky lane. They stop at y=1500, so
// a diver can always slip underneath into the deep — surging through on
// Sora (requires) is the fast, optional way. Shape mirrors ICE_GATES so
// main can reuse the gate collision with a different mount check. Wave 2
// added the third curtain at 12700, on the final approach to Solenne and
// the Dawnspire (the last sky ring sits just east of it, so the race line
// surges through; everyone else dips under and comes back up).
export const WIND_GATES = [
  { x: 10980, top: 210, bottom: 1500, broken: false, requires: 'sora' },
  { x: 12100, top: 210, bottom: 1500, broken: false, requires: 'sora' },
  { x: 12700, top: 210, bottom: 1500, broken: false, requires: 'sora' },
];

// Twelve side quests. id/name/kind/goal are the round-3 shape; region/x/y
// anchor the quest on the chart, giver is an NPCS id, rewardMotes is the
// lumen-mote payout quests.js/main can grant on completion. Goals are tied
// to the data below: pearls = buildPearls().length, stones =
// SONG_STONES.length, rings/sky-rings = RACE_RINGS per course, shark =
// buildCreatures().sharks.length, treasure = TREASURE_CACHES.length,
// photo = PHOTO_SPOTS.length, forge-gather = EMBER_SHARDS.length,
// fishing = SINGING_FISH.length, guardian/courier = their target counts.
export const SIDE_QUESTS = [
  { id: 'escort', name: 'Escort the turtle calf home', kind: 'escort', goal: 1,
    region: 'shallows', x: 1660, y: 1420, giver: 'calf', rewardMotes: 3,
    desc: 'Pip lost his mama somewhere past the Pearl Gate.' },
  { id: 'rings', name: 'Thread the Pearl Gate rings', kind: 'race', goal: 10,
    region: 'shallows', x: 2520, y: 1000, giver: 'wren', rewardMotes: 4,
    desc: 'Ten rings over the shallows, against the clock.' },
  { id: 'pearls', name: 'Gather the lost pearls', kind: 'collect', goal: 20,
    region: 'shallows', x: 2520, y: 1240, giver: 'librarian', rewardMotes: 6,
    desc: 'Twenty pearls scattered from the shallows to the Dawnspire.' },
  { id: 'stones', name: 'Light every song-stone', kind: 'puzzle', goal: 16,
    region: 'shallows', x: 1340, y: 1560, giver: 'librarian', rewardMotes: 6,
    desc: 'Sixteen stones remember the chart. Sonar wakes them.' },
  { id: 'shark', name: 'Sing the reef sharks away', kind: 'repel', goal: 5,
    region: 'abyss', x: 4820, y: 1500, giver: 'captain-vane', rewardMotes: 5,
    desc: 'Five sharks patrol the route, one of them rides the storm.' },
  { id: 'fishing', name: 'Catalogue the singing fish', kind: 'fishing', goal: 8,
    region: 'skyward', x: 10680, y: 760, giver: 'bryn', rewardMotes: 5,
    desc: 'Eight species hum at the fishing spots. Catch one of each.' },
  { id: 'treasure', name: 'Dig up the buried caches', kind: 'treasure', goal: 6,
    region: 'abyss', x: 4820, y: 1900, giver: 'captain-vane', rewardMotes: 6,
    desc: 'Six caches buried from the cathedral steps to the Prism Reef.' },
  { id: 'guardian', name: 'Guard the sky nests', kind: 'defense', goal: 3,
    region: 'skyward', x: 11840, y: 700, giver: 'alba', rewardMotes: 5,
    desc: 'Storm sharks circle the nesting isles. Sing them off, three times.',
    targets: [
      { x: 10680, y: 520, name: 'Isle nest' },
      { x: 11840, y: 440, name: 'Harbor nest' },
      { x: 12920, y: 380, name: 'Dawnspire nest' },
    ] },
  { id: 'photo', name: 'Photograph the great sights', kind: 'photo', goal: 6,
    region: 'shallows', x: 1980, y: 1400, giver: 'wren', rewardMotes: 5,
    desc: 'Six viewpoints Wren marked on the chart. Frame each sight.' },
  { id: 'forge-gather', name: 'Gather ember shards for Karg', kind: 'forge', goal: 9,
    region: 'abyss', x: 4460, y: 1620, giver: 'smith', rewardMotes: 5,
    desc: 'Nine ember shards around the chimneys and the galleon.' },
  { id: 'courier', name: 'Carry the sky mail', kind: 'errand', goal: 4,
    region: 'skyward', x: 11840, y: 620, giver: 'alba', rewardMotes: 6,
    desc: 'Four letters: library, forge, lighthouse, cloud harbor.',
    stops: ['librarian', 'smith', 'keeper', 'alba'] },
  { id: 'sky-rings', name: 'Thread the sky-lane rings', kind: 'race', goal: 8,
    region: 'skyward', x: 10680, y: 560, giver: 'alba', rewardMotes: 6,
    desc: 'Eight rings along the isles. Sora was born for this.' },
];

// Two race courses: 'pearl' over the shallows (round 3, unchanged) and
// 'sky' along the floating isles. Main should bumpQuest by ring.course
// ('pearl' -> 'rings', 'sky' -> 'sky-rings').
export const RACE_RINGS = [
  [1560, 1080], [1820, 880], [2080, 1120], [2300, 860], [2520, 1080],
  [2740, 820], [2960, 1060], [3180, 760], [3400, 1020], [3620, 820],
].map(([x, y], i) => ({ x, y, r: 86, hit: false, index: i, course: 'pearl' })).concat([
  [10060, 600], [10460, 430], [10860, 640], [11260, 460],
  [11660, 660], [12060, 470], [12460, 650], [12860, 500],
].map(([x, y], i) => ({ x, y, r: 86, hit: false, index: 10 + i, course: 'sky' })));

// Twenty NPCs, three lines each, spread over all four regions
// (shallows 7 / abyss 7 / frozen 4 / skyward 2), sorted by x. This is the
// merged roster: the round-4 twelve plus quests.js NPC_DEFS' extra eight
// (fisher, shepherd, ventwarden, herald, watcher, groom, bard,
// treasurehunter) copied in with identical id/name/x/y/hue/region/lines,
// so the render roster and the dialogue/affinity roster are one people.
// role is a short chart/codex subtitle (quests' title, lowercased);
// region matches regionAt(x).
export const NPCS = [
  { id: 'librarian', name: 'Maren, the Librarian', x: 1340, y: 1520, hue: 46,
    region: 'shallows', role: 'keeper of the sunken library',
    lines: ['Every drowned book still hums its first page.',
      'Sing the stones in the order the chart remembers.',
      'Boro the turtle naps by my shelves — he loves company.'] },
  { id: 'groom', name: 'Hana, the Mount-Groom', x: 1420, y: 1380, hue: 150,
    region: 'shallows', role: 'groom of Aria, Boro and Nila',
    lines: ['Aria likes her spots brushed. Boro likes an audience. Nila likes speed.',
      'The Pearl Gate rings are brushed and ready. Race them kindly.',
      'A mount chooses you every single ride. Remember that.'] },
  { id: 'calf', name: 'Pip, the Turtle Calf', x: 1660, y: 1420, hue: 150,
    region: 'shallows', role: 'lost, but brave',
    lines: ['I lost Mama somewhere past the Pearl Gate…',
      'Swim slow and I will follow your light!',
      'When I grow up I will carry divers, like Boro does.'] },
  { id: 'fisher', name: 'Odessa, the Pearl Fisher', x: 2520, y: 1100, hue: 322,
    region: 'shallows', role: 'diver of the lost pearls',
    lines: ['Twenty pearls went down with the kingdom. I count them in my sleep.',
      'Fish bite for the patient and the lucky. Be both.',
      'The golden koi is real. I have seen its shadow twice.'] },
  { id: 'mama', name: 'Mama Turtle', x: 2760, y: 1180, hue: 150,
    region: 'shallows', role: 'waiting east of the Pearl Gate',
    lines: ['Have you seen my Pip? He chases every shiny thing.',
      'Bring him east of the gate and I will sing you a lullaby.',
      'The shallows are kind, singer. The sky, kinder still.'] },
  { id: 'wren', name: 'Wren, the Chart-Maker', x: 3080, y: 860, hue: 322,
    region: 'shallows', role: 'draws maps of places that move',
    lines: ['I chart the jelly bloom every spring. It drifts, you know.',
      'Six great sights deserve a photograph. I marked them all.',
      'Past the Bright Above my ink turns gold. Nobody believes me.'] },
  { id: 'shepherd', name: 'Lio, the Jelly Shepherd', x: 3080, y: 900, hue: 276,
    region: 'shallows', role: 'shepherd of the Moon Jelly Bloom',
    lines: ['Moon jellies follow a soft DO the way lambs follow a bell.',
      'Count them at dusk. There are always more than you counted.',
      'Lunaria dreams above us; the bloom is her night-light.'] },
  { id: 'ventwarden', name: 'Branka, the Vent Warden', x: 3740, y: 1820, hue: 12,
    region: 'abyss', role: 'warden of the Ember Chimneys',
    lines: ['The vents breathe out. You breathe in. Keep the rhythm.',
      'Sharks patrol where the water is warm and the diver is careless.',
      'An emberling lost its hearth again. They always do.'] },
  { id: 'smith', name: 'Karg, Forge-Smith', x: 4460, y: 1560, hue: 24,
    region: 'abyss', role: 'smith of the obsidian forge',
    lines: ['The forge never cooled. Neither did I.',
      'Cinderjaw stole my best hammer. Sing him awake and ask.',
      'Mind the vents — they erupt when the deep breathes.'] },
  { id: 'treasurehunter', name: 'Rook, the Treasure Hunter', x: 4800, y: 1900, hue: 24,
    region: 'abyss', role: 'reader of rude clues',
    lines: ['Six chests, three seas, and one hoard that outshines them all.',
      'My clues are rude because politeness never buried anything.',
      'Dig where the sand changes its story.'] },
  { id: 'captain-vane', name: 'Captain Vane, the Drowned', x: 4820, y: 1680, hue: 24,
    region: 'abyss', role: 'captain of the war galleon, retired by sinking',
    lines: ['I buried six caches and told no living soul. You look dead enough.',
      'Sharks guard my wreck. Sing them off, there is a good singer.',
      'My cannons were loaded with songs, not shot. Aimed at the sky.'] },
  { id: 'herald', name: 'Sef, Herald of Coral', x: 5080, y: 1400, hue: 276,
    region: 'abyss', role: 'voice of Queen Regalia',
    lines: ['Her Majesty dreams, and the court holds its breath in coral.',
      'A choir bell, properly cast, would please the throne.',
      'Announce yourself to giants. Manners scale.'] },
  { id: 'bard', name: 'Cassian, the Wandering Bard', x: 5240, y: 1280, hue: 46,
    region: 'abyss', role: 'chronicler of the three-seas circuit',
    lines: ['I collect endings. Yours is shaping up beautifully.',
      'Win all three slaloms and I shall write the circuit song.',
      'The golden koi deserves a ballad. Catch it and I shall owe you one.'] },
  { id: 'ivo', name: 'Ivo, the Brine Diver', x: 5620, y: 1780, hue: 170,
    region: 'abyss', role: 'salvages the leviathan graveyard',
    lines: ['Every rib here was a singer once. Mind your manners.',
      'The Titan dreams the trench deeper. We just live in it.',
      'Found a glass squid in the city dark. Named her Lumen.'] },
  { id: 'noor', name: 'Noor, Aurora Astronomer', x: 7240, y: 980, hue: 160,
    region: 'frozen', role: 'charts songs like stars',
    lines: ['Aurora\'s song is five notes. The dawn one is six. I counted.',
      'From my dome the isles look close enough to touch.',
      'Zephyra the sky-koi leaps at dusk. Bring a fast mount.'] },
  { id: 'keeper', name: 'Siv, Lighthouse Keeper', x: 7580, y: 1340, hue: 205,
    region: 'frozen', role: 'keeper of the frozen light',
    lines: ['I keep the light for ships that sank a century ago.',
      'Only Nila\'s tusk breaks the ice gates, diver.',
      'Aurora sleeps under the Crown. Her song is five notes long.'] },
  { id: 'bryn', name: 'Bryn, the Ice Fisher', x: 8280, y: 1640, hue: 265,
    region: 'frozen', role: 'fishes through the crystal trench',
    lines: ['Eight fish in this sea sing back. I have heard six.',
      'The cloud eel only bites above the surface. Mad, that one.',
      'Sora the flying fish stole my hat. Twice. She is fast, mind.'] },
  { id: 'watcher', name: 'Sanna, the Aurora Watcher', x: 8960, y: 1100, hue: 195,
    region: 'frozen', role: 'watcher of the Crown of Ice',
    lines: ['The aurora is the sky remembering it can sing.',
      'Iceblooms open when the green fire brightens. Watch with me.',
      'Aurora the serpent sleeps below. The sky above is her rehearsal.'] },
  { id: 'vey-warden', name: 'The Warden of Vey', x: 11260, y: 1820, hue: 199,
    region: 'skyward', role: 'a statue that stayed on duty',
    lines: ['Vey fell from the sky, but its lamps remember the way up.',
      'Lumen carries the old light. Ride her gently, singer.',
      'Solenne sleeps at the Dawnspire. Six notes, no fewer.'] },
  { id: 'alba', name: 'Captain Alba, Harbor Master', x: 11840, y: 700, hue: 46,
    region: 'skyward', role: 'stamps passports for the wind',
    lines: ['Welcome to the Cloud Harbor! Mind the wind curtains.',
      'Sora surges through them. Everyone else swims underneath.',
      'Four letters wait for a courier with strong fins.'] },
];

// Floating isles of the Skyward Sea: x/y is the isle's heart, w its width.
// y straddles the surface (120) — roots in the water, crowns in the sky.
// Sixteen isles: thirteen majors every ~280px plus three small satellites
// (wave 2) filling the west entry, the mid-frame gap east of Zephyra, and
// the high sky over the Dawnspire approach — layered, never wall-to-wall.
export const FLOATING_ISLES = [
  { x: 9860, y: 500, w: 220, hue: 150, seed: 7.3 },
  { x: 9950, y: 420, w: 300, hue: 150, seed: 1.7 },
  { x: 10120, y: 300, w: 380, hue: 42, seed: 4.2 },
  { x: 10400, y: 520, w: 260, hue: 150, seed: 2.9 },
  { x: 10680, y: 380, w: 520, hue: 150, seed: 0.6 },
  { x: 10960, y: 300, w: 300, hue: 42, seed: 5.1 },
  { x: 11100, y: 470, w: 200, hue: 42, seed: 8.1 },
  { x: 11240, y: 560, w: 240, hue: 199, seed: 3.3 },
  { x: 11520, y: 340, w: 340, hue: 150, seed: 6.0 },
  { x: 11840, y: 300, w: 560, hue: 46, seed: 1.1 },
  { x: 12120, y: 520, w: 280, hue: 322, seed: 4.8 },
  { x: 12360, y: 400, w: 360, hue: 322, seed: 2.2 },
  { x: 12640, y: 320, w: 300, hue: 42, seed: 5.6 },
  { x: 12780, y: 220, w: 240, hue: 42, seed: 9.4 },
  { x: 12920, y: 260, w: 480, hue: 42, seed: 0.9 },
  { x: 13120, y: 480, w: 240, hue: 150, seed: 3.9 },
];

// Waterfalls spilling off isles into the sea (the Skyfall Stair's are the
// ones that climb). x matches a FLOATING_ISLES x; len reaches past surface.
export const WATERFALLS = [
  { x: 10120, y: 340, len: 520, climbs: true },
  { x: 10680, y: 420, len: 460, climbs: false },
  { x: 10960, y: 340, len: 440, climbs: false },
  { x: 11520, y: 380, len: 420, climbs: false },
  { x: 11840, y: 340, len: 500, climbs: false },
  { x: 12360, y: 440, len: 420, climbs: false },
  { x: 12920, y: 300, len: 560, climbs: true },
];

// --- side-quest spawn data (goals above count these arrays) ---

// Six caches (goal-locked to the treasure quest), spread shallows 2 /
// abyss 1 / frozen 1 / skyward 2 — wave 2 moved the old Titan-coin cache
// east to the Prism Reef bed so the Skyward Sea holds two, matching
// quests' treasure-skyward goal of 2.
export const TREASURE_CACHES = [
  { x: 900, y: 2180, region: 'shallows', loot: 'a brass astrolabe' },
  { x: 2900, y: 2020, region: 'shallows', loot: 'a pearl the size of a plum' },
  { x: 4820, y: 2400, region: 'abyss', loot: 'Captain Vane\'s song-cannonballs' },
  { x: 8600, y: 1780, region: 'frozen', loot: 'an aurora in a bottle' },
  { x: 11260, y: 2210, region: 'skyward', loot: 'the crown of Vey' },
  { x: 12360, y: 2060, region: 'skyward', loot: 'a prism-heart the size of a fist' },
].map((c) => ({ ...c, dug: false }));

export const EMBER_SHARDS = [
  [3560, 1980], [3740, 1900], [3920, 2020], [4100, 1860], [4280, 2060],
  [4460, 1960], [4640, 2100], [4820, 2000], [5000, 2140],
].map(([x, y]) => ({ x, y, taken: false, hue: 24 }));

export const PHOTO_SPOTS = [
  { landmark: 'cathedral', x: 460, y: 1420, subject: 'The Drowned Cathedral' },
  { landmark: 'titan', x: 6020, y: 1900, subject: 'The Sleeping Titan' },
  { landmark: 'crown', x: 8660, y: 1040, subject: 'Crown of Ice' },
  { landmark: 'isles', x: 10490, y: 540, subject: 'The Drifting Isles' },
  { landmark: 'sunken-city', x: 10960, y: 1680, subject: 'The Sunken City of Vey' },
  { landmark: 'dawnspire', x: 12620, y: 560, subject: 'The Dawnspire' },
].map((s) => ({ ...s, taken: false }));

export const SINGING_FISH = [
  { id: 'glass-minnow', name: 'Glass Minnow', region: 'shallows', hue: 199, rarity: 'common' },
  { id: 'pearl-goby', name: 'Pearl Goby', region: 'shallows', hue: 322, rarity: 'common' },
  { id: 'ember-tetra', name: 'Ember Tetra', region: 'abyss', hue: 24, rarity: 'common' },
  { id: 'lantern-pike', name: 'Lantern Pike', region: 'abyss', hue: 46, rarity: 'rare' },
  { id: 'aurora-smelt', name: 'Aurora Smelt', region: 'frozen', hue: 160, rarity: 'common' },
  { id: 'ice-lanternfish', name: 'Ice Lanternfish', region: 'frozen', hue: 205, rarity: 'rare' },
  { id: 'sky-koi-fry', name: 'Sky Koi Fry', region: 'skyward', hue: 42, rarity: 'rare' },
  { id: 'cloud-eel', name: 'Cloud Eel', region: 'skyward', hue: 150, rarity: 'legendary' },
];

// Eight fishing spots; the Skyward Sea gets one per landmark cluster
// (Skyfall, Isles, Cloud Harbor, Prism Reef). The fishing quest goal
// counts species (SINGING_FISH), not spots, so spots can grow freely.
// Note: main's ?shot=fishing stages at the LAST spot — now Prism Reef.
export const FISHING_SPOTS = [
  { x: 1680, y: 1180, region: 'shallows', name: 'Glass Kelp shallows' },
  { x: 3080, y: 920, region: 'shallows', name: 'Jelly bloom edge' },
  { x: 4460, y: 1480, region: 'abyss', name: 'Forge warm-water' },
  { x: 8280, y: 1500, region: 'frozen', name: 'Crystal trench hole' },
  { x: 10120, y: 920, region: 'skyward', name: 'Skyfall plunge pool' },
  { x: 10680, y: 760, region: 'skyward', name: 'Isle shadow pool' },
  { x: 11840, y: 820, region: 'skyward', name: 'Harbor lee' },
  { x: 12360, y: 920, region: 'skyward', name: 'Prism reef drift' },
];

export function buildScenery() {
  const rng = makeRng(20261226);
  const coral = [];
  for (let i = 0; i < 760; i++) {
    const x = 60 + rng() * (WORLD.w - 120);
    const region = regionAt(x).id;
    coral.push({
      x, y: seabedY(x), s: 0.5 + rng() * 1.5,
      hue: region === 'skyward' ? [42, 150, 322, 199][Math.floor(rng() * 4)]
        : region === 'frozen' ? [195, 205, 265, 160][Math.floor(rng() * 4)]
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
  // Sky-kelp hangs from isle roots down into the water.
  for (let i = 0; i < 60; i++) {
    const isle = FLOATING_ISLES[Math.floor(rng() * FLOATING_ISLES.length)];
    kelp.push({
      x: isle.x + (rng() - 0.5) * isle.w, y: isle.y + 160,
      h: 160 + rng() * 300, phase: rng() * 6.28, hue: 120 + rng() * 60, hanging: true,
    });
  }
  const rocks = [];
  for (let i = 0; i < 190; i++) {
    const x = 40 + rng() * (WORLD.w - 80);
    rocks.push({ x, y: seabedY(x), s: 0.6 + rng() * 2.2, seed: rng() * 10 });
  }
  const arches = [];
  for (let i = 0; i < 20; i++) {
    const x = 520 + i * 640 + rng() * 200;
    arches.push({ x, y: seabedY(x), w: 260 + rng() * 220, h: 300 + rng() * 280 });
  }
  const plankton = [];
  for (let i = 0; i < 900; i++) {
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
  // Prism-reef crystals in the Skyward Sea.
  for (let i = 0; i < 44; i++) {
    const x = 12060 + rng() * 1100;
    crystals.push({ x, y: seabedY(x), s: 0.7 + rng() * 1.9, hue: [322, 42, 199, 150][Math.floor(rng() * 4)], phase: rng() * 6.28 });
  }
  // Sunken-city rooftops on the basin floor around Vey.
  const cityRuins = [];
  for (let i = 0; i < 30; i++) {
    const x = 10860 + rng() * 840;
    cityRuins.push({
      x, y: seabedY(x), w: 70 + rng() * 130, h: 180 + rng() * 420,
      hue: [199, 205, 46][Math.floor(rng() * 3)], lit: rng() > 0.45, seed: rng() * 10,
    });
  }
  // Dawn clouds drifting over the Skyward Sea. Wave 2: 46 -> 50 and the
  // band lowered (y 50-450) so the skyward screenshot frame, whose top
  // edge sits at y≈351, catches a handful instead of bare sky (or a wall).
  const clouds = [];
  for (let i = 0; i < 50; i++) {
    clouds.push({
      x: 9650 + rng() * 3500, y: 50 + rng() * 400,
      w: 180 + rng() * 420, s: 0.6 + rng() * 1.1, phase: rng() * 6.28,
      hue: [42, 322, 199][Math.floor(rng() * 3)],
    });
  }
  return {
    coral, kelp, rocks, arches, plankton, icicles, crystals,
    isles: FLOATING_ISLES.map((isle) => ({ ...isle })),
    falls: WATERFALLS.map((fall) => ({ ...fall })),
    cityRuins, clouds,
  };
}

export function buildMotes() {
  const rng = makeRng(777);
  const motes = [];
  for (let i = 0; i < 48; i++) {
    const t = i / 47;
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
  { x: 5980, y: 1320 }, { x: 7120, y: 1760 }, { x: 7240, y: 1500 },
  { x: 8620, y: 1500 }, { x: 10480, y: 1180 }, { x: 11520, y: 2140 },
  { x: 12480, y: 860 },
].map((s, i) => ({ ...s, lit: false, hue: [199, 150, 322, 24, 276, 187, 205, 160][i % 8] }));

export function buildPearls() {
  const rng = makeRng(31337);
  const spots = [
    [640, 1960], [1520, 2040], [2140, 760], [2680, 1760], [3220, 1960],
    [3860, 1160], [4580, 2080], [5200, 1960], [5760, 1240], [6360, 1480],
    [7000, 1960], [7720, 1860], [8420, 1180], [9220, 1720],
    [1680, 880], [4820, 1500], [7240, 760], [10680, 980],
    [11840, 1040], [12760, 1240],
  ];
  return spots.map(([x, y]) => ({ x, y, taken: false, phase: rng() * 6.28 }));
}

export function buildCreatures() {
  const rng = makeRng(4242);
  const turtles = [];
  for (let i = 0; i < 15; i++) {
    turtles.push({
      x: 400 + rng() * (WORLD.w - 800), y: 500 + rng() * 1200,
      dir: rng() > 0.5 ? 1 : -1, speed: 22 + rng() * 26,
      s: 0.7 + rng() * 0.8, phase: rng() * 6.28,
    });
  }
  const squid = [];
  for (let i = 0; i < 18; i++) {
    squid.push({
      x: 300 + rng() * (WORLD.w - 600), y: 700 + rng() * 1400,
      phase: rng() * 6.28, s: 0.6 + rng() * 0.9,
      hue: [276, 322, 199][Math.floor(rng() * 3)],
    });
  }
  const jellies = [];
  for (let i = 0; i < 52; i++) {
    const nearBloom = i < 18;
    const nearPrism = i >= 18 && i < 30;
    jellies.push({
      x: nearBloom ? 2720 + rng() * 800
        : nearPrism ? 11960 + rng() * 900
        : 300 + rng() * (WORLD.w - 600),
      y: nearBloom ? 520 + rng() * 1000
        : nearPrism ? 700 + rng() * 900
        : 500 + rng() * 1500,
      s: 0.6 + rng() * 1.1, phase: rng() * 6.28,
      hue: [322, 276, 199, 42][Math.floor(rng() * 4)],
    });
  }
  // Flying-fish schools that arc between the isles (art draws the leap).
  const flyfish = [];
  for (let i = 0; i < 28; i++) {
    flyfish.push({
      x: 9900 + rng() * 3100, y: 280 + rng() * 460,
      dir: rng() > 0.5 ? 1 : -1, speed: 60 + rng() * 70,
      s: 0.5 + rng() * 0.7, phase: rng() * 6.28,
      hue: [42, 199, 150][Math.floor(rng() * 3)],
    });
  }
  const sharks = [
    { x: 4100, y: 1400, home: 4100, dir: 1, phase: 0, flee: 0, repelled: false },
    { x: 4700, y: 1500, home: 4700, dir: -1, phase: 1.1, flee: 0, repelled: false },
    { x: 5400, y: 1600, home: 5400, dir: -1, phase: 2.1, flee: 0, repelled: false },
    { x: 8000, y: 1300, home: 8000, dir: 1, phase: 4.2, flee: 0, repelled: false },
    { x: 11600, y: 980, home: 11600, dir: 1, phase: 5.3, flee: 0, repelled: false, storm: true },
  ];
  return { turtles, squid, jellies, sharks, flyfish };
}

export function depthTint(y, x = 0) {
  const t = Math.max(0, Math.min(1, (y - 200) / 2400));
  const region = regionAt(x).id;
  if (region === 'skyward') {
    // Dawn-lit water: brighter and warmer than any other sea, and the
    // darkness never fully closes in, even over the Sunken City basin.
    return {
      top: `rgb(${Math.round(18 - t * 8)},${Math.round(96 - t * 44)},${Math.round(118 - t * 40)})`,
      bottom: `rgb(${Math.round(8 - t * 2)},${Math.round(52 - t * 24)},${Math.round(82 - t * 30)})`,
      dark: t * 0.55,
    };
  }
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

// Headline counts, derived from the data itself so hud/quests never have to
// hardcode "3 SEAS · 15 LANDMARKS" again.
export const WORLD_STATS = {
  width: WORLD.w,
  regions: REGIONS.length,
  landmarks: LANDMARKS.length,
  leviathans: LEVIATHANS.length,
  mounts: MOUNTS.length,
  npcs: NPCS.length,
  sideQuests: SIDE_QUESTS.length,
  pearls: buildPearls().length,
  songStones: SONG_STONES.length,
  motes: buildMotes().length,
  raceRings: RACE_RINGS.length,
  sharks: buildCreatures().sharks.length,
};
