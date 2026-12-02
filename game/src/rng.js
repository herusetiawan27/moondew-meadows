// rng.js — a tiny seeded random number generator (mulberry32).
// The meadow's decorative scatter (grass tufts, pebbles, wildflowers) is drawn
// from a fixed seed so the garden looks the same on every visit and every
// screenshot shows the garden the maker actually framed.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A stable scatter of `count` points inside a rectangle, from a seed.
export function scatter(seed, count, width, height) {
  const next = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: next() * width, y: next() * height, r: next() });
  }
  return points;
}
