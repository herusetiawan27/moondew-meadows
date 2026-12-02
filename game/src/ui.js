// ui.js — the panels around the garden: the season calendar along the
// top, the tool belt, the seed pouch, the harvest basket and market, and
// the message line that answers every action. The canvas draws the beds;
// everything the player reads lives here.

import { CROPS } from './crops.js';
import { SEASON_DAYS, FESTIVAL_DAY, GOAL_COINS, weatherOn, priceFor } from './season.js';

const WEATHER_ICON = { sun: '☀', cloud: '☁', rain: '🌧' };

export function buildCalendar(el) {
  el.innerHTML = '';
  const cells = [];
  for (let day = 1; day <= SEASON_DAYS; day++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    const w = weatherOn(day);
    cell.innerHTML = `<span class="cal-num">${day}</span><span class="cal-ico">${day === FESTIVAL_DAY ? '🎉' : WEATHER_ICON[w.kind]}</span>`;
    cell.title = day === FESTIVAL_DAY ? `Day ${day} — Harvest Festival!` : `Day ${day} — ${w.label}`;
    el.appendChild(cell);
    cells.push(cell);
  }
  return cells;
}

export function buildSeedPouch(el, onPick) {
  el.innerHTML = '';
  const chips = new Map();
  for (const crop of CROPS) {
    const chip = document.createElement('button');
    chip.className = 'seed-chip';
    chip.type = 'button';
    chip.innerHTML = `
      <span class="seed-dot" style="background:${crop.body}"></span>
      <span class="seed-name">${crop.name}</span>
      <span class="seed-meta"></span>`;
    chip.addEventListener('click', () => onPick(crop.id));
    el.appendChild(chip);
    chips.set(crop.id, chip);
  }
  return chips;
}

export function updateUi(refs, state) {
  const { garden, day, tool, cropId, demandId, message } = state;
  refs.dayLine.textContent = `Spring · Day ${day} of ${SEASON_DAYS} — ${weatherOn(day).label}${day === FESTIVAL_DAY ? ' · Harvest Festival!' : ''}`;
  refs.coins.textContent = `🪙 ${garden.coins}`;
  refs.energy.textContent = '⚡'.repeat(garden.energy) + '·'.repeat(Math.max(0, 10 - garden.energy));
  refs.goalBar.style.width = `${Math.min(100, (garden.coins / GOAL_COINS) * 100)}%`;
  refs.goalText.textContent = `Goal: ${GOAL_COINS} coins by the festival — ${garden.coins} so far`;

  refs.calCells.forEach((cell, i) => {
    cell.classList.toggle('today', i + 1 === day);
    cell.classList.toggle('past', i + 1 < day);
  });

  for (const btn of refs.toolButtons) {
    btn.classList.toggle('active', btn.dataset.tool === tool);
  }

  for (const crop of CROPS) {
    const chip = refs.seedChips.get(crop.id);
    const seeds = garden.seeds[crop.id] ?? 0;
    chip.classList.toggle('active', crop.id === cropId);
    chip.querySelector('.seed-meta').textContent =
      `×${seeds} · ${crop.days}d · sells ${crop.price} · seed ${crop.seedCost}`;
    chip.title = crop.blurb;
  }

  const basketRows = CROPS.filter((c) => (garden.basket[c.id] ?? 0) > 0);
  refs.basket.innerHTML = basketRows.length
    ? basketRows.map((c) => `<div class="basket-row"><span>${c.name}</span><b>×${garden.basket[c.id]}</b><span>${priceFor(c, day, demandId)} 🪙 each</span></div>`).join('')
    : '<div class="basket-empty">Basket is empty — harvest something ripe.</div>';
  const demand = CROPS.find((c) => c.id === demandId);
  refs.demand.textContent = day === FESTIVAL_DAY
    ? 'Festival day: everything sells for +50% — Moondew Melon pays double!'
    : `Today the market wants ${demand.name} — it pays double.`;
  const basketCount = Object.values(garden.basket).reduce((a, b) => a + b, 0);
  refs.sellButton.disabled = basketCount === 0;
  refs.sellButton.textContent = basketCount ? `Sell the basket (${basketCount})` : 'Sell the basket';

  if (message) refs.message.textContent = message;
}

export function showSeasonEnd(refs, garden, won) {
  refs.endTitle.textContent = won ? '🌻 Master Gardener!' : '🌱 The festival has come and gone';
  refs.endText.textContent =
    `You finish spring with ${garden.coins} coins, ${garden.harvestedCount} crops harvested ` +
    `and ${garden.sold} coins earned at the market.` +
    (won ? ' The Hollow throws you a parade of wheelbarrows.' : ` The goal was ${GOAL_COINS} coins — the garden keeps its secrets for next spring.`);
  refs.endPanel.hidden = false;
}
