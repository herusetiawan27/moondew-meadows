// crops.js — the five Moondew Meadows crops: what they cost, how long they
// take, what they pay, and how their growth stages are named. Every crop
// matures on its own schedule so the player always chooses between a quick
// small payoff and a slow large one.

export const CROPS = [
  {
    id: 'emberroot',
    name: 'Emberroot',
    blurb: 'A fiery little radish. Ready almost before you miss it.',
    seedCost: 2,
    days: 2,
    price: 7,
    stages: ['seed', 'sprout', 'leafy top', 'ripe'],
    leaf: '#3f9e4d',
    body: '#e5484d',
    accent: '#ffd7d7',
  },
  {
    id: 'sunspike',
    name: 'Sunspike Carrot',
    blurb: 'A sweet orange spike that loves a sunny row.',
    seedCost: 3,
    days: 3,
    price: 12,
    stages: ['seed', 'sprout', 'fern top', 'shoulders up', 'ripe'],
    leaf: '#57ab5a',
    body: '#f08c1e',
    accent: '#ffe1b3',
  },
  {
    id: 'rubyvine',
    name: 'Rubyvine Tomato',
    blurb: 'Climbs its little trellis and blushes red in bunches.',
    seedCost: 5,
    days: 4,
    price: 19,
    stages: ['seed', 'sprout', 'vine', 'green fruit', 'ripe'],
    leaf: '#2e7d46',
    body: '#d92b2b',
    accent: '#ffb3a0',
  },
  {
    id: 'moondew',
    name: 'Moondew Melon',
    blurb: 'Pale and sweet. Worth double at the Harvest Festival.',
    seedCost: 7,
    days: 5,
    price: 26,
    festivalBonus: true,
    stages: ['seed', 'sprout', 'trailing vine', 'pale melon', 'ripe'],
    leaf: '#4da38a',
    body: '#bfe6da',
    accent: '#5b7fa6',
  },
  {
    id: 'hearthpumpkin',
    name: 'Hearth Pumpkin',
    blurb: 'The slow giant. Plant it early or not at all.',
    seedCost: 8,
    days: 6,
    price: 36,
    stages: ['seed', 'sprout', 'broad leaves', 'green pumpkin', 'ripe'],
    leaf: '#6aa84f',
    body: '#e8760a',
    accent: '#c85a00',
  },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? CROPS[0];
}

// The growth stage index (0-based) for a crop that has grown `growth`
// days out of its full `days`. The last stage always means ripe.
export function stageIndex(crop, growth) {
  const last = crop.stages.length - 1;
  if (growth >= crop.days) return last;
  return Math.min(last - 1, Math.floor((growth / crop.days) * last));
}

export function isRipe(crop, growth) {
  return growth >= crop.days;
}
