// Rendering the open ledger: two framed prints on a leather spine,
// wax-seal markers on finds, ink blots on misclicks, a hint quadrant,
// and the keeper's lens that magnifies either print.
import { PANEL_W, PANEL_H, DIFFERENCE_KINDS } from './config.js';

export const LEFT_X = 14;
export const RIGHT_X = 638;
export const PANEL_Y = 12;

const kindGlyph = Object.fromEntries(DIFFERENCE_KINDS.map((k) => [k.id, k.glyph]));

function panelFrame(ctx, x, label, accent) {
  // Border and ribbon only: the print itself is already on the page,
  // so the frame must never paint over it.
  ctx.strokeStyle = '#8a6d45';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6);
  ctx.strokeStyle = 'rgba(138,109,69,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, PANEL_Y + 3, PANEL_W - 6, PANEL_H - 6);
  // Ribbon label naming each printing.
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(x + 14, PANEL_Y + 12, 168, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 98, PANEL_Y + 28);
}

function sealMarker(ctx, x, y, diff, now) {
  const age = Math.min(1, (now - (diff.foundAt || 0)) / 260);
  const pop = 1 + (1 - age) * 0.55;
  const r = Math.max(30, diff.r * 0.92) * pop;
  const ink = diff.echo ? '#c9972f' : '#b23a2e';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.14);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r - 7, 0, Math.PI * 2);
  ctx.stroke();
  // Wax seal badge with the kind glyph, stamped at the ring's foot.
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(r * 0.72, r * 0.72, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(diff.echo ? '✧' : kindGlyph[diff.kindId], r * 0.72, r * 0.72 + 1);
  ctx.restore();
}

function blot(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 1400);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#33201b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const r = 15;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.fillStyle = 'rgba(51,32,27,0.5)';
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBoard(ctx, state, now) {
  const { page, leftCanvas, rightCanvas, mirror } = state;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  // Leather spine between the pages.
  const spine = ctx.createLinearGradient(610, 0, 638, 0);
  spine.addColorStop(0, 'rgba(74,47,40,0)');
  spine.addColorStop(0.5, 'rgba(74,47,40,0.4)');
  spine.addColorStop(1, 'rgba(74,47,40,0)');
  ctx.fillStyle = spine;
  ctx.fillRect(610, 0, 28, ctx.canvas.height);
  for (let y = 34; y < ctx.canvas.height; y += 64) {
    ctx.fillStyle = '#c9972f';
    ctx.beginPath();
    ctx.arc(624, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.drawImage(leftCanvas, LEFT_X, PANEL_Y);
  if (mirror) {
    ctx.save();
    ctx.translate(RIGHT_X + PANEL_W, PANEL_Y);
    ctx.scale(-1, 1);
    ctx.drawImage(rightCanvas, 0, 0);
    ctx.restore();
  } else {
    ctx.drawImage(rightCanvas, RIGHT_X, PANEL_Y);
  }
  panelFrame(ctx, LEFT_X, 'FIRST PRINTING', '#1f6f6b');
  panelFrame(ctx, RIGHT_X, mirror ? 'SECOND · MIRRORED' : 'SECOND PRINTING', '#b23a2e');

  const toRight = (d) => (mirror ? RIGHT_X + (PANEL_W - d.x) : RIGHT_X + d.x);

  if (state.hintQuadrant && now < state.hintUntil) {
    const q = state.hintQuadrant;
    ctx.save();
    ctx.strokeStyle = '#c9972f';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(LEFT_X + q.x, PANEL_Y + q.y, q.w, q.h);
    const rx = mirror ? RIGHT_X + (PANEL_W - q.x - q.w) : RIGHT_X + q.x;
    ctx.strokeRect(rx, PANEL_Y + q.y, q.w, q.h);
    ctx.restore();
  }

  for (const diff of page.differences) {
    if (!diff.found) continue;
    sealMarker(ctx, LEFT_X + diff.x, PANEL_Y + diff.y, diff, now);
    sealMarker(ctx, toRight(diff), PANEL_Y + diff.y, diff, now);
  }

  for (const effect of state.effects) {
    const age = now - effect.at;
    if (effect.type === 'blot') {
      blot(ctx, effect.canvasX, effect.canvasY, age);
    } else if (effect.type === 'ripple') {
      const t = age / 650;
      if (t < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = effect.echo ? '#c9972f' : '#b23a2e';
        ctx.lineWidth = 3.5;
        for (const cx of [LEFT_X + effect.x, toRight(effect)]) {
          ctx.beginPath();
          ctx.arc(cx, PANEL_Y + effect.y, 24 + t * 66, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (effect.type === 'float') {
      const t = age / 1300;
      if (t < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - t * t;
        ctx.fillStyle = effect.echo ? '#a97b1d' : '#b23a2e';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(effect.text, effect.canvasX, effect.canvasY - 34 - t * 46);
        ctx.restore();
      }
    }
  }

  // Keyboard cursor: a brass ring the arrow keys steer.
  if (state.cursor.active) {
    const cx = (state.cursor.side === 'left' ? LEFT_X : RIGHT_X) + state.cursor.x;
    const cy = PANEL_Y + state.cursor.y;
    ctx.save();
    ctx.strokeStyle = '#c9972f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy); ctx.lineTo(cx - 14, cy);
    ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 32, cy);
    ctx.moveTo(cx, cy - 32); ctx.lineTo(cx, cy - 14);
    ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 32);
    ctx.stroke();
    ctx.restore();
  }

  // The keeper's lens: 2x magnification of the print under the mouse.
  if (state.lens && state.hover) {
    const { side, x, y, canvasX, canvasY } = state.hover;
    const source = side === 'left' ? leftCanvas : rightCanvas;
    const sx = mirror && side === 'right' ? PANEL_W - x : x;
    const view = 92;
    const lensR = 96;
    ctx.save();
    ctx.beginPath();
    ctx.arc(canvasX, canvasY, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#fdf8ea';
    ctx.fillRect(canvasX - lensR, canvasY - lensR, lensR * 2, lensR * 2);
    if (mirror && side === 'right') {
      ctx.translate(canvasX, canvasY);
      ctx.scale(-1, 1);
      ctx.drawImage(source, sx - view / 2, y - view / 2, view, view, -lensR, -lensR, lensR * 2, lensR * 2);
    } else {
      ctx.drawImage(source, sx - view / 2, y - view / 2, view, view, canvasX - lensR, canvasY - lensR, lensR * 2, lensR * 2);
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#8a6d2f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(canvasX, canvasY, lensR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#5c3d2e';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(canvasX + lensR * 0.72, canvasY + lensR * 0.72);
    ctx.lineTo(canvasX + lensR * 1.12, canvasY + lensR * 1.12);
    ctx.stroke();
    ctx.restore();
  }

  if (state.paused) {
    ctx.save();
    ctx.fillStyle = 'rgba(38,24,18,0.62)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The ledger rests — paused', ctx.canvas.width / 2, ctx.canvas.height / 2 - 12);
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Press P to keep hunting', ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
    ctx.restore();
  }
}
