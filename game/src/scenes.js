// Scene generation: a seeded page of props over a painted backdrop, then
// a mutated second printing. The ledger's weights choose which kinds of
// change appear; its memory decides how subtle each printing is.
import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './random.js';
import { paintProp } from './props.js';
import { kindWeights, subtletyFor } from './ledger.js';

const LARGE = new Set(['lighthouse', 'pagoda', 'tent', 'wheel', 'loco', 'barn', 'windmill', 'dome', 'stall', 'cabin', 'torii', 'tree', 'caravan', 'wagon', 'telescope']);
const GLOWING = new Set(['lamp', 'lantern', 'candle', 'lighthouse', 'buoy', 'dome', 'cabin', 'tent', 'caravan', 'pagoda', 'torii', 'loco', 'signal', 'barn', 'windmill', 'chest', 'cat', 'owl', 'star', 'moon', 'hat', 'wheel']);
const ASYMMETRIC = new Set(['boat', 'flag', 'cat', 'fish', 'koi', 'turtle', 'snail', 'can', 'key', 'telescope', 'loco', 'gull', 'bird', 'owl', 'sign', 'scroll', 'ladder', 'sled', 'crab', 'anchor', 'windmill']);

function mixColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return '#' + mixed.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function generateProps(scene, rng) {
  const props = [];
  const cols = 8;
  const rows = 6;
  const cellW = PANEL_W / cols;
  const cellH = (PANEL_H - 70) / rows;
  let id = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (rng.chance(0.14)) continue;
      const kind = rng.pick(scene.props);
      const large = LARGE.has(kind);
      const s = large ? rng.range(34, 48) : rng.range(21, 34);
      const x = cellW * (col + 0.5) + rng.range(-13, 13);
      const y = 58 + cellH * (row + 0.52) + rng.range(-10, 10) + (large ? 8 : 0);
      const color = rng.pick(scene.palette);
      let color2 = rng.pick(scene.palette);
      if (color2 === color) color2 = scene.palette[(scene.palette.indexOf(color) + 2) % scene.palette.length];
      props.push({
        id: id++,
        kind,
        x: Math.max(34, Math.min(PANEL_W - 34, x)),
        y: Math.max(52, Math.min(PANEL_H - 36, y)),
        s,
        color,
        color2,
        flip: rng.chance(0.3),
        tilt: rng.range(-0.05, 0.05),
        detail: rng.chance(0.32) ? rng.int(1, 3) : 0,
        glow: GLOWING.has(kind) ? rng.chance(0.62) : false,
      });
    }
  }
  // Paint back rows first so nearer props overlap naturally.
  props.sort((a, b) => a.y - b.y);
  return props;
}

function eligible(prop, kindId) {
  if (prop.s < 22) return false;
  if (kindId === 'glow') return GLOWING.has(prop.kind);
  if (kindId === 'flip') return ASYMMETRIC.has(prop.kind);
  if (kindId === 'tilt') return !['moon', 'star', 'bubble', 'hay', 'stone'].includes(prop.kind);
  if (kindId === 'twin') return prop.s <= 38;
  return true;
}

function mutate(prop, kindId, scene, rng, subtle) {
  const changed = { ...prop };
  const spot = { x: prop.x, y: prop.y, r: Math.max(34, prop.s * 1.25) };
  if (kindId === 'vanish') return { changed: null, spot };
  if (kindId === 'recolor') {
    const others = scene.palette.filter((c) => c !== prop.color);
    const target = rng.pick(others);
    changed.color = mixColor(prop.color, target, 1 - subtle * 0.45);
  } else if (kindId === 'resize') {
    const factor = 1.5 - subtle * 0.28;
    changed.s = rng.chance(0.5) ? prop.s * factor : prop.s / factor;
    spot.r = Math.max(38, changed.s * 1.3);
  } else if (kindId === 'shift') {
    const dist = 52 - subtle * 24;
    const dir = prop.x > PANEL_W / 2 ? -1 : 1;
    changed.x = prop.x + dir * dist;
    changed.y = prop.y + rng.range(-10, 10);
    spot.x = (prop.x + changed.x) / 2;
    spot.r = dist / 2 + prop.s * 0.95;
  } else if (kindId === 'detail') {
    changed.detail = prop.detail ? (prop.detail % 3) + 1 : rng.int(1, 3);
    if (changed.detail === prop.detail) changed.detail = (prop.detail % 3) + 1;
  } else if (kindId === 'flip') {
    changed.flip = !prop.flip;
  } else if (kindId === 'tilt') {
    changed.tilt = prop.tilt + (rng.chance(0.5) ? 1 : -1) * (0.52 - subtle * 0.24);
  } else if (kindId === 'glow') {
    changed.glow = !prop.glow;
  } else if (kindId === 'twin') {
    const twin = { ...prop, id: prop.id + 10000, s: prop.s * 0.55, x: prop.x + prop.s * 1.25, y: prop.y + prop.s * 0.55 };
    if (twin.x > PANEL_W - 26) twin.x = prop.x - prop.s * 1.25;
    spot.x = (prop.x + twin.x) / 2;
    spot.y = (prop.y + twin.y) / 2;
    spot.r = prop.s * 1.15;
    return { changed, extra: twin, spot };
  }
  return { changed, spot };
}

