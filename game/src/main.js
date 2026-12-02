// main.js — Moondew Meadows: boot, the day loop, and the wiring between
// the garden, the season, the panels and the canvas. One spring, 14 days:
// plant, water, harvest, sell — and be rich by the Harvest Festival.

import { CROPS, cropById } from './crops.js';
import { newGarden, plant, water, harvest, growOvernight, ENERGY_PER_DAY } from './garden.js';
import { SEASON_DAYS, FESTIVAL_DAY, GOAL_COINS, weatherOn, demandCropId, priceFor } from './season.js';
import { drawScene, makeParticles, burst, bedRect } from './render.js';
import { buildCalendar, buildSeedPouch, updateUi, showSeasonEnd } from './ui.js';
import { bindInput } from './input.js';
import { applyShotPreset } from './shots.js';
import * as sfx from './audio.js';

const cropIds = CROPS.map((c) => c.id);

const state = {
  garden: newGarden(cropIds),
  day: 1,
  tool: 'plant',
  cropId: 'emberroot',
  hoverBed: -1,
  ripened: new Set(),
  particles: makeParticles(),
  message: 'Spring is here. Pick a seed, click a bed to plant it — and mind the rain on day 4.',
  over: false,
};

const $ = (id) => document.getElementById(id);
const refs = {
  dayLine: $('day-line'),
  coins: $('coins'),
  energy: $('energy'),
  goalBar: $('goal-bar'),
  goalText: $('goal-text'),
  basket: $('basket'),
  demand: $('demand'),
  sellButton: $('sell-button'),
  message: $('message'),
  endPanel: $('end-panel'),
  endTitle: $('end-title'),
  endText: $('end-text'),
  toolButtons: [...document.querySelectorAll('.tool-button')],
  calCells: buildCalendar($('calendar')),
  seedChips: buildSeedPouch($('seed-pouch'), (id) => {
    state.cropId = id;
    state.tool = 'plant';
    refresh();
  }),
};

function demandId() {
  return demandCropId(state.day, cropIds);
}

function refresh() {
  updateUi(refs, { ...state, demandId: demandId() });
}

function say(text) {
  state.message = text;
  refresh();
}

function actOnBed(index, rect) {
  if (state.over) return;
  const g = state.garden;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  let result;
  if (state.tool === 'plant') {
    result = plant(g, index, state.cropId, state.day);
    if (result.ok) {
      sfx.soundPlant();
      burst(state.particles, cx, cy, '#7fae4c', 8, 30, -40);
    }
  } else if (state.tool === 'water') {
    result = water(g, index);
    if (result.ok) {
      sfx.soundWater();
      burst(state.particles, cx, cy - 14, '#3d9be9', 14, 26, 30);
    }
  } else {
    result = harvest(g, index);
    if (result.ok) {
      sfx.soundHarvest();
      burst(state.particles, cx, cy - 8, '#ffd94d', 12, 40, -70);
    }
  }
  say(result.why);
}

function sellBasket() {
  if (state.over) return;
  const g = state.garden;
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = g.basket[crop.id] ?? 0;
    if (n > 0) {
      total += priceFor(crop, state.day, demandId()) * n;
      count += n;
    }
  }
  if (count === 0) return;
  g.basket = {};
  g.coins += total;
  g.sold += total;
  sfx.soundCoin();
  say(`Sold ${count} from the basket for ${total} coins.`);
}

function sleep() {
  if (state.over) return;
  const g = state.garden;
  sfx.soundSleep();
  const ripenedNow = growOvernight(g, weatherOn(state.day).kind);
  state.ripened = new Set(ripenedNow);
  if (state.day >= SEASON_DAYS) {
    state.over = true;
    refresh();
    showSeasonEnd(refs, g, g.coins >= GOAL_COINS);
    return;
  }
  state.day += 1;
  g.energy = ENERGY_PER_DAY;
  const w = weatherOn(state.day);
  let note = `Day ${state.day}: ${w.label.toLowerCase()}${w.kind === 'rain' ? ' — every bed is soaked' : ''}.`;
  if (ripenedNow.length) note += ` ${ripenedNow.length} bed${ripenedNow.length > 1 ? 's' : ''} ripened overnight!`;
  if (state.day === FESTIVAL_DAY) note += ' Festival day — everything sells dear!';
  say(note);
}

for (const btn of refs.toolButtons) {
  btn.addEventListener('click', () => {
    state.tool = btn.dataset.tool;
    refresh();
  });
}
refs.sellButton.addEventListener('click', sellBasket);
$('sleep-button').addEventListener('click', sleep);
$('again-button').addEventListener('click', () => window.location.reload());

const canvas = $('garden');
const ctx = canvas.getContext('2d');
bindInput(canvas, {
  onHover: (index) => { state.hoverBed = index; },
  onBed: actOnBed,
  onTool: (tool) => { state.tool = tool; refresh(); },
  onCrop: (i) => {
    if (CROPS[i]) {
      state.cropId = CROPS[i].id;
      state.tool = 'plant';
      refresh();
    }
  },
  onSleep: sleep,
});

applyShotPreset(state);
refresh();

function frame(now) {
  const time = now / 1000;
  drawScene(ctx, {
    garden: state.garden,
    day: state.day,
    weatherKind: weatherOn(state.day).kind,
    tool: state.tool,
    hoverBed: state.hoverBed,
    ripened: state.ripened,
    particles: state.particles,
    time,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
