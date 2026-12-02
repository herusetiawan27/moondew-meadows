// shots.js — staged gardens for the maker's screenshots, reached with a
// ?shot= address (the names live in shots.json). Each preset writes a
// real, reachable garden state — crops planted on earlier days at honest
// growth and moisture — so a screenshot shows the game exactly as play
// leaves it, only arranged for the camera.

import { cropById } from './crops.js';

function setBed(garden, index, cropId, growthDays, moisture) {
  const bed = garden.beds[index];
  bed.cropId = cropId;
  bed.growth = growthDays;
  bed.moisture = moisture;
  bed.plantedDay = 1;
}

const PRESETS = {
  // The cover: a mid-spring garden at its most varied — ripe beds glowing,
  // young sprouts beside them, the watering can in hand.
  cover(state) {
    const g = state.garden;
    state.day = 6;
    state.tool = 'water';
    state.message = 'Day 6: the Emberroots are ripe and a Moondew Melon gleams — water the dry rows before sleep.';
    setBed(g, 0, 'emberroot', 2, 82); // ripe
    setBed(g, 1, 'sunspike', 3, 64); // ripe
    setBed(g, 2, 'rubyvine', 2.5, 45);
    setBed(g, 3, 'moondew', 1, 90);
    setBed(g, 4, 'hearthpumpkin', 3, 55);
    setBed(g, 6, 'emberroot', 0.5, 100);
    setBed(g, 7, 'rubyvine', 4, 70); // ripe
    setBed(g, 8, 'sunspike', 1.5, 25);
    setBed(g, 9, 'moondew', 5, 60); // ripe
    setBed(g, 13, 'hearthpumpkin', 6, 48); // ripe
    setBed(g, 14, 'sunspike', 0, 100);
    setBed(g, 19, 'emberroot', 1, 35);
    g.coins = 47;
    g.energy = 6;
    g.basket = { emberroot: 2, sunspike: 1 };
    g.seeds = { emberroot: 3, sunspike: 2, rubyvine: 2, moondew: 1, hearthpumpkin: 2 };
    for (const i of [0, 1, 7, 9, 13]) state.ripened.add(i);
  },
  // Early spring: fresh rows, the seed pouch in hand, everything ahead.
  planting(state) {
    const g = state.garden;
    state.day = 3;
    state.tool = 'plant';
    state.cropId = 'rubyvine';
    state.message = 'Day 3: fresh rows going in. Rain is due tomorrow — plant the thirsty crops now.';
    setBed(g, 0, 'emberroot', 2, 76); // ripe
    setBed(g, 1, 'emberroot', 1, 88);
    setBed(g, 2, 'sunspike', 1.5, 52);
    setBed(g, 6, 'sunspike', 0.5, 95);
    setBed(g, 7, 'hearthpumpkin', 1, 68);
    setBed(g, 12, 'moondew', 0, 100);
    g.coins = 24;
    g.energy = 8;
    g.seeds = { emberroot: 2, sunspike: 3, rubyvine: 2, moondew: 2, hearthpumpkin: 1 };
  },
  // Late spring: a heavy garden near the festival, basket filling up.
  harvest(state) {
    const g = state.garden;
    state.day = 11;
    state.tool = 'harvest';
    state.message = 'Day 11: five beds ripe at once, and the market wants Moondew Melon — pick and sell!';
    setBed(g, 0, 'hearthpumpkin', 6, 58); // ripe
    setBed(g, 1, 'moondew', 5, 66); // ripe
    setBed(g, 2, 'rubyvine', 4, 42); // ripe
    setBed(g, 3, 'sunspike', 2, 20);
    setBed(g, 5, 'emberroot', 2, 74); // ripe
    setBed(g, 8, 'moondew', 3.5, 84);
    setBed(g, 9, 'rubyvine', 1.5, 30);
    setBed(g, 15, 'hearthpumpkin', 4.5, 50);
    setBed(g, 20, 'sunspike', 3, 92); // ripe
    g.coins = 118;
    g.energy = 5;
    g.basket = { emberroot: 3, rubyvine: 2, moondew: 1, hearthpumpkin: 1 };
    g.seeds = { emberroot: 1, sunspike: 0, rubyvine: 1, moondew: 2, hearthpumpkin: 0 };
    for (const i of [0, 1, 2, 5, 20]) state.ripened.add(i);
  },
  // Festival morning: the calendar's last day, melons and pumpkins ripe.
  festival(state) {
    const g = state.garden;
    state.day = 14;
    state.tool = 'water';
    state.message = 'Festival day! Everything sells for +50% and Moondew Melons pay double — harvest it all.';
    setBed(g, 0, 'moondew', 5, 78); // ripe
    setBed(g, 1, 'moondew', 5, 88); // ripe
    setBed(g, 2, 'hearthpumpkin', 6, 62); // ripe
    setBed(g, 3, 'rubyvine', 4, 55); // ripe
    setBed(g, 7, 'emberroot', 2, 95); // ripe
    setBed(g, 8, 'sunspike', 3, 70); // ripe
    setBed(g, 13, 'moondew', 2.5, 40);
    g.coins = 163;
    g.energy = 9;
    g.basket = { moondew: 2, hearthpumpkin: 1 };
    g.seeds = { emberroot: 2, sunspike: 1, rubyvine: 0, moondew: 1, hearthpumpkin: 1 };
    for (const i of [0, 1, 2, 3, 7, 8]) state.ripened.add(i);
  },
};

export function applyShotPreset(state) {
  const name = new URLSearchParams(window.location.search).get('shot');
  if (name && PRESETS[name]) {
    PRESETS[name](state);
    return name;
  }
  return null;
}

export function cropName(id) {
  return cropById(id).name;
}
