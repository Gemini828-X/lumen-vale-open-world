// quests.js — the living ledger of Leviathan Choir (round-4 expansion).
//
// Beside the main ten-leviathan song, the drowned world now keeps a full
// side-life: FIFTY-FIVE quest points across ELEVEN kinds — escort, ring
// race, collecting, song-puzzles and shark-repelling from round 3, joined by
// fishing, treasure digging, guardian defence, photo collecting, forge
// commissions and a cross-sea NPC errand chain. Twenty named souls keep
// dialogue trees, affinity tiers, favourite gifts and commissions; a pearl
// shop and the Obsidian Forge recipe book turn loot into gear; twenty-eight
// achievements and a literary codex (regions, leviathans, mounts, landmarks)
// remember everything the diver has done.
//
// Compatibility: every round-3 export keeps its name and shape —
// makeQuestState, bumpQuest (returns a banner string or null), questLines,
// UPGRADES, upgradeLevels, nextUpgrade, ACHIEVEMENTS, codexData. The five
// legacy quest ids (escort / rings / pearls / stones / shark) keep their
// goals, so main.js and hud.js run unchanged; everything else is additive
// and defensive about partial state (screenshot staging, old saves).

import { SIDE_QUESTS, LEVIATHANS, LANDMARKS, REGIONS, MOUNTS } from './world.js';

// ---------------------------------------------------------------------------
// Quest kinds: the eleven ways a choir-diver can be useful.
// ---------------------------------------------------------------------------
export const QUEST_KINDS = {
  escort:  { label: 'Escort',   icon: '🐢', verb: 'Guide them home',        how: 'Stay close; your light is their road.' },
  race:    { label: 'Ring Race', icon: '◎', verb: 'Thread the rings',       how: 'Pass through every ring against the clock.' },
  collect: { label: 'Collect',  icon: '✦', verb: 'Gather what was lost',   how: 'Sonar pings brighter near a lost thing.' },
  puzzle:  { label: 'Puzzle',   icon: '♪', verb: 'Wake the mechanism',     how: 'Sing, light or turn things in the remembered order.' },
  repel:   { label: 'Repel',    icon: '🦈', verb: 'Sing the hunters away', how: 'A full song at close range turns a predator aside.' },
  fishing: { label: 'Fishing',  icon: '🎣', verb: 'Fish the quiet water',   how: 'Cast where the surface dimples; wait for the tug.' },
  treasure:{ label: 'Treasure', icon: '⚱', verb: 'Dig where the chart says', how: 'Follow the clue, sonar the sand, dig on the X.' },
  defense: { label: 'Guardian', icon: '🛡', verb: 'Hold the light',         how: 'Repel every wave before the lamp goes out.' },
  photo:   { label: 'Photo',    icon: '📷', verb: 'Keep the moment',        how: 'Frame the subject inside the viewfinder ring.' },
  forge:   { label: 'Forge',    icon: '⚒', verb: 'Commission the smith',   how: 'Bring the materials; Karg does the rest.' },
  errand:  { label: 'Errand',   icon: '✉', verb: 'Carry it across the seas', how: 'Deliver the parcel to the named soul, unopened.' },
};

// ---------------------------------------------------------------------------
// Items: every material, keepsake and piece of gear the ledger can name.
// Quest rewards, shop stock, forge recipes and NPC tastes all reference
// these ids, and validateQuestData() proves no reference dangles.
// ---------------------------------------------------------------------------
export const ITEMS = {
  'pearl':          { name: 'Lost Pearl',       kind: 'currency', desc: 'The drowned kingdom still pays in these.' },
  'lumen-mote':     { name: 'Lumen Mote',       kind: 'currency', desc: 'A knot of living light; feeds every upgrade.' },
  'tide-shell':     { name: 'Tide Shell',       kind: 'material', desc: 'It remembers every shore it has slept on.' },
  'emberglass':     { name: 'Emberglass',       kind: 'material', desc: 'Vent-sand fused by a thousand eruptions.' },
  'icebloom':       { name: 'Icebloom',         kind: 'material', desc: 'A flower that only opens under aurora light.' },
  'obsidian':       { name: 'Obsidian Shard',   kind: 'material', desc: 'Black glass with a forge-heart.' },
  'crystal':        { name: 'Trench Crystal',   kind: 'material', desc: 'It hums a half-note below hearing.' },
  'kelp-fibre':     { name: 'Kelp Fibre',       kind: 'material', desc: 'Stronger than rope, kinder than wire.' },
  'jelly-silk':     { name: 'Jelly Silk',       kind: 'material', desc: 'Moon-jelly thread, cool as moonlight.' },
  'fish-scale':     { name: 'Bright Scale',     kind: 'material', desc: 'One scale, still arguing with the dark.' },
  'song-pearl':     { name: 'Song Pearl',       kind: 'keepsake', desc: 'Hold it to your ear: a leviathan, far away.' },
  'chart-fragment': { name: 'Chart Fragment',   kind: 'keepsake', desc: 'A corner of the world, inked before the flood.' },
  'sealed-letter':  { name: 'Sealed Letter',    kind: 'parcel',   desc: 'Wax, twine, and somebody\'s whole heart.' },
  'kargs-hammer':   { name: 'Karg\'s Best Hammer', kind: 'parcel', desc: 'Cinderjaw kept it as a toothpick. Barely scratched.' },
  'lamp-oil':       { name: 'Lamp Oil',         kind: 'parcel',   desc: 'Rendered from ember-vents; burns underwater.' },
  'feast-bundle':   { name: 'Feast Bundle',     kind: 'parcel',   desc: 'Smoked fish, icebloom tea, and a song for dessert.' },
  'brass-lantern':  { name: 'Brass Lantern',    kind: 'gear',     desc: 'A wider, warmer circle of light.' },
  'tide-cloak':     { name: 'Tide Cloak',       kind: 'gear',     desc: 'Jelly silk; sharks mistake you for weather.' },
  'pearl-lure':     { name: 'Pearl Lure',       kind: 'gear',     desc: 'Fish cannot resist a small, shining moon.' },
  'crystal-lens':   { name: 'Crystal Lens',     kind: 'gear',     desc: 'Photos come back with the aurora still in them.' },
  'ember-boots':    { name: 'Ember Boots',      kind: 'gear',     desc: 'Walk the vent fields without a wince.' },
  'frost-charm':    { name: 'Frost Charm',      kind: 'gear',     desc: 'The cold politely keeps its distance.' },
  'choir-bell':     { name: 'Choir Bell',       kind: 'gear',     desc: 'One ring, and every mount hears you.' },
  'golden-koi':     { name: 'Golden Koi',       kind: 'keepsake', desc: 'It chose you. That is the whole story.' },
};

