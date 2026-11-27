# Gobble & Go — Tom the Turkey's Thanksgiving Escape

[![Turkey Run rank](https://make.fun/badge/turkey-run-game-01/feriyansyahlubis/turkey-run-game-20261126/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Turkey Run reward](https://make.fun/badge/turkey-run-game-01/feriyansyahlubis/turkey-run-game-20261126/reward.svg)](https://make.fun/c/turkey-run-game-01)
[![Turkey Run](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)

An original turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01): Tom the turkey has to outrun the farmer, dodge fences, hay bales, pumpkins, mud, flying carving knives and a hot oven, and reach the forest at 1,800 m — or become Thanksgiving dinner.

## How to play

- **SPACE / ↑ / click** — jump (press again mid-air to flap)
- **↓** — slide, or hold beside a haystack to hide from the farmer
- **SHIFT / X** — dash away when the farmer gets close
- **P** — pause, **M** — mute, **R** — restart

Collect corn (+25) and golden feathers (+150) to push the farmer back, and grab apple pie slices to restore a heart. Stumbling on an obstacle costs a heart and lets the farmer close in — if he reaches Tom, it's over. Three stages grow harder: the Farmyard, the Barn, and the Kitchen.

## The game

- Pure HTML5 canvas, zero libraries, zero network requests — every sound is synthesised with the Web Audio API, every sprite is drawn in code.
- `game/src/` is split by job: `config.js` (tuning), `rng.js` (seeded random), `input.js`, `audio.js`, `turkey.js` (player), `farmer.js` (farmer AI: chase, search, lunge), `world.js` (level generation), `game.js` (state machine, collisions, scoring), `render.js` (all drawing + HUD + screens), `shots.js` (deterministic screenshot states), `main.js` (loop).
- `?shot=start|play|chase|end&seed=N` renders a fixed scene for screenshots.

## Run it

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static server. To build the hand-in:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
