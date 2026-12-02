# Moondew Meadows

[![Moondew Meadows on make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/herusetiawan27/moondew-meadows/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/herusetiawan27/moondew-meadows/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy 14-day spring gardening game that plays in the browser from static
files — no build step, no network requests. You tend twelve soil beds in a
picket-fenced meadow: sow seeds, keep every crop watered, sleep to watch the
garden grow, and harvest when the crops sparkle. On the last evening the
village holds its Spring Festival, and your season is summed up with a
gardener's title earned by your market takings.

## The crops

| Crop | Seed cost | Watered days to ripe | Sells for |
| --- | --- | --- | --- |
| Turnip | 4 coins | 2 | 11 coins |
| Tomato | 8 coins | 4 | 26 coins |
| Pumpkin | 14 coins | 6 | 52 coins |
| Moondew Berry | 22 coins | 8 | 95 coins |

A crop only grows on a day it was watered, so the real game is the calendar:
fast turnips pay for slow moondew berries, and a pumpkin planted on day 10
will never ripen before the festival. Choose what to plant now against what
the season still has room to reward.

## How to play

1. Pick a seed packet from the palette and click a bare bed to sow it.
2. Take the watering can and click the crop to give it its daily drink —
   watered soil turns dark, and a filled droplet marks a watered bed.
3. Press **Sleep** to end the day. Watered crops bank a day of growth;
   growth pips under each plant count down to ripe.
4. A ripe crop sparkles. Click it (any tool works) to harvest; it sells at
   the market stall at once and lands in your harvest inventory.
5. After the night of day 14, the Spring Festival panel closes the season
   with your coins earned, crops harvested and your gardener's rank.

## Run it

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Any static file server pointed at `game/` works just as well.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `buildDossier` library in
`vendor/makefun-game.ts`, exactly as the competition's hand-in expects.

The screenshots in `screenshots/` are real renders of this game, taken from
the deterministic scenes listed in `shots.json` (for example
`?shot=cover&seed=7`): the cover is a mid-season meadow with the watering
can in hand, then planting on day 3, harvest on day 11, and the day-14
festival.

## Layout

- `main.ts` — the hand-in program (copies the game, writes the dossier)
- `serve.ts` — a tiny local server for `game/`
- `game/index.html` — the page: calendar, coin purse, palette, inventory
- `game/style.css` — the warm spring styling
- `game/src/crops.js` — the crop catalogue and the whole economy
- `game/src/garden.js` — the season state and the screenshot scenes
- `game/src/actions.js` — planting, watering, harvesting, sleeping
- `game/src/render.js` — the canvas meadow, beds, crops, tools and bunting
- `game/src/hud.js` — calendar, palette, inventory and festival panel
- `game/src/rng.js` — the seeded scatter that dresses the meadow
- `game/src/main.js` — boot and input wiring
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Licensed under the MIT License — see `LICENSE`.
