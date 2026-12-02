// actions.js — everything the gardener can do to a bed, and what a night's
// sleep does to the meadow. Each function mutates the season state and
// returns nothing; the message for the log line is pushed onto state.log.

import { cropById } from './crops.js';
import { isRipe, rankFor, SEASON_DAYS } from './garden.js';

function say(state, message) {
  state.log.push(message);
}

export function selectTool(state, tool) {
  state.tool = tool;
  if (tool.kind === 'seed') {
    const crop = cropById(tool.crop);
    say(state, `${crop.name} seeds in hand (${crop.seedCost} coins). Click an empty bed to sow.`);
  } else if (tool.kind === 'water') {
    say(state, 'Watering can in hand. Click a thirsty crop to give it a drink.');
  } else {
    say(state, 'Harvest basket in hand. Click a ripe, sparkling crop to pick it.');
  }
}

export function clickBed(state, index) {
  if (state.festival) return;
  const aBed = state.beds[index];

  // A ripe crop is picked whatever tool is in hand — it answers at once.
  if (isRipe(aBed)) {
    harvestBed(state, index);
    return;
  }

  if (state.tool.kind === 'seed') {
    if (aBed) {
      say(state, 'That bed is taken. Seeds need bare soil.');
      return;
    }
    const crop = cropById(state.tool.crop);
    if (state.coins < crop.seedCost) {
      say(state, `Not enough coins for ${crop.name} seeds (need ${crop.seedCost}). Harvest something first!`);
      return;
    }
    state.coins -= crop.seedCost;
    state.beds[index] = { crop: crop.id, growth: 0, watered: false };
    state.totals.planted += 1;
    say(state, `Planted ${crop.name}. Now water it, and sleep to watch it grow.`);
    return;
  }

  if (state.tool.kind === 'water') {
    if (!aBed) {
      say(state, 'You water the bare soil. It looks darker, but nothing grows there yet.');
      return;
    }
    if (aBed.watered) {
      say(state, 'Already watered today — one good drink a day is enough.');
      return;
    }
    aBed.watered = true;
    say(state, `${cropById(aBed.crop).name} watered. It will grow tonight.`);
    return;
  }

  // Basket on a crop that is not ripe yet.
  if (aBed) {
    const crop = cropById(aBed.crop);
    say(state, `That ${crop.name} is not ripe yet — ${aBed.growth} of ${crop.daysToRipe} watered days banked.`);
  } else {
    say(state, 'Nothing to pick from bare soil.');
  }
}

export function harvestBed(state, index) {
  const aBed = state.beds[index];
  const crop = cropById(aBed.crop);
  state.beds[index] = null;
  state.coins += crop.sellPrice;
  state.totals.earned += crop.sellPrice;
  state.totals.harvested += 1;
  state.inventory[crop.id] += 1;
  say(state, `Harvested ${crop.name}! Sold at the market stall for ${crop.sellPrice} coins.`);
}

// Sleep: watered crops bank a day of growth, soil dries, the calendar turns.
// Sleeping on the last evening opens the Spring Festival and ends the season.
export function sleep(state) {
  if (state.festival) return;
  let grew = 0;
  let ripened = 0;
  for (const aBed of state.beds) {
    if (!aBed) continue;
    const wasRipe = isRipe(aBed);
    if (aBed.watered) {
      aBed.growth += 1;
      grew += 1;
    }
    aBed.watered = false;
    if (!wasRipe && isRipe(aBed)) ripened += 1;
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.day = SEASON_DAYS;
    state.festival = true;
    state.rank = rankFor(state.totals.earned);
    say(state, 'The Spring Festival is here — the season is complete!');
    return;
  }
  if (ripened > 0) {
    say(state, `Day ${state.day}: ${ripened} crop${ripened === 1 ? '' : 's'} ripened overnight and ${grew} grew. Time to harvest!`);
  } else if (grew > 0) {
    say(state, `Day ${state.day}: ${grew} watered crop${grew === 1 ? '' : 's'} grew in the night.`);
  } else {
    say(state, `Day ${state.day}: a quiet night. Nothing was watered, so nothing grew.`);
  }
}
