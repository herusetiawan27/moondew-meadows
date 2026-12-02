// hud.js — the page around the canvas: the season calendar, the coin purse,
// the tool palette, the seed and harvest inventory, the log line and the
// Spring Festival summary panel. Everything here is plain DOM, updated from
// the season state after every action.

import { CROP_ORDER, CROPS } from './crops.js';
import { SEASON_DAYS } from './garden.js';

function el(id) {
  return document.getElementById(id);
}

function toolKey(tool) {
  return tool.kind === 'seed' ? `seed:${tool.crop}` : tool.kind;
}

// Build the tool palette once: four seed packets, the watering can and the
// harvest basket. Each button says what it costs and what it pays.
export function buildPalette(state, onSelect) {
  const palette = el('palette');
  palette.innerHTML = '';
  const buttons = new Map();

  function addButton(key, html, tool) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tool';
    button.innerHTML = html;
    button.addEventListener('click', () => onSelect(tool));
    palette.appendChild(button);
    buttons.set(key, button);
  }

  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    addButton(
      `seed:${id}`,
      `<span class="swatch" style="background:${crop.fruit}"></span>` +
        `<span class="tool-name">${crop.name} seeds</span>` +
        `<span class="tool-note">${crop.seedCost} coins · ripe in ${crop.daysToRipe} days · sells ${crop.sellPrice}</span>`,
      { kind: 'seed', crop: id },
    );
  }
  addButton(
    'water',
    `<span class="swatch" style="background:#57b6e8"></span>` +
      `<span class="tool-name">Watering Can</span>` +
      `<span class="tool-note">One drink a day makes a crop grow overnight</span>`,
    { kind: 'water', crop: state.tool.crop },
  );
  addButton(
    'basket',
    `<span class="swatch" style="background:#c98d54"></span>` +
      `<span class="tool-name">Harvest Basket</span>` +
      `<span class="tool-note">Pick ripe, sparkling crops and sell them at once</span>`,
    { kind: 'basket', crop: state.tool.crop },
  );
  return buttons;
}

export function renderHud(state, buttons) {
  el('day-label').textContent = state.festival
    ? 'Spring Festival Day!'
    : `Day ${state.day} of ${SEASON_DAYS} · Spring`;
  el('coins').textContent = `${state.coins} coins`;

  const dots = el('cal-dots');
  dots.innerHTML = '';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const dot = document.createElement('span');
    dot.className = 'cal-dot' + (d < state.day || state.festival ? ' past' : d === state.day ? ' today' : '');
    dot.textContent = String(d);
    dots.appendChild(dot);
  }

  const active = toolKey(state.tool);
  for (const [key, button] of buttons) {
    button.classList.toggle('selected', key === active);
  }

  const hand = state.tool.kind === 'seed'
    ? `${CROPS[state.tool.crop].name} seeds`
    : state.tool.kind === 'water'
      ? 'Watering can'
      : 'Harvest basket';
  el('hand').textContent = `In hand: ${hand}`;

  const inv = el('inventory-list');
  inv.innerHTML = '';
  for (const id of CROP_ORDER) {
    const row = document.createElement('div');
    row.className = 'inv-row';
    row.innerHTML =
      `<span class="swatch" style="background:${CROPS[id].fruit}"></span>` +
      `<span>${CROPS[id].name}</span><strong>${state.inventory[id]}</strong>`;
    inv.appendChild(row);
  }
  el('harvested-total').textContent =
    `${state.totals.harvested} harvested · ${state.totals.earned} coins earned this season`;

  el('log').textContent = state.log[state.log.length - 1] ?? '';

  const sleep = el('sleep');
  if (state.festival) {
    sleep.textContent = 'Season complete — play again?';
  } else if (state.day === SEASON_DAYS) {
    sleep.textContent = 'Sleep → wake to the Spring Festival!';
  } else {
    sleep.textContent = `Sleep → start Day ${state.day + 1}`;
  }

  const panel = el('festival');
  if (state.festival) {
    el('festival-rank').textContent = state.rank;
    el('festival-stats').textContent =
      `${state.totals.harvested} crops harvested · ${state.totals.planted} planted · ` +
      `${state.totals.earned} coins earned · ${state.coins} coins in the purse`;
    panel.hidden = false;
  } else {
    panel.hidden = true;
  }
}