export function buildPage(scene, seed, count, baseSubtle, ledger, echoes) {
  const rng = makeRng(seed);
  const leftProps = generateProps(scene, rng);
  const rightById = new Map(leftProps.map((p) => [p.id, { ...p }]));
  const extras = [];
  const differences = [];
  const weights = kindWeights(ledger);
  const used = [];

  const place = (kindId, echo) => {
    const candidates = rng.shuffle(leftProps.filter((p) =>
      eligible(p, kindId) &&
      !used.some((u) => Math.hypot(u.x - p.x, u.y - p.y) < 96)));
    const target = candidates[0] || rng.shuffle(leftProps.filter((p) => eligible(p, kindId)))[0];
    if (!target) return false;
    const subtle = subtletyFor(ledger, kindId, baseSubtle);
    const result = mutate(target, kindId, scene, rng, subtle);
    if (result.changed) rightById.set(target.id, result.changed);
    else rightById.delete(target.id);
    if (result.extra) extras.push(result.extra);
    used.push(target);
    differences.push({
      id: differences.length,
      kindId,
      propKind: target.kind,
      x: result.spot.x,
      y: result.spot.y,
      r: result.spot.r,
      echo: Boolean(echo),
      found: false,
      hinted: false,
    });
    return true;
  };

  let guard = 0;
  while (differences.filter((d) => !d.echo).length < count && guard++ < 80) {
    const kindId = rng.weighted(weights);
    if (!place(kindId, false)) place('vanish', false);
  }
  for (const echo of echoes || []) place(echo.kindId, true);

  const rightProps = [...rightById.values(), ...extras].sort((a, b) => a.y - b.y);
  return { scene, seed, leftProps, rightProps, differences };
}

function backdrop(ctx, scene, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.62, scene.sky[1]);
  sky.addColorStop(1, scene.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  ctx.fillStyle = scene.far;
  ctx.globalAlpha = 0.55;
  const horizon = PANEL_H * 0.66;
  if (scene.backdrop === 'peaks' || scene.backdrop === 'dunes' || scene.backdrop === 'hills') {
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= PANEL_W; x += 74) {
      const peak = scene.backdrop === 'peaks' ? rng.range(90, 190) : rng.range(36, 86);
      ctx.lineTo(x + 37, horizon - peak);
      ctx.lineTo(x + 74, horizon);
    }
    ctx.lineTo(PANEL_W, PANEL_H);
    ctx.lineTo(0, PANEL_H);
    ctx.fill();
  } else if (scene.backdrop === 'roofs' || scene.backdrop === 'tents') {
    for (let x = -10; x < PANEL_W; x += 86) {
      const h = rng.range(70, 150);
      ctx.fillRect(x, horizon - h, 78, h + 60);
      ctx.beginPath();
      ctx.moveTo(x - 6, horizon - h);
      ctx.lineTo(x + 39, horizon - h - rng.range(34, 62));
      ctx.lineTo(x + 84, horizon - h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (scene.backdrop === 'shelves') {
    for (let y = 66; y < PANEL_H - 40; y += 92) {
      ctx.fillRect(14, y, PANEL_W - 28, 10);
      for (let x = 24; x < PANEL_W - 40; x += rng.range(20, 34)) {
        ctx.globalAlpha = rng.range(0.25, 0.5);
        ctx.fillRect(x, y - rng.range(38, 62), rng.range(12, 20), 62);
      }
      ctx.globalAlpha = 0.55;
    }
  } else if (scene.backdrop === 'panes') {
    ctx.strokeStyle = scene.far;
    ctx.lineWidth = 7;
    for (let x = 0; x <= PANEL_W; x += 99) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 60, PANEL_H);
      ctx.stroke();
    }
    for (let y = 40; y < PANEL_H; y += 104) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(PANEL_W, y);
      ctx.stroke();
    }
  } else {
    // sea / waves: layered scalloped bands
    for (let band = 0; band < 5; band++) {
      const y = horizon - 120 + band * 52;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= PANEL_W; x += 56) {
        ctx.quadraticCurveTo(x + 28, y - 20, x + 56, y);
      }
      ctx.lineTo(PANEL_W, PANEL_H);
      ctx.lineTo(0, PANEL_H);
      ctx.globalAlpha = 0.2 + band * 0.11;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Ground band with a soft top edge.
  ctx.fillStyle = scene.ground;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H * 0.8);
  for (let x = 0; x <= PANEL_W; x += 84) ctx.quadraticCurveTo(x + 42, PANEL_H * 0.8 - 16, x + 84, PANEL_H * 0.8);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Paper grain speckles, same on both prints (seeded by scene alone).
  ctx.fillStyle = 'rgba(255,252,240,0.35)';
  for (let i = 0; i < 130; i++) {
    ctx.fillRect(rng.range(0, PANEL_W), rng.range(0, PANEL_H), 2, 2);
  }
  ctx.fillStyle = 'rgba(30,25,40,0.14)';
  for (let i = 0; i < 90; i++) {
    ctx.fillRect(rng.range(0, PANEL_W), rng.range(0, PANEL_H), 2, 2);
  }
}

export function paintPanel(scene, props, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  backdrop(ctx, scene, makeRng('backdrop-' + scene.id + '-' + seed));
  for (const prop of props) paintProp(ctx, prop);
  const vignette = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(24,18,36,0.20)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  return canvas;
}
