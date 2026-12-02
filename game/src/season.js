// season.js — the spring calendar: 14 days, the weather written on each
// one, the market's daily demand, and what happens when a day ends.

export const SEASON_NAME = 'Spring';
export const SEASON_DAYS = 14;
export const FESTIVAL_DAY = 14;
export const GOAL_COINS = 150;

// Weather is fixed for the season and shown on the calendar from day 1,
// so a gardener can plant thirsty crops ahead of the rain.
// kind: 'sun' | 'cloud' | 'rain'
export const WEATHER = [
  { kind: 'sun', label: 'Sunny' },
  { kind: 'sun', label: 'Sunny' },
  { kind: 'cloud', label: 'Cloudy' },
  { kind: 'rain', label: 'Rain' },
  { kind: 'sun', label: 'Sunny' },
  { kind: 'cloud', label: 'Cloudy' },
  { kind: 'sun', label: 'Sunny' },
  { kind: 'rain', label: 'Rain' },
  { kind: 'sun', label: 'Sunny' },
  { kind: 'cloud', label: 'Cloudy' },
  { kind: 'sun', label: 'Sunny' },
  { kind: 'rain', label: 'Rain' },
  { kind: 'cloud', label: 'Cloudy' },
  { kind: 'sun', label: 'Festival sun' },
];

export function weatherOn(day) {
  return WEATHER[Math.min(day, SEASON_DAYS) - 1];
}

// How much moisture a night of this weather leaves in the soil, and how
// much the sun drinks. Rain soaks every bed to full.
export const MOISTURE_NIGHT = {
  sun: -38,
  cloud: -18,
  rain: 100,
};

// One crop is in demand each day and sells for double. The demanded crop
// rotates deterministically so the calendar and the market can be planned
// together; the festival pays +50% on everything.
export function demandCropId(day, cropIds) {
  return cropIds[(day * 2 + 1) % cropIds.length];
}

export function priceFor(crop, day, demandId) {
  let price = crop.price;
  if (crop.id === demandId) price *= 2;
  if (day === FESTIVAL_DAY) price = Math.round(price * 1.5);
  if (crop.festivalBonus && day === FESTIVAL_DAY) price *= 2;
  return price;
}

export function isFestival(day) {
  return day === FESTIVAL_DAY;
}
