// crops.js — the Moondew Meadows crop catalogue.
// Every crop trades seed cost and patience against its market price, and each
// one drinks a full watering before it will grow for that day. The numbers
// here are the whole economy of the game: garden.js reads them to grow beds,
// actions.js reads them to plant and to sell, render.js reads them to draw.

export const CROPS = {
  turnip: {
    id: 'turnip',
    name: 'Turnip',
    seedCost: 4,
    daysToRipe: 2,
    sellPrice: 11,
    leaf: '#4d9b47',
    leafDark: '#35703a',
    fruit: '#f5eedd',
    fruitTrim: '#b678c9',
    blurb: 'Ripe in 2 watered days. The sprinter of the meadow.',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    seedCost: 8,
    daysToRipe: 4,
    sellPrice: 26,
    leaf: '#3f9142',
    leafDark: '#2c6e35',
    fruit: '#e2483d',
    fruitTrim: '#c23327',
    blurb: 'Ripe in 4 watered days. Steady, round and reliable.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedCost: 14,
    daysToRipe: 6,
    sellPrice: 52,
    leaf: '#5aa24c',
    leafDark: '#3c7031',
    fruit: '#ef8f2c',
    fruitTrim: '#cf6f14',
    blurb: 'Ripe in 6 watered days. Slow, huge, worth the wait.',
  },
  moondew: {
    id: 'moondew',
    name: 'Moondew Berry',
    seedCost: 22,
    daysToRipe: 8,
    sellPrice: 95,
    leaf: '#4b8f6d',
    leafDark: '#2f6249',
    fruit: '#7ec8f7',
    fruitTrim: '#3f8fd2',
    blurb: 'Ripe in 8 watered days. Glows faintly at dusk; festivals love it.',
  },
};

// The order the seed palette shows the crops in, cheapest first.
export const CROP_ORDER = ['turnip', 'tomato', 'pumpkin', 'moondew'];

export function cropById(id) {
  return CROPS[id] ?? CROPS.turnip;
}
