// garden.js — the state of the 24 beds and the three things a gardener
// does to them: plant, water, harvest. Water lives in the soil between
// days: a bed watered today still grows tomorrow, and a dry bed stalls.

import { cropById, isRipe } from './crops.js';
import { MOISTURE_NIGHT } from './season.js';

export const COLS = 6;
export const ROWS = 4;
export const START_COINS = 20;
export const ENERGY_PER_DAY = 10;

export function emptyBed() {
  return { cropId: null, growth: 0, moisture: 30, plantedDay: 0 };
}

export function newGarden(cropIds) {
  const seeds = {};
  for (const id of cropIds) seeds[id] = id === 'emberroot' ? 4 : 2;
  return {
    beds: Array.from({ length: COLS * ROWS }, emptyBed),
    coins: START_COINS,
    energy: ENERGY_PER_DAY,
    seeds,
    basket: {}, // cropId -> harvested count, waiting to be sold
    sold: 0, // lifetime coins earned from selling
    harvestedCount: 0,
  };
}

// Each action returns a short result the UI can announce; nothing here
// touches the DOM or the canvas.

export function plant(garden, index, cropId, day) {
  const bed = garden.beds[index];
  const crop = cropById(cropId);
  if (bed.cropId) return { ok: false, why: 'That bed is already planted.' };
  if (garden.energy < 1) return { ok: false, why: 'No energy left — sleep to start a new day.' };
  if ((garden.seeds[cropId] ?? 0) < 1) {
    // Seeds can be bought on the spot from the pouch when coins allow.
    if (garden.coins < crop.seedCost) return { ok: false, why: `No ${crop.name} seeds and not enough coins.` };
    garden.coins -= crop.seedCost;
    garden.seeds[cropId] = (garden.seeds[cropId] ?? 0) + 1;
  }
  garden.seeds[cropId] -= 1;
  garden.energy -= 1;
  bed.cropId = cropId;
  bed.growth = 0;
  bed.plantedDay = day;
  return { ok: true, why: `Planted ${crop.name}.` };
}

export function water(garden, index) {
  const bed = garden.beds[index];
  if (garden.energy < 1) return { ok: false, why: 'No energy left — sleep to start a new day.' };
  if (bed.moisture >= 100) return { ok: false, why: 'That soil is already soaked.' };
  garden.energy -= 1;
  bed.moisture = 100;
  return { ok: true, why: bed.cropId ? 'Watered — the soil drinks deep.' : 'Watered the empty bed; the soil will hold it.' };
}

export function harvest(garden, index) {
  const bed = garden.beds[index];
  if (!bed.cropId) return { ok: false, why: 'Nothing grows in that bed yet.' };
  const crop = cropById(bed.cropId);
  if (!isRipe(crop, bed.growth)) return { ok: false, why: `${crop.name} is not ripe yet.` };
  if (garden.energy < 1) return { ok: false, why: 'No energy left — sleep to start a new day.' };
  garden.energy -= 1;
  garden.basket[bed.cropId] = (garden.basket[bed.cropId] ?? 0) + 1;
  garden.harvestedCount += 1;
  const keptMoisture = bed.moisture;
  Object.assign(bed, emptyBed());
  bed.moisture = keptMoisture; // the soil keeps its water for the next planting
  return { ok: true, why: `Harvested a ${crop.name} into the basket.` };
}

// End of day: every crop grows by what its soil moisture allows, then the
// night weather moves the moisture. Returns the list of beds that ripened
// overnight so the morning can sparkle on them.
export function growOvernight(garden, weatherKind) {
  const ripened = [];
  garden.beds.forEach((bed, index) => {
    if (!bed.cropId) {
      bed.moisture = weatherKind === 'rain' ? 100 : clampMoisture(bed.moisture + MOISTURE_NIGHT[weatherKind] / 2);
      return;
    }
    const crop = cropById(bed.cropId);
    const before = isRipe(crop, bed.growth);
    if (bed.moisture >= 40) bed.growth += 1;
    else if (bed.moisture > 0) bed.growth += 0.5;
    // growth is tracked in half-days; store it rounded to halves
    bed.growth = Math.round(bed.growth * 2) / 2;
    if (!before && isRipe(crop, bed.growth)) ripened.push(index);
    bed.moisture = weatherKind === 'rain' ? 100 : clampMoisture(bed.moisture + MOISTURE_NIGHT[weatherKind]);
  });
  return ripened;
}

export function clampMoisture(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
