# Leviathan Choir — Sing the Deep Awake

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

A complete open-world deep-sea adventure that runs entirely offline in the
browser. You are the last choir-diver of a drowned world: swim, or ride
**Aria**, a giant star-spotted manta, across a 5800-metre ocean of glowing
coral gardens, jellyfish blooms and ember vents — and sing five sleeping
leviathans awake with a three-note song.

![Riding Aria past the Drowned Cathedral](screenshots/1-cover.jpg)

## The world

Seven landmarks strung along a golden song-route, west to east:

- **The Drowned Cathedral** — twin spires and a rose window still burning
  with stained-glass light
- **Whalefall Garden** — the ribcage of an ancient whale, grown over with coral
- **Moon Jelly Bloom** — a drifting forest of pink moon jellies (they sting)
- **Ember Chimneys** — black smokers pouring orange plumes into the dark
- **The Coral Throne** — a seat grown from a thousand years of coral
- **The Sleeping Titan** — the First Singer, vast and dreaming in the trench
- **The Bright Above** — the shaft of sunlight every diver swims toward

## Gameplay

- **Sing the leviathans awake** — each of the five great beasts dreams in
  its own three-note song (keys **1 · 2 · 3** = DO · MI · SOL). Swim into
  its golden ring and sing the sequence shown in the quest panel; a wrong
  note and it merely stirs.
- **Ride Aria** — press **E** beside the manta to ride her, **Shift** to
  surge. On your own fins you are slower but nimbler among the coral.
- **Warm currents** — every awakened leviathan opens a current that carries
  you east, so the ocean itself becomes your road.
- **Sonar** — **Space** pings the dark, lighting hidden song-stones (6 to find).
- **Lumen motes** — gather 18 drifting motes to restore your breath.
- **Living ocean** — turtles, squid, fish schools, an anglerfish in the
  trench, plankton snow, god rays and a full chart (**M**) naming every
  landmark, with a live minimap and quest HUD throughout.
- **Synthesized audio** — song notes, sonar, whale answers and the deep
  ambient hum are all generated with WebAudio; there are no audio files.

![Surging through the Ember Chimneys](screenshots/2-ride.jpg)
![Chart of the Drowned World](screenshots/3-chart.jpg)
![The Titan wakes](screenshots/4-choir.jpg)

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Swim (or steer Aria) |
| Mouse click | Swim to a point |
| E | Ride Aria / dive off |
| Shift | Surge (spends breath) |
| 1 · 2 · 3 (or J · K · L) | Sing DO · MI · SOL |
| Space | Sonar pulse |
| M | Full chart of the drowned world |

## Running

Open `game/index.html` in any modern browser — no build step, no network,
no external assets. Everything is painted procedurally on canvas and all
sound is synthesized.

Screenshot scenes are reproducible via URL queries:
`game/index.html?shot=cover`, `?shot=ride`, `?shot=chart`, `?shot=choir`
(see `shots.json`).

## Tech

Vanilla JavaScript ES modules split by job — `world.js` (geography and
quests data), `art.js` (procedural painting), `hud.js` (instruments and
charts), `audio.js` (WebAudio synthesis), `main.js` (loop, physics, song).
`main.ts` (Node 22 standard library only) bundles `game/` and
`screenshots/` into the output directory and writes the make.fun dossier
via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
