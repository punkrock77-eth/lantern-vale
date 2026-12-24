# Lantern Vale — The Sunken Bell

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/punkrock77-eth/lantern-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/punkrock77-eth/lantern-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Entered in the [make.fun best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).

An original open-world browser game. The Sun Bell at the lighthouse slept
through dawn, and three of its shards scattered across the vale. You are
Pip, the village courier: follow the golden route the bell remembers,
cross the whole valley on foot or aboard Bramble the mossback, gather the
shards from Windmill Hill, the Sunken Arch and Pine Watch, and ring the
vale awake.

## Play

Open `game/index.html` in a desktop or mobile browser — no build step, no
network, no assets. Everything is drawn in canvas and every sound is
synthesized with WebAudio.

- **WASD / arrow keys** — walk (Shift to run)
- **E** — talk, gather, ring
- **F** — ride or hop down from Bramble (he swims the river)
- **M** — the map of Lantern Vale
- **P** — sound on/off
- Touch: drag the stick, tap Talk / Ride / Map

## The vale

One hand-placed world (3400×2400) with a bending river, a lantern bridge
and a stepping-stone ford, eight discoverable landmarks, a living village
with wandering neighbours, sheep, harbour ducks, fireflies to gather, a
seven-minute day that ends in lantern dusk, and a quest chain that takes
you across the entire map before the bell finale. Score comes from
shards, landmarks, fireflies and a swift bell-ringing; after the finale
the vale stays open for free roam.

## Layout

- `game/` — the playable game (`index.html`, `styles.css`, `src/`)
  - `src/world.js` — landmarks, quest chain, dialogue, seeded dressing
  - `src/render.js` — the storybook painter: world, people, HUD, maps
  - `src/main.js` — movement, quests, input (keyboard + touch), staging
  - `src/audio.js` — synthesized wind, birdsong, pickups and the bell
- `screenshots/` — real renders of the game's own code
- `main.ts` — builds the entry output and `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22.18 or later. MIT licensed; see `LICENSE`.
