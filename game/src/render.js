// render.js — all of the meadow's drawing, on one 2D canvas.
// The garden is drawn fresh every frame from the season state: grass with
// mow stripes and a picket fence, twelve soil beds whose colour deepens when
// watered, and each crop drawn at its growth stage — seeds, sprout, young
// plant, budding, and ripe with a sparkle. In festival mode the fence wears
// bunting and string lights. The tool in hand follows the pointer: a
// watering can, a seed packet, or a harvest basket.

import { cropById } from './crops.js';
import { GRID_COLS, GRID_ROWS, isRipe, stageOf } from './garden.js';
import { scatter } from './rng.js';

export const MEADOW_W = 880;
export const MEADOW_H = 648;

const BED_X = 70;
const BED_Y = 150;
const BED_W = 170;
const BED_H = 130;
const BED_GAP = 20;

export function bedRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: BED_X + col * (BED_W + BED_GAP),
    y: BED_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

// Decorative scatter is seeded once, so every frame and every screenshot
// shows the same meadow dressing.
const TUFTS = scatter(11, 90, MEADOW_W, MEADOW_H);
const BLOOMS = scatter(29, 26, MEADOW_W, MEADOW_H);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(length / 2, 0, length / 2, length / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTuftsAndBlooms(ctx) {
  for (const t of TUFTS) {
    if (t.y < 120) continue;
    ctx.strokeStyle = 'rgba(46, 110, 52, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - 3, t.y - 7 - t.r * 4);
    ctx.moveTo(t.x + 3, t.y);
    ctx.lineTo(t.x + 4, t.y - 6 - t.r * 5);
    ctx.stroke();
  }
  const petals = ['#f7a8b8', '#f9d976', '#ffffff', '#e58ac0'];
  BLOOMS.forEach((b, i) => {
    if (b.y < 118 || b.y > MEADOW_H - 16) return;
    ctx.fillStyle = petals[i % petals.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(b.x + Math.cos(a) * 3.4, b.y + Math.sin(a) * 3.4, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b134';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawFence(ctx, festival) {
  // A hedge line and a picket fence across the top of the meadow.
  ctx.fillStyle = '#3e7d3a';
  ctx.fillRect(0, 96, MEADOW_W, 26);
  ctx.fillStyle = '#c98d54';
  ctx.fillRect(0, 78, MEADOW_W, 8);
  for (let x = 6; x < MEADOW_W; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x, 58);
    ctx.lineTo(x + 7, 50);
    ctx.lineTo(x + 14, 58);
    ctx.lineTo(x + 14, 96);
    ctx.closePath();
    ctx.fill();
  }
  if (festival) drawBunting(ctx);
}

function drawBunting(ctx) {
  const flags = ['#e2483d', '#f2b134', '#4d9b47', '#7ec8f7', '#b678c9', '#f7a8b8'];
  for (const baseY of [26, 44]) {
    ctx.strokeStyle = 'rgba(90, 60, 30, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, baseY - 14);
    ctx.quadraticCurveTo(MEADOW_W / 2, baseY + 16, MEADOW_W, baseY - 14);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16;
      const x = t * MEADOW_W;
      const y = (1 - t) * (1 - t) * (baseY - 14) + 2 * (1 - t) * t * (baseY + 16) + t * t * (baseY - 14);
      ctx.fillStyle = flags[i % flags.length];
      ctx.beginPath();
      ctx.moveTo(x - 11, y);
      ctx.lineTo(x + 11, y);
      ctx.lineTo(x, y + 20);
      ctx.closePath();
      ctx.fill();
    }
  }
  // String lights under the fence.
  for (let i = 0; i < 22; i++) {
    const x = 20 + i * 39;
    const y = 128 + Math.sin(i * 1.7) * 4;
    ctx.fillStyle = i % 2 ? '#ffd76e' : '#ffb3c1';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBedSoil(ctx, rect, aBed) {
  ctx.fillStyle = '#a4713e';
  roundRect(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 12);
  ctx.fill();
  ctx.fillStyle = aBed && aBed.watered ? '#6e4525' : '#8a5a33';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 44, 20, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = rect.y + 26 + row * 38;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, y);
    ctx.lineTo(rect.x + rect.w - 12, y);
    ctx.stroke();
  }
}

function drawDroplet(ctx, x, y, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.quadraticCurveTo(x + 6, y + 1, x + 6, y + 4);
  ctx.quadraticCurveTo(x + 6, y + 9, x, y + 9);
  ctx.quadraticCurveTo(x - 6, y + 9, x - 6, y + 4);
  ctx.quadraticCurveTo(x - 6, y + 1, x, y - 8);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#57b6e8';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(190, 225, 245, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawCrop(ctx, aBed, rect, t) {
  const crop = cropById(aBed.crop);
  const stage = stageOf(aBed);
  const cx = rect.x + rect.w / 2;
  const groundY = rect.y + rect.h - 24;

  if (stage === 0) {
    // Seeds: three pale dots in a little mound of soil.
    ctx.fillStyle = '#75502c';
    ctx.beginPath();
    ctx.ellipse(cx, groundY, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx, groundY - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (stage === 1) {
    // Sprout: a short stem and two hopeful leaves.
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.lineTo(cx, groundY - 18);
    ctx.stroke();
    leaf(ctx, cx, groundY - 18, 17, -2.6, crop.leaf);
    leaf(ctx, cx, groundY - 18, 17, -0.5, crop.leaf);
    return;
  }

  // Stages 2-4 share a leafy bush that grows with the stage.
  const bush = stage === 2 ? 15 : stage === 3 ? 21 : 25;
  leaf(ctx, cx, groundY - bush, bush + 8, -2.9, crop.leafDark);
  leaf(ctx, cx, groundY - bush, bush + 8, -0.25, crop.leafDark);
  leaf(ctx, cx - 8, groundY - bush - 6, bush + 4, -2.2, crop.leaf);
  leaf(ctx, cx + 8, groundY - bush - 6, bush + 4, -0.9, crop.leaf);
  leaf(ctx, cx, groundY - bush - 12, bush, -1.6, crop.leaf);

  if (stage === 3) {
    // Buds: pale hints of the fruit to come.
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.75;
    for (const [dx, dy] of [[-14, -bush - 4], [12, -bush - 12], [0, -bush + 2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, groundY + dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (stage < 4) return;

  // Ripe: each crop shows its harvest proudly.
  if (aBed.crop === 'turnip') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, groundY - 6, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruitTrim;
    ctx.beginPath();
    ctx.arc(cx, groundY - 1, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.fill();
  } else if (aBed.crop === 'tomato') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-16, -bush - 2, 10], [14, -bush - 10, 11], [0, -bush + 6, 9]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, groundY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, groundY + dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (aBed.crop === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 10, 30, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitTrim;
    ctx.lineWidth = 2;
    for (const dx of [-18, -6, 6, 18]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * 0.4, groundY - 10, Math.abs(dx) + 4, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3c7031';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, groundY - 28);
    ctx.quadraticCurveTo(cx + 3, groundY - 36, cx + 9, groundY - 37);
    ctx.stroke();
  } else {
    // Moondew berries: a cluster of glowing blue orbs.
    ctx.save();
    ctx.shadowColor = '#7ec8f7';
    ctx.shadowBlur = 16;
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-15, -bush - 4, 8], [13, -bush - 12, 9], [0, -bush + 3, 8], [-4, -bush - 18, 7]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, groundY + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Ripe sparkle: three four-point stars, gently pulsing with t.
  const pulse = 1 + 0.18 * Math.sin(t / 300);
  ctx.fillStyle = 'rgba(255, 240, 170, 0.95)';
  for (const [dx, dy] of [[-rect.w / 2 + 22, 20], [rect.w / 2 - 24, 34], [6, 10]]) {
    const x = rect.x + rect.w / 2 + dx;
    const y = rect.y + dy;
    const s = 6 * pulse;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.fill();
  }
}

function drawProgressPips(ctx, aBed, rect) {
  // One pip per watered day the crop needs, filled as growth is banked.
  const crop = cropById(aBed.crop);
  for (let i = 0; i < crop.daysToRipe; i++) {
    const x = rect.x + 14 + i * 13;
    const y = rect.y + rect.h - 12;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    if (i < aBed.growth) {
      ctx.fillStyle = '#ffd76e';
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255, 230, 160, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  // The crop's name sits top-left, clear of the pips along the bottom and
  // the droplet at top-right — a long name like Moondew Berry needs the room.
  ctx.fillStyle = 'rgba(255, 246, 220, 0.92)';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(crop.name, rect.x + 10, rect.y + 17);
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#e2483d';
  roundRect(ctx, -16, -12, 34, 26, 5);
  ctx.fill();
  ctx.beginPath(); // spout
  ctx.moveTo(-16, -4);
  ctx.lineTo(-32, 6);
  ctx.lineTo(-28, 12);
  ctx.lineTo(-16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c23327'; // rose head
  ctx.beginPath();
  ctx.ellipse(-31, 10, 5, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c23327'; // handle
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(20, 1, 9, -1.2, 1.6);
  ctx.stroke();
  ctx.fillStyle = '#57b6e8'; // falling drops
  for (const [dx, dy] of [[-34, 22], [-28, 30], [-38, 31]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, cropId) {
  const crop = cropById(cropId);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.1);
  ctx.fillStyle = '#fdf3d8';
  roundRect(ctx, -15, -19, 30, 38, 4);
  ctx.fill();
  ctx.strokeStyle = '#c98d54';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, -3, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-10, 9, 20, 3);
  ctx.fillRect(-10, 14, 14, 3);
  ctx.restore();
}

function drawBasket(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -8, 15, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c98d54';
  ctx.beginPath();
  ctx.moveTo(-19, -8);
  ctx.lineTo(19, -8);
  ctx.lineTo(14, 14);
  ctx.lineTo(-14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 74, 33, 0.6)';
  ctx.lineWidth = 2;
  for (const dy of [-1, 6]) {
    ctx.beginPath();
    ctx.moveTo(-17 + (dy + 1), dy);
    ctx.lineTo(17 - (dy + 1), dy);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMeadow(ctx, state, t) {
  // Sky strip, then grass with mow stripes.
  const sky = ctx.createLinearGradient(0, 0, 0, 110);
  sky.addColorStop(0, '#aee3f7');
  sky.addColorStop(1, '#dff6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, MEADOW_W, 112);
  ctx.fillStyle = '#ffd76e'; // sun
  ctx.beginPath();
  ctx.arc(MEADOW_W - 74, 42, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; // clouds
  for (const [cx, cy, s] of [[120, 34, 1], [330, 22, 0.7], [560, 40, 0.85]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 16 * s, 0, Math.PI * 2);
    ctx.arc(cx + 18 * s, cy + 3 * s, 12 * s, 0, Math.PI * 2);
    ctx.arc(cx - 18 * s, cy + 4 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#79c25f';
  ctx.fillRect(0, 112, MEADOW_W, MEADOW_H - 112);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 6; i++) {
    if (i % 2 === 0) ctx.fillRect(i * 150, 112, 75, MEADOW_H - 112);
  }

  drawFence(ctx, state.festival);
  drawTuftsAndBlooms(ctx);

  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    const rect = bedRect(i);
    const aBed = state.beds[i];
    drawBedSoil(ctx, rect, aBed);
    if (aBed) {
      drawCrop(ctx, aBed, rect, t);
      drawProgressPips(ctx, aBed, rect);
      if (aBed.watered) {
        drawDroplet(ctx, rect.x + rect.w - 16, rect.y + 16, true);
      } else if (!isRipe(aBed)) {
        drawDroplet(ctx, rect.x + rect.w - 16, rect.y + 16, false);
      }
    }
  }

  // The tool in hand, riding at the pointer.
  const { x, y } = state.pointer;
  if (x > 0 && y > 0) {
    if (state.tool.kind === 'water') drawWateringCan(ctx, x, y);
    else if (state.tool.kind === 'seed') drawSeedPacket(ctx, x, y, state.tool.crop);
    else drawBasket(ctx, x, y);
  }

  // Festival evening: fireflies drift over the beds, each on its own slow
  // orbit, glowing brighter as its phase comes round.
  if (state.festival) {
    for (let i = 0; i < 26; i++) {
      const seed = TUFTS[i];
      const fx = seed.x + Math.sin(t / 1400 + i * 1.7) * 16;
      const fy = 150 + seed.r * 430 + Math.cos(t / 1700 + i * 2.3) * 10;
      const glow = 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + i));
      ctx.fillStyle = `rgba(255, 230, 130, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