// ---------------------------------------------------------------------------
// The fifty-five quest points. Each carries a name, a kind, a goal, the sea
// it belongs to, where in that sea it waits (x, y), who asked for it, what
// it pays, and one line of objective plus one of hint. `requires` chains a
// quest behind earlier ones (the errand chain crosses all three seas).
// Reward: { motes, pearls, item, affinity } — any subset, granted once.
// ---------------------------------------------------------------------------
export const QUEST_DEFS = [
  // — Escort: somebody small, somebody lost, your light for a road. —
  { id: 'escort', name: 'Escort the turtle calf home', kind: 'escort', goal: 1, region: 'shallows', x: 1660, y: 1420, giver: 'calf',
    objective: 'Lead Pip past the Pearl Gate to his mother.', hint: 'Swim slow; he follows your light, not your speed.',
    reward: { motes: 3, pearls: 6, affinity: 4 } },
  { id: 'escort-jellies', name: 'Shepherd the moon jellies', kind: 'escort', goal: 6, region: 'shallows', x: 3080, y: 1020, giver: 'shepherd',
    objective: 'Guide six stray moon jellies back to the Bloom.', hint: 'They drift toward a soft DO note.',
    reward: { motes: 2, pearls: 8, item: 'jelly-silk', affinity: 3 } },
  { id: 'escort-emberling', name: 'Walk the emberling home', kind: 'escort', goal: 1, region: 'abyss', x: 3740, y: 1900, giver: 'ventwarden',
    objective: 'Escort a vent-sprite from the chimneys to the forge hearth.', hint: 'Keep it wet and it will not flare.',
    reward: { motes: 3, pearls: 10, item: 'emberglass', affinity: 3 } },
  { id: 'escort-sealpup', name: 'A pup beneath the aurora', kind: 'escort', goal: 1, region: 'frozen', x: 7120, y: 1200, giver: 'keeper',
    objective: 'Lead the lost seal pup to the lighthouse rocks.', hint: 'It chases Nila\'s wake like a game.',
    reward: { motes: 3, pearls: 12, affinity: 4 } },

  // — Ring races: three seas, three slaloms, one grand circuit. —
  { id: 'rings', name: 'Thread the Pearl Gate rings', kind: 'race', goal: 10, region: 'shallows', x: 2520, y: 1000, giver: 'wren',
    objective: 'Thread all 10 Pearl Gate rings against the clock.', hint: 'Aria glides fastest; surge on the straights.',
    reward: { motes: 4, pearls: 12, affinity: 3 } },
  { id: 'race-ember', name: 'The Ember Slalom', kind: 'race', goal: 8, region: 'abyss', x: 4460, y: 1500, giver: 'smith',
    objective: 'Thread 8 rings between the erupting chimneys.', hint: 'Time the vents; ride the updraft, not against it.',
    reward: { motes: 3, pearls: 14, item: 'obsidian', affinity: 3 } },
  { id: 'race-aurora', name: 'The Aurora Descent', kind: 'race', goal: 8, region: 'frozen', x: 8280, y: 1400, giver: 'watcher',
    objective: 'Thread 8 rings down the Crystal Trench.', hint: 'Only Nila is quick enough for the last three.',
    reward: { motes: 4, pearls: 16, item: 'crystal', affinity: 3 } },
  { id: 'race-grand', name: 'The Three-Seas Circuit', kind: 'race', goal: 12, region: 'abyss', x: 5080, y: 1300, giver: 'bard', requires: ['rings', 'race-ember', 'race-aurora'],
    objective: 'One circuit, twelve rings, every sea you have won.', hint: 'The bard is already composing. Do not embarrass him.',
    reward: { motes: 6, pearls: 30, item: 'choir-bell', affinity: 5 } },

  // — Collecting: the sea keeps what the kingdom dropped. —
  { id: 'pearls', name: 'Gather the lost pearls', kind: 'collect', goal: 20, region: 'shallows', x: 2520, y: 1240, giver: 'librarian',
    objective: 'Gather all 20 lost pearls, from the shallows to the Dawnspire.', hint: 'Sonar sings back from pearl-shell.',
    reward: { motes: 6, pearls: 20, item: 'song-pearl', affinity: 4 } },
  { id: 'collect-shells', name: 'Shells for the library steps', kind: 'collect', goal: 10, region: 'shallows', x: 1340, y: 1800, giver: 'librarian',
    objective: 'Gather 10 tide shells for Maren\'s reading steps.', hint: 'The whalefall garden grows the prettiest.',
    reward: { motes: 2, pearls: 8, affinity: 3 } },
  { id: 'collect-emberglass', name: 'Glass born of fire', kind: 'collect', goal: 8, region: 'abyss', x: 3740, y: 1980, giver: 'smith',
    objective: 'Gather 8 shards of emberglass from the vent fields.', hint: 'Fresh shards glow; cold ones only glitter.',
    reward: { motes: 3, pearls: 12, affinity: 3 } },
  { id: 'collect-iceblooms', name: 'Flowers that open at night', kind: 'collect', goal: 8, region: 'frozen', x: 8960, y: 1400, giver: 'watcher',
    objective: 'Gather 8 iceblooms beneath the Crown.', hint: 'They open when the aurora brightens.',
    reward: { motes: 3, pearls: 14, affinity: 3 } },
  { id: 'collect-charts', name: 'The chart before the flood', kind: 'collect', goal: 6, region: 'abyss', x: 5620, y: 1960, giver: 'wren',
    objective: 'Recover 6 chart fragments from wrecks and ribs.', hint: 'Wren marked the wrecks on your chart already.',
    reward: { motes: 4, pearls: 16, item: 'chart-fragment', affinity: 4 } },

  // — Puzzles: mechanisms that remember a song. —
  { id: 'stones', name: 'Light every song-stone', kind: 'puzzle', goal: 16, region: 'shallows', x: 1340, y: 1560, giver: 'librarian',
    objective: 'Light all 16 song-stones with sonar.', hint: 'Each stone answers one clear pulse.',
    reward: { motes: 6, pearls: 16, affinity: 4 } },
  { id: 'puzzle-bells', name: 'The cathedral bells', kind: 'puzzle', goal: 4, region: 'shallows', x: 760, y: 1500, giver: 'librarian',
    objective: 'Ring the four drowned bells in the chart\'s order.', hint: 'Vesper hums the order when she dreams.',
    reward: { motes: 3, pearls: 12, item: 'song-pearl', affinity: 3 } },
  { id: 'puzzle-valves', name: 'Valves of the Obsidian Forge', kind: 'puzzle', goal: 5, region: 'abyss', x: 4460, y: 1760, giver: 'smith',
    objective: 'Turn five forge valves before the pressure sings.', hint: 'Follow the pipes from cold to hot.',
    reward: { motes: 3, pearls: 14, item: 'obsidian', affinity: 3 } },
  { id: 'puzzle-mirrors', name: 'Mirrors for the last light', kind: 'puzzle', goal: 5, region: 'frozen', x: 7580, y: 1560, giver: 'keeper',
    objective: 'Angle five ice mirrors to carry the lighthouse beam east.', hint: 'The beam must touch the Crown to count.',
    reward: { motes: 4, pearls: 18, item: 'crystal', affinity: 4 } },

  // — Repelling: some neighbours only listen to a full song. —
  { id: 'shark', name: 'Sing the reef sharks away', kind: 'repel', goal: 5, region: 'abyss', x: 4820, y: 1500, giver: 'captain-vane',
    objective: 'Sing five reef sharks away before they bite.', hint: 'Close range, full song, no flinching; one rides the storm.',
    reward: { motes: 5, pearls: 14, affinity: 3 } },
  { id: 'repel-anglers', name: 'Lanterns that lie', kind: 'repel', goal: 2, region: 'abyss', x: 5620, y: 2100, giver: 'ivo',
    objective: 'Sing two trench anglerfish off the graveyard road.', hint: 'Their lure dims when the song lands.',
    reward: { motes: 3, pearls: 14, affinity: 3 } },
  { id: 'repel-orcas', name: 'The white hunters', kind: 'repel', goal: 2, region: 'frozen', x: 8060, y: 1200, giver: 'bryn',
    objective: 'Turn two ice orcas away from the fishing holes.', hint: 'They respect Nila. Borrow her courage.',
    reward: { motes: 4, pearls: 18, affinity: 3 } },

  // — Fishing: quiet water, patient hands, bright scales. —
  { id: 'fish-first', name: 'First cast in the shallows', kind: 'fishing', goal: 3, region: 'shallows', x: 1980, y: 900, giver: 'fisher',
    objective: 'Catch 3 fish in the Sunlit Shallows.', hint: 'Cast where the surface dimples.',
    reward: { motes: 2, pearls: 8, item: 'pearl-lure', affinity: 3 } },
  { id: 'fish-abyss', name: 'Fishing the black smokers', kind: 'fishing', goal: 4, region: 'abyss', x: 3940, y: 1600, giver: 'ventwarden',
    objective: 'Catch 4 ember-fish near the chimneys.', hint: 'They bite hardest just after an eruption.',
    reward: { motes: 3, pearls: 14, affinity: 3 } },
  { id: 'fish-ice', name: 'Through the ice, gently', kind: 'fishing', goal: 4, region: 'frozen', x: 7580, y: 800, giver: 'bryn',
    objective: 'Catch 4 fish through the aurora ice holes.', hint: 'Pell swears the cold ones taste of stars.',
    reward: { motes: 3, pearls: 16, affinity: 3 } },
  { id: 'fish-legendary', name: 'The golden koi', kind: 'fishing', goal: 1, region: 'shallows', x: 2520, y: 900, giver: 'bard', requires: ['fish-first', 'fish-abyss', 'fish-ice'],
    objective: 'Catch the golden koi beneath the Pearl Gate.', hint: 'It only rises for a diver the fish already trust.',
    reward: { motes: 6, pearls: 40, item: 'golden-koi', affinity: 5 } },

  // — Treasure: charts, clues, and sand that remembers. —
  { id: 'treasure-shallows', name: 'Two chests in the coral', kind: 'treasure', goal: 2, region: 'shallows', x: 1980, y: 1880, giver: 'treasurehunter',
    objective: 'Dig up 2 buried chests in the Sunlit Shallows.', hint: 'Rook\'s clues are rude but accurate.',
    reward: { motes: 3, pearls: 24, affinity: 3 } },
  { id: 'treasure-abyss', name: 'What the trench kept', kind: 'treasure', goal: 2, region: 'abyss', x: 5620, y: 2040, giver: 'treasurehunter',
    objective: 'Dig up 2 chests in the Ember Abyss.', hint: 'Bone-white sand hides black-iron lids.',
    reward: { motes: 4, pearls: 30, item: 'obsidian', affinity: 3 } },
  { id: 'treasure-frozen', name: 'Frozen fortunes', kind: 'treasure', goal: 2, region: 'frozen', x: 8280, y: 1900, giver: 'treasurehunter',
    objective: 'Dig up 2 chests in the Frozen Crown.', hint: 'The ice keeps receipts. Read the bubbles.',
    reward: { motes: 4, pearls: 34, item: 'crystal', affinity: 3 } },
  { id: 'treasure-hoard', name: 'The choir\'s hoard', kind: 'treasure', goal: 1, region: 'frozen', x: 9500, y: 900, giver: 'ivo',
    requires: ['treasure-shallows', 'treasure-abyss', 'treasure-frozen'],
    objective: 'Open the last hoard beneath the Bright Above.', hint: 'Every chest you opened was a rehearsal.',
    reward: { motes: 8, pearls: 80, item: 'song-pearl', affinity: 6 } },

  // — Guardian defence: hold the light while the dark tests it. —
  { id: 'defend-library', name: 'Hold the library steps', kind: 'defense', goal: 3, region: 'shallows', x: 1340, y: 1720, giver: 'librarian',
    objective: 'Repel 3 waves of ink-squid from the Sunken Library.', hint: 'They fear a bright sonar pulse.',
    reward: { motes: 3, pearls: 16, affinity: 4 } },
  { id: 'defend-forge', name: 'The forge must not cool', kind: 'defense', goal: 4, region: 'abyss', x: 4460, y: 1760, giver: 'smith',
    objective: 'Repel 4 waves while Karg rekindles the heart-fire.', hint: 'Sharks first, sprites second, pride last.',
    reward: { motes: 4, pearls: 22, item: 'ember-boots', affinity: 4 } },
  { id: 'defend-lighthouse', name: 'Keep the last light', kind: 'defense', goal: 4, region: 'frozen', x: 7580, y: 1560, giver: 'keeper',
    objective: 'Repel 4 waves beneath the Frozen Lighthouse.', hint: 'If the beam dies, so does the road home.',
    reward: { motes: 5, pearls: 28, item: 'frost-charm', affinity: 5 } },

  // — Photo collecting: proof, for the codex and for yourself. —
  { id: 'photo-leviathans', name: 'Portraits of giants', kind: 'photo', goal: 4, region: 'abyss', x: 5080, y: 1520, giver: 'wren',
    objective: 'Photograph 4 leviathans, awake or dreaming.', hint: 'Wait for the eye to open. Then breathe out.',
    reward: { motes: 3, pearls: 16, affinity: 3 } },
  { id: 'photo-landmarks', name: 'Twenty-four wonders, six frames', kind: 'photo', goal: 6, region: 'shallows', x: 760, y: 1300, giver: 'wren',
    objective: 'Photograph 6 landmarks for the new chart.', hint: 'Golden hour is whenever you surface.',
    reward: { motes: 3, pearls: 18, item: 'crystal-lens', affinity: 3 } },
  { id: 'photo-mounts', name: 'Friends, in profile', kind: 'photo', goal: 3, region: 'shallows', x: 1420, y: 1500, giver: 'groom',
    objective: 'Photograph three mounts in their glory.', hint: 'Hana has brushed them for this. Twice.',
    reward: { motes: 3, pearls: 14, affinity: 4 } },
  { id: 'photo-aurora', name: 'The Crown, crowned', kind: 'photo', goal: 1, region: 'frozen', x: 8960, y: 1000, giver: 'watcher', requires: ['photo-landmarks'],
    objective: 'Photograph the Crown of Ice under a full aurora.', hint: 'Sanna will tell you when the sky is ready.',
    reward: { motes: 5, pearls: 30, affinity: 5 } },

  // — Forge commissions: materials in, miracles out. —
  { id: 'forge-tools', name: 'Tools worthy of the deep', kind: 'forge', goal: 2, region: 'abyss', x: 4460, y: 1700, giver: 'smith',
    objective: 'Commission 2 pieces of gear at the Obsidian Forge.', hint: 'Emberglass and obsidian make honest tools.',
    reward: { motes: 3, pearls: 12, affinity: 3 } },
  { id: 'forge-lantern', name: 'A lantern for the trench', kind: 'forge', goal: 1, region: 'abyss', x: 4460, y: 1700, giver: 'smith', requires: ['forge-tools'],
    objective: 'Commission the Brass Lantern for the graveyard road.', hint: 'Crystal for the eye, emberglass for the heart.',
    reward: { motes: 4, pearls: 16, item: 'brass-lantern', affinity: 4 } },
  { id: 'forge-bell', name: 'Cast the choir bell', kind: 'forge', goal: 1, region: 'abyss', x: 4460, y: 1700, giver: 'herald', requires: ['forge-lantern'],
    objective: 'Commission the Choir Bell from song-pearl and crystal.', hint: 'Regalia\'s herald insists on witnessing it.',
    reward: { motes: 6, pearls: 30, affinity: 5 } },

  // — The errand chain: one letter, three seas, everybody you know. —
  { id: 'errand-letter', name: 'A letter, unopened', kind: 'errand', goal: 1, region: 'shallows', x: 1340, y: 1520, giver: 'librarian',
    objective: 'Carry Maren\'s sealed letter east to Karg the smith.', hint: 'Do not steam it open over a vent. She will know.',
    reward: { motes: 2, pearls: 10, item: 'sealed-letter', affinity: 3 } },
  { id: 'errand-hammer', name: 'The hammer Cinderjaw kept', kind: 'errand', goal: 1, region: 'abyss', x: 3940, y: 1820, giver: 'smith', requires: ['errand-letter'],
    objective: 'Retrieve Karg\'s best hammer and carry it to Siv.', hint: 'Ask Cinderjaw politely. Sing first.',
    reward: { motes: 3, pearls: 14, item: 'kargs-hammer', affinity: 3 } },
  { id: 'errand-lampoil', name: 'Oil for the last light', kind: 'errand', goal: 1, region: 'frozen', x: 7580, y: 1340, giver: 'keeper', requires: ['errand-hammer'],
    objective: 'Carry Siv\'s lamp oil west to Odessa the fisher.', hint: 'It burns underwater. Carry it like it knows.',
    reward: { motes: 3, pearls: 16, item: 'lamp-oil', affinity: 3 } },
  { id: 'errand-feast', name: 'The feast at the end of the road', kind: 'errand', goal: 1, region: 'shallows', x: 1980, y: 1720, giver: 'fisher', requires: ['errand-lampoil'],
    objective: 'Bring Odessa\'s feast bundle to the whalefall table.', hint: 'Everyone you helped is already swimming there.',
    reward: { motes: 6, pearls: 40, item: 'feast-bundle', affinity: 6 } },
  // — The world's own twelve: the seven round-4 additions from world.js,
  // anchored exactly where SIDE_QUESTS puts them. —
  { id: 'fishing', name: 'Catalogue the singing fish', kind: 'fishing', goal: 8, region: 'skyward', x: 10680, y: 760, giver: 'bryn',
    objective: 'Catch one of each of the eight singing species.', hint: 'Bryn has heard six. The cloud eel only bites above the surface.',
    reward: { motes: 5, pearls: 20, affinity: 4 } },
  { id: 'treasure', name: 'Dig up the buried caches', kind: 'treasure', goal: 6, region: 'abyss', x: 4820, y: 1900, giver: 'captain-vane',
    objective: 'Dig up six caches, from the cathedral steps to the Sunken City.', hint: 'Captain Vane told no living soul. You look dead enough.',
    reward: { motes: 6, pearls: 36, affinity: 4 } },
  { id: 'guardian', name: 'Guard the sky nests', kind: 'defense', goal: 3, region: 'skyward', x: 11840, y: 700, giver: 'alba',
    objective: 'Sing storm sharks off the three nesting isles.', hint: 'Isle nest, harbor nest, Dawnspire nest — in that order, quickly.',
    reward: { motes: 5, pearls: 24, affinity: 4 } },
  { id: 'photo', name: 'Photograph the great sights', kind: 'photo', goal: 6, region: 'shallows', x: 1980, y: 1400, giver: 'wren',
    objective: 'Frame the six viewpoints Wren marked on the chart.', hint: 'Cathedral, Titan, Crown, isles, Sunken City, Dawnspire.',
    reward: { motes: 5, pearls: 22, affinity: 4 } },
  { id: 'forge-gather', name: 'Gather ember shards for Karg', kind: 'forge', goal: 9, region: 'abyss', x: 4460, y: 1620, giver: 'smith',
    objective: 'Gather nine ember shards around the chimneys and the galleon.', hint: 'Fresh shards glow; Karg can smell the difference.',
    reward: { motes: 5, pearls: 18, item: 'emberglass', affinity: 4 } },
  { id: 'courier', name: 'Carry the sky mail', kind: 'errand', goal: 4, region: 'skyward', x: 11840, y: 620, giver: 'alba',
    objective: 'Deliver four letters: library, forge, lighthouse, cloud harbor.', hint: 'Alba stamps passports for the wind; yours is already stamped.',
    reward: { motes: 6, pearls: 28, affinity: 5 } },
  { id: 'sky-rings', name: 'Thread the sky-lane rings', kind: 'race', goal: 8, region: 'skyward', x: 10680, y: 560, giver: 'alba',
    objective: 'Thread eight rings along the drifting isles.', hint: 'Sora was born for this. Surge through the wind curtains.',
    reward: { motes: 6, pearls: 30, affinity: 5 } },
  // — Skyward life, and commissions for Mama, Noor and the Warden. —
  { id: 'escort-visit', name: 'Pip comes to visit', kind: 'escort', goal: 1, region: 'shallows', x: 2760, y: 1180, giver: 'mama', requires: ['escort'],
    objective: 'Bring Pip east of the Pearl Gate to visit Mama properly.', hint: 'He is braver now. He will still chase shiny things.',
    reward: { motes: 3, pearls: 12, affinity: 5 } },
  { id: 'photo-zephyra', name: 'The sky-koi at dusk', kind: 'photo', goal: 1, region: 'skyward', x: 10680, y: 620, giver: 'noor',
    objective: 'Photograph Zephyra leaping between the drifting isles.', hint: 'Dusk, a fast mount, and Noor counting notes beside you.',
    reward: { motes: 5, pearls: 26, affinity: 4 } },
  { id: 'defend-city', name: 'Relight the lamps of Vey', kind: 'defense', goal: 3, region: 'skyward', x: 11260, y: 1820, giver: 'vey-warden',
    objective: 'Hold the Sunken City lamps through 3 waves of storm sharks.', hint: 'Lumen carries the old light; keep her road clear.',
    reward: { motes: 5, pearls: 28, affinity: 5 } },
  { id: 'collect-skyfeathers', name: 'Feathers from the drifting isles', kind: 'collect', goal: 8, region: 'skyward', x: 11840, y: 540, giver: 'alba',
    objective: 'Gather 8 sky feathers from the nesting isles.', hint: 'Alba weaves them into harbor flags. Ask before plucking.',
    reward: { motes: 4, pearls: 20, affinity: 3 } },
  { id: 'fish-cloud', name: 'Fishing above the surface', kind: 'fishing', goal: 3, region: 'skyward', x: 10680, y: 760, giver: 'bryn',
    objective: 'Catch 3 fish in the Skyward Sea, cloud eel country.', hint: 'Cast upward. Bryn swears it works. Bryn is usually right.',
    reward: { motes: 4, pearls: 22, affinity: 3 } },
  { id: 'treasure-skyward', name: 'What the sky dropped', kind: 'treasure', goal: 2, region: 'skyward', x: 11260, y: 1960, giver: 'treasurehunter',
    objective: 'Dig up 2 chests in the Skyward Sea.', hint: 'Rook reads falling things the way Maren reads books.',
    reward: { motes: 5, pearls: 40, item: 'crystal', affinity: 3 } },
];

