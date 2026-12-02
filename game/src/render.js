// render.js — everything the canvas shows: the sky, the fence, the 24
// soil beds with their moisture, every crop drawn at its growth stage,
// the gardener holding the tool in hand, and the little bursts of drops
// and sparkles that answer each action at once.

import { COLS, ROWS } from './garden.js';
import { cropById, stageIndex, isRipe } from './crops.js';

export const VIEW_W = 880;
export const VIEW_H = 600;
const BED_W = 104;
const BED_H = 102;
const GAP = 12;
const GRID_X = 172;
const GRID_Y = 92;

export function bedRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return { x: GRID_X + col * (BED_W + GAP), y: GRID_Y + row * (BED_H + GAP), w: BED_W, h: BED_H };
}

export function bedAt(px, py) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// Particles: one burst list the main loop advances and this file draws.
export function makeParticles() {
  return [];
}

export function burst(particles, x, y, color, count, spread = 46, up = -60) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * spread * 2,
      vy: up * (0.4 + Math.random() * 0.8),
      life: 0.55 + Math.random() * 0.4,
      age: 0,
      color,
      size: 2 + Math.random() * 3,
    });
  }
}

function stepParticles(particles, dt) {
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].age >= particles[i].life) particles.splice(i, 1);
  }
}

export function drawScene(ctx, view) {
  const { garden, day, weatherKind, tool, hoverBed, ripened, particles, time } = view;
  drawSky(ctx, weatherKind, time);
  drawGrass(ctx);
  for (let i = 0; i < garden.beds.length; i++) drawBed(ctx, garden.beds[i], i, ripened.has(i), time);
  if (hoverBed >= 0) outlineBed(ctx, hoverBed, '#fff7d6');
  drawGardener(ctx, tool, time);
  stepParticles(particles, 1 / 30);
  drawParticles(ctx, particles);
  if (weatherKind === 'rain') drawRain(ctx, time);
}

function drawSky(ctx, weatherKind, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 84);
  grad.addColorStop(0, weatherKind === 'rain' ? '#8fa8bf' : '#aee3f5');
  grad.addColorStop(1, weatherKind === 'rain' ? '#b9c9d6' : '#e8f9ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 84);
  // sun
  ctx.fillStyle = weatherKind === 'rain' ? '#d8dee2' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(806, 40, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[120, 34, 1], [330, 24, 0.7], [560, 42, 0.85]]) {
    const drift = Math.sin(time * 0.12 + cx) * 6;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 18 * s + drift, cy + 3, 22 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGrass(ctx) {
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(0, 84, VIEW_W, VIEW_H - 84);
  ctx.fillStyle = '#a5dd85';
  for (let x = 0; x < VIEW_W; x += 46) {
    for (let y = 110; y < VIEW_H; y += 52) {
      ctx.fillRect(x + ((y * 7) % 13), y, 16, 3);
    }
  }
  // the path the gardener stands on
  ctx.fillStyle = '#e8d3a2';
  ctx.fillRect(0, 84, 148, VIEW_H - 84);
  ctx.fillStyle = '#dcc48d';
  for (let y = 120; y < VIEW_H; y += 44) ctx.fillRect(10, y, 128, 4);
}

function soilColor(moisture) {
  // dry soil is pale tan, soaked soil is deep brown
  const t = moisture / 100;
  const r = Math.round(196 - 96 * t);
  const g = Math.round(158 - 84 * t);
  const b = Math.round(108 - 52 * t);
  return `rgb(${r},${g},${b})`;
}

function drawBed(ctx, bed, index, justRipened, time) {
  const r = bedRect(index);
  ctx.fillStyle = '#b07a45';
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = soilColor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // tilled rows
  ctx.strokeStyle = 'rgba(90,55,25,0.25)';
  ctx.lineWidth = 3;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * k);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * k);
    ctx.stroke();
  }
  if (bed.cropId) {
    const crop = cropById(bed.cropId);
    const stage = stageIndex(crop, bed.growth);
    drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 8, bed.moisture <= 0);
    if (isRipe(crop, bed.growth)) {
      const pulse = 3 + Math.sin(time * 3 + index) * 1.2;
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 10);
      ctx.stroke();
      drawSparkle(ctx, r.x + r.w - 16, r.y + 14, pulse);
      drawSparkle(ctx, r.x + 16, r.y + r.h - 14, pulse * 0.7);
      if (justRipened) drawSparkle(ctx, r.x + r.w / 2, r.y + 12, pulse + 3);
    }
  }
  // moisture meter along the bed's foot
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  roundRect(ctx, r.x + 8, r.y + r.h - 11, r.w - 16, 5, 3);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 40 ? '#3d9be9' : '#e0a23d';
  if (bed.moisture > 0) {
    roundRect(ctx, r.x + 8, r.y + r.h - 11, ((r.w - 16) * bed.moisture) / 100, 5, 3);
    ctx.fill();
  }
}

