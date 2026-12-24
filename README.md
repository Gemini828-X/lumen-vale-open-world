# Lumen Vale — Courier of the Starlit Vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Gemini828-X/lumen-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

A complete open-world courier adventure that runs entirely offline in the
browser. You are the courier of Lumen Vale: walk or drive your trusty
**Vale Runner** across a hand-painted 5200×3800 world of pine forest, snow
peaks, golden dunes, crop fields and a sparkling lake, delivering parcels
between eight landmarks before the festival begins.

![Clocktower Village](screenshots/1-cover.jpg)

## The world

- **Clocktower Village** — plaza, fountain, market houses and the great clocktower
- **Elderglow Tree** — an ancient glowing tree hung with lanterns in the pinewood
- **Crystal Cave** — a violet-lit grotto among the northern crags
- **Starpeak Observatory** — a domed telescope under aurora skies
- **Windmill Fields** — turning sails over golden crop fields
- **Lumen Lighthouse** — red-and-white stripes, rotating beam over the lake
- **Harbor Dock** — sailboats, crates and a wooden pier
- **Dune Oasis** — palms of cacti and a desert pond, plus a drifting hot-air balloon

Roads connect every landmark; cross the river by the stone-and-timber bridge.
A full day/night cycle brings dusk light, starry skies, fireflies, lit
windows and street lamps, and aurora over the northern peaks.

## Gameplay

- **6-parcel quest chain** — pick up and deliver between landmarks, following
  the golden dashed route, direction arrow and distance readout
- **Driving** — hop into the Vale Runner for fast travel with steering,
  dust trails, headlights and a horn
- **12 Star Shards** hidden across the vale and **5 beacons** to light,
  each throwing a pillar of light into the sky
- **Living world** — wandering villagers with dialogue, rabbits and deer,
  bird flocks, chimney smoke, falling leaves and snow
- **Maps** — live minimap plus a full-screen illustrated map (M) with
  landmark labels, shard/beacon markers and your quest route
- **Synthesized audio** — footsteps, pickups, quest fanfares, horn,
  birdsong and engine hum, all generated with WebAudio (no audio files)

![Driving to the lighthouse at dusk](screenshots/2-drive.jpg)
![The Starlit Vale map](screenshots/3-map.jpg)
![Aurora over Starpeak Observatory](screenshots/4-night.jpg)

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move (walk) or drive |
| Shift | Sprint (uses stamina) |
| Mouse click | Walk to a point |
| E | Enter / leave the Vale Runner |
| F | Light a nearby beacon |
| H / Space | Horn (while driving) |
| M | Full-screen map |
| T | Fast-forward time by 2 hours |
| Esc | Pause / close map |

## Running

Open `game/index.html` in any modern browser — no build step, no network,
no external assets. Everything is drawn procedurally on canvas and all
sound is synthesized.

Screenshot scenes are reproducible via URL queries:
`game/index.html?shot=cover`, `?shot=drive`, `?shot=map`, `?shot=night`
(see `shots.json`).

## Tech

Vanilla JavaScript ES modules (`game/src/main.js`, `world.js`, `draw.js`),
canvas 2D with a pre-rendered painterly ground layer and depth-sorted
sprites, seeded world generation, and WebAudio synthesis. `main.ts`
(Node 22 standard library only) bundles `game/` and `screenshots/` into
the output directory and writes the make.fun dossier via
`vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