export const QUEST_BY_ID = Object.fromEntries(QUEST_DEFS.map((q) => [q.id, q]));
export function questDef(id) { return QUEST_BY_ID[id] || null; }

// Sanity at load: the five legacy ids must still match world.js goals, so a
// future world expansion that renames them fails loudly in validation
// instead of silently desyncing main.js.
export const LEGACY_QUEST_IDS = ['escort', 'rings', 'pearls', 'stones', 'shark'];
// The twelve side quests world.js itself defines; they start accepted.
export const WORLD_QUEST_IDS = ['escort', 'rings', 'pearls', 'stones', 'shark',
  'fishing', 'treasure', 'guardian', 'photo', 'forge-gather', 'courier', 'sky-rings'];

// ---------------------------------------------------------------------------
// Twenty souls of the drowned world: the twelve world.js places in the
// water, plus eight more defined here with home coordinates so the world
// can drop them in without inventing dialogue. Each carries a
// small dialogue tree: rotating lines, two askable topics, a warmer line
// for friends and a confiding line for kin, a favourite gift, and the
// commissions they hand out (quest ids whose giver is this NPC).
// Affinity tiers: stranger 0–4 · acquaintance 5–11 · friend 12–24 · kin 25+.
// ---------------------------------------------------------------------------
export const AFFINITY_TIERS = [
  { id: 'stranger', min: 0, label: 'Stranger' },
  { id: 'acquaintance', min: 5, label: 'Acquaintance' },
  { id: 'friend', min: 12, label: 'Friend' },
  { id: 'kin', min: 25, label: 'Kin of the Choir' },
];
export function affinityTier(points = 0) {
  let tier = AFFINITY_TIERS[0];
  for (const t of AFFINITY_TIERS) if (points >= t.min) tier = t;
  return tier;
}

export const NPC_DEFS = [
  { id: 'librarian', name: 'Maren, the Librarian', title: 'Keeper of the Sunken Library', region: 'shallows', x: 1340, y: 1520, hue: 46, likes: 'tide-shell',
    lines: ['Every drowned book still hums its first page.',
      'Sing the stones in the order the chart remembers.',
      'Boro the turtle naps by my shelves — he loves company.'],
    friendLine: 'You shelve yourself under "favourites" now, diver.',
    kinLine: 'The last page of the last book is blank. I think it is yours to write.',
    topics: [
      { id: 'flood', label: 'Ask about the flood', line: 'The sea did not take the kingdom in anger. It took it in its sleep, the way the leviathans took their songs.' },
      { id: 'chart', label: 'Ask about the chart', line: 'Wren draws what is. I keep what was. Between us, the world is almost honest.' },
    ] },
  { id: 'smith', name: 'Karg, Forge-Smith', title: 'Master of the Obsidian Forge', region: 'abyss', x: 4460, y: 1560, hue: 24, likes: 'emberglass',
    lines: ['The forge never cooled. Neither did I.',
      'Cinderjaw stole my best hammer. Sing him awake and ask.',
      'Mind the vents — they erupt when the deep breathes.'],
    friendLine: 'You bring good glass and better gossip. Sit. Mind the sparks.',
    kinLine: 'I forged a second key to the heart-fire. It has your name on the teeth.',
    topics: [
      { id: 'forge', label: 'Ask about the forge', line: 'Obsidian, emberglass, patience. Everything else is showing off.' },
      { id: 'cinderjaw', label: 'Ask about Cinderjaw', line: 'He is not a thief. He is a collector with no pockets.' },
    ] },
  { id: 'keeper', name: 'Siv, Lighthouse Keeper', title: 'Keeper of the Last Light', region: 'frozen', x: 7580, y: 1340, hue: 205, likes: 'icebloom',
    lines: ['I keep the light for ships that sank a century ago.',
      'Only Nila\'s tusk breaks the ice gates, diver.',
      'Aurora sleeps under the Crown. Her song is five notes long.'],
    friendLine: 'The beam swings your way a little longer these nights. My doing.',
    kinLine: 'When the choir is whole, I will finally let the lamp rest. Stay for that dawn.',
    topics: [
      { id: 'light', label: 'Ask about the light', line: 'A lighthouse is a promise you keep in public. I have kept it for a hundred years.' },
      { id: 'aurora', label: 'Ask about Aurora', line: 'She dreams in green fire. Wake her gently; she startles beautifully.' },
    ] },
  { id: 'calf', name: 'Pip, the Turtle Calf', title: 'Smallest citizen of the shallows', region: 'shallows', x: 1660, y: 1420, hue: 150, likes: 'fish-scale',
    lines: ['I lost Mama somewhere past the Pearl Gate…',
      'Swim slow and I will follow your light!'],
    friendLine: 'Mama says you are family now. She said it with her whole shell.',
    kinLine: 'When I am big like Boro, I will carry YOU. That is a promise with flippers.',
    topics: [
      { id: 'mama', label: 'Ask about Mama', line: 'She sings through the coral so I can hear her anywhere. Almost anywhere.' },
      { id: 'gate', label: 'Ask about the Pearl Gate', line: 'The rings look like bubbles that decided to stay.' },
    ] },
  { id: 'fisher', name: 'Odessa, the Pearl Fisher', title: 'Diver of the lost pearls', region: 'shallows', x: 2520, y: 1100, hue: 322, likes: 'song-pearl',
    lines: ['Twenty pearls went down with the kingdom. I count them in my sleep.',
      'Fish bite for the patient and the lucky. Be both.',
      'The golden koi is real. I have seen its shadow twice.'],
    friendLine: 'My best fishing hole has two seats now. One is yours.',
    kinLine: 'If the koi ever chooses anyone, diver, it will be you. I have already told it so.',
    topics: [
      { id: 'pearls', label: 'Ask about the pearls', line: 'Each one held a song the kingdom could not bear to lose. Listen before you spend.' },
      { id: 'koi', label: 'Ask about the golden koi', line: 'It rises under the Pearl Gate when the water forgets to be afraid.' },
    ] },

  { id: 'shepherd', name: 'Lio, the Jelly Shepherd', title: 'Shepherd of the Moon Jelly Bloom', region: 'shallows', x: 3080, y: 900, hue: 276, likes: 'jelly-silk',
    lines: ['Moon jellies follow a soft DO the way lambs follow a bell.',
      'Count them at dusk. There are always more than you counted.',
      'Lunaria dreams above us; the bloom is her night-light.'],
    friendLine: 'The jellies lean toward you now. That is jelly for "trusted".',
    kinLine: 'Take a thread of their silk. Wherever you swim, the bloom will know.',
    topics: [
      { id: 'jellies', label: 'Ask about the jellies', line: 'They sting strangers and braid themselves for friends. Choose accordingly.' },
      { id: 'lunaria', label: 'Ask about Lunaria', line: 'The Moon Mother hums in her sleep and the whole bloom glows in time.' },
    ] },
  { id: 'ventwarden', name: 'Branka, the Vent Warden', title: 'Warden of the Ember Chimneys', region: 'abyss', x: 3740, y: 1820, hue: 12, likes: 'obsidian',
    lines: ['The vents breathe out. You breathe in. Keep the rhythm.',
      'Sharks patrol where the water is warm and the diver is careless.',
      'An emberling lost its hearth again. They always do.'],
    friendLine: 'You read the chimneys like weather now. I taught you that. Mostly.',
    kinLine: 'The deep road is yours, warden-in-all-but-name. Walk it loud.',
    topics: [
      { id: 'vents', label: 'Ask about the vents', line: 'Black smokers, white smokers, and one that only sighs. Mind the sighing one.' },
      { id: 'sharks', label: 'Ask about the sharks', line: 'Sing, do not flee. A song says "I belong here". Fleeing says "lunch".' },
    ] },
  { id: 'herald', name: 'Sef, Herald of Coral', title: 'Voice of Queen Regalia', region: 'abyss', x: 5080, y: 1400, hue: 276, likes: 'crystal',
    lines: ['Her Majesty dreams, and the court holds its breath in coral.',
      'A choir bell, properly cast, would please the throne.',
      'Announce yourself to giants. Manners scale.'],
    friendLine: 'The court has a name for you now. It is a compliment. Probably.',
    kinLine: 'When Regalia wakes, I shall announce you first. Before the tide, even.',
    topics: [
      { id: 'regalia', label: 'Ask about Regalia', line: 'Queen of Coral, four notes deep. Her court grew around her sleeping throne.' },
      { id: 'bell', label: 'Ask about the choir bell', line: 'Song-pearl and crystal, cast at the Obsidian Forge. A voice for the voiceless road.' },
    ] },

  { id: 'watcher', name: 'Sanna, the Aurora Watcher', title: 'Watcher of the Crown of Ice', region: 'frozen', x: 8960, y: 1100, hue: 195, likes: 'icebloom',
    lines: ['The aurora is the sky remembering it can sing.',
      'Iceblooms open when the green fire brightens. Watch with me.',
      'Aurora the serpent sleeps below. The sky above is her rehearsal.'],
    friendLine: 'Tonight\'s aurora has your colours in it. I checked twice.',
    kinLine: 'When the Crown is photographed under full fire, the codex will keep us both.',
    topics: [
      { id: 'aurora', label: 'Ask about the aurora', line: 'Five notes of light, if you know how to look. Aurora taught the sky.' },
      { id: 'crown', label: 'Ask about the Crown', line: 'Ice grown into a coronet for a serpent queen. She has not worn it yet.' },
    ] },
  { id: 'groom', name: 'Hana, the Mount-Groom', title: 'Groom of Aria, Boro and Nila', region: 'shallows', x: 1420, y: 1380, hue: 150, likes: 'kelp-fibre',
    lines: ['Aria likes her spots brushed. Boro likes an audience. Nila likes speed.',
      'The Pearl Gate rings are brushed and ready. Race them kindly.',
      'A mount chooses you every single ride. Remember that.'],
    friendLine: 'They come when YOU call now, not just when I whistle. Traitors. Beloved traitors.',
    kinLine: 'I have braided your colours into all three manes. The sea will know whose you are.',
    topics: [
      { id: 'mounts', label: 'Ask about the mounts', line: 'Manta for grace, turtle for breath, narwhal for breaking the world open.' },
      { id: 'race', label: 'Ask about the rings', line: 'Ten rings, one clock, no shortcuts. Aria insists on the honest line.' },
    ] },
  { id: 'bard', name: 'Cassian, the Wandering Bard', title: 'Chronicler of the Three-Seas Circuit', region: 'abyss', x: 5240, y: 1280, hue: 46, likes: 'song-pearl',
    lines: ['I collect endings. Yours is shaping up beautifully.',
      'Win all three slaloms and I shall write the circuit song.',
      'The golden koi deserves a ballad. Catch it and I shall owe you one.'],
    friendLine: 'Verse two is about you now. Verse one was also about you. Fine.',
    kinLine: 'When the choir wakes, stand where I can see you. History needs a face.',
    topics: [
      { id: 'song', label: 'Ask about the circuit song', line: 'Three seas, twelve rings, one diver who would not slow down. Catchy, no?' },
      { id: 'koi', label: 'Ask about the koi ballad', line: 'It begins: "Beneath the gate of pearl, a small sun learned to swim…"' },
    ] },
  { id: 'treasurehunter', name: 'Rook, the Treasure Hunter', title: 'Reader of rude clues', region: 'abyss', x: 4800, y: 1900, hue: 24, likes: 'emberglass',
    lines: ['Six chests, three seas, and one hoard that outshines them all.',
      'My clues are rude because politeness never buried anything.',
      'Dig where the sand changes its story.'],
    friendLine: 'I marked a seventh chest on your chart. Do not tell Marrow. Or do. He loves secrets.',
    kinLine: 'Partners, then. Half the glory, all of the digging. I am generous like that.',
    topics: [
      { id: 'chests', label: 'Ask about the chests', line: 'Coral, trench, ice — the kingdom hid its heart in three pockets.' },
      { id: 'hoard', label: 'Ask about the hoard', line: 'Under the Bright Above, where even the dark keeps its distance.' },
    ] },
  { id: 'mama', name: 'Mama Turtle', title: 'Waiting east of the Pearl Gate', region: 'shallows', x: 2760, y: 1180, hue: 150, likes: 'kelp-fibre',
    lines: ['Have you seen my Pip? He chases every shiny thing.',
      'Bring him east of the gate and I will sing you a lullaby.',
      'The shallows are kind, singer. The sky, kinder still.'],
    friendLine: 'Pip tells the story every night now. You grow braver in every telling.',
    kinLine: 'Shell to shell, diver: you are one of mine. The gate will always open for you.',
    topics: [
      { id: 'pip', label: 'Ask about Pip', line: 'He follows light and forgets the way home. Every mother knows that song.' },
      { id: 'lullaby', label: 'Ask about the lullaby', line: 'Three notes, slow as tide. Boro learned it from me, though he pretends otherwise.' },
    ] },
  { id: 'wren', name: 'Wren, the Chart-Maker', title: 'Draws maps of places that move', region: 'shallows', x: 3080, y: 860, hue: 322, likes: 'chart-fragment',
    lines: ['I chart the jelly bloom every spring. It drifts, you know.',
      'Six great sights deserve a photograph. I marked them all.',
      'Past the Bright Above my ink turns gold. Nobody believes me.'],
    friendLine: 'I inked a small star where you usually surface. Do not tell the others.',
    kinLine: 'The new chart carries your name in the margin, where the sea-serpents used to go.',
    topics: [
      { id: 'chart', label: 'Ask about the chart', line: 'Twenty-four landmarks, ten giants, four seas, one road of light. It wants to exist.' },
      { id: 'rings', label: 'Ask about the rings', line: 'Ten over the shallows, eight along the isles. Thread them honestly; the chart can tell.' },
    ] },
  { id: 'captain-vane', name: 'Captain Vane, the Drowned', title: 'Captain of the war galleon, retired by sinking', region: 'abyss', x: 4820, y: 1680, hue: 24, likes: 'obsidian',
    lines: ['I buried six caches and told no living soul. You look dead enough.',
      'Sharks guard my wreck. Sing them off, there is a good singer.',
      'My cannons were loaded with songs, not shot. Aimed at the sky.'],
    friendLine: 'Crew, then. Mind you salute the Titan when we pass. He outranks us both.',
    kinLine: 'When the choir is whole, I shall fire every cannon at the dawn. Stand where I can see you.',
    topics: [
      { id: 'caches', label: 'Ask about the caches', line: 'Cathedral steps to the Sunken City, six pockets of a drowned kingdom. Dig kindly.' },
      { id: 'galleon', label: 'Ask about the galleon', line: 'She went down singing. It is the only honest way for a ship to go.' },
    ] },
  { id: 'ivo', name: 'Ivo, the Brine Diver', title: 'Salvages the leviathan graveyard', region: 'abyss', x: 5620, y: 1780, hue: 170, likes: 'tide-shell',
    lines: ['Every rib here was a singer once. Mind your manners.',
      'The Titan dreams the trench deeper. We just live in it.',
      'Found a glass squid in the city dark. Named her Lumen.'],
    friendLine: 'The old ones do not mind you. From them, that is applause.',
    kinLine: 'I saved you a quiet rib for your own story, a century from now. No rush.',
    topics: [
      { id: 'graveyard', label: 'Ask about the graveyard', line: 'Leviathans finish their songs here. The garden grows from the last note.' },
      { id: 'lumen', label: 'Ask about Lumen', line: 'Glass squid, lantern heart. She lights the Sunken City for anyone gentle.' },
    ] },
  { id: 'noor', name: 'Noor, Aurora Astronomer', title: 'Charts songs like stars', region: 'frozen', x: 7240, y: 980, hue: 160, likes: 'crystal',
    lines: ['Aurora\'s song is five notes. The dawn one is six. I counted.',
      'From my dome the isles look close enough to touch.',
      'Zephyra the sky-koi leaps at dusk. Bring a fast mount.'],
    friendLine: 'I named a small aurora after you. It appears when you surface. Coincidence, surely.',
    kinLine: 'When Solenne wakes, stand in my dome. We shall count the dawn together.',
    topics: [
      { id: 'songs', label: 'Ask about the songs', line: 'Three notes to six, shallows to dawn. The choir is a staircase, diver.' },
      { id: 'zephyra', label: 'Ask about Zephyra', line: 'A sky-koi the size of a weather front, leaping between isles at dusk.' },
    ] },
  { id: 'bryn', name: 'Bryn, the Ice Fisher', title: 'Fishes through the crystal trench', region: 'frozen', x: 8280, y: 1640, hue: 265, likes: 'fish-scale',
    lines: ['Eight fish in this sea sing back. I have heard six.',
      'The cloud eel only bites above the surface. Mad, that one.',
      'Sora the flying fish stole my hat. Twice. She is fast, mind.'],
    friendLine: 'Your fishing hole is the one with the good view. I keep it drilled for you.',
    kinLine: 'Family fishes first and boasts later. You are family. Boast anyway.',
    topics: [
      { id: 'fish', label: 'Ask about the singing fish', line: 'Glass minnow to cloud eel, eight voices. Catalogue them and the sea is yours.' },
      { id: 'ice', label: 'Ask about the ice', line: 'Aurora ice remembers every winter. Some winters it remembers kindly.' },
    ] },
  { id: 'vey-warden', name: 'The Warden of Vey', title: 'A statue that stayed on duty', region: 'skyward', x: 11260, y: 1820, hue: 199, likes: 'crystal',
    lines: ['Vey fell from the sky, but its lamps remember the way up.',
      'Lumen carries the old light. Ride her gently, singer.',
      'Solenne sleeps at the Dawnspire. Six notes, no fewer.'],
    friendLine: 'A thousand years I have stood. You are the first to make it feel brief.',
    kinLine: 'When the city rises in song, I shall finally step down. Walk with me then.',
    topics: [
      { id: 'vey', label: 'Ask about Vey', line: 'It fell from the isles a thousand years ago. Its lamps still burn, out of habit and hope.' },
      { id: 'solenne', label: 'Ask about Solenne', line: 'The Dawn Leviathan, six notes deep, coiled around the last tower of the sky.' },
    ] },
  { id: 'alba', name: 'Captain Alba, Harbor Master', title: 'Stamps passports for the wind', region: 'skyward', x: 11840, y: 700, hue: 46, likes: 'song-pearl',
    lines: ['Welcome to the Cloud Harbor! Mind the wind curtains.',
      'Sora surges through them. Everyone else swims underneath.',
      'Four letters wait for a courier with strong fins.'],
    friendLine: 'Your passport has a gold stamp now. The wind salutes you personally.',
    kinLine: 'When the choir comes home to the Dawnspire, the harbor flies your colours first.',
    topics: [
      { id: 'harbor', label: 'Ask about the harbor', line: 'Airships dock here; I stamp passports for the wind and letters for the deep.' },
      { id: 'nests', label: 'Ask about the sky nests', line: 'Storm sharks circle the nesting isles. Sing them off and the sky stays kind.' },
    ] },
];

