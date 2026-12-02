// garden.js — the state of one spring season in Moondew Meadows, and the
// deterministic scenes the screenshot maker loads through ?shot= URLs.
// A bed is either null (bare soil) or { crop, growth, watered } where growth
// counts the watered days the plant has banked; a crop is ripe once growth
// reaches its daysToRipe from the catalogue in crops.js.

import { cropById } from './crops.js';

export const SEASON_DAYS = 14;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const BED_COUNT = GRID_COLS * GRID_ROWS;
export const STARTING_COINS = 30;

function bed(crop, growth, watered) {
  return { crop, growth, watered: Boolean(watered) };
}

function emptyBeds() {
  return Array.from({ length: BED_COUNT }, () => null);
}

export function newSeason() {
  return {
    day: 1,
    coins: STARTING_COINS,
    beds: emptyBeds(),
    tool: { kind: 'seed', crop: 'turnip' },
    pointer: { x: -100, y: -100 },
    inventory: { turnip: 0, tomato: 0, pumpkin: 0, moondew: 0 },
    totals: { earned: 0, harvested: 0, planted: 0 },
    log: ['Spring is here. Pick a seed, click a bed, and give it a drink.'],
    festival: false,
    rank: '',
  };
}

// Growth stage 0..4 for the renderer: seed, sprout, young plant, budding, ripe.
export function stageOf(aBed) {
  if (!aBed) return -1;
  const need = cropById(aBed.crop).daysToRipe;
  if (aBed.growth >= need) return 4;
  if (aBed.growth <= 0) return 0;
  const share = aBed.growth / need;
  if (share < 0.4) return 1;
  if (share < 0.75) return 2;
  return 3;
}

export function isRipe(aBed) {
  return Boolean(aBed) && aBed.growth >= cropById(aBed.crop).daysToRipe;
}

// The gardener's festival title, earned by total market takings.
export function rankFor(earned) {
  if (earned >= 320) return 'Moondew Master Gardener';
  if (earned >= 240) return 'Spring Festival Star';
  if (earned >= 150) return 'Meadow Keeper';
  if (earned >= 60) return 'Keen Sprout Tender';
  return 'First-Season Gardener';
}

// --- Deterministic scenes for screenshots (shots.json drives these) ---

function scene(state, patch) {
  return Object.assign(state, patch);
}

export function applyScene(state, name) {
  if (name === 'cover') {
    state.beds = [
      bed('turnip', 2, true), bed('tomato', 3, false), bed('pumpkin', 2, false), bed('moondew', 5, false),
      bed('tomato', 4, true), bed('turnip', 1, true), null, bed('pumpkin', 4, true),
      bed('moondew', 8, false), bed('turnip', 0, false), bed('tomato', 2, false), null,
    ];
    return scene(state, {
      day: 8,
      coins: 64,
      tool: { kind: 'water', crop: 'turnip' },
      pointer: { x: 330, y: 300 },
      inventory: { turnip: 3, tomato: 1, pumpkin: 0, moondew: 0 },
      totals: { earned: 86, harvested: 4, planted: 14 },
      log: ['Day 8: the first tomatoes are ripe and the moondew is coming along.'],
    });
  }
  if (name === 'planting') {
    state.beds = [
      bed('turnip', 1, true), null, bed('tomato', 0, true), null,
      bed('turnip', 1, false), null, bed('moondew', 0, false), null,
      null, bed('tomato', 1, true), null, bed('pumpkin', 0, false),
    ];
    return scene(state, {
      day: 3,
      coins: 41,
      tool: { kind: 'seed', crop: 'tomato' },
      pointer: { x: 555, y: 300 },
      totals: { earned: 0, harvested: 0, planted: 6 },
      log: ['Day 3: tomato seeds in hand — click an empty bed to sow.'],
    });
  }
  if (name === 'harvest') {
    state.beds = [
      bed('pumpkin', 6, false), bed('moondew', 8, false), bed('tomato', 4, false), bed('turnip', 2, false),
      bed('pumpkin', 5, false), null, bed('tomato', 2, false), bed('moondew', 6, true),
      bed('turnip', 1, true), null, bed('pumpkin', 6, false), bed('tomato', 4, false),
    ];
    return scene(state, {
      day: 11,
      coins: 148,
      tool: { kind: 'basket', crop: 'turnip' },
      pointer: { x: 120, y: 190 },
      inventory: { turnip: 5, tomato: 3, pumpkin: 1, moondew: 0 },
      totals: { earned: 214, harvested: 9, planted: 21 },
      log: ['Day 11: harvest day! Six beds are ripe and sparkling.'],
    });
  }
  if (name === 'festival') {
    state.beds = [
      bed('moondew', 8, false), null, bed('pumpkin', 6, false), null,
      null, bed('turnip', 2, false), null, bed('tomato', 4, false),
      bed('tomato', 2, false), null, bed('moondew', 8, false), null,
    ];
    return scene(state, {
      day: 14,
      coins: 236,
      tool: { kind: 'basket', crop: 'turnip' },
      pointer: { x: -100, y: -100 },
      inventory: { turnip: 6, tomato: 4, pumpkin: 3, moondew: 4 },
      totals: { earned: 342, harvested: 17, planted: 26 },
      festival: true,
      rank: rankFor(342),
      log: ['The Spring Festival is in full swing. What a season!'],
    });
  }
  return state;
}
