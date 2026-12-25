# Leviathan Choir — Sing the Deep Awake

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

A complete open-world deep-sea adventure that runs entirely offline in the
browser. You are the last choir-diver of a drowned world: swim, or ride
three great mounts, across a **9800-metre ocean of three seas** — and sing
**eight sleeping leviathans** awake with a three-note song.

![Riding Aria past the Drowned Cathedral](screenshots/1-cover.jpg)

## Three seas, fifteen landmarks

**I · The Sunlit Shallows** — coral gardens and the drowned kingdom:
the Drowned Cathedral, the Sunken Library, Whalefall Garden, the Pearl
Gate, the Moon Jelly Bloom.

**II · The Ember Abyss** — black smokers and the trench: the Ember
Chimneys, the Obsidian Forge, the Coral Throne, the Leviathan Graveyard,
the Sleeping Titan.

**III · The Frozen Crown** — aurora ice and crystal caverns, sealed by
ice gates only a narwhal can shatter: the Aurora Ice Gate, the Frozen
Lighthouse, the Crystal Trench, the Crown of Ice, the Bright Above.

A golden song-route threads all fifteen landmarks; the minimap and the
full chart (**M**) name every one, banded by region.

## Gameplay

- **Sing eight leviathans awake** — each dreams in its own song (keys
  **1 · 2 · 3** = DO · MI · SOL), growing from three notes to five.
  Every awakening opens a warm current east.
- **Three mounts, three handlings** — **Q** calls the next mount, **E**
  rides: **Aria** the star-spotted manta (fast glide, cheap surge),
  **Boro** the ancient turtle (slow, steady, restores breath, lantern
  and coral garden on his shell), **Nila** the aurora narwhal (fastest
  surge; her spiral tusk **shatters the three ice gates**).
- **Five side quests**, tracked live in the quest ledger: escort Pip the
  turtle calf home, thread 10 Pearl Gate race rings against the clock,
  gather 14 lost pearls, light 12 song-stones with sonar, and sing
  three reef sharks away before they bite.
- **NPCs who talk** (**F**) — Maren the Librarian, Karg the Forge-Smith,
  Siv the Lighthouse Keeper and Pip the calf, each with local lore.
- **Growth** — 36 lumen motes feed three upgrade ladders (Deep Lungs,
  Swift Fins, Far Song sonar); the **codex** (**C**) tracks regions,
  leviathans, upgrades, side quests and 12 achievements.
- **A living, dangerous ocean** — patrolling sharks, stinging jellyfish,
  erupting ember vents, an anglerfish in the trench, turtles, squid,
  fish schools, plankton snow, god rays, an aurora ice ceiling, and
  region banners as you cross between seas.
- **Synthesized audio** — song notes, sonar, leviathan answers and the
  deep ambient hum are all WebAudio; there are no audio files.

![Nila shatters into the Frozen Crown](screenshots/2-ride.jpg)
![Chart of the Drowned World — three seas](screenshots/3-chart.jpg)
![The choir is awake beneath the Crown of Ice](screenshots/4-choir.jpg)

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Swim (or steer your mount) |
| Mouse click | Swim to a point |
| E | Ride / dive off |
| Q | Call the next mount (Aria → Boro → Nila) |
| Shift | Surge (spends breath; Nila breaks ice) |
| 1 · 2 · 3 (or J · K · L) | Sing DO · MI · SOL |
| Space | Sonar pulse |
| F | Talk to a nearby NPC |
| M | Full chart of the three seas |
| C | Codex: regions, upgrades, achievements |

## Running

Open `game/index.html` in any modern browser — no build step, no network,
no external assets. Everything is painted procedurally on canvas and all
sound is synthesized.

Screenshot scenes are reproducible via URL queries:
`game/index.html?shot=cover`, `?shot=ride`, `?shot=chart`, `?shot=choir`
(see `shots.json`).

## Tech

Vanilla JavaScript ES modules split by job — `world.js` (three regions,
fifteen landmarks, eight leviathans, mounts, side-quest data),
`quests.js` (side quests, upgrades, achievements, codex), `art.js`
(procedural painting: mounts, sharks, NPCs, every landmark), `hud.js`
(quest ledger, meters, minimap, chart, codex, dialogue), `audio.js`
(WebAudio synthesis), `main.js` (loop, physics, song, escort/race/
predator AI, ice gates). `main.ts` (Node 22 standard library only)
bundles `game/` and `screenshots/` and writes the make.fun dossier via
`vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