export const NPC_BY_ID = Object.fromEntries(NPC_DEFS.map((n) => [n.id, n]));
export function npcDef(id) { return NPC_BY_ID[id] || null; }
export function questsGivenBy(npcId) { return QUEST_DEFS.filter((q) => q.giver === npcId); }

// ---------------------------------------------------------------------------
// Quest state. Round-3 fields keep their names (progress, done,
// raceStartedAt, raceBest, calfFollowing, calfHome); round 4 adds the
// ledger around them: accepted/claimed flags, affinity per NPC, inventory,
// pearl purse and bonus motes from rewards, dialogue stage per NPC, and
// lifetime counters the achievements read.
// ---------------------------------------------------------------------------
export function makeQuestState() {
  const progress = {}, done = {}, accepted = {}, claimed = {};
  for (const q of QUEST_DEFS) {
    progress[q.id] = 0; done[q.id] = false;
    accepted[q.id] = WORLD_QUEST_IDS.includes(q.id); claimed[q.id] = false;
  }
  return {
    progress, done, accepted, claimed,
    raceStartedAt: null,
    raceBest: null,
    calfFollowing: false,
    calfHome: false,
    affinity: {},          // npcId -> points
    npcStage: {},          // npcId -> rotating line index
    inventory: {},         // itemId -> count
    pearlPurse: 0,         // pearls paid out by quest rewards / shop change
    bonusMotes: 0,         // lumen motes paid out by quest rewards
    counters: { fish: 0, legendaryFish: 0, treasure: 0, photos: 0, crafts: 0,
      gifts: 0, talks: 0, defenseWaves: 0, purchases: 0 },
    fishLog: {},           // speciesId -> caught count
    photoLog: {},          // subjectId -> true
    dugSpots: {},          // treasureSpotId -> true
  };
}

// Backfill any missing field so partial state (screenshot staging replaces
// progress/done wholesale; old saves predate round 4) never crashes a read.
export function ensureQuestState(qs) {
  if (!qs || typeof qs !== 'object') return makeQuestState();
  const fresh = makeQuestState();
  for (const key of Object.keys(fresh)) {
    if (qs[key] === undefined) qs[key] = fresh[key];
  }
  for (const q of QUEST_DEFS) {
    if (qs.progress[q.id] === undefined) qs.progress[q.id] = 0;
    if (qs.done[q.id] === undefined) qs.done[q.id] = false;
    if (qs.accepted[q.id] === undefined) qs.accepted[q.id] = WORLD_QUEST_IDS.includes(q.id);
    if (qs.claimed[q.id] === undefined) qs.claimed[q.id] = qs.done[q.id];
  }
  for (const key of Object.keys(fresh.counters)) {
    if (qs.counters[key] === undefined) qs.counters[key] = 0;
  }
  return qs;
}

function requirementsMet(qs, def) {
  return (def.requires || []).every((id) => qs.done[id]);
}

// Quests the diver may take right now: not done, not yet accepted, and
// every chain prerequisite finished. Legacy quests start accepted.
export function availableQuests(qs) {
  ensureQuestState(qs);
  return QUEST_DEFS.filter((q) => !qs.done[q.id] && !qs.accepted[q.id] && requirementsMet(qs, q));
}

export function acceptQuest(qs, id) {
  ensureQuestState(qs);
  const def = questDef(id);
  if (!def || qs.done[id] || qs.accepted[id] || !requirementsMet(qs, def)) return null;
  qs.accepted[id] = true;
  return `✦ New quest: ${def.name} — ${def.objective}`;
}

function grantReward(qs, def) {
  const r = def.reward || {};
  if (r.motes) qs.bonusMotes += r.motes;
  if (r.pearls) qs.pearlPurse += r.pearls;
  if (r.item) qs.inventory[r.item] = (qs.inventory[r.item] || 0) + 1;
  if (r.affinity && def.giver) {
    qs.affinity[def.giver] = (qs.affinity[def.giver] || 0) + r.affinity;
  }
  qs.claimed[def.id] = true;
  const parts = [];
  if (r.motes) parts.push(`+${r.motes} motes`);
  if (r.pearls) parts.push(`+${r.pearls} pearls`);
  if (r.item && ITEMS[r.item]) parts.push(ITEMS[r.item].name);
  return parts.join(' · ');
}

// Detailed bump: progress, completion, one-time reward, chain unlocks.
// bumpQuest() below keeps the round-3 contract (banner string or null).
export function bumpQuestDetailed(qs, id, amount = 1) {
  ensureQuestState(qs);
  const def = questDef(id);
  if (!def || qs.done[id]) return { banner: null, def, completed: false, rewardText: '', unlocked: [] };
  if (amount > 0) qs.accepted[id] = true; // touching a quest point accepts it
  qs.progress[id] = Math.max(0, (qs.progress[id] || 0) + amount);
  if (qs.progress[id] < def.goal) {
    return { banner: null, def, completed: false, rewardText: '', unlocked: [] };
  }
  qs.done[id] = true;
  const rewardText = qs.claimed[id] ? '' : grantReward(qs, def);
  const unlocked = QUEST_DEFS
    .filter((q) => (q.requires || []).includes(id) && requirementsMet(qs, q) && !qs.done[q.id])
    .map((q) => q.id);
  return {
    banner: `✦ Side quest complete: ${def.name} ✦`,
    def, completed: true, rewardText, unlocked,
  };
}

// Returns a banner message when a side quest completes, else null.
export function bumpQuest(qs, id, amount = 1) {
  return bumpQuestDetailed(qs, id, amount).banner;
}

// Ledger lines for the HUD. By default: the five legacy quests plus any
// quest the diver has accepted, started or finished — so the on-screen
// panel stays readable while the full 55 live in the codex (opts.all).
export function questLines(qs, opts = {}) {
  ensureQuestState(qs);
  return QUEST_DEFS
    .filter((q) => opts.all || LEGACY_QUEST_IDS.includes(q.id)
      || qs.accepted[q.id] || qs.done[q.id] || (qs.progress[q.id] || 0) > 0)
    .filter((q) => !opts.region || q.region === opts.region)
    .filter((q) => !opts.kind || q.kind === opts.kind)
    .slice(0, opts.limit || (opts.all ? Infinity : 14))
    .map((q) => ({
      id: q.id, name: q.name, kind: q.kind, region: q.region,
      objective: q.objective, hint: q.hint, giver: q.giver,
      progress: Math.min(qs.progress[q.id] || 0, q.goal),
      goal: q.goal, done: !!qs.done[q.id], accepted: !!qs.accepted[q.id],
      available: !qs.done[q.id] && !qs.accepted[q.id] && requirementsMet(qs, q),
      reward: q.reward,
    }));
}

export function questSummary(qs) {
  ensureQuestState(qs);
  const byKind = {}, byRegion = {};
  for (const q of QUEST_DEFS) {
    byKind[q.kind] = byKind[q.kind] || { total: 0, done: 0 };
    byRegion[q.region] = byRegion[q.region] || { total: 0, done: 0 };
    byKind[q.kind].total++; byRegion[q.region].total++;
    if (qs.done[q.id]) { byKind[q.kind].done++; byRegion[q.region].done++; }
  }
  return {
    total: QUEST_DEFS.length,
    done: QUEST_DEFS.filter((q) => qs.done[q.id]).length,
    accepted: QUEST_DEFS.filter((q) => qs.accepted[q.id] && !qs.done[q.id]).length,
    available: availableQuests(qs).length,
    kinds: Object.keys(QUEST_KINDS).length,
    byKind, byRegion,
  };
}

