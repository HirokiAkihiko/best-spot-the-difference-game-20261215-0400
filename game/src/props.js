// Hand-drawn vector props. Every object in every scene is painted here
// from simple shapes, so a difference can vanish, recolour, resize,
// shift, flip, tilt, twin, gain a detail, or switch its light.
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function detailMark(ctx, prop, s) {
  if (!prop.detail) return;
  if (prop.detail === 1) {
    box(ctx, -s * 0.55, -s * 0.12, s * 1.1, s * 0.24, prop.color2);
  } else if (prop.detail === 2) {
    circle(ctx, -s * 0.3, -s * 0.2, s * 0.13, prop.color2);
    circle(ctx, s * 0.25, s * 0.1, s * 0.13, prop.color2);
    circle(ctx, -s * 0.05, s * 0.38, s * 0.11, prop.color2);
  } else {
    star(ctx, 0, 0, s * 0.42, prop.color2);
  }
}

function glowHalo(ctx, s, lit) {
  if (!lit) return;
  const grad = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 1.7);
  grad.addColorStop(0, 'rgba(255,214,120,0.55)');
  grad.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, s * 1.7, 0, Math.PI * 2);
  ctx.fill();
}

const PAINTERS = {
  boat(ctx, p, s) {
    tri(ctx, -s, s * 0.45, s, s * 0.45, s * 0.65, s * 0.95, p.color);
    box(ctx, -s, s * 0.3, s * 2, s * 0.2, p.color2);
    line(ctx, 0, s * 0.35, 0, -s * 1.15, '#5c3d2e', s * 0.12);
    tri(ctx, s * 0.08, -s * 1.1, s * 0.08, s * 0.25, s * 0.85, s * 0.25, '#fdf6e3');
    tri(ctx, -s * 0.08, -s * 0.9, -s * 0.08, s * 0.25, -s * 0.7, s * 0.25, p.color2);
    circle(ctx, -s * 0.45, s * 0.68, s * 0.14, p.glow ? '#ffd166' : '#274156');
    circle(ctx, s * 0.1, s * 0.68, s * 0.14, p.glow ? '#ffd166' : '#274156');
  },
  lighthouse(ctx, p, s) {
    tri(ctx, -s * 0.55, s, s * 0.55, s, s * 0.34, -s * 0.7, '#fdf6e3');
    box(ctx, -s * 0.47, -s * 0.15, s * 0.94, s * 0.34, p.color);
    box(ctx, -s * 0.4, s * 0.45, s * 0.8, s * 0.3, p.color);
    box(ctx, -s * 0.42, -s * 1.05, s * 0.84, s * 0.38, '#274156');
    circle(ctx, 0, -s * 0.86, s * 0.2, p.glow ? '#ffd166' : '#8d99ae');
    tri(ctx, -s * 0.55, -s * 1.05, s * 0.55, -s * 1.05, 0, -s * 1.45, p.color);
    if (p.glow) tri(ctx, s * 0.2, -s * 0.86, s * 1.9, -s * 1.25, s * 1.9, -s * 0.45, 'rgba(255,209,102,0.35)');
  },
  crate(ctx, p, s) {
    box(ctx, -s * 0.8, -s * 0.8, s * 1.6, s * 1.6, p.color);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = s * 0.1;
    ctx.strokeRect(-s * 0.8, -s * 0.8, s * 1.6, s * 1.6);
    line(ctx, -s * 0.8, -s * 0.8, s * 0.8, s * 0.8, 'rgba(0,0,0,0.3)', s * 0.09);
    line(ctx, s * 0.8, -s * 0.8, -s * 0.8, s * 0.8, 'rgba(0,0,0,0.3)', s * 0.09);
  },
  buoy(ctx, p, s) {
    tri(ctx, -s * 0.7, s * 0.7, s * 0.7, s * 0.7, 0, -s * 0.9, p.color);
    box(ctx, -s * 0.42, -s * 0.05, s * 0.84, s * 0.3, '#fdf6e3');
    circle(ctx, 0, -s * 1.02, s * 0.2, p.glow ? '#ffd166' : p.color2);
  },
  gull(ctx, p, s) { birdBody(ctx, p, s, '#ffffff'); },
  bird(ctx, p, s) { birdBody(ctx, p, s, p.color); },
  barrel(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.9, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 0.62, -s * 0.45, s * 1.24, s * 0.16, 'rgba(0,0,0,0.35)');
    box(ctx, -s * 0.62, s * 0.3, s * 1.24, s * 0.16, 'rgba(0,0,0,0.35)');
  },
  lamp(ctx, p, s) {
    glowHalo(ctx, s, p.glow);
    line(ctx, 0, s, 0, -s * 0.55, '#2b2d42', s * 0.14);
    box(ctx, -s * 0.34, -s * 1.05, s * 0.68, s * 0.62, p.glow ? '#ffd166' : '#8d99ae');
    tri(ctx, -s * 0.5, -s * 1.05, s * 0.5, -s * 1.05, 0, -s * 1.4, p.color);
    box(ctx, -s * 0.3, s * 0.92, s * 0.6, s * 0.14, '#2b2d42');
  },
  lantern(ctx, p, s) {
    glowHalo(ctx, s, p.glow);
    line(ctx, 0, -s * 1.25, 0, -s * 0.8, 'rgba(0,0,0,0.5)', s * 0.07);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.glow ? p.color : '#6c757d';
    ctx.fill();
    for (const off of [-0.34, 0, 0.34]) {
      ctx.beginPath();
      ctx.ellipse(off * s, 0, s * 0.2, s * 0.8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = s * 0.05;
      ctx.stroke();
    }
    box(ctx, -s * 0.3, -s * 0.95, s * 0.6, s * 0.16, '#3a2e4f');
    box(ctx, -s * 0.3, s * 0.8, s * 0.6, s * 0.16, '#3a2e4f');
  },
  flag(ctx, p, s) {
    line(ctx, -s * 0.55, s, -s * 0.55, -s * 1.1, '#5c3d2e', s * 0.1);
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 1.1);
    ctx.quadraticCurveTo(s * 0.2, -s * 1.3, s * 0.95, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.62, -s * 0.55, -s * 0.45);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, s * 0.12, -s * 0.86, s * 0.17, p.color2);
  },
  shell(ctx, p, s) {
    ctx.beginPath();
    ctx.arc(0, s * 0.35, s * 0.85, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    for (let i = -2; i <= 2; i++) line(ctx, 0, s * 0.35, i * s * 0.38, -s * 0.42, 'rgba(0,0,0,0.25)', s * 0.06);
    box(ctx, -s * 0.3, s * 0.32, s * 0.6, s * 0.22, p.color2);
  },
  rope(ctx, p, s) {
    ring(ctx, 0, 0, s * 0.78, p.color, s * 0.3);
    ring(ctx, 0, 0, s * 0.42, p.color2, s * 0.22);
    circle(ctx, 0, 0, s * 0.14, p.color);
  },
  stall(ctx, p, s) {
    box(ctx, -s * 0.95, -s * 0.1, s * 1.9, s * 1.0, '#8a5a44');
    for (let i = 0; i < 5; i++) box(ctx, -s * 1.05 + i * s * 0.42, -s * 0.95, s * 0.42, s * 0.5, i % 2 ? '#fdf6e3' : p.color);
    tri(ctx, -s * 1.1, -s * 0.45, s * 1.1, -s * 0.45, s * 0.85, -s * 0.95, 'rgba(0,0,0,0.12)');
    circle(ctx, -s * 0.5, s * 0.18, s * 0.24, p.color2);
    circle(ctx, 0, s * 0.12, s * 0.27, p.color);
    circle(ctx, s * 0.52, s * 0.18, s * 0.24, '#ffd166');
    box(ctx, -s * 0.95, s * 0.62, s * 1.9, s * 0.18, '#5c3d2e');
  },
  jar(ctx, p, s) {
    ctx.beginPath();
    ctx.roundRect(-s * 0.58, -s * 0.55, s * 1.16, s * 1.45, s * 0.3);
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 0.42, -s * 0.92, s * 0.84, s * 0.4, p.color2);
    circle(ctx, -s * 0.22, s * 0.25, s * 0.2, 'rgba(255,255,255,0.5)');
    circle(ctx, s * 0.24, s * 0.5, s * 0.16, 'rgba(255,255,255,0.45)');
  },
  sign(ctx, p, s) {
    line(ctx, 0, s, 0, -s * 0.2, '#5c3d2e', s * 0.14);
    ctx.beginPath();
    ctx.roundRect(-s * 0.95, -s * 1.0, s * 1.9, s * 0.85, s * 0.14);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = s * 0.07;
    ctx.stroke();
    star(ctx, -s * 0.5, -s * 0.57, s * 0.26, p.color2);
    box(ctx, -s * 0.1, -s * 0.72, s * 0.72, s * 0.13, p.color2);
    box(ctx, -s * 0.1, -s * 0.48, s * 0.5, s * 0.13, p.color2);
  },
  bottle(ctx, p, s) {
    box(ctx, -s * 0.16, -s * 1.1, s * 0.32, s * 0.55, p.color);
    ctx.beginPath();
    ctx.roundRect(-s * 0.48, -s * 0.6, s * 0.96, s * 1.55, s * 0.28);
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 0.48, -s * 0.05, s * 0.96, s * 0.55, '#fdf6e3');
    circle(ctx, 0, s * 0.22, s * 0.17, p.color2);
    box(ctx, -s * 0.2, -s * 1.28, s * 0.4, s * 0.2, '#c98a5a');
  },
  fruit(ctx, p, s) {
    circle(ctx, -s * 0.38, s * 0.35, s * 0.48, p.color);
    circle(ctx, s * 0.38, s * 0.35, s * 0.48, p.color2);
    circle(ctx, 0, -s * 0.18, s * 0.52, p.color);
    tri(ctx, 0, -s * 0.72, s * 0.55, -s * 1.0, s * 0.3, -s * 0.5, '#588157');
    line(ctx, 0, -s * 0.65, s * 0.08, -s * 0.95, '#5c3d2e', s * 0.09);
  },
  basket(ctx, p, s) {
    tri(ctx, -s * 0.95, -s * 0.2, s * 0.95, -s * 0.2, s * 0.68, s * 0.9, p.color);
    box(ctx, -s * 1.0, -s * 0.38, s * 2.0, s * 0.24, p.color2);
    ctx.beginPath();
    ctx.arc(0, -s * 0.35, s * 0.72, Math.PI, 0);
    ctx.strokeStyle = p.color2;
    ctx.lineWidth = s * 0.13;
    ctx.stroke();
    circle(ctx, -s * 0.4, -s * 0.55, s * 0.3, '#e63946');
    circle(ctx, s * 0.35, -s * 0.58, s * 0.3, '#f4a261');
  },
  cat(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.35, s * 0.72, s * 0.58, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, -s * 0.42, -s * 0.42, s * 0.46, p.color);
    tri(ctx, -s * 0.82, -s * 0.72, -s * 0.72, -s * 1.18, -s * 0.38, -s * 0.82, p.color);
    tri(ctx, -s * 0.38, -s * 0.85, -s * 0.14, -s * 1.18, -s * 0.02, -s * 0.7, p.color);
    circle(ctx, -s * 0.56, -s * 0.45, s * 0.09, p.glow ? '#ffd166' : '#1d1b33');
    circle(ctx, -s * 0.26, -s * 0.45, s * 0.09, p.glow ? '#ffd166' : '#1d1b33');
    ctx.beginPath();
    ctx.arc(s * 0.78, s * 0.1, s * 0.5, -0.4, 1.9);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = s * 0.2;
    ctx.stroke();
    box(ctx, -s * 0.62, -s * 0.08, s * 0.42, s * 0.16, p.color2);
  },
  book(ctx, p, s) {
    box(ctx, -s * 0.62, -s * 0.95, s * 1.24, s * 1.9, p.color);
    box(ctx, -s * 0.62, -s * 0.95, s * 0.24, s * 1.9, 'rgba(0,0,0,0.3)');
    box(ctx, -s * 0.2, -s * 0.68, s * 0.62, s * 0.16, p.color2);
    box(ctx, -s * 0.2, s * 0.45, s * 0.62, s * 0.16, p.color2);
    star(ctx, s * 0.11, -s * 0.05, s * 0.3, p.color2);
  },
  clock(ctx, p, s) {
    circle(ctx, 0, 0, s * 0.95, p.color);
    circle(ctx, 0, 0, s * 0.76, '#fdf6e3');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circle(ctx, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62, s * 0.055, '#3e2f23');
    }
    const hour = p.detail === 1 ? 2.4 : -0.7;
    line(ctx, 0, 0, Math.cos(hour) * s * 0.42, Math.sin(hour) * s * 0.42, '#3e2f23', s * 0.11);
    line(ctx, 0, 0, Math.cos(-1.9) * s * 0.62, Math.sin(-1.9) * s * 0.62, p.color2, s * 0.08);
    circle(ctx, 0, 0, s * 0.11, '#3e2f23');
  },
  globe(ctx, p, s) {
    circle(ctx, 0, -s * 0.25, s * 0.78, p.color);
    ctx.beginPath();
    ctx.ellipse(-s * 0.3, -s * 0.5, s * 0.34, s * 0.24, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = p.color2;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.35, s * 0.05, s * 0.28, s * 0.36, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.25, s * 0.88, 0.5, 2.4);
    ctx.strokeStyle = '#8a5a44';
    ctx.lineWidth = s * 0.09;
    ctx.stroke();
    line(ctx, 0, s * 0.55, 0, s * 0.85, '#5c3d2e', s * 0.13);
    box(ctx, -s * 0.55, s * 0.85, s * 1.1, s * 0.16, '#5c3d2e');
  },
  candle(ctx, p, s) {
    glowHalo(ctx, s * 0.8, p.glow);
    box(ctx, -s * 0.3, -s * 0.35, s * 0.6, s * 1.3, '#fdf6e3');
    box(ctx, -s * 0.3, s * 0.25, s * 0.6, s * 0.2, p.color);
    if (p.glow) {
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.72, s * 0.2, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffb703';
      ctx.fill();
      circle(ctx, 0, -s * 0.62, s * 0.11, '#fff3b0');
    } else {
      line(ctx, 0, -s * 0.35, s * 0.12, -s * 0.62, '#3e2f23', s * 0.07);
    }
    box(ctx, -s * 0.55, s * 0.92, s * 1.1, s * 0.14, p.color2);
  },
  key(ctx, p, s) {
    ring(ctx, -s * 0.45, -s * 0.45, s * 0.42, p.color, s * 0.2);
    line(ctx, -s * 0.15, -s * 0.15, s * 0.85, s * 0.85, p.color, s * 0.2);
    line(ctx, s * 0.5, s * 0.5, s * 0.85, s * 0.28, p.color, s * 0.17);
    line(ctx, s * 0.78, s * 0.78, s * 1.05, s * 0.5, p.color, s * 0.17);
    circle(ctx, -s * 0.45, -s * 0.45, s * 0.13, p.color2);
  },
  scroll(ctx, p, s) {
    box(ctx, -s * 0.75, -s * 0.85, s * 1.5, s * 1.7, '#f7ead1');
    circle(ctx, -s * 0.75, -s * 0.85, s * 0.2, p.color);
    circle(ctx, s * 0.75, -s * 0.85, s * 0.2, p.color);
    circle(ctx, -s * 0.75, s * 0.85, s * 0.2, p.color);
    circle(ctx, s * 0.75, s * 0.85, s * 0.2, p.color);
    for (let i = 0; i < 4; i++) box(ctx, -s * 0.5, -s * 0.55 + i * s * 0.34, s * (0.95 - (i % 2) * 0.25), s * 0.12, 'rgba(62,47,35,0.55)');
    circle(ctx, s * 0.42, s * 0.55, s * 0.2, p.color2);
  },
  owl(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.1, s * 0.68, s * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    tri(ctx, -s * 0.6, -s * 0.62, -s * 0.45, -s * 1.05, -s * 0.12, -s * 0.72, p.color);
    tri(ctx, s * 0.6, -s * 0.62, s * 0.45, -s * 1.05, s * 0.12, -s * 0.72, p.color);
    circle(ctx, -s * 0.28, -s * 0.35, s * 0.27, '#fdf6e3');
    circle(ctx, s * 0.28, -s * 0.35, s * 0.27, '#fdf6e3');
    circle(ctx, -s * 0.28, -s * 0.35, s * 0.12, p.glow ? '#ffb703' : '#1d1b33');
    circle(ctx, s * 0.28, -s * 0.35, s * 0.12, p.glow ? '#ffb703' : '#1d1b33');
    tri(ctx, -s * 0.14, -s * 0.08, s * 0.14, -s * 0.08, 0, s * 0.14, '#ee9b00');
    ctx.beginPath();
    ctx.ellipse(0, s * 0.52, s * 0.38, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color2;
    ctx.fill();
  },
  ladder(ctx, p, s) {
    line(ctx, -s * 0.45, s, -s * 0.25, -s, p.color, s * 0.14);
    line(ctx, s * 0.45, s, s * 0.25, -s, p.color, s * 0.14);
    for (let i = 0; i < 5; i++) {
      const y = -s * 0.75 + i * s * 0.38;
      const spread = s * (0.29 + i * 0.045);
      line(ctx, -spread, y, spread, y, p.color2, s * 0.11);
    }
  },
  telescope(ctx, p, s) {
    ctx.save();
    ctx.rotate(-0.55);
    box(ctx, -s * 1.05, -s * 0.24, s * 2.1, s * 0.48, p.color);
    box(ctx, s * 0.75, -s * 0.34, s * 0.4, s * 0.68, p.color2);
    box(ctx, -s * 1.25, -s * 0.14, s * 0.28, s * 0.28, '#14213d');
    ctx.restore();
    line(ctx, 0, s * 0.15, -s * 0.65, s * 1.05, '#5c3d2e', s * 0.13);
    line(ctx, 0, s * 0.15, s * 0.65, s * 1.05, '#5c3d2e', s * 0.13);
    line(ctx, 0, s * 0.15, 0, s * 1.05, '#5c3d2e', s * 0.13);
    circle(ctx, 0, s * 0.12, s * 0.17, p.color2);
  },
  dome(ctx, p, s) {
    box(ctx, -s * 0.95, s * 0.1, s * 1.9, s * 0.9, '#e5e5e5');
    ctx.beginPath();
    ctx.arc(0, s * 0.12, s * 0.95, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, s * 0.18, -s * 0.95, s * 0.42, s * 0.85, '#14213d');
    box(ctx, -s * 0.28, s * 0.42, s * 0.56, s * 0.58, p.glow ? '#ffd166' : '#457b9d');
    circle(ctx, -s * 0.62, s * 0.55, s * 0.15, p.glow ? '#ffd166' : '#457b9d');
  },
  cactus(ctx, p, s) {
    ctx.beginPath();
    ctx.roundRect(-s * 0.3, -s * 1.0, s * 0.6, s * 2.0, s * 0.3);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-s * 0.95, -s * 0.45, s * 0.42, s * 0.95, s * 0.21);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(s * 0.55, -s * 0.7, s * 0.42, s * 1.05, s * 0.21);
    ctx.fill();
    circle(ctx, 0, -s * 1.05, s * 0.22, p.color2);
    for (let i = 0; i < 4; i++) circle(ctx, 0, -s * 0.6 + i * s * 0.42, s * 0.05, 'rgba(255,255,255,0.7)');
  },
  star(ctx, p, s) { star(ctx, 0, 0, s * 0.95, p.glow ? '#ffd166' : p.color); },
  rock(ctx, p, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.75);
    ctx.lineTo(-s * 0.55, -s * 0.35);
    ctx.lineTo(s * 0.05, -s * 0.8);
    ctx.lineTo(s * 0.7, -s * 0.25);
    ctx.lineTo(s * 0.95, s * 0.75);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    tri(ctx, -s * 0.55, -s * 0.35, s * 0.05, -s * 0.8, -s * 0.1, s * 0.2, 'rgba(255,255,255,0.28)');
    circle(ctx, s * 0.42, s * 0.3, s * 0.13, p.color2);
  },
  moon(ctx, p, s) {
    glowHalo(ctx, s, p.glow);
    circle(ctx, 0, 0, s * 0.9, p.glow ? '#ffe8a3' : p.color);
    circle(ctx, s * 0.42, -s * 0.28, s * 0.76, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out';
    circle(ctx, s * 0.45, -s * 0.3, s * 0.74, '#000');
    ctx.globalCompositeOperation = 'source-over';
    star(ctx, s * 0.72, s * 0.55, s * 0.24, p.color2);
  },
  fish(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(-s * 0.1, 0, s * 0.85, s * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    tri(ctx, s * 0.62, 0, s * 1.2, -s * 0.62, s * 1.2, s * 0.62, p.color2);
    tri(ctx, -s * 0.15, -s * 0.45, s * 0.3, -s * 0.85, s * 0.42, -s * 0.32, p.color2);
    circle(ctx, -s * 0.58, -s * 0.12, s * 0.13, '#023e8a');
    ctx.beginPath();
    ctx.arc(-s * 0.28, 0, s * 0.42, -1.1, 1.1);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = s * 0.09;
    ctx.stroke();
  },
  coral(ctx, p, s) {
    ctx.strokeStyle = p.color;
    ctx.lineCap = 'round';
    for (const [x, top, w] of [[-0.55, -0.55, 0.3], [0, -1.0, 0.36], [0.55, -0.7, 0.3]]) {
      ctx.lineWidth = s * w;
      ctx.beginPath();
      ctx.moveTo(x * s, s * 0.95);
      ctx.quadraticCurveTo(x * s * 1.25, s * 0.2, x * s, top * s);
      ctx.stroke();
      circle(ctx, x * s, top * s, s * w * 0.62, p.color2);
    }
    circle(ctx, -s * 0.85, s * 0.85, s * 0.22, p.color2);
    circle(ctx, s * 0.88, s * 0.88, s * 0.18, p.color2);
  },
  turtle(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.12, s * 0.92, s * 0.62, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, -s * 0.35, -s * 0.18, s * 0.24, p.color2);
    circle(ctx, s * 0.28, -s * 0.28, s * 0.2, p.color2);
    circle(ctx, s * 0.05, s * 0.12, s * 0.17, p.color2);
    circle(ctx, -s * 1.05, s * 0.05, s * 0.3, '#90e0a8');
    circle(ctx, -s * 1.14, -s * 0.04, s * 0.08, '#023e8a');
    tri(ctx, -s * 0.55, s * 0.55, -s * 0.95, s * 0.95, -s * 0.25, s * 0.72, '#90e0a8');
    tri(ctx, s * 0.55, s * 0.55, s * 0.95, s * 0.95, s * 0.25, s * 0.72, '#90e0a8');
  },
  bubble(ctx, p, s) {
    ring(ctx, 0, 0, s * 0.72, 'rgba(255,255,255,0.85)', s * 0.1);
    circle(ctx, -s * 0.26, -s * 0.3, s * 0.17, 'rgba(255,255,255,0.75)');
    ring(ctx, s * 0.62, s * 0.55, s * 0.34, 'rgba(255,255,255,0.7)', s * 0.08);
    ring(ctx, -s * 0.68, s * 0.62, s * 0.26, 'rgba(255,255,255,0.65)', s * 0.07);
  },
  chest(ctx, p, s) {
    box(ctx, -s * 0.9, -s * 0.15, s * 1.8, s * 1.05, '#8a5a44');
    ctx.beginPath();
    ctx.arc(0, -s * 0.12, s * 0.9, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 0.12, -s * 0.95, s * 0.24, s * 1.85, '#ffd166');
    circle(ctx, 0, s * 0.18, s * 0.24, p.glow ? '#ffd166' : '#5c3d2e');
    circle(ctx, -s * 0.55, -s * 0.55, s * 0.15, '#ffd166');
    circle(ctx, s * 0.58, -s * 0.5, s * 0.13, '#ffd166');
  },
  starfish(ctx, p, s) {
    star(ctx, 0, 0, s * 0.98, p.color);
    circle(ctx, 0, 0, s * 0.16, p.color2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      circle(ctx, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.09, p.color2);
    }
  },
  kelp(ctx, p, s) {
    ctx.strokeStyle = p.color;
    ctx.lineCap = 'round';
    for (const off of [-0.45, 0, 0.45]) {
      ctx.lineWidth = s * 0.24;
      ctx.beginPath();
      ctx.moveTo(off * s, s * 1.0);
      ctx.bezierCurveTo(off * s - s * 0.5, s * 0.4, off * s + s * 0.5, -s * 0.3, off * s, -s * 0.95);
      ctx.stroke();
    }
    circle(ctx, 0, -s * 1.02, s * 0.16, p.color2);
  },
  crab(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.18, s * 0.72, s * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, -s * 0.95, -s * 0.45, s * 0.36, p.color);
    circle(ctx, s * 0.95, -s * 0.45, s * 0.36, p.color);
    circle(ctx, -s * 1.02, -s * 0.62, s * 0.16, p.color2);
    circle(ctx, s * 1.02, -s * 0.62, s * 0.16, p.color2);
    line(ctx, -s * 0.25, -s * 0.25, -s * 0.32, -s * 0.68, p.color, s * 0.1);
    line(ctx, s * 0.25, -s * 0.25, s * 0.32, -s * 0.68, p.color, s * 0.1);
    circle(ctx, -s * 0.34, -s * 0.74, s * 0.14, '#023e8a');
    circle(ctx, s * 0.34, -s * 0.74, s * 0.14, '#023e8a');
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      line(ctx, side * s * 0.6, s * (0.3 + i * 0.18), side * s * 1.05, s * (0.55 + i * 0.22), p.color, s * 0.11);
    }
  },
  anchor(ctx, p, s) {
    ring(ctx, 0, -s * 0.82, s * 0.26, p.color, s * 0.14);
    line(ctx, 0, -s * 0.56, 0, s * 0.85, p.color, s * 0.18);
    line(ctx, -s * 0.55, -s * 0.3, s * 0.55, -s * 0.3, p.color, s * 0.15);
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.82, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = s * 0.18;
    ctx.stroke();
    tri(ctx, -s * 0.82, s * 0.3, -s * 0.5, s * 0.62, -s * 1.05, s * 0.72, p.color2);
    tri(ctx, s * 0.82, s * 0.3, s * 0.5, s * 0.62, s * 1.05, s * 0.72, p.color2);
  },
  cabin(ctx, p, s) {
    box(ctx, -s * 0.85, -s * 0.25, s * 1.7, s * 1.2, '#8a5a44');
    tri(ctx, -s * 1.05, -s * 0.22, s * 1.05, -s * 0.22, 0, -s * 1.05, p.color);
    tri(ctx, -s * 0.45, -s * 0.62, s * 0.45, -s * 0.62, 0, -s * 1.05, '#ffffff');
    box(ctx, -s * 0.22, s * 0.18, s * 0.44, s * 0.77, '#5c3d2e');
    box(ctx, -s * 0.68, s * 0.05, s * 0.34, s * 0.34, p.glow ? '#ffd166' : '#a8dadc');
    box(ctx, s * 0.36, s * 0.05, s * 0.34, s * 0.34, p.glow ? '#ffd166' : '#a8dadc');
    box(ctx, s * 0.48, -s * 0.95, s * 0.28, s * 0.55, '#6c757d');
    circle(ctx, s * 0.68, -s * 1.12, s * 0.17, 'rgba(255,255,255,0.8)');
  },
  pine(ctx, p, s) {
    box(ctx, -s * 0.13, s * 0.55, s * 0.26, s * 0.5, '#5c3d2e');
    tri(ctx, -s * 0.85, s * 0.65, s * 0.85, s * 0.65, 0, -s * 0.25, p.color);
    tri(ctx, -s * 0.68, s * 0.05, s * 0.68, s * 0.05, 0, -s * 0.8, p.color);
    tri(ctx, -s * 0.48, -s * 0.5, s * 0.48, -s * 0.5, 0, -s * 1.25, p.color);
    tri(ctx, -s * 0.22, -s * 0.92, s * 0.22, -s * 0.92, 0, -s * 1.25, '#ffffff');
    circle(ctx, -s * 0.35, s * 0.28, s * 0.1, p.color2);
    circle(ctx, s * 0.3, -s * 0.12, s * 0.1, p.color2);
  },
  snowman(ctx, p, s) {
    circle(ctx, 0, s * 0.52, s * 0.62, '#ffffff');
    circle(ctx, 0, -s * 0.42, s * 0.44, '#ffffff');
    circle(ctx, -s * 0.16, -s * 0.52, s * 0.07, '#1d3557');
    circle(ctx, s * 0.16, -s * 0.52, s * 0.07, '#1d3557');
    tri(ctx, 0, -s * 0.42, s * 0.48, -s * 0.34, 0, -s * 0.3, '#f4842c');
    box(ctx, -s * 0.42, -s * 0.18, s * 0.84, s * 0.2, p.color);
    box(ctx, s * 0.18, -s * 0.05, s * 0.24, s * 0.55, p.color);
    circle(ctx, 0, s * 0.32, s * 0.09, p.color2);
    circle(ctx, 0, s * 0.62, s * 0.09, p.color2);
    line(ctx, -s * 0.5, s * 0.25, -s * 1.0, -s * 0.25, '#5c3d2e', s * 0.09);
    line(ctx, s * 0.5, s * 0.25, s * 1.0, -s * 0.4, '#5c3d2e', s * 0.09);
  },
  sled(ctx, p, s) {
    box(ctx, -s * 0.9, -s * 0.05, s * 1.8, s * 0.2, p.color);
    for (let i = 0; i < 4; i++) box(ctx, -s * 0.8 + i * s * 0.45, -s * 0.42, s * 0.3, s * 0.38, p.color2);
    ctx.beginPath();
    ctx.moveTo(-s * 1.0, s * 0.55);
    ctx.lineTo(s * 0.8, s * 0.55);
    ctx.quadraticCurveTo(s * 1.15, s * 0.55, s * 1.1, s * 0.1);
    ctx.strokeStyle = '#5c3d2e';
    ctx.lineWidth = s * 0.13;
    ctx.stroke();
    line(ctx, -s * 0.6, s * 0.15, -s * 0.6, s * 0.55, '#5c3d2e', s * 0.1);
    line(ctx, s * 0.55, s * 0.15, s * 0.55, s * 0.55, '#5c3d2e', s * 0.1);
  },
  bell(ctx, p, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.65, 0, -s * 0.72);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.65, s * 0.62, s * 0.55);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 0.72, s * 0.5, s * 1.44, s * 0.2, p.color2);
    circle(ctx, 0, s * 0.88, s * 0.2, p.color2);
    circle(ctx, 0, -s * 0.88, s * 0.17, p.color2);
    box(ctx, -s * 0.62, s * 0.05, s * 1.24, s * 0.16, 'rgba(255,255,255,0.45)');
  },
  flower(ctx, p, s) {
    line(ctx, 0, s * 0.95, 0, -s * 0.1, '#2d6a4f', s * 0.12);
    tri(ctx, 0, s * 0.45, -s * 0.6, s * 0.25, -s * 0.08, s * 0.72, '#40916c');
    tri(ctx, 0, s * 0.6, s * 0.6, s * 0.4, s * 0.08, s * 0.85, '#40916c');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      circle(ctx, Math.cos(a) * s * 0.42, -s * 0.42 + Math.sin(a) * s * 0.42, s * 0.34, p.color);
    }
    circle(ctx, 0, -s * 0.42, s * 0.3, p.color2);
  },
  pot(ctx, p, s) {
    tri(ctx, -s * 0.72, -s * 0.25, s * 0.72, -s * 0.25, s * 0.5, s * 0.9, p.color);
    box(ctx, -s * 0.82, -s * 0.5, s * 1.64, s * 0.3, p.color2);
    for (const off of [-0.45, -0.15, 0.18, 0.48]) {
      ctx.beginPath();
      ctx.ellipse(off * s, -s * 0.85, s * 0.2, s * 0.42, off * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = '#40916c';
      ctx.fill();
    }
    circle(ctx, 0, -s * 1.05, s * 0.17, '#ef476f');
  },
  mushroom(ctx, p, s) {
    box(ctx, -s * 0.28, -s * 0.15, s * 0.56, s * 1.05, '#fdf6e3');
    ctx.beginPath();
    ctx.arc(0, -s * 0.12, s * 0.92, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    circle(ctx, -s * 0.45, -s * 0.5, s * 0.16, '#ffffff');
    circle(ctx, s * 0.3, -s * 0.68, s * 0.2, '#ffffff');
    circle(ctx, s * 0.62, -s * 0.32, s * 0.12, '#ffffff');
  },
  butterfly(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(-s * 0.55, -s * 0.35, s * 0.58, s * 0.4, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.55, -s * 0.35, s * 0.58, s * 0.4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-s * 0.45, s * 0.38, s * 0.44, s * 0.32, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = p.color2;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.45, s * 0.38, s * 0.44, s * 0.32, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.16, s * 0.72, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2b2d42';
    ctx.fill();
    circle(ctx, -s * 0.55, -s * 0.38, s * 0.14, '#ffffff');
    circle(ctx, s * 0.55, -s * 0.38, s * 0.14, '#ffffff');
  },
  can(ctx, p, s) {
    box(ctx, -s * 0.55, -s * 0.45, s * 1.05, s * 1.3, p.color);
    tri(ctx, s * 0.5, -s * 0.2, s * 1.15, -s * 0.75, s * 1.05, -s * 0.05, p.color);
    circle(ctx, s * 1.12, -s * 0.72, s * 0.2, p.color2);
    ctx.beginPath();
    ctx.arc(-s * 0.62, s * 0.1, s * 0.45, Math.PI * 0.5, Math.PI * 1.5);
    ctx.strokeStyle = p.color2;
    ctx.lineWidth = s * 0.14;
    ctx.stroke();
    circle(ctx, -s * 0.05, s * 0.2, s * 0.26, p.color2);
  },
  leaf(ctx, p, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.0);
    ctx.quadraticCurveTo(s * 0.95, -s * 0.2, 0, s * 0.95);
    ctx.quadraticCurveTo(-s * 0.95, -s * 0.2, 0, -s * 1.0);
    ctx.fillStyle = p.color;
    ctx.fill();
    line(ctx, 0, -s * 0.9, 0, s * 1.05, p.color2, s * 0.09);
    for (let i = 0; i < 3; i++) {
      line(ctx, 0, -s * 0.45 + i * s * 0.42, s * 0.45, -s * 0.65 + i * s * 0.42, p.color2, s * 0.06);
      line(ctx, 0, -s * 0.45 + i * s * 0.42, -s * 0.45, -s * 0.65 + i * s * 0.42, p.color2, s * 0.06);
    }
  },
  bee(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.15, s * 0.72, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    box(ctx, -s * 0.28, -s * 0.38, s * 0.24, s * 1.05, '#2b2d42');
    box(ctx, s * 0.22, -s * 0.36, s * 0.24, s * 1.0, '#2b2d42');
    ctx.beginPath();
    ctx.ellipse(-s * 0.25, -s * 0.62, s * 0.48, s * 0.26, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.35, -s * 0.62, s * 0.44, s * 0.24, 0.5, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, -s * 0.62, s * 0.05, s * 0.1, '#2b2d42');
    tri(ctx, s * 0.7, s * 0.15, s * 1.05, s * 0.28, s * 0.68, s * 0.42, '#2b2d42');
  },
  snail(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(s * 0.1, s * 0.62, s * 0.95, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#90e0a8';
    ctx.fill();
    circle(ctx, -s * 0.25, -s * 0.05, s * 0.68, p.color);
    ring(ctx, -s * 0.25, -s * 0.05, s * 0.42, p.color2, s * 0.13);
    ring(ctx, -s * 0.25, -s * 0.05, s * 0.18, p.color2, s * 0.1);
    line(ctx, s * 0.78, s * 0.4, s * 0.95, -s * 0.35, '#90e0a8', s * 0.11);
    line(ctx, s * 0.6, s * 0.42, s * 0.62, -s * 0.3, '#90e0a8', s * 0.11);
    circle(ctx, s * 0.97, -s * 0.42, s * 0.13, '#1b4332');
    circle(ctx, s * 0.62, -s * 0.38, s * 0.13, '#1b4332');
  },
  tent(ctx, p, s) {
    tri(ctx, -s * 1.05, s * 0.9, s * 1.05, s * 0.9, 0, -s * 1.0, p.color);
    tri(ctx, -s * 0.55, s * 0.9, s * 0.55, s * 0.9, 0, -s * 1.0, '#fdf6e3');
    tri(ctx, -s * 0.32, s * 0.9, s * 0.32, s * 0.9, 0, -s * 0.05, '#240046');
    line(ctx, 0, -s * 1.0, 0, -s * 1.35, '#5c3d2e', s * 0.08);
    tri(ctx, 0, -s * 1.35, s * 0.62, -s * 1.2, 0, -s * 1.05, p.color2);
    circle(ctx, -s * 0.72, s * 0.35, s * 0.12, p.glow ? '#ffd166' : '#240046');
    circle(ctx, s * 0.72, s * 0.35, s * 0.12, p.glow ? '#ffd166' : '#240046');
  },
  wheel(ctx, p, s) {
    ring(ctx, 0, -s * 0.15, s * 0.92, p.color, s * 0.13);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = Math.cos(a) * s * 0.92;
      const y = -s * 0.15 + Math.sin(a) * s * 0.92;
      line(ctx, 0, -s * 0.15, x, y, 'rgba(255,255,255,0.55)', s * 0.06);
      box(ctx, x - s * 0.15, y - s * 0.05, s * 0.3, s * 0.28, i % 2 ? p.color2 : '#ffd166');
    }
    circle(ctx, 0, -s * 0.15, s * 0.2, p.glow ? '#ffd166' : p.color2);
    line(ctx, 0, -s * 0.15, -s * 0.6, s * 1.05, '#5c3d2e', s * 0.13);
    line(ctx, 0, -s * 0.15, s * 0.6, s * 1.05, '#5c3d2e', s * 0.13);
  },
  balloon(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.35, s * 0.68, s * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-s * 0.24, -s * 0.62, s * 0.2, s * 0.36, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();
    tri(ctx, -s * 0.14, s * 0.45, s * 0.14, s * 0.45, 0, s * 0.68, p.color2);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.68);
    ctx.quadraticCurveTo(s * 0.35, s * 0.95, 0, s * 1.3);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = s * 0.05;
    ctx.stroke();
  },
  caravan(ctx, p, s) {
    ctx.beginPath();
    ctx.roundRect(-s * 1.0, -s * 0.75, s * 2.0, s * 1.25, s * 0.45);
    ctx.fillStyle = p.color;
    ctx.fill();
    box(ctx, -s * 1.0, -s * 0.05, s * 2.0, s * 0.24, p.color2);
    box(ctx, -s * 0.72, -s * 0.55, s * 0.5, s * 0.42, p.glow ? '#ffd166' : '#a8dadc');
    box(ctx, s * 0.28, -s * 0.55, s * 0.44, s * 0.95, '#5c3d2e');
    circle(ctx, -s * 0.55, s * 0.62, s * 0.3, '#2b2d42');
    circle(ctx, -s * 0.55, s * 0.62, s * 0.14, '#e5e5e5');
    circle(ctx, s * 0.62, s * 0.62, s * 0.3, '#2b2d42');
    circle(ctx, s * 0.62, s * 0.62, s * 0.14, '#e5e5e5');
  },
  drum(ctx, p, s) {
    box(ctx, -s * 0.8, -s * 0.55, s * 1.6, s * 1.25, p.color);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.55, s * 0.8, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf6e3';
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      line(ctx, -s * 0.8 + i * s * 0.53, -s * 0.4, -s * 0.53 + i * s * 0.53, s * 0.62, p.color2, s * 0.09);
      line(ctx, -s * 0.53 + i * s * 0.53, -s * 0.4, -s * 0.8 + i * s * 0.53, s * 0.62, p.color2, s * 0.09);
    }
    line(ctx, -s * 0.7, -s * 1.15, -s * 0.15, -s * 0.62, '#c98a5a', s * 0.1);
    line(ctx, s * 0.7, -s * 1.15, s * 0.15, -s * 0.62, '#c98a5a', s * 0.1);
    circle(ctx, -s * 0.74, -s * 1.18, s * 0.14, p.color2);
    circle(ctx, s * 0.74, -s * 1.18, s * 0.14, p.color2);
  },
  hat(ctx, p, s) {
    box(ctx, -s * 0.55, -s * 0.95, s * 1.1, s * 1.25, p.color);
    box(ctx, -s * 1.0, s * 0.22, s * 2.0, s * 0.22, p.color);
    box(ctx, -s * 0.55, -s * 0.05, s * 1.1, s * 0.34, p.color2);
    star(ctx, 0, -s * 0.55, s * 0.3, p.glow ? '#ffd166' : '#fdf6e3');
  },
  pagoda(ctx, p, s) {
    box(ctx, -s * 0.55, s * 0.25, s * 1.1, s * 0.75, '#fdf6e3');
    box(ctx, -s * 0.42, -s * 0.45, s * 0.84, s * 0.7, '#fdf6e3');
    box(ctx, -s * 0.3, -s * 1.0, s * 0.6, s * 0.55, '#fdf6e3');
    tri(ctx, -s * 0.95, s * 0.3, s * 0.95, s * 0.3, 0, -s * 0.12, p.color);
    tri(ctx, -s * 0.78, -s * 0.42, s * 0.78, -s * 0.42, 0, -s * 0.8, p.color);
    tri(ctx, -s * 0.6, -s * 0.98, s * 0.6, -s * 0.98, 0, -s * 1.35, p.color);
    box(ctx, -s * 0.16, s * 0.5, s * 0.32, s * 0.5, '#5e503f');
    box(ctx, -s * 0.14, -s * 0.32, s * 0.28, s * 0.3, p.glow ? '#ffd166' : '#5e503f');
    circle(ctx, 0, -s * 1.42, s * 0.11, p.color2);
  },
  torii(ctx, p, s) {
    box(ctx, -s * 1.05, -s * 1.05, s * 2.1, s * 0.26, p.color);
    box(ctx, -s * 0.85, -s * 0.55, s * 1.7, s * 0.2, p.color);
    box(ctx, -s * 0.78, -s * 0.85, s * 0.3, s * 1.9, p.color);
    box(ctx, s * 0.48, -s * 0.85, s * 0.3, s * 1.9, p.color);
    box(ctx, -s * 0.11, -s * 0.8, s * 0.22, s * 0.5, p.color2);
    circle(ctx, 0, -s * 0.55, s * 0.13, p.glow ? '#ffd166' : p.color2);
  },
  tree(ctx, p, s) {
    line(ctx, 0, s * 1.0, -s * 0.12, -s * 0.2, '#5c3d2e', s * 0.24);
    line(ctx, -s * 0.05, s * 0.25, -s * 0.75, -s * 0.45, '#5c3d2e', s * 0.15);
    line(ctx, -s * 0.02, s * 0.1, s * 0.72, -s * 0.55, '#5c3d2e', s * 0.15);
    circle(ctx, -s * 0.62, -s * 0.62, s * 0.55, p.color);
    circle(ctx, s * 0.58, -s * 0.72, s * 0.6, p.color);
    circle(ctx, 0, -s * 1.0, s * 0.62, p.color);
    circle(ctx, -s * 0.2, -s * 0.55, s * 0.42, p.color2);
    circle(ctx, s * 0.42, -s * 0.35, s * 0.36, p.color2);
  },
  petal(ctx, p, s) {
    for (const [x, y, r] of [[-0.5, -0.4, 0.42], [0.45, -0.15, 0.36], [-0.1, 0.45, 0.4], [0.7, 0.62, 0.28]]) {
      ctx.beginPath();
      ctx.ellipse(x * s, y * s, r * s, r * s * 0.62, x, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    circle(ctx, 0, 0, s * 0.12, p.color2);
  },
  stone(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.3, s * 0.92, s * 0.62, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-s * 0.28, s * 0.08, s * 0.42, s * 0.24, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    circle(ctx, s * 0.42, s * 0.42, s * 0.12, p.color2);
  },
  koi(ctx, p, s) {
    ctx.beginPath();
    ctx.ellipse(-s * 0.08, 0, s * 0.88, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf6e3';
    ctx.fill();
    circle(ctx, -s * 0.35, -s * 0.1, s * 0.3, p.color);
    circle(ctx, s * 0.3, s * 0.12, s * 0.24, p.color);
    tri(ctx, s * 0.72, 0, s * 1.25, -s * 0.5, s * 1.25, s * 0.5, p.color2);
    circle(ctx, -s * 0.72, -s * 0.08, s * 0.1, '#1d1b33');
  },
  loco(ctx, p, s) {
    box(ctx, -s * 1.05, -s * 0.45, s * 1.55, s * 0.85, p.color);
    box(ctx, s * 0.42, -s * 0.95, s * 0.68, s * 1.35, p.color2);
    box(ctx, s * 0.55, -s * 0.8, s * 0.42, s * 0.42, p.glow ? '#ffd166' : '#a8dadc');
    box(ctx, -s * 0.95, -s * 0.95, s * 0.34, s * 0.55, '#283618');
    circle(ctx, -s * 0.78, -s * 1.12, s * 0.2, 'rgba(255,255,255,0.85)');
    circle(ctx, -s * 0.55, -s * 1.32, s * 0.26, 'rgba(255,255,255,0.7)');
    circle(ctx, -s * 1.02, -s * 0.05, s * 0.17, p.glow ? '#ffd166' : '#606c38');
    for (const x of [-0.72, -0.05, 0.68]) {
      circle(ctx, x * s, s * 0.62, s * 0.34, '#283618');
      circle(ctx, x * s, s * 0.62, s * 0.15, '#dda15e');
    }
    tri(ctx, -s * 1.05, s * 0.4, -s * 1.35, s * 0.85, -s * 0.7, s * 0.85, p.color2);
  },
  wagon(ctx, p, s) {
    box(ctx, -s * 1.0, -s * 0.72, s * 2.0, s * 1.15, p.color);
    box(ctx, -s * 1.0, -s * 0.72, s * 2.0, s * 0.22, 'rgba(0,0,0,0.3)');
    for (let i = 0; i < 4; i++) box(ctx, -s * 0.82 + i * s * 0.48, -s * 0.35, s * 0.12, s * 0.68, 'rgba(0,0,0,0.28)');
    star(ctx, 0, -s * 0.02, s * 0.3, p.color2);
    for (const x of [-0.62, 0.62]) {
      circle(ctx, x * s, s * 0.66, s * 0.3, '#283618');
      circle(ctx, x * s, s * 0.66, s * 0.13, '#dda15e');
    }
  },
  signal(ctx, p, s) {
    line(ctx, 0, s, 0, -s * 0.6, '#283618', s * 0.14);
    box(ctx, -s * 0.34, -s * 1.15, s * 0.68, s * 1.0, '#283618');
    circle(ctx, 0, -s * 0.88, s * 0.19, p.glow ? '#e63946' : '#5a189a');
    circle(ctx, 0, -s * 0.42, s * 0.19, p.glow ? '#3a2e4f' : '#06d6a0');
    box(ctx, -s * 0.3, s * 0.92, s * 0.6, s * 0.14, '#283618');
  },
  cake(ctx, p, s) {
    box(ctx, -s * 0.9, s * 0.05, s * 1.8, s * 0.8, p.color);
    box(ctx, -s * 0.68, -s * 0.55, s * 1.36, s * 0.62, p.color2);
    box(ctx, -s * 0.9, s * 0.05, s * 1.8, s * 0.2, '#fdf6e3');
    for (let i = 0; i < 5; i++) circle(ctx, -s * 0.72 + i * s * 0.36, s * 0.28, s * 0.11, '#fdf6e3');
    circle(ctx, 0, -s * 0.78, s * 0.24, '#e63946');
    tri(ctx, 0, -s * 0.95, s * 0.4, -s * 1.15, s * 0.22, -s * 0.78, '#588157');
    box(ctx, -s * 1.02, s * 0.85, s * 2.04, s * 0.14, '#c9ada7');
  },
  barn(ctx, p, s) {
    box(ctx, -s * 0.9, -s * 0.3, s * 1.8, s * 1.3, p.color);
    tri(ctx, -s * 1.05, -s * 0.28, s * 1.05, -s * 0.28, 0, -s * 1.05, '#5c3d2e');
    box(ctx, -s * 0.38, s * 0.12, s * 0.76, s * 0.88, '#7f4f24');
    line(ctx, -s * 0.38, s * 0.12, s * 0.38, s * 1.0, '#fdf6e3', s * 0.09);
    line(ctx, s * 0.38, s * 0.12, -s * 0.38, s * 1.0, '#fdf6e3', s * 0.09);
    box(ctx, -s * 0.22, -s * 0.72, s * 0.44, s * 0.38, p.glow ? '#ffd166' : '#4a4e69');
  },
  windmill(ctx, p, s) {
    tri(ctx, -s * 0.62, s * 1.0, s * 0.62, s * 1.0, s * 0.3, -s * 0.55, '#e5e5e5');
    tri(ctx, -s * 0.62, s * 1.0, -s * 0.3, -s * 0.55, s * 0.3, -s * 0.55, '#cfd8dc');
    box(ctx, -s * 0.2, s * 0.35, s * 0.4, s * 0.65, '#5c3d2e');
    box(ctx, -s * 0.16, -s * 0.25, s * 0.32, s * 0.32, p.glow ? '#ffd166' : '#4a4e69');
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5;
      const x = Math.cos(a) * s * 0.95;
      const y = -s * 0.72 + Math.sin(a) * s * 0.95;
      line(ctx, 0, -s * 0.72, x, y, p.color, s * 0.13);
      box(ctx, x - s * 0.17, y - s * 0.17, s * 0.34, s * 0.34, p.color2);
    }
    circle(ctx, 0, -s * 0.72, s * 0.17, '#5c3d2e');
  },
  hay(ctx, p, s) {
    circle(ctx, 0, s * 0.15, s * 0.85, p.color);
    ring(ctx, 0, s * 0.15, s * 0.58, p.color2, s * 0.13);
    ring(ctx, 0, s * 0.15, s * 0.3, p.color2, s * 0.11);
    circle(ctx, 0, s * 0.15, s * 0.11, p.color2);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      line(ctx, Math.cos(a) * s * 0.7, s * 0.15 + Math.sin(a) * s * 0.7, Math.cos(a) * s * 0.95, s * 0.15 + Math.sin(a) * s * 0.95, p.color2, s * 0.07);
    }
  },
  fence(ctx, p, s) {
    for (let i = 0; i < 4; i++) {
      const x = -s * 0.82 + i * s * 0.55;
      box(ctx, x - s * 0.11, -s * 0.55, s * 0.22, s * 1.45, p.color);
      tri(ctx, x - s * 0.11, -s * 0.55, x + s * 0.11, -s * 0.55, x, -s * 0.82, p.color);
    }
    box(ctx, -s * 1.0, -s * 0.28, s * 2.0, s * 0.16, p.color2);
    box(ctx, -s * 1.0, s * 0.38, s * 2.0, s * 0.16, p.color2);
  },
};

