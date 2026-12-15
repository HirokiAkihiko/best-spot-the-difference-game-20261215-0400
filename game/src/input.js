// Mouse and keyboard hunting: click either print to mark a difference,
// steer a brass ring with the arrow keys, Enter to stamp, H for a hint,
// Z for the lens, P to pause, M for sound, R to reprint the page.
import { PANEL_W, PANEL_H } from './config.js';
import { LEFT_X, RIGHT_X, PANEL_Y } from './render.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    canvasX: ((event.clientX - rect.left) / rect.width) * canvas.width,
    canvasY: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

// Convert a canvas point to page coordinates on whichever print was hit.
// In Mirror Print the right page is flipped, so its x un-flips here.
export function panelPoint(point, mirror) {
  const y = point.canvasY - PANEL_Y;
  if (y < 0 || y > PANEL_H) return null;
  if (point.canvasX >= LEFT_X && point.canvasX <= LEFT_X + PANEL_W) {
    return { side: 'left', x: point.canvasX - LEFT_X, y, ...point };
  }
  if (point.canvasX >= RIGHT_X && point.canvasX <= RIGHT_X + PANEL_W) {
    const rawX = point.canvasX - RIGHT_X;
    return { side: 'right', x: mirror ? PANEL_W - rawX : rawX, y, ...point };
  }
  return null;
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.hover(panelPoint(canvasPoint(canvas, event), handlers.isMirror()));
  });
  canvas.addEventListener('pointerleave', () => handlers.hover(null));
  canvas.addEventListener('pointerdown', (event) => {
    const hit = panelPoint(canvasPoint(canvas, event), handlers.isMirror());
    if (hit) handlers.mark(hit);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    handlers.key(key, event.shiftKey);
  });
}