// ---------------------------------------------------------------------------
// Talking, gifts and commissions. talkToNpc cycles an NPC's lines, answers
// a chosen topic, warms up with affinity, and surfaces the next commission
// they can offer (or the one already in progress). Each talk is +1 affinity
// (topics +2); a favourite gift is +6, any other gift +2.
// ---------------------------------------------------------------------------
export function npcQuestStatus(qs, npcId) {
  ensureQuestState(qs);
  const mine = questsGivenBy(npcId);
  return {
    offer: mine.find((q) => !qs.done[q.id] && !qs.accepted[q.id] && requirementsMet(qs, q)) || null,
    active: mine.find((q) => qs.accepted[q.id] && !qs.done[q.id]) || null,
    doneCount: mine.filter((q) => qs.done[q.id]).length,
    total: mine.length,
  };
}

export function talkToNpc(qs, npcId, opts = {}) {
  ensureQuestState(qs);
  const npc = npcDef(npcId);
  if (!npc) return null;
  const before = qs.affinity[npcId] || 0;
  let line, topic = null;
  if (opts.topic) {
    topic = npc.topics.find((t) => t.id === opts.topic) || null;
    line = topic ? topic.line : npc.lines[0];
    qs.affinity[npcId] = before + (topic ? 2 : 1);
  } else {
    const stage = qs.npcStage[npcId] || 0;
    qs.npcStage[npcId] = stage + 1;
    const tier = affinityTier(before).id;
    // Every fourth chat, a friend or kin says the warmer thing instead.
    if (stage > 0 && stage % 4 === 3 && tier === 'kin') line = npc.kinLine;
    else if (stage > 0 && stage % 4 === 3 && tier === 'friend') line = npc.friendLine;
    else line = npc.lines[stage % npc.lines.length];
    qs.affinity[npcId] = before + 1;
  }
  qs.counters.talks++;
  const status = npcQuestStatus(qs, npcId);
  return {
    npcId, name: npc.name, title: npc.title, line,
    topic: topic ? topic.id : null,
    topics: npc.topics.map((t) => ({ id: t.id, label: t.label })),
    affinity: qs.affinity[npcId],
    tier: affinityTier(qs.affinity[npcId]),
    tierUp: affinityTier(before).id !== affinityTier(qs.affinity[npcId]).id,
    questOffer: status.offer ? { id: status.offer.id, name: status.offer.name, objective: status.offer.objective } : null,
    questActive: status.active ? { id: status.active.id, name: status.active.name,
      progress: qs.progress[status.active.id] || 0, goal: status.active.goal } : null,
  };
}

export function giveGift(qs, npcId, itemId) {
  ensureQuestState(qs);
  const npc = npcDef(npcId);
  if (!npc || !ITEMS[itemId] || !(qs.inventory[itemId] > 0)) return null;
  qs.inventory[itemId]--;
  const favourite = npc.likes === itemId;
  const gain = favourite ? 6 : 2;
  qs.affinity[npcId] = (qs.affinity[npcId] || 0) + gain;
  qs.counters.gifts++;
  return {
    npcId, itemId, favourite, gain,
    affinity: qs.affinity[npcId], tier: affinityTier(qs.affinity[npcId]),
    line: favourite
      ? `${npc.name.split(',')[0]} lights up: "You remembered. Nobody remembers."`
      : `${npc.name.split(',')[0]} accepts the ${ITEMS[itemId].name} with a nod.`,
  };
}

export function totalAffinity(qs) {
  ensureQuestState(qs);
  return Object.values(qs.affinity).reduce((a, b) => a + b, 0);
}

// ---------------------------------------------------------------------------
// The pearl shop (Odessa's stall at the Pearl Gate) and the Obsidian Forge
// recipe book (Karg's bench). Prices are in pearls and/or motes; recipes
// consume materials from the inventory. Both return a receipt or a reason.
// ---------------------------------------------------------------------------
export const SHOP_ITEMS = [
  { id: 'shop-lantern', item: 'brass-lantern', price: { pearls: 30 }, seller: 'fisher', blurb: 'A wider, warmer circle of light.' },
  { id: 'shop-cloak', item: 'tide-cloak', price: { pearls: 36 }, seller: 'shepherd', blurb: 'Jelly silk; sharks mistake you for weather.' },
  { id: 'shop-lure', item: 'pearl-lure', price: { pearls: 14 }, seller: 'fisher', blurb: 'Fish cannot resist a small, shining moon.' },
  { id: 'shop-lens', item: 'crystal-lens', price: { pearls: 28 }, seller: 'wren', blurb: 'Photos come back with the aurora still in them.' },
  { id: 'shop-boots', item: 'ember-boots', price: { pearls: 26 }, seller: 'ventwarden', blurb: 'Walk the vent fields without a wince.' },
  { id: 'shop-charm', item: 'frost-charm', price: { pearls: 26 }, seller: 'bryn', blurb: 'The cold politely keeps its distance.' },
  { id: 'shop-bell', item: 'choir-bell', price: { pearls: 60, motes: 4 }, seller: 'herald', blurb: 'One ring, and every mount hears you.' },
  { id: 'shop-shell', item: 'tide-shell', price: { pearls: 3 }, seller: 'librarian', blurb: 'For steps, shelves, or a librarian\'s heart.' },
  { id: 'shop-emberglass', item: 'emberglass', price: { pearls: 6 }, seller: 'smith', blurb: 'Vent-sand fused by a thousand eruptions.' },
  { id: 'shop-icebloom', item: 'icebloom', price: { pearls: 7 }, seller: 'watcher', blurb: 'A flower that only opens under aurora light.' },
  { id: 'shop-crystal', item: 'crystal', price: { pearls: 9 }, seller: 'treasurehunter', blurb: 'It hums a half-note below hearing.' },
  { id: 'shop-songpearl', item: 'song-pearl', price: { pearls: 45 }, seller: 'bard', blurb: 'Hold it to your ear: a leviathan, far away.' },
];

export function buyItem(qs, shopId, wallet = {}) {
  ensureQuestState(qs);
  const stock = SHOP_ITEMS.find((s) => s.id === shopId);
  if (!stock) return { ok: false, reason: 'No such stock.' };
  // Wallet defaults to the quest ledger itself (pearl purse + bonus motes).
  const pearls = wallet.pearls !== undefined ? wallet.pearls : qs.pearlPurse;
  const motes = wallet.motes !== undefined ? wallet.motes : qs.bonusMotes;
  if (pearls < (stock.price.pearls || 0) || motes < (stock.price.motes || 0)) {
    return { ok: false, reason: `Not enough ${pearls < (stock.price.pearls || 0) ? 'pearls' : 'motes'} for the ${ITEMS[stock.item].name}.` };
  }
  if (wallet.pearls !== undefined) wallet.pearls -= stock.price.pearls || 0;
  else qs.pearlPurse -= stock.price.pearls || 0;
  if (wallet.motes !== undefined) wallet.motes -= stock.price.motes || 0;
  else qs.bonusMotes -= stock.price.motes || 0;
  qs.inventory[stock.item] = (qs.inventory[stock.item] || 0) + 1;
  qs.counters.purchases++;
  return { ok: true, item: stock.item, name: ITEMS[stock.item].name, price: stock.price,
    message: `✦ Bought the ${ITEMS[stock.item].name} ✦` };
}

export const FORGE_RECIPES = [
  { id: 'recipe-lantern', name: 'Brass Lantern', output: 'brass-lantern', inputs: { emberglass: 2, crystal: 1 }, station: 'forge',
    desc: 'Emberglass for the heart, crystal for the eye.' },
  { id: 'recipe-cloak', name: 'Tide Cloak', output: 'tide-cloak', inputs: { 'jelly-silk': 3, 'kelp-fibre': 2 }, station: 'forge',
    desc: 'Woven cool as moonlight; sharks read it as weather.' },
  { id: 'recipe-lure', name: 'Pearl Lure', output: 'pearl-lure', inputs: { pearl: 1, 'fish-scale': 2 }, station: 'forge',
    desc: 'A small shining moon on a honest hook.' },
  { id: 'recipe-lens', name: 'Crystal Lens', output: 'crystal-lens', inputs: { crystal: 2, obsidian: 1 }, station: 'forge',
    desc: 'Ground until the aurora agrees to stay in the frame.' },
  { id: 'recipe-boots', name: 'Ember Boots', output: 'ember-boots', inputs: { obsidian: 2, emberglass: 1 }, station: 'forge',
    desc: 'Vent-proof soles, forge-tested by Karg himself.' },
  { id: 'recipe-charm', name: 'Frost Charm', output: 'frost-charm', inputs: { icebloom: 2, crystal: 1 }, station: 'forge',
    desc: 'The cold keeps a polite distance from its wearer.' },
  { id: 'recipe-bell', name: 'Choir Bell', output: 'choir-bell', inputs: { 'song-pearl': 1, crystal: 2, obsidian: 1 }, station: 'forge',
    desc: 'One ring, and every mount in four seas hears you.' },
  { id: 'recipe-songpearl', name: 'Song Pearl', output: 'song-pearl', inputs: { pearl: 3, 'jelly-silk': 1 }, station: 'forge',
    desc: 'Three pearls taught to remember one song.' },
  { id: 'recipe-chart', name: 'Restored Chart', output: 'chart-fragment', inputs: { 'chart-fragment': 2, 'kelp-fibre': 1 }, station: 'forge',
    desc: 'Two fragments and fibre make a coastline again.' },
  { id: 'recipe-feast', name: 'Feast Bundle', output: 'feast-bundle', inputs: { 'fish-scale': 2, icebloom: 1 }, station: 'forge',
    desc: 'Smoked fish, icebloom tea, and a song for dessert.' },
];

export function craftItem(qs, recipeId) {
  ensureQuestState(qs);
  const recipe = FORGE_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, reason: 'Karg does not know that recipe.' };
  for (const [item, need] of Object.entries(recipe.inputs)) {
    if ((qs.inventory[item] || 0) < need) {
      return { ok: false, reason: `Needs ${need}× ${ITEMS[item] ? ITEMS[item].name : item}.` };
    }
  }
  for (const [item, need] of Object.entries(recipe.inputs)) qs.inventory[item] -= need;
  qs.inventory[recipe.output] = (qs.inventory[recipe.output] || 0) + 1;
  qs.counters.crafts++;
  // Forge commissions advance with every piece that leaves the bench.
  const banners = [bumpQuest(qs, 'forge-tools')];
  if (recipe.output === 'brass-lantern') banners.push(bumpQuest(qs, 'forge-lantern'));
  if (recipe.output === 'choir-bell') banners.push(bumpQuest(qs, 'forge-bell'));
  return { ok: true, output: recipe.output, name: recipe.name, banners: banners.filter(Boolean),
    message: `⚒ Karg lifts the ${recipe.name} from the coals ⚒` };
}

// ---------------------------------------------------------------------------
// Fishing, treasure, photography, defence: the playable tables behind the
// new quest kinds. All rolls take an injectable rng (world.makeRng) so
// tests and screenshot staging stay deterministic.
// ---------------------------------------------------------------------------
export const FISH_SPECIES = [
  { id: 'sun-minnow', name: 'Sun Minnow', region: 'shallows', rarity: 'common', value: 2, lore: 'A spark with fins; the shallows are full of almost-light.' },
  { id: 'coral-darter', name: 'Coral Darter', region: 'shallows', rarity: 'common', value: 3, lore: 'It darts between coral towers like a rumour.' },
  { id: 'pearl-perch', name: 'Pearl Perch', region: 'shallows', rarity: 'uncommon', value: 6, lore: 'Its scales are nacre; Odessa swears it dreams in pearl.' },
  { id: 'golden-koi', name: 'Golden Koi', region: 'shallows', rarity: 'legendary', value: 100, lore: 'A small sun that learned to swim. It chooses its diver.' },
  { id: 'ember-fish', name: 'Ember Fish', region: 'abyss', rarity: 'common', value: 4, lore: 'Warm to the touch, lit from inside like a coal with opinions.' },
  { id: 'smoke-eel', name: 'Smoke Eel', region: 'abyss', rarity: 'uncommon', value: 8, lore: 'It pours through the chimneys and is gone before the smoke clears.' },
  { id: 'lantern-pike', name: 'Lantern Pike', region: 'abyss', rarity: 'rare', value: 15, lore: 'It carries its own light and resents sharing it.' },
  { id: 'titan-carp', name: 'Titan Carp', region: 'abyss', rarity: 'rare', value: 18, lore: 'Old as the trench road; it has heard the Titan breathe.' },
  { id: 'ice-smelt', name: 'Ice Smelt', region: 'frozen', rarity: 'common', value: 4, lore: 'Clear as window ice, quick as a held breath let go.' },
  { id: 'aurora-trout', name: 'Aurora Trout', region: 'frozen', rarity: 'uncommon', value: 9, lore: 'Green fire runs down its flank when the sky is singing.' },
  { id: 'crystal-sturgeon', name: 'Crystal Sturgeon', region: 'frozen', rarity: 'rare', value: 20, lore: 'Armoured in trench crystal; Pell calls it the landlord.' },
  { id: 'sky-koi-fry', name: 'Sky Koi Fry', region: 'skyward', rarity: 'rare', value: 24, lore: 'Zephyra\'s children, leaping at dusk between the isles.' },
  { id: 'cloud-eel', name: 'Cloud Eel', region: 'skyward', rarity: 'legendary', value: 90, lore: 'It only bites above the surface. Mad, that one — Bryn, probably.' },
  { id: 'dawn-perch', name: 'Dawn Perch', region: 'skyward', rarity: 'uncommon', value: 12, lore: 'It faces east all night, waiting to be first to see Solenne.' },
  { id: 'crown-salmon', name: 'Crown Salmon', region: 'frozen', rarity: 'rare', value: 22, lore: 'It leaps at the aurora as if the sky owed it a river.' },
];
const RARITY_WEIGHT = { common: 60, uncommon: 28, rare: 10, legendary: 2 };

export function rollFish(region, rng = Math.random, opts = {}) {
  const pool = FISH_SPECIES.filter((f) => f.region === region
    && (f.rarity !== 'legendary' || opts.legendaryUnlocked));
  const bag = pool.length ? pool : FISH_SPECIES;
  const total = bag.reduce((a, f) => a + RARITY_WEIGHT[f.rarity], 0);
  let roll = rng() * total;
  for (const fish of bag) { roll -= RARITY_WEIGHT[fish.rarity]; if (roll <= 0) return fish; }
  return bag[bag.length - 1];
}