function birdBody(ctx, p, s, body) {
  ctx.beginPath();
  ctx.ellipse(0, s * 0.12, s * 0.72, s * 0.46, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  circle(ctx, -s * 0.62, -s * 0.3, s * 0.34, body);
  tri(ctx, -s * 0.92, -s * 0.32, -s * 1.3, -s * 0.18, -s * 0.9, -s * 0.12, '#f4842c');
  circle(ctx, -s * 0.68, -s * 0.38, s * 0.08, '#1d1b33');
  ctx.beginPath();
  ctx.ellipse(s * 0.12, s * 0.02, s * 0.5, s * 0.3, -0.45, 0, Math.PI * 2);
  ctx.fillStyle = p.color2;
  ctx.fill();
  tri(ctx, s * 0.62, s * 0.3, s * 1.18, s * 0.05, s * 1.05, s * 0.62, p.color);
  line(ctx, -s * 0.15, s * 0.55, -s * 0.2, s * 0.95, '#f4842c', s * 0.08);
  line(ctx, s * 0.18, s * 0.52, s * 0.16, s * 0.95, '#f4842c', s * 0.08);
}

export function paintProp(ctx, prop) {
  const painter = PAINTERS[prop.kind] || PAINTERS.star;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.flip) ctx.scale(-1, 1);
  if (prop.tilt) ctx.rotate(prop.tilt);
  // Soft contact shadow grounds every object on its page.
  ctx.beginPath();
  ctx.ellipse(0, prop.s * 1.02, prop.s * 0.85, prop.s * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30,25,40,0.16)';
  ctx.fill();
  painter(ctx, prop, prop.s);
  detailMark(ctx, prop, prop.s);
  ctx.restore();
}

export function propKinds() {
  return Object.keys(PAINTERS);
}
