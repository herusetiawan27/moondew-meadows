// main.js — Moondew Meadows boots here: it builds the season, wires the
// mouse to the beds and the buttons to the tools, and keeps the canvas and
// the HUD in step. A ?shot=<scene> URL loads one of the deterministic
// scenes from garden.js (that is how shots.json makes the screenshots), and
// ?seed= is accepted for the same URLs though the meadow's dressing is
// already fixed-seeded in render.js.

import { clickBed, selectTool, sleep } from './actions.js';
import { applyScene, newSeason } from './garden.js';
import { buildPalette, renderHud } from './hud.js';
import { bedRect, drawMeadow, MEADOW_H, MEADOW_W } from './render.js';

const canvas = document.getElementById('meadow');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const state = newSeason();
if (shotName) applyScene(state, shotName);

const buttons = buildPalette(state, (tool) => {
  selectTool(state, tool);
  renderHud(state, buttons);
});

document.getElementById('sleep').addEventListener('click', () => {
  if (state.festival) {
    location.search = '';
    return;
  }
  sleep(state);
  renderHud(state, buttons);
});

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  state.pointer.x = ((event.clientX - rect.left) / rect.width) * MEADOW_W;
  state.pointer.y = ((event.clientY - rect.top) / rect.height) * MEADOW_H;
});
canvas.addEventListener('mouseleave', () => {
  state.pointer.x = -100;
  state.pointer.y = -100;
});
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * MEADOW_W;
  const y = ((event.clientY - rect.top) / rect.height) * MEADOW_H;
  for (let i = 0; i < state.beds.length; i++) {
    const bed = bedRect(i);
    if (x >= bed.x && x <= bed.x + bed.w && y >= bed.y && y <= bed.y + bed.h) {
      clickBed(state, i);
      renderHud(state, buttons);
      return;
    }
  }
});

renderHud(state, buttons);

// In shot mode the scene is frozen at a flattering sparkle phase so the
// screenshot is the same every time; in play the meadow animates live.
function frame(t) {
  drawMeadow(ctx, state, shotName ? 1200 : t);
  if (!shotName) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the curious and for play-tests: the whole season, on the window.
window.__moondew = state;