export function catchFish(qs, region, rng = Math.random) {
  ensureQuestState(qs);
  const legendaryUnlocked = ['fish-first', 'fish-abyss', 'fish-ice'].every((id) => qs.done[id]);
  const fish = rollFish(region, rng, { legendaryUnlocked });
  const newSpecies = !qs.fishLog[fish.id];
  qs.fishLog[fish.id] = (qs.fishLog[fish.id] || 0) + 1;
  qs.counters.fish++;
  qs.inventory['fish-scale'] = (qs.inventory['fish-scale'] || 0) + 1;
  const questByRegion = { shallows: 'fish-first', abyss: 'fish-abyss', frozen: 'fish-ice', skyward: 'fish-cloud' };
  const banners = [questByRegion[region] ? bumpQuest(qs, questByRegion[region]) : null,
    newSpecies ? bumpQuest(qs, 'fishing') : null].filter(Boolean);
  if (fish.rarity === 'legendary') {
    qs.counters.legendaryFish++;
    // Only the golden koi itself completes its quest — the cloud eel is
    // legendary too, but it is not a small sun beneath the Pearl Gate.
    if (fish.id === 'golden-koi') {
      banners.push(...[bumpQuest(qs, 'fish-legendary')].filter(Boolean));
    }
  }
  return { fish, banners, message: `🎣 Caught a ${fish.name} (${fish.rarity}) 🎣` };
}

export const TREASURE_SPOTS = [
  { id: 'chest-cathedral', name: 'Cathedral Coffer', region: 'shallows', x: 700, y: 1960, clue: 'Where the bells\' shadows fall at noon, dig.', loot: { pearls: 18, item: 'tide-shell' } },
  { id: 'chest-whalefall', name: 'Whalefall Chest', region: 'shallows', x: 2140, y: 2050, clue: 'Between the third rib and the garden gate.', loot: { pearls: 22, item: 'song-pearl' } },
  { id: 'chest-vents', name: 'Vent Cache', region: 'abyss', x: 3860, y: 2120, clue: 'Bone-white sand, black-iron lid, warm to the touch.', loot: { pearls: 26, item: 'emberglass' } },
  { id: 'chest-graveyard', name: 'Graveyard Strongbox', region: 'abyss', x: 5480, y: 2180, clue: 'Under the rib that points east like an accusing finger.', loot: { pearls: 30, item: 'obsidian' } },
  { id: 'chest-crystal', name: 'Crystal Trench Chest', region: 'frozen', x: 8420, y: 2050, clue: 'The ice keeps receipts; read the bubble trail down.', loot: { pearls: 34, item: 'crystal' } },
  { id: 'chest-crown', name: 'Crown Vault', region: 'frozen', x: 9080, y: 1650, clue: 'Where the Crown\'s shadow crowns the seabed.', loot: { pearls: 38, item: 'icebloom' } },
  { id: 'chest-library', name: 'Librarian\'s Cache', region: 'shallows', x: 1180, y: 2050, clue: 'Maren buried overdue fines and one honest secret.', loot: { pearls: 16, item: 'chart-fragment' } },
  { id: 'chest-hoard', name: 'The Choir\'s Hoard', region: 'frozen', x: 9500, y: 980, clue: 'Beneath the Bright Above, where even the dark keeps its distance.', loot: { pearls: 80, item: 'song-pearl' } },
  { id: 'chest-isles', name: 'Isle Nest Cache', region: 'skyward', x: 10680, y: 900, clue: 'Under the nest that faces the dawn, buried in feathers.', loot: { pearls: 36, item: 'chart-fragment' } },
  { id: 'chest-city', name: 'Vault of Vey', region: 'skyward', x: 11260, y: 2210, clue: 'Where the Warden\'s shadow has pointed for a thousand years.', loot: { pearls: 44, item: 'song-pearl' } },
];

export function digTreasure(qs, spotId) {
  ensureQuestState(qs);
  const spot = TREASURE_SPOTS.find((s) => s.id === spotId);
  if (!spot) return { ok: false, reason: 'No chart marks that spot.' };
  if (qs.dugSpots[spotId]) return { ok: false, reason: 'Only sand and a story remain here.' };
  qs.dugSpots[spotId] = true;
  qs.counters.treasure++;
  qs.pearlPurse += spot.loot.pearls || 0;
  if (spot.loot.item) qs.inventory[spot.loot.item] = (qs.inventory[spot.loot.item] || 0) + 1;
  const questId = spotId === 'chest-hoard' ? 'treasure-hoard' : `treasure-${spot.region}`;
  const banners = [bumpQuest(qs, questId), bumpQuest(qs, 'treasure')].filter(Boolean);
  return { ok: true, spot, loot: spot.loot, banners,
    message: `⚱ ${spot.name}: +${spot.loot.pearls} pearls ⚱` };
}

export const PHOTO_SUBJECTS = [
  { id: 'photo-vesper', name: 'Vesper, the Bell-Whale', region: 'shallows', kind: 'leviathan', hint: 'Wait for the bell-note to leave her throat.' },
  { id: 'photo-ossuary', name: 'Ossuary, Mother of Ribs', region: 'shallows', kind: 'leviathan', hint: 'Frame the ribs against the garden light.' },
  { id: 'photo-lunaria', name: 'Lunaria, the Moon Mother', region: 'shallows', kind: 'leviathan', hint: 'Shoot through the jelly bloom, gently.' },
  { id: 'photo-cinderjaw', name: 'Cinderjaw, the Ember Eel', region: 'abyss', kind: 'leviathan', hint: 'Catch the ember-glow between eruptions.' },
  { id: 'photo-regalia', name: 'Regalia, Queen of Coral', region: 'abyss', kind: 'leviathan', hint: 'Her court will pose. She will not need to.' },
  { id: 'photo-titan', name: 'The Titan, First Singer', region: 'abyss', kind: 'leviathan', hint: 'You will not fit him in frame. Try anyway.' },
  { id: 'photo-halcyon', name: 'Halcyon, Keeper of the Light', region: 'frozen', kind: 'leviathan', hint: 'Let the lighthouse beam cross the shot.' },
  { id: 'photo-aurora-serpent', name: 'Aurora, the Ice Serpent', region: 'frozen', kind: 'leviathan', hint: 'Green fire above, green fire below.' },
  { id: 'photo-cathedral', name: 'The Drowned Cathedral', region: 'shallows', kind: 'landmark', hint: 'Bells, god rays, and Vesper if you are lucky.' },
  { id: 'photo-forge', name: 'The Obsidian Forge', region: 'abyss', kind: 'landmark', hint: 'Sparks read as stars at this depth.' },
  { id: 'photo-crown', name: 'Crown of Ice under aurora', region: 'frozen', kind: 'landmark', hint: 'Sanna will tell you when the sky is ready.' },
  { id: 'photo-mounts-trio', name: 'Aria, Boro and Nila', region: 'shallows', kind: 'mount', hint: 'Hana has brushed them for this. Twice.' },
  { id: 'photo-zephyra', name: 'Zephyra, the Sky-Koi', region: 'skyward', kind: 'leviathan', hint: 'Dusk, between the isles, mid-leap.' },
  { id: 'photo-solenne', name: 'Solenne, the Dawn Leviathan', region: 'skyward', kind: 'leviathan', hint: 'Six notes deep; frame the tower with her.' },
];

export function recordPhoto(qs, subjectId) {
  ensureQuestState(qs);
  const subject = PHOTO_SUBJECTS.find((s) => s.id === subjectId);
  if (!subject) return { ok: false, reason: 'Nothing to frame there.' };
  const fresh = !qs.photoLog[subjectId];
  if (fresh) { qs.photoLog[subjectId] = true; qs.counters.photos++; }
  const banners = [];
  if (fresh) banners.push(bumpQuest(qs, 'photo'));
  if (fresh && subject.kind === 'leviathan') banners.push(bumpQuest(qs, 'photo-leviathans'));
  if (fresh && subject.kind === 'landmark') banners.push(bumpQuest(qs, 'photo-landmarks'));
  if (fresh && subject.id === 'photo-mounts-trio') banners.push(bumpQuest(qs, 'photo-mounts', 3));
  if (fresh && subject.id === 'photo-crown') banners.push(bumpQuest(qs, 'photo-aurora'));
  if (fresh && subject.id === 'photo-zephyra') banners.push(bumpQuest(qs, 'photo-zephyra'));
  return { ok: true, subject, fresh, banners: banners.filter(Boolean),
    message: fresh ? `📷 Kept forever: ${subject.name} 📷` : `📷 ${subject.name}, again — still beautiful.` };
}

export const DEFENSE_EVENTS = [
  { id: 'defend-library', name: 'Hold the library steps', region: 'shallows', waves: 3, foe: 'ink-squid', lampHp: 100,
    brief: 'Ink-squid swarm the reading steps; keep Maren\'s lamps lit.' },
  { id: 'defend-forge', name: 'The forge must not cool', region: 'abyss', waves: 4, foe: 'reef sharks and vent-sprites', lampHp: 120,
    brief: 'Karg rekindles the heart-fire; nothing may reach the coals.' },
  { id: 'defend-lighthouse', name: 'Keep the last light', region: 'frozen', waves: 4, foe: 'ice orcas', lampHp: 140,
    brief: 'If the beam dies, so does the road home. Hold the rocks.' },
  { id: 'guardian', name: 'Guard the sky nests', region: 'skyward', waves: 3, foe: 'storm sharks', lampHp: 110,
    brief: 'Storm sharks circle the nesting isles. Sing them off, three times.' },
  { id: 'defend-city', name: 'Relight the lamps of Vey', region: 'skyward', waves: 3, foe: 'storm sharks', lampHp: 130,
    brief: 'Hold the Sunken City lamps while the Warden remembers the way up.' },
];

export function repelWave(qs, eventId) {
  ensureQuestState(qs);
  const event = DEFENSE_EVENTS.find((e) => e.id === eventId);
  if (!event) return { ok: false, reason: 'No lamp is threatened there.' };
  qs.counters.defenseWaves++;
  const banners = [bumpQuest(qs, eventId)].filter(Boolean);
  return { ok: true, event, banners,
    wavesLeft: Math.max(0, event.waves - (qs.progress[eventId] || 0)),
    message: `🛡 Wave turned aside at ${event.name} 🛡` };
}

