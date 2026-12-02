// input.js — mouse and keyboard for the garden canvas: hover to preview
// a bed, click to use the tool in hand, number keys for tools and crops.

import { bedAt, bedRect } from './render.js';

export function bindInput(canvas, handlers) {
  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLocal(event);
    handlers.onHover(bedAt(x, y));
  });
  canvas.addEventListener('mouseleave', () => handlers.onHover(-1));
  canvas.addEventListener('click', (event) => {
    const { x, y } = toLocal(event);
    const index = bedAt(x, y);
    if (index >= 0) handlers.onBed(index, bedRect(index));
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === '1') handlers.onTool('plant');
    else if (key === '2') handlers.onTool('water');
    else if (key === '3') handlers.onTool('harvest');
    else if (['q', 'w', 'e', 'r', 't'].includes(key)) {
      handlers.onCrop(['q', 'w', 'e', 'r', 't'].indexOf(key));
    } else if (key === ' ' || key === 'enter') {
      event.preventDefault();
      handlers.onSleep();
    }
  });
}
