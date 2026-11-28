# Gobble Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zhiyeda-lab/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zhiyeda-lab/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A three.js 3-lane endless runner for the make.fun **turkey-run-game-01** bounty:
[https://make.fun/bounty/turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)

## The game

Dinner is at six. You are the dinner.

You are a turkey sprinting for freedom: out of the farmyard, through the
kitchen, and out the back door at **900 m** — while the farmer, carving fork
in hand, chases you down. His gap is always on screen (and on the FARMER
meter): stumble and he gains, grab corn and you catch your breath.

- **⬅️ ➡️ / A D** — switch lanes (ovens and hay bales can only be dodged)
- **⬆️ / W / SPACE** — jump the carving knives
- **⬇️ / S** — duck the hanging cleavers
- Mouse and touch work too: tap a side to steer, swipe up/down to jump/duck

Three feathers are your lives. Lose them all — or let the farmer close the
gap — and it is 🍗. Reach 900 m and it is 🌅.

Everything is original and generated in code: the turkey, the farmer, the
farm and the kitchen are three.js primitives posed and animated by hand, and
every sound (gobble, squawk, corn ding, sad trombone) is synthesized live
with WebAudio. No assets, no build step, **no network requests**: the game
is plain static files under `game/`.

## Layout

- `main.ts` — the handing-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; loads the vendored three.js build and the
  game's own scripts.
- `game/vendor/three.min.js` — three.js r149 (MIT), vendored.
- `game/src/` — the game's own source, one job per file:
  `config.js` (tuning), `audio.js` (WebAudio sound), `turkey.js` and
  `farmer.js` (the characters), `world.js` (scene, farmyard, kitchen,
  obstacles), `input.js` (keyboard/mouse), `hud.js` (HUD and screens),
  `game.js` (state machine, spawning, collisions, the chase).
- `screenshots/` — real renders of the game: title, a kitchen run with the
  farmer closing in, the caught screen, the escaped screen.

## Play it locally

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Then open http://localhost:8080 in a desktop browser and run, turkey, run.

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=mph8d9k7&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
