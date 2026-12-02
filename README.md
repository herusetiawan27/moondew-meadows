# Moondew Meadows — a 14-day spring garden

[![Moondew Meadows on make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/herusetiawan27/moondew-meadows/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/herusetiawan27/moondew-meadows/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for make.fun's **best gardening game** bounty. One spring, fourteen days: work 24 soil beds, keep them watered, and be rich by the Harvest Festival.

## How to play

Serve the `game/` folder with any static server — or run `node serve.ts` and open http://localhost:8080 — then open `game/index.html` in a desktop browser. No build step, no network requests.

- **Plant** (key `1`), **water** (key `2`), **harvest** (key `3`): click a bed to use the tool in hand. Pick crops with the seed pouch or keys `Q W E R T`.
- Five crops pay on five schedules: Emberroot in 2 days, Sunspike Carrot in 3, Rubyvine Tomato in 4, Moondew Melon in 5, Hearth Pumpkin in 6.
- Water lives in the soil between days — a soaked bed grows at full speed, a dry one stalls. The calendar shows all 14 days of weather up front, so plant thirsty crops ahead of the rain.
- Every action costs energy; **Sleep** ends the day and grows the garden overnight. Sell the basket at the market — one crop pays double each day, and on festival day everything pays +50% (Moondew Melon double again).
- Goal: **150 coins by the festival**.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the playable game as static files. Its source is split by job: `crops.js` (the five crops), `season.js` (calendar, weather, market), `garden.js` (beds and actions), `render.js` (canvas drawing), `ui.js` (panels), `input.js` (mouse and keys), `audio.js` (WebAudio sounds), `shots.js` (screenshot staging), `main.js` (the day loop).
- `screenshots/` — four real renders of the game, staged with the `?shot=` presets in `shots.json`.

## License

MIT — see `LICENSE`.