// ---------------------------------------------------------------------------
// Upgrade ladders fed by lumen motes (collected + quest bonus): breath,
// speed and sonar from round 3, joined by lantern-light and a bigger
// satchel for the collecting life. Tiers are cumulative mote thresholds.
// ---------------------------------------------------------------------------
export const UPGRADES = [
  { id: 'breath', name: 'Deep Lungs', tiers: [6, 14, 24], desc: 'Breath drains slower' },
  { id: 'speed', name: 'Swift Fins', tiers: [8, 18, 30], desc: 'Swim and surge faster' },
  { id: 'sonar', name: 'Far Song', tiers: [5, 12, 22], desc: 'Sonar reaches farther' },
  { id: 'lantern', name: 'Bright Lantern', tiers: [4, 10, 20], desc: 'Your light carries farther' },
  { id: 'satchel', name: 'Deep Satchel', tiers: [7, 16, 28], desc: 'Carry more of what the sea gives up' },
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

// ---------------------------------------------------------------------------
// Twenty-eight achievements — the canonical list for the whole game.
// HUD/codex counts, the README and the title card all quote this 28; any
// second list elsewhere (main.js once carried 25 of its own) should be
// replaced by importing ACHIEVEMENTS from here, not kept in parallel.
// Note the canonical ids: 'gatekeeper' (all three ice gates), 'defender',
// 'treasure-hunter', 'angler', 'smiths-pride'. The twelve round-3 ids keep
// their meaning; sixteen more honour the round-4 life: quests, fish,
// treasure, photos, forge-work, defence, errands and friendship. Every
// test is defensive — partial state (staging, old saves) reads as
// "not yet", never a crash.
// ---------------------------------------------------------------------------
const qProg = (s, id) => (s && s.quests && s.quests.progress && s.quests.progress[id]) || 0;
const qDone = (s, id) => !!(s && s.quests && s.quests.done && s.quests.done[id]);
const qCount = (s, key) => (s && s.quests && s.quests.counters && s.quests.counters[key]) || 0;
const sizeOf = (v) => (v && typeof v.size === 'number' ? v.size : Array.isArray(v) ? v.length : 0);
const awakeCount = (s) => (s && Array.isArray(s.awake) ? s.awake.filter(Boolean).length : 0);
const questsDoneCount = (s) => QUEST_DEFS.filter((q) => qDone(s, q.id)).length;

export const ACHIEVEMENTS = [
  { id: 'first-song', name: 'First Song', desc: 'Wake your first leviathan', icon: '♪',
    test: (s) => awakeCount(s) >= 1 },
  { id: 'half-choir', name: 'Half the Choir', desc: 'Wake five leviathans', icon: '♫',
    test: (s) => awakeCount(s) >= Math.ceil(LEVIATHANS.length / 2) },
  { id: 'full-choir', name: 'The Choir Awake', desc: 'Wake all ten leviathans', icon: '✦',
    test: (s) => awakeCount(s) >= LEVIATHANS.length },
  { id: 'first-ride', name: 'First Ride', desc: 'Ride any mount', icon: '🐢',
    test: (s) => sizeOf(s && s.mountsRidden) >= 1 },
  { id: 'three-mounts', name: 'Friend of Beasts', desc: 'Ride three of the five mounts', icon: '🐢',
    test: (s) => sizeOf(s && s.mountsRidden) >= 3 },
  { id: 'icebreaker', name: 'Icebreaker', desc: 'Shatter an ice gate with Nila', icon: '❄',
    test: (s) => ((s && s.gatesBroken) || 0) >= 1 },
  { id: 'gatekeeper', name: 'Gatekeeper of the Crown', desc: 'Shatter all three ice gates', icon: '❄',
    test: (s) => ((s && s.gatesBroken) || 0) >= 3 },
  { id: 'pearl-diver', name: 'Pearl Diver', desc: 'Gather all 20 lost pearls', icon: '✦',
    test: (s) => qProg(s, 'pearls') >= 20 },
  { id: 'ring-runner', name: 'Ring Runner', desc: 'Thread all 10 race rings', icon: '◎',
    test: (s) => qProg(s, 'rings') >= 10 },
  { id: 'race-ace', name: 'Race Ace', desc: 'Finish the Pearl Gate race in 150 seconds', icon: '◎',
    test: (s) => !!(s && s.quests && s.quests.raceBest !== null
      && s.quests.raceBest !== undefined && s.quests.raceBest <= 150) },
  { id: 'stone-singer', name: 'Stone Singer', desc: 'Light all 16 song-stones', icon: '♪',
    test: (s) => ((s && s.stonesLit) || qProg(s, 'stones')) >= 16 },
  { id: 'shark-whisperer', name: 'Shark Whisperer', desc: 'Sing five sharks away', icon: '🦈',
    test: (s) => qProg(s, 'shark') >= 5 },
  { id: 'calf-guardian', name: 'Calf Guardian', desc: 'Escort Pip home', icon: '🐢',
    test: (s) => qDone(s, 'escort') },
  { id: 'explorer', name: 'Four Seas', desc: 'Visit all four regions', icon: '🧭',
    test: (s) => sizeOf(s && s.regionsVisited) >= REGIONS.length },
  { id: 'mote-hoard', name: 'Hoard of Light', desc: 'Gather 30 lumen motes', icon: '✦',
    test: (s) => ((s && s.motesTaken) || 0) >= 30 },
  { id: 'full-light', name: 'Full Light', desc: 'Gather all 48 lumen motes', icon: '☀',
    test: (s) => ((s && s.motesTaken) || 0) >= 48 },
  { id: 'quest-5', name: 'Helpful Diver', desc: 'Complete 5 side quests', icon: '✉',
    test: (s) => questsDoneCount(s) >= 5 },
  { id: 'quest-15', name: 'Friend of Three Seas', desc: 'Complete 15 side quests', icon: '✉',
    test: (s) => questsDoneCount(s) >= 15 },
  { id: 'quest-30', name: 'The Ledger, Balanced', desc: 'Complete 30 side quests', icon: '⚖',
    test: (s) => questsDoneCount(s) >= 30 },
  { id: 'all-kinds', name: 'Every Kind of Useful', desc: 'Complete a quest of all 11 kinds', icon: '✦',
    test: (s) => Object.keys(QUEST_KINDS).every((kind) =>
      QUEST_DEFS.some((q) => q.kind === kind && qDone(s, q.id))) },
  { id: 'angler', name: 'Patient Angler', desc: 'Catch 10 fish', icon: '🎣',
    test: (s) => qCount(s, 'fish') >= 10 },
  { id: 'legendary-catch', name: 'The Golden Koi', desc: 'Catch the legendary golden koi', icon: '🎣',
    test: (s) => qCount(s, 'legendaryFish') >= 1 || qDone(s, 'fish-legendary') },
  { id: 'treasure-hunter', name: 'Treasure Hunter', desc: 'Dig up 6 buried chests', icon: '⚱',
    test: (s) => qCount(s, 'treasure') >= 6 },
  { id: 'photographer', name: 'Keeper of Moments', desc: 'Photograph 10 subjects for the codex', icon: '📷',
    test: (s) => qCount(s, 'photos') >= 10 },
  { id: 'smiths-pride', name: 'Smith\'s Pride', desc: 'Craft 5 pieces at the Obsidian Forge', icon: '⚒',
    test: (s) => qCount(s, 'crafts') >= 5 },
  { id: 'defender', name: 'Guardian of Lights', desc: 'Complete all 5 guardian defences', icon: '🛡',
    test: (s) => DEFENSE_EVENTS.every((e) => qDone(s, e.id)) },
  { id: 'errand-runner', name: 'The Long Errand', desc: 'Finish the cross-sea errand chain', icon: '✉',
    test: (s) => qDone(s, 'errand-feast') },
  { id: 'beloved', name: 'Beloved of the Deep', desc: 'Become kin to one soul of the drowned world', icon: '♥',
    test: (s) => !!(s && s.quests && s.quests.affinity
      && Object.values(s.quests.affinity).some((v) => v >= 25)) },
];

export function earnedAchievements(state) {
  return ACHIEVEMENTS.filter((a) => { try { return !!a.test(state); } catch { return false; } });
}

// ---------------------------------------------------------------------------
// Codex lore: one or two literary sentences for every region, leviathan,
// mount and landmark, keyed to world.js ids/names so the codex (and the
// README outline) can quote them verbatim.
// ---------------------------------------------------------------------------
export const CODEX_LORE = {
  regions: {
    shallows: 'Sunlight still reaches the coral gardens here, and the drowned kingdom keeps its manners: bells, books and pearl gates, all politely underwater. It is the sea that remembers being land.',
    abyss: 'Black smokers breathe fire into cold water, the forge never cooled, and somewhere in the trench the First Singer dreams in four notes. The Ember Abyss is the world\'s engine room, and it runs on song.',
    frozen: 'Aurora ice seals a kingdom of crystal and lamplight, where flowers open only when the sky sings green. The Frozen Crown is the last light, kept burning for ships that sank a century ago.',
    skyward: 'Past the Bright Above the sea lets go of the seabed: isles drift, waterfalls climb, and a city that fell from the sky keeps its lamps lit out of habit and hope. The Skyward Sea is where the choir comes home.',
  },
  leviathans: {
    'Vesper, the Bell-Whale': 'She tolls in her sleep above the cathedral, and every bell below answers a half-second late. Her three-note song is the first the choir ever taught a diver.',
    'Ossuary, Mother of Ribs': 'She mothers the whalefall garden, where leviathan ribs grow coral instead of grief. Divers leave shells on her steps; she has never once refused a gift.',
    'Lunaria, the Moon Mother': 'Moon jellies braid themselves into her night-light, and the whole bloom glows in time with her dreaming. To wake her is to teach the shallows what moonrise means.',
    'Cinderjaw, the Ember Eel': 'He stole Karg\'s best hammer and kept it as a toothpick, which tells you everything about his size and his manners. His jaw glows like a forge door left ajar.',
    'Regalia, Queen of Coral': 'Her court grew around her sleeping throne, coral courtiers holding their breath for a century. Four notes wake her; the fifth thing she will do is hold court.',
    'The Titan, First Singer': 'Before there was a choir there was one voice, and it was his, and the trench is the shape it left in the world. Wake him last among the deep ones, and wake him gently.',
    'Halcyon, Keeper of the Light': 'He sleeps within sight of the lighthouse, trading dreams with its beam. Sailors once swore the light had a heartbeat; they were only wrong about whose.',
    'Aurora, the Ice Serpent': 'Five notes of green fire, coiled beneath a crown of ice she has not yet worn. The sky rehearses her colours nightly, hoping she will notice.',
    'Zephyra, the Sky-Koi': 'A koi the size of a weather front, leaping between drifting isles at dusk and landing in a different sea. Her five-note song is half splash, half bell.',
    'Solenne, the Dawn Leviathan': 'Six notes deep and coiled around the last tower of the sky, she is the final voice the choir is missing. Wake her, and every sea you have crossed answers at once.',
  },
  mounts: {
    aria: 'A star-spotted manta who glides like a held note and surges like the chorus. Hana brushes her spots; Aria pretends not to preen.',
    boro: 'An ancient turtle with a lantern and a coral garden on his shell, slow as geology and twice as kind. Riding Boro restores your breath and your faith in arriving.',
    nila: 'An aurora narwhal whose spiral tusk shatters ice gates and whose wake seal pups chase like a game. She is the fastest sentence in the Frozen Crown.',
    sora: 'A flying-fish glider with the fastest fins in the sky, thief of Bryn\'s hat, twice. Surge on Sora and the surface itself becomes a road; wind curtains part for her like applause.',
    lumen: 'A glass-squid companion with a lantern heart, found by Ivo in the Sunken City dark. She carries the old light of Vey, and the city brightens wherever she swims.',
  },
  landmarks: {
    cathedral: 'The Drowned Cathedral keeps its bells, its god rays and its acoustics; Vesper tolls above it in her sleep. Weddings were held here once, and the fish still dress for them.',
    library: 'Maren shelves books that hum their first pages and lends them to no one, which is the correct policy for drowned literature. Boro naps by the reading steps.',
    whalefall: 'Whalefall Garden grows coral from leviathan ribs and shells from old songs. It is a graveyard that decided, firmly, to be a garden instead.',
    pearlgate: 'The Pearl Gate rings hang like bubbles that decided to stay, and racers thread them against the clock. Beneath it, if Odessa is right, a small sun learned to swim.',
    jellybloom: 'The Moon Jelly Bloom pulses pink and violet above Lunaria\'s dreaming, shepherded by Lio\'s soft DO. Count the jellies at dusk; there are always more than you counted.',
    vents: 'Ember Chimneys breathe fire into black water while Branka keeps the rhythm and the sharks keep their distance. Mind the one that only sighs.',
    forge: 'The Obsidian Forge never cooled, and neither did Karg. Emberglass, obsidian and patience go in; lanterns, cloaks and choir bells come out.',
    throne: 'The Coral Throne grew around Regalia\'s sleep, a court holding its breath in pink and violet. Sef the herald announces visitors to a queen who dreams in four notes.',
    graveyard: 'In the Leviathan Graveyard, ribs stand like cathedrals that finished their songs. Old Marrow keeps the road, the manners, and one honest secret.',
    titan: 'The Sleeping Titan is less a landmark than a weather system with an eye. The trench itself is the shape his first song left in the world.',
    icegate: 'The Aurora Ice Gate seals the Frozen Crown behind glassy green fire. Only Nila\'s tusk, at full surge, persuades it to open.',
    lighthouse: 'The Frozen Lighthouse burns for ships that sank a century ago, because Siv made a promise in public and keeps it nightly. Halcyon dreams within sight of the beam.',
    crystal: 'Crystal Trench hums a half-note below hearing, and its sturgeon wear the walls as armour. Tam calls it the chart\'s exclamation mark.',
    crown: 'The Crown of Ice waits above Aurora\'s coil, a coronet grown for a serpent queen. Vey watches the sky rehearse her colours, nightly, hopefully.',
    bright: 'The Bright Above is where the deep finally thins into light, and where the choir buried what it could not carry into sleep. Earn the road east, then look up.',
    kelpforest: 'The Glass Kelp Forest turned green and translucent under a century of sunlight, a cathedral that photosynthesises. Fish drift through it like slow stained glass.',
    galleon: 'The Sunken War Galleon went down with cannons loaded with songs, aimed at the sky. Captain Vane still guards her caches and her manners, in that order.',
    observatory: 'The Aurora Observatory is where Noor charts songs the way astronomers chart stars, counting notes from three to six. From its dome the drifting isles look close enough to touch.',
    skyfall: 'The Skyfall Stair is a waterfall that climbs, step by step, into the sky, and politely expects you to follow. Sora takes it at a surge; everyone else takes it on faith.',
    isles: 'The Drifting Isles forgot the sea and never came back down, nesting birds and sky-koi fry in their shadows. Zephyra leaps between them at dusk like a rumour becoming true.',
    'sunken-city': 'The Sunken City of Vey fell from the isles a thousand years ago, and its lamps still burn because the Warden never stood down. Lumen carries its old light through the dark.',
    'cloud-harbor': 'The Cloud Harbor docks airships and stamps passports for the wind, under Captain Alba\'s gold seal. Four letters wait here for a courier with strong fins.',
    'prism-reef': 'The Prism Reef splits the dawn into slow rainbows through crystal spires, so the whole skyward sea wakes in colour. Noor insists the reef is keeping time with Solenne.',
    dawnspire: 'The Dawnspire is the last tower of the sky, where Solenne sleeps six notes deep and the choir comes home. Every road of light you have swum ends at its door.',
  },
};

// The codex (C key): regions, leviathans, mounts, landmarks, upgrades,
// achievements, the quest ledger — and, additively for round 4, the full
// 55-quest book, quest summary, NPC affinity roll, shop, recipes, fish
// log and lore. Defensive about partial state throughout.
export function codexData(state = {}) {
  const qs = ensureQuestState(state.quests || makeQuestState());
  const regionsVisited = state.regionsVisited || new Set();
  const awake = Array.isArray(state.awake) ? state.awake : [];
  const motes = (state.motesTaken || 0) + (qs.bonusMotes || 0);
  const earned = earnedAchievements({ ...state, quests: qs });
  return {
    regions: REGIONS.map((r) => ({
      id: r.id, name: r.name, blurb: r.blurb,
      lore: CODEX_LORE.regions[r.id] || r.blurb,
      visited: typeof regionsVisited.has === 'function' ? regionsVisited.has(r.id) : false,
      landmarks: LANDMARKS.filter((l) => l.region === r.id).map((l) => l.name),
    })),
    leviathans: LEVIATHANS.map((lev, i) => ({
      name: lev.name, awake: !!awake[i], notes: lev.song.length,
      lore: CODEX_LORE.leviathans[lev.name] || '',
    })),
    mounts: (MOUNTS || []).map((m) => ({
      id: m.id, name: m.name, species: m.species,
      lore: CODEX_LORE.mounts[m.id] || '',
      ridden: state.mountsRidden && typeof state.mountsRidden.has === 'function'
        ? state.mountsRidden.has(m.id) : false,
    })),
    landmarks: LANDMARKS.map((l) => ({
      id: l.id, name: l.name, region: l.region,
      lore: CODEX_LORE.landmarks[l.id] || '',
    })),
    achievements: ACHIEVEMENTS.map((a) => ({
      id: a.id, name: a.name, desc: a.desc, icon: a.icon,
      earned: earned.some((e) => e.id === a.id),
    })),
    achievementsEarned: earned.length,
    achievementsTotal: ACHIEVEMENTS.length,
    quests: questLines(qs),
    questsAll: questLines(qs, { all: true }),
    questSummary: questSummary(qs),
    questKinds: QUEST_KINDS,
    upgrades: UPGRADES.map((up) => ({
      id: up.id, name: up.name, desc: up.desc,
      level: upgradeLevels(motes)[up.id], max: up.tiers.length,
    })),
    npcs: NPC_DEFS.map((n) => ({
      id: n.id, name: n.name, title: n.title, region: n.region,
      affinity: qs.affinity[n.id] || 0,
      tier: affinityTier(qs.affinity[n.id] || 0).label,
      quests: npcQuestStatus(qs, n.id).total,
      questsDone: npcQuestStatus(qs, n.id).doneCount,
    })),
    shop: SHOP_ITEMS.map((s) => ({ ...s, name: ITEMS[s.item].name })),
    recipes: FORGE_RECIPES,
    fish: FISH_SPECIES.map((f) => ({ ...f, caught: qs.fishLog[f.id] || 0 })),
    inventory: { ...qs.inventory },
    pearlPurse: qs.pearlPurse,
    bonusMotes: qs.bonusMotes,
    counters: { ...qs.counters },
  };
}

// ---------------------------------------------------------------------------
// Data consistency, proven not promised. validateQuestData() checks every
// promise this file makes: unique ids everywhere, exactly eleven quest
// kinds, fifty-five quest points, twenty souls and twenty-eight
// achievements (the headline numbers), legal regions with coordinates
// inside them,
// positive goals, sane rewards, givers and chain prerequisites that exist
// and never cycle, NPC/shop/recipe/fish/treasure/photo references that all
// resolve, lore for every region/leviathan/mount/landmark in world.js, the
// five legacy quests still matching world.js goals, and every achievement
// actually reachable by a maximal (everything-done) synthetic state.
// ---------------------------------------------------------------------------
export function validateQuestData() {
  const errors = [], warnings = [];
  const regionIds = new Set(REGIONS.map((r) => r.id));
  const regionById = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
  const checkUnique = (label, ids) => {
    const seen = new Set();
    for (const id of ids) {
      if (!id) errors.push(`${label}: missing id`);
      else if (seen.has(id)) errors.push(`${label}: duplicate id "${id}"`);
      seen.add(id);
    }
  };
  checkUnique('quests', QUEST_DEFS.map((q) => q.id));
  checkUnique('npcs', NPC_DEFS.map((n) => n.id));
  checkUnique('achievements', ACHIEVEMENTS.map((a) => a.id));
  checkUnique('shop', SHOP_ITEMS.map((s) => s.id));
  checkUnique('recipes', FORGE_RECIPES.map((r) => r.id));
  checkUnique('fish', FISH_SPECIES.map((f) => f.id));
  checkUnique('treasure', TREASURE_SPOTS.map((t) => t.id));
  checkUnique('photos', PHOTO_SUBJECTS.map((p) => p.id));
  checkUnique('defense', DEFENSE_EVENTS.map((d) => d.id));
  checkUnique('upgrades', UPGRADES.map((u) => u.id));

  const kindsUsed = new Set(QUEST_DEFS.map((q) => q.kind));
  // Headline counts are exact, not floors: README, title card and HUD all
  // quote 55 quests / 11 kinds / 20 souls / 28 achievements, so drifting
  // from any of them is a validation error, not a silent surprise.
  if (kindsUsed.size !== 11) errors.push(`${kindsUsed.size} quest kinds used, need exactly 11`);
  if (QUEST_DEFS.length !== 55) errors.push(`${QUEST_DEFS.length} quests, need exactly 55`);
  if (ACHIEVEMENTS.length !== 28) errors.push(`${ACHIEVEMENTS.length} achievements, need exactly 28`);
  if (NPC_DEFS.length !== 20) errors.push(`${NPC_DEFS.length} NPCs, need exactly 20`);
  for (const kind of Object.keys(QUEST_KINDS)) {
    if (!kindsUsed.has(kind)) warnings.push(`quest kind "${kind}" defined but unused`);
  }

  for (const q of QUEST_DEFS) {
    if (!QUEST_KINDS[q.kind]) errors.push(`quest ${q.id}: unknown kind "${q.kind}"`);
    if (!q.name || !q.objective || !q.hint) errors.push(`quest ${q.id}: missing name/objective/hint`);
    if (!(q.goal > 0)) errors.push(`quest ${q.id}: goal must be positive`);
    if (!regionIds.has(q.region)) errors.push(`quest ${q.id}: illegal region "${q.region}"`);
    else {
      const r = regionById[q.region];
      if (!(q.x >= r.x0 && q.x < r.x1)) errors.push(`quest ${q.id}: x=${q.x} outside ${q.region} [${r.x0},${r.x1})`);
    }
    if (!(q.y > 0 && q.y < 3000)) errors.push(`quest ${q.id}: y=${q.y} outside the sea`);
    if (!npcDef(q.giver)) errors.push(`quest ${q.id}: unknown giver "${q.giver}"`);
    const r = q.reward || {};
    if (!r.motes && !r.pearls && !r.item && !r.affinity) errors.push(`quest ${q.id}: empty reward`);
    for (const key of ['motes', 'pearls', 'affinity']) {
      if (r[key] !== undefined && !(r[key] > 0)) errors.push(`quest ${q.id}: reward.${key} must be positive`);
    }
    if (r.item && !ITEMS[r.item]) errors.push(`quest ${q.id}: reward item "${r.item}" not in ITEMS`);
    for (const req of q.requires || []) {
      if (!questDef(req)) errors.push(`quest ${q.id}: requires unknown quest "${req}"`);
      if (req === q.id) errors.push(`quest ${q.id}: requires itself`);
    }
  }
  // Chain prerequisites must be acyclic (DFS with a visiting set).
  const visiting = new Set(), visited = new Set();
  const walk = (id, path) => {
    if (visited.has(id)) return;
    if (visiting.has(id)) { errors.push(`quest chain cycle: ${[...path, id].join(' -> ')}`); return; }
    visiting.add(id);
    for (const req of (questDef(id) || {}).requires || []) walk(req, [...path, id]);
    visiting.delete(id); visited.add(id);
  };
  for (const q of QUEST_DEFS) walk(q.id, []);

  // Legacy quests must still agree with world.js SIDE_QUESTS.
  for (const legacy of SIDE_QUESTS || []) {
    const def = questDef(legacy.id);
    if (!def) errors.push(`legacy quest "${legacy.id}" missing from QUEST_DEFS`);
    else if (def.goal !== legacy.goal) {
      errors.push(`legacy quest "${legacy.id}": goal ${def.goal} != world.js ${legacy.goal}`);
    }
  }

  for (const npc of NPC_DEFS) {
    if (!regionIds.has(npc.region)) errors.push(`npc ${npc.id}: illegal region "${npc.region}"`);
    else {
      const r = regionById[npc.region];
      if (!(npc.x >= r.x0 && npc.x < r.x1)) errors.push(`npc ${npc.id}: x=${npc.x} outside ${npc.region}`);
    }
    if (!npc.lines || npc.lines.length < 2) errors.push(`npc ${npc.id}: needs >= 2 lines`);
    if (!npc.friendLine || !npc.kinLine) errors.push(`npc ${npc.id}: missing affinity lines`);
    if (!npc.topics || npc.topics.length < 2) errors.push(`npc ${npc.id}: needs >= 2 topics`);
    if (npc.likes && !ITEMS[npc.likes]) errors.push(`npc ${npc.id}: likes unknown item "${npc.likes}"`);
    if (questsGivenBy(npc.id).length === 0) warnings.push(`npc ${npc.id} gives no quests`);
  }

  for (const s of SHOP_ITEMS) {
    if (!ITEMS[s.item]) errors.push(`shop ${s.id}: unknown item "${s.item}"`);
    if (!npcDef(s.seller)) errors.push(`shop ${s.id}: unknown seller "${s.seller}"`);
    if (!((s.price.pearls || 0) > 0 || (s.price.motes || 0) > 0)) errors.push(`shop ${s.id}: free stock`);
  }
  for (const recipe of FORGE_RECIPES) {
    if (!ITEMS[recipe.output]) errors.push(`recipe ${recipe.id}: unknown output "${recipe.output}"`);
    const inputs = Object.entries(recipe.inputs);
    if (!inputs.length) errors.push(`recipe ${recipe.id}: no inputs`);
    for (const [item, need] of inputs) {
      if (!ITEMS[item] && item !== 'pearl') errors.push(`recipe ${recipe.id}: unknown input "${item}"`);
      if (!(need > 0)) errors.push(`recipe ${recipe.id}: input ${item} must be positive`);
    }
  }
  for (const f of FISH_SPECIES) {
    if (!regionIds.has(f.region)) errors.push(`fish ${f.id}: illegal region "${f.region}"`);
    if (!RARITY_WEIGHT[f.rarity]) errors.push(`fish ${f.id}: unknown rarity "${f.rarity}"`);
    if (!f.lore) errors.push(`fish ${f.id}: missing lore`);
  }
  for (const region of regionIds) {
    if (!FISH_SPECIES.some((f) => f.region === region)) errors.push(`no fish species in ${region}`);
  }
  for (const t of TREASURE_SPOTS) {
    if (!regionIds.has(t.region)) errors.push(`treasure ${t.id}: illegal region "${t.region}"`);
    if (!t.clue) errors.push(`treasure ${t.id}: missing clue`);
    if (t.loot.item && !ITEMS[t.loot.item]) errors.push(`treasure ${t.id}: unknown loot "${t.loot.item}"`);
    const questId = t.id === 'chest-hoard' ? 'treasure-hoard' : `treasure-${t.region}`;
    if (!questDef(questId)) errors.push(`treasure ${t.id}: no quest "${questId}" to advance`);
  }
  for (const p of PHOTO_SUBJECTS) {
    if (!regionIds.has(p.region)) errors.push(`photo ${p.id}: illegal region "${p.region}"`);
    if (!['leviathan', 'landmark', 'mount'].includes(p.kind)) errors.push(`photo ${p.id}: unknown kind "${p.kind}"`);
  }
  for (const d of DEFENSE_EVENTS) {
    const def = questDef(d.id);
    if (!def || def.kind !== 'defense') errors.push(`defense ${d.id}: no matching defense quest`);
    else if (def.goal !== d.waves) errors.push(`defense ${d.id}: waves ${d.waves} != quest goal ${def.goal}`);
  }

  // Lore must cover everything world.js currently defines.
  for (const r of REGIONS) if (!CODEX_LORE.regions[r.id]) errors.push(`missing region lore: ${r.id}`);
  for (const lev of LEVIATHANS) if (!CODEX_LORE.leviathans[lev.name]) errors.push(`missing leviathan lore: ${lev.name}`);
  for (const m of MOUNTS || []) if (!CODEX_LORE.mounts[m.id]) errors.push(`missing mount lore: ${m.id}`);
  for (const l of LANDMARKS) if (!CODEX_LORE.landmarks[l.id]) errors.push(`missing landmark lore: ${l.id}`);

  // Every achievement must be reachable: a maximal state earns them all,
  // and an empty state earns none and throws nothing.
  const maxQs = makeQuestState();
  for (const q of QUEST_DEFS) { maxQs.progress[q.id] = q.goal; maxQs.done[q.id] = true; maxQs.accepted[q.id] = true; }
  maxQs.raceBest = 60; maxQs.pearlPurse = 999;
  for (const key of Object.keys(maxQs.counters)) maxQs.counters[key] = 99;
  for (const npc of NPC_DEFS) maxQs.affinity[npc.id] = 99;
  const maximal = {
    awake: LEVIATHANS.map(() => true),
    mountsRidden: new Set((MOUNTS || []).map((m) => m.id)),
    gatesBroken: 3, stonesLit: 16, motesTaken: 48,
    regionsVisited: new Set(REGIONS.map((r) => r.id)),
    quests: maxQs,
  };
  for (const a of ACHIEVEMENTS) {
    let earnedMax = false, earnedEmpty = false;
    try { earnedMax = !!a.test(maximal); } catch (e) { errors.push(`achievement ${a.id}: test threw on maximal state (${e.message})`); }
    try { earnedEmpty = !!a.test({}); } catch (e) { errors.push(`achievement ${a.id}: test threw on empty state (${e.message})`); }
    if (!earnedMax) errors.push(`achievement ${a.id}: unreachable even in a maximal state`);
    if (earnedEmpty) errors.push(`achievement ${a.id}: earned by an empty state`);
    if (!a.name || !a.desc) errors.push(`achievement ${a.id}: missing name/desc`);
  }

  const counts = {
    quests: QUEST_DEFS.length,
    kinds: kindsUsed.size,
    kindsUsed: [...kindsUsed].sort(),
    achievements: ACHIEVEMENTS.length,
    npcs: NPC_DEFS.length,
    items: Object.keys(ITEMS).length,
    shopItems: SHOP_ITEMS.length,
    recipes: FORGE_RECIPES.length,
    fish: FISH_SPECIES.length,
    treasureSpots: TREASURE_SPOTS.length,
    photoSubjects: PHOTO_SUBJECTS.length,
    defenseEvents: DEFENSE_EVENTS.length,
    upgrades: UPGRADES.length,
    loreEntries: Object.values(CODEX_LORE).reduce((a, o) => a + Object.keys(o).length, 0),
    questsByKind: Object.fromEntries([...kindsUsed].sort().map((k) =>
      [k, QUEST_DEFS.filter((q) => q.kind === k).length])),
    questsByRegion: Object.fromEntries([...regionIds].map((r) =>
      [r, QUEST_DEFS.filter((q) => q.region === r).length])),
  };
  return { ok: errors.length === 0, errors, warnings, counts };
}