function outlineBed(ctx, index, color) {
  const r = bedRect(index);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
  ctx.stroke();
}

// One plant, drawn from its crop's own shapes. `stage` runs 0..last;
// the last stage is always the ripe plant in full colour.
function drawPlant(ctx, crop, stage, cx, cy, wilted) {
  const last = crop.stages.length - 1;
  const f = stage / last; // 0 seed .. 1 ripe
  const s = 0.45 + f * 0.85;
  ctx.save();
  ctx.translate(cx, cy);
  if (wilted && stage > 0) ctx.rotate(0.06);
  if (stage === 0) {
    ctx.fillStyle = '#5b4632';
    for (const [dx, dy] of [[-10, 2], [0, 6], [10, 1]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3.4, 2.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const leaf = wilted ? '#9aa24f' : crop.leaf;
  if (crop.id === 'emberroot') drawEmberroot(ctx, crop, f, s, leaf);
  else if (crop.id === 'sunspike') drawSunspike(ctx, crop, f, s, leaf);
  else if (crop.id === 'rubyvine') drawRubyvine(ctx, crop, f, s, leaf);
  else if (crop.id === 'moondew') drawMoondew(ctx, crop, f, s, leaf);
  else drawHearthPumpkin(ctx, crop, f, s, leaf);
  ctx.restore();
}

function leafBall(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, rr] of [[0, 0, r], [-r * 0.7, r * 0.25, r * 0.7], [r * 0.7, r * 0.25, r * 0.7], [0, -r * 0.55, r * 0.75]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, rr, rr * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEmberroot(ctx, crop, f, s, leaf) {
  leafBall(ctx, 0, -16 * s, 15 * s, leaf);
  if (f >= 0.6) {
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.ellipse(0, 6, 11 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.beginPath();
    ctx.ellipse(0, 13 * s, 5 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSunspike(ctx, crop, f, s, leaf) {
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 3.4 * s;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(i * 6 * s, -12 * s, i * 9 * s, -22 * s - Math.abs(i) * -2);
    ctx.stroke();
  }
  if (f >= 0.75) {
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.ellipse(0, 2, 6.4 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRubyvine(ctx, crop, f, s, leaf) {
  ctx.strokeStyle = '#8a6b42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14 * s, 14);
  ctx.lineTo(-14 * s, -26 * s);
  ctx.moveTo(14 * s, 14);
  ctx.lineTo(14 * s, -26 * s);
  ctx.moveTo(-14 * s, -12 * s);
  ctx.lineTo(14 * s, -12 * s);
  ctx.stroke();
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(-12 * s, -6 * s, -13 * s, -20 * s);
  ctx.quadraticCurveTo(-4 * s, -30 * s, 6 * s, -18 * s);
  ctx.quadraticCurveTo(12 * s, -10 * s, 13 * s, -22 * s);
  ctx.stroke();
  leafBall(ctx, -10 * s, -8 * s, 8 * s, leaf);
  leafBall(ctx, 11 * s, -16 * s, 7 * s, leaf);
  if (f >= 0.6) {
    const fruit = f >= 1 ? crop.body : '#7fae4c';
    ctx.fillStyle = fruit;
    for (const [dx, dy] of [[-8, -2], [4, -10], [10, 2]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 5.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawMoondew(ctx, crop, f, s, leaf) {
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(-20 * s, 4, -24 * s, -6 * s);
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(18 * s, 2, 24 * s, -10 * s);
  ctx.stroke();
  leafBall(ctx, -18 * s, -4 * s, 8 * s, leaf);
  leafBall(ctx, 18 * s, -8 * s, 8 * s, leaf);
  if (f >= 0.6) {
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.ellipse(0, 6, 15 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-3 * s, 3 * s, 6 * s, 0.4, 2.2);
    ctx.stroke();
  }
}

function drawHearthPumpkin(ctx, crop, f, s, leaf) {
  leafBall(ctx, -14 * s, 2, 11 * s, leaf);
  leafBall(ctx, 14 * s, 2, 11 * s, leaf);
  leafBall(ctx, 0, -8 * s, 10 * s, leaf);
  if (f >= 0.6) {
    ctx.fillStyle = f >= 1 ? crop.body : '#8fae4c';
    ctx.beginPath();
    ctx.ellipse(0, 8, 16 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.accent;
    ctx.lineWidth = 1.6;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, 8, 5.4 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(-2, -6 * s, 4, 6 * s);
  }
}

function drawSparkle(ctx, x, y, r) {
  ctx.fillStyle = '#ffe873';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// The gardener stands on the path and holds the tool in hand, big and
// plain to read: seed pouch, watering can, or harvest basket.
function drawGardener(ctx, tool, time) {
  const x = 74;
  const bob = Math.sin(time * 1.6) * 1.6;
  const y = 452 + bob;
  ctx.save();
  ctx.translate(x, y + 62);
  ctx.scale(1.18, 1.18);
  ctx.translate(-x, -(y + 62));
  // legs and boots
  ctx.fillStyle = '#5b7fa6';
  ctx.fillRect(x - 13, y + 38, 10, 20);
  ctx.fillRect(x + 3, y + 38, 10, 20);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x - 15, y + 56, 13, 6);
  ctx.fillRect(x + 2, y + 56, 13, 6);
  // apron body
  ctx.fillStyle = '#e2725b';
  roundRect(ctx, x - 17, y + 2, 34, 40, 9);
  ctx.fill();
  ctx.fillStyle = '#f4e3c1';
  roundRect(ctx, x - 10, y + 18, 20, 16, 4);
  ctx.fill();
  // head and straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0d060';
  ctx.beginPath();
  ctx.ellipse(x, y - 20, 21, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 25, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // arm reaching out, holding the tool
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 12);
  ctx.lineTo(x + 34, y + 22);
  ctx.stroke();
  drawToolInHand(ctx, tool, x + 40, y + 24);
  ctx.restore();
}

function drawToolInHand(ctx, tool, x, y) {
  if (tool === 'water') {
    // the watering can: body, spout with a rose head, handle
    ctx.fillStyle = '#3d9be9';
    roundRect(ctx, x - 6, y - 8, 26, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#2f7fc4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 2);
    ctx.lineTo(x + 34, y + 6);
    ctx.stroke();
    ctx.fillStyle = '#2f7fc4';
    ctx.beginPath();
    ctx.ellipse(x + 37, y + 8, 5, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f7fc4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 6, y - 12, 9, Math.PI, 0);
    ctx.stroke();
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#b07a45';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 2);
    ctx.lineTo(x + 16, y - 2);
    ctx.lineTo(x + 11, y + 14);
    ctx.lineTo(x - 7, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a30';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 2, y - 4, 12, Math.PI, 0);
    ctx.stroke();
  } else {
    // seed pouch with seeds showing
    ctx.fillStyle = '#7a9e43';
    roundRect(ctx, x - 8, y - 4, 22, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#5b4632';
    for (const [dx, dy] of [[-2, 0], [5, 2], [2, -3]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, 2.6, 1.9, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(190,220,245,0.65)';
  ctx.lineWidth = 2;
  const off = (time * 260) % 46;
  ctx.beginPath();
  for (let x = 150; x < VIEW_W; x += 34) {
    for (let y = 84; y < VIEW_H; y += 46) {
      ctx.moveTo(x + ((y * 3) % 17), y + off - 46);
      ctx.lineTo(x + ((y * 3) % 17) - 4, y + off - 32);
    }
  }
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
