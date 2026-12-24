// Lantern Vale — the painter. Flat-vector storybook style: layered shapes,
// soft shadows, no image assets. Everything is drawn from world.js data so
// screenshots are honest renders of the game's own code.

import { WORLD, LANDMARKS, HOUSES, ROADS, BRIDGE, FORD, RIVER_HALF, riverCenterX } from './world.js';

const TAU = Math.PI * 2;

// Deterministic scatter: the same vale every load, no Math.random in art.
function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function shadow(ctx, x, y, rx, ry, alpha = 0.18) {
  ellipse(ctx, x, y, rx, ry, `rgba(24,48,28,${alpha})`);
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function card(ctx, x, y, w, h, fill = 'rgba(255,247,221,0.94)') {
  ctx.save();
  ctx.shadowColor = 'rgba(20,40,20,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(122,74,45,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineHeight;
}

// ------------------------------------------------------------------ ground

function drawGround(ctx, cam, view) {
  const grad = ctx.createLinearGradient(0, cam.y, 0, cam.y + view.h);
  grad.addColorStop(0, '#8fca67');
  grad.addColorStop(0.5, '#76b857');
  grad.addColorStop(1, '#5f9c4a');
  ctx.fillStyle = grad;
  ctx.fillRect(cam.x - 40, cam.y - 40, view.w + 80, view.h + 80);

  // Meadow light: big soft pools of sun and shade so the grass breathes
  // instead of reading as one flat sheet.
  for (let i = 0; i < 130; i++) {
    const x = seeded(i * 3 + 1) * WORLD.w;
    const y = seeded(i * 3 + 2) * WORLD.h;
    const r = 120 + seeded(i * 3 + 3) * 260;
    const warm = i % 3 !== 0;
    const pool = ctx.createRadialGradient(x, y, 0, x, y, r);
    pool.addColorStop(0, warm ? 'rgba(255,240,170,0.13)' : 'rgba(28,74,40,0.12)');
    pool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.62, seeded(i) * 0.9, 0, TAU);
    ctx.fill();
  }

  // Patchwork fields west and south-east, storybook-flat.
  const fields = [
    [180, 880, 560, 300, '#a8c95e', -0.06],
    [240, 1900, 620, 340, '#93bd58', 0.04],
    [1980, 260, 560, 300, '#a3c462', 0.05],
    [2520, 980, 640, 340, '#8ab657', -0.04],
    [1960, 1500, 480, 280, '#b3cc6a', 0.07],
    [120, 180, 520, 300, '#7fb45a', 0.03],
  ];
  for (const [x, y, w, h, color, rot] of fields) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rot);
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 42);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,120,52,0.35)';
    ctx.lineWidth = 3;
    for (let i = -w / 2 + 34; i < w / 2; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, -h / 2 + 12);
      ctx.lineTo(i, h / 2 - 12);
      ctx.stroke();
    }
    // Crop rows: little sprout chevrons, denser where the soil is rich.
    ctx.strokeStyle = 'rgba(64,110,44,0.5)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let gx = -w / 2 + 26; gx < w / 2 - 14; gx += 34) {
      for (let gy = -h / 2 + 26; gy < h / 2 - 14; gy += 34) {
        const jx = gx + (seeded(gx * 0.7 + gy) - 0.5) * 12;
        const jy = gy + (seeded(gy * 0.7 + gx) - 0.5) * 12;
        ctx.beginPath();
        ctx.moveTo(jx - 5, jy + 4);
        ctx.quadraticCurveTo(jx, jy - 6, jx + 5, jy + 4);
        ctx.stroke();
      }
    }
    // Hedgerow rim: a bumpy dark-green edge, hand-planted, not ruled.
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const per = t * 2 * (w + h);
      let hx; let hy;
      if (per < w) { hx = -w / 2 + per; hy = -h / 2; }
      else if (per < w + h) { hx = w / 2; hy = -h / 2 + (per - w); }
      else if (per < 2 * w + h) { hx = w / 2 - (per - w - h); hy = h / 2; }
      else { hx = -w / 2; hy = h / 2 - (per - 2 * w - h); }
      circle(ctx, hx, hy, 13 + seeded(i * 7 + x) * 9, i % 2 ? '#4d8a44' : '#578f49');
    }
    ctx.restore();
  }

  // Northern ridge: layered hills behind Crystal Falls and Pine Watch.
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    const baseY = 210 - layer * 62;
    ctx.moveTo(-60, baseY + 130);
    for (let x = -60; x <= WORLD.w + 60; x += 170) {
      const peak = baseY - 90 - Math.abs(Math.sin(x / 311 + layer * 1.7)) * 130;
      ctx.lineTo(x + 85, peak);
      ctx.lineTo(x + 170, baseY + 40);
    }
    ctx.lineTo(WORLD.w + 60, baseY + 160);
    ctx.closePath();
    ctx.fillStyle = ['#5d8a63', '#4c7a5c', '#3d6b55'][layer];
    ctx.globalAlpha = 0.55 + layer * 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawRoads(ctx) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const road of ROADS) {
    for (const [width, color] of [[34, 'rgba(146,110,66,0.55)'], [26, '#d9b77c'], [18, '#e6c98f']]) {
      ctx.beginPath();
      ctx.moveTo(road[0].x, road[0].y);
      for (let i = 1; i < road.length - 1; i++) {
        const mx = (road[i].x + road[i + 1].x) / 2;
        const my = (road[i].y + road[i + 1].y) / 2;
        ctx.quadraticCurveTo(road[i].x, road[i].y, mx, my);
      }
      const last = road[road.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
}

function drawRiver(ctx, time, cam, view, sparkles = true) {
  const top = Math.max(-80, cam.y - 120);
  const bottom = Math.min(WORLD.h + 80, cam.y + view.h + 120);
  const trace = (half) => {
    ctx.beginPath();
    for (let y = top; y <= bottom; y += 36) {
      const x = riverCenterX(y) - half;
      if (y === top) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let y = bottom; y >= top; y -= 36) ctx.lineTo(riverCenterX(y) + half, y);
    ctx.closePath();
  };
  trace(RIVER_HALF + 26);
  ctx.fillStyle = '#e8d29a';
  ctx.fill();
  trace(RIVER_HALF + 8);
  ctx.fillStyle = '#5fb6c9';
  ctx.fill();
  trace(RIVER_HALF - 22);
  const grad = ctx.createLinearGradient(cam.x, top, cam.x, bottom);
  grad.addColorStop(0, '#4aa8c4');
  grad.addColorStop(1, '#2f86ad');
  ctx.fillStyle = grad;
  ctx.fill();

  // Reed Harbor lake, south-east.
  ellipse(ctx, 2450, 2020, 330, 190, '#e8d29a');
  ellipse(ctx, 2450, 2020, 300, 164, '#4aa8c4');
  ellipse(ctx, 2380, 1970, 190, 92, 'rgba(255,255,255,0.16)');
  if (!sparkles) return;
  // Moving sparkle strokes, clipped to the water.
  ctx.save();
  trace(RIVER_HALF - 6);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const y = top + ((i * 137 + time * 46) % (bottom - top + 80)) - 40;
    const x = riverCenterX(y) + Math.sin(i * 12.9898) * (RIVER_HALF - 34);
    const len = 18 + (i % 5) * 7;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y - 5, x + len / 2, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRiverSparkles(ctx, time, cam, view) {
  const top = Math.max(-80, cam.y - 120);
  const bottom = Math.min(WORLD.h + 80, cam.y + view.h + 120);
  ctx.save();
  ctx.beginPath();
  for (let y = top; y <= bottom; y += 36) {
    const x = riverCenterX(y) - (RIVER_HALF - 6);
    if (y === top) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  for (let y = bottom; y >= top; y -= 36) ctx.lineTo(riverCenterX(y) + RIVER_HALF - 6, y);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const y = top + ((i * 137 + time * 46) % (bottom - top + 80)) - 40;
    const x = riverCenterX(y) + Math.sin(i * 12.9898) * (RIVER_HALF - 34);
    const len = 18 + (i % 5) * 7;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y - 5, x + len / 2, y);
    ctx.stroke();
  }
  ctx.restore();
}

// The vale's still life — ground, fields, roads, river, bridge, flowers,
// rocks — painted once onto an offscreen canvas and blitted each frame.
// Only living and glowing things are redrawn per frame.
let staticLayer = null;
function buildStaticLayer(dressing) {
  const layer = document.createElement('canvas');
  layer.width = WORLD.w;
  layer.height = WORLD.h;
  const g = layer.getContext('2d');
  const full = { w: WORLD.w, h: WORLD.h };
  drawGround(g, { x: 0, y: 0 }, full);
  drawRoads(g);
  drawRiver(g, 0, { x: 0, y: 0 }, full, false);
  drawBridgeAndFord(g);
  // Grass tufts everywhere: three leaning blades a tuft, two tones.
  g.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = seeded(i * 5 + 11) * WORLD.w;
    const y = seeded(i * 5 + 12) * WORLD.h;
    if (Math.abs(x - riverCenterX(y)) < RIVER_HALF + 16) continue;
    const s = 6 + seeded(i * 5 + 13) * 7;
    g.strokeStyle = i % 3 ? 'rgba(52,110,48,0.55)' : 'rgba(140,200,96,0.6)';
    g.lineWidth = 2;
    for (let b = -1; b <= 1; b++) {
      g.beginPath();
      g.moveTo(x + b * 3.4, y);
      g.quadraticCurveTo(x + b * 4.6, y - s * 0.6, x + b * 6.4, y - s);
      g.stroke();
    }
  }
  for (const f of dressing.flowers) {
    circle(g, f.x, f.y + 2, f.s + 2.4, 'rgba(46,96,44,0.5)');
    circle(g, f.x, f.y, f.s, f.c);
    circle(g, f.x, f.y, f.s * 0.38, '#fff3c4');
  }
  for (const r of dressing.rocks) {
    ellipse(g, r.x, r.y, r.r, r.r * 0.62, '#b9b3a4', r.a);
    ellipse(g, r.x - r.r * 0.25, r.y - r.r * 0.2, r.r * 0.55, r.r * 0.34, '#d5cfc0', r.a);
  }
  return layer;
}

function drawBridgeAndFord(ctx) {
  const bx = riverCenterX(BRIDGE.y);
  shadow(ctx, bx, BRIDGE.y + 34, RIVER_HALF + 70, 30, 0.22);
  roundRectPath(ctx, bx - RIVER_HALF - 78, BRIDGE.y - 44, (RIVER_HALF + 78) * 2, 88, 18);
  ctx.fillStyle = '#a9743f';
  ctx.fill();
  for (let i = 0; i < 13; i++) {
    const x = bx - RIVER_HALF - 70 + i * ((RIVER_HALF + 70) * 2 / 12);
    ctx.fillStyle = i % 2 ? '#bb8449' : '#9c6836';
    ctx.fillRect(x, BRIDGE.y - 44, 22, 88);
  }
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(bx - RIVER_HALF - 78, BRIDGE.y + side * 46);
    ctx.lineTo(bx + RIVER_HALF + 78, BRIDGE.y + side * 46);
    ctx.stroke();
    for (let i = 0; i <= 6; i++) {
      const x = bx - RIVER_HALF - 70 + i * ((RIVER_HALF + 70) * 2 / 6);
      circle(ctx, x, BRIDGE.y + side * 46, 6, '#8c5a33');
    }
  }
  // Lanterns on the bridge posts — the vale's namesake, lit early.
  for (const dx of [-RIVER_HALF - 40, 0, RIVER_HALF + 40]) {
    circle(ctx, bx + dx, BRIDGE.y - 58, 17, 'rgba(255,205,92,0.35)');
    circle(ctx, bx + dx, BRIDGE.y - 58, 7, '#ffd678');
  }

  const fx = riverCenterX(FORD.y);
  for (let i = 0; i < 7; i++) {
    const x = fx - RIVER_HALF + 14 + i * ((RIVER_HALF * 2 - 28) / 6);
    const y = FORD.y + Math.sin(i * 2.1) * 22;
    ellipse(ctx, x, y + 5, 26, 13, 'rgba(24,70,90,0.3)');
    ellipse(ctx, x, y, 25, 14, '#b9b3a4');
    ellipse(ctx, x - 5, y - 4, 14, 7, '#d5cfc0');
  }
}

// ------------------------------------------------------------------ places

function drawHouse(ctx, h, time) {
  shadow(ctx, h.x + 10, h.y + h.h / 2 + 14, h.w * 0.6, 20, 0.2);
  // Stepping-stone path to the door.
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, h.x + (seeded(h.x + i * 9) - 0.5) * 14, h.y + h.h / 2 + 16 + i * 17,
      15 - i * 1.6, 7.5, i % 2 ? '#c9bda6' : '#d8cbb2');
  }
  const wallGrad = ctx.createLinearGradient(h.x - h.w / 2, 0, h.x + h.w / 2, 0);
  wallGrad.addColorStop(0, h.wall);
  wallGrad.addColorStop(1, '#e8d3ac');
  roundRectPath(ctx, h.x - h.w / 2, h.y - h.h / 2 + 18, h.w, h.h, 8);
  ctx.fillStyle = wallGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,45,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Timber framing and a stone foundation skirt.
  ctx.strokeStyle = 'rgba(122,74,45,0.5)';
  ctx.lineWidth = 5;
  for (const dx of [-h.w / 2 + 4, -h.w * 0.18, h.w * 0.18, h.w / 2 - 4]) {
    ctx.beginPath();
    ctx.moveTo(h.x + dx, h.y - h.h / 2 + 24);
    ctx.lineTo(h.x + dx, h.y + h.h / 2 - 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 + 3, h.y - h.h / 2 + 30);
  ctx.lineTo(h.x + h.w / 2 - 3, h.y - h.h / 2 + 30);
  ctx.stroke();
  roundRectPath(ctx, h.x - h.w / 2 - 3, h.y + h.h / 2 - 10, h.w + 6, 16, 5);
  ctx.fillStyle = '#a89a86';
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    ellipse(ctx, h.x - h.w / 2 + 12 + i * (h.w - 20) / 6, h.y + h.h / 2 - 2, 9, 5.4, '#bcb09a');
  }
  // Roof: two shaded slopes, shingle scallops, ridge beam, eave shadow.
  poly(ctx, [
    [h.x - h.w / 2 - 16, h.y - h.h / 2 + 26],
    [h.x, h.y - h.h / 2 - 52],
    [h.x + h.w / 2 + 16, h.y - h.h / 2 + 26],
  ], h.roof);
  poly(ctx, [
    [h.x, h.y - h.h / 2 - 52],
    [h.x + h.w / 2 + 16, h.y - h.h / 2 + 26],
    [h.x + 8, h.y - h.h / 2 + 26],
  ], 'rgba(60,20,10,0.16)');
  poly(ctx, [
    [h.x - h.w / 2 - 16, h.y - h.h / 2 + 26],
    [h.x, h.y - h.h / 2 - 52],
    [h.x - 8, h.y - h.h / 2 + 26],
  ], 'rgba(255,240,210,0.13)');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 16, h.y - h.h / 2 + 26);
  ctx.lineTo(h.x, h.y - h.h / 2 - 52);
  ctx.lineTo(h.x + h.w / 2 + 16, h.y - h.h / 2 + 26);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(70,30,18,0.28)';
  ctx.lineWidth = 2.2;
  for (let row = 0; row < 4; row++) {
    const ry = h.y - h.h / 2 - 34 + row * 17;
    for (let sx = h.x - h.w / 2 - 20 + (row % 2) * 11; sx < h.x + h.w / 2 + 20; sx += 22) {
      ctx.beginPath();
      ctx.arc(sx, ry, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,50,28,0.85)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(h.x - 9, h.y - h.h / 2 - 53);
  ctx.lineTo(h.x + 9, h.y - h.h / 2 - 53);
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,40,20,0.22)';
  ctx.fillRect(h.x - h.w / 2 - 8, h.y - h.h / 2 + 24, h.w + 16, 9);
  if (h.chimney) {
    ctx.fillStyle = '#9a8d80';
    ctx.fillRect(h.x + h.w * 0.24, h.y - h.h / 2 - 44, 20, 40);
    for (let i = 0; i < 3; i++) {
      const puff = (time * 0.35 + i / 3) % 1;
      circle(ctx, h.x + h.w * 0.24 + 10 + puff * 16, h.y - h.h / 2 - 52 - puff * 44,
        7 + puff * 11, `rgba(255,255,255,${0.5 * (1 - puff)})`);
    }
  }
  // Door with planks, a wreath, and a lit lantern beside it.
  roundRectPath(ctx, h.x - 15, h.y + h.h / 2 - 46, 30, 48, 12);
  ctx.fillStyle = '#7a4a2d';
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,28,14,0.55)';
  ctx.lineWidth = 2;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(h.x + dx, h.y + h.h / 2 - 42);
    ctx.lineTo(h.x + dx, h.y + h.h / 2 + 1);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4d8a44';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(h.x, h.y + h.h / 2 - 32, 8, 0, TAU);
  ctx.stroke();
  circle(ctx, h.x - 7, h.y + h.h / 2 - 38, 3, '#e4573d');
  circle(ctx, h.x + 8, h.y + h.h / 2 - 27, 3, '#ffd678');
  circle(ctx, h.x + 8, h.y + h.h / 2 - 22, 3.5, '#ffd678');
  const flicker = 0.85 + Math.sin(time * 7 + h.x) * 0.15;
  circle(ctx, h.x + 27, h.y + h.h / 2 - 40, 20 * flicker, 'rgba(255,205,92,0.32)');
  roundRectPath(ctx, h.x + 21, h.y + h.h / 2 - 48, 12, 16, 3);
  ctx.fillStyle = '#5d3a20';
  ctx.fill();
  circle(ctx, h.x + 27, h.y + h.h / 2 - 40, 5, '#ffe9a8');
  // Flower bushes hugging the foundation.
  for (const dx of [-h.w * 0.38, h.w * 0.38]) {
    circle(ctx, h.x + dx - 10, h.y + h.h / 2 - 4, 15, '#4d8a44');
    circle(ctx, h.x + dx + 9, h.y + h.h / 2 - 7, 17, '#578f49');
    circle(ctx, h.x + dx, h.y + h.h / 2 - 15, 14, '#62ad57');
    for (let i = 0; i < 5; i++) {
      circle(ctx, h.x + dx - 14 + seeded(h.x + dx + i * 13) * 28,
        h.y + h.h / 2 - 18 + seeded(h.y + i * 7) * 14, 3.2,
        ['#ff9fb2', '#ffd678', '#ffffff'][i % 3]);
    }
  }
  for (const dx of [-h.w * 0.3, h.w * 0.3]) {
    roundRectPath(ctx, h.x + dx - 15, h.y - 2, 30, 30, 5);
    ctx.fillStyle = '#ffe9a8';
    ctx.fill();
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(h.x + dx, h.y - 2);
    ctx.lineTo(h.x + dx, h.y + 28);
    ctx.moveTo(h.x + dx - 15, h.y + 13);
    ctx.lineTo(h.x + dx + 15, h.y + 13);
    ctx.stroke();
    ctx.fillStyle = '#b5493a';
    ctx.fillRect(h.x + dx - 17, h.y + 30, 34, 8);
    for (let i = 0; i < 4; i++) circle(ctx, h.x + dx - 12 + i * 8, h.y + 29, 3.4, '#ff9fb2');
  }
}

function drawTree(ctx, t, time) {
  shadow(ctx, t.x + t.r * 0.14, t.y + t.r * 0.74, t.r * 0.92, t.r * 0.3, 0.17);
  const sway = Math.sin(time * 0.9 + t.x * 0.01 + t.y * 0.013) * 2.4;
  const lean = (seeded(t.x + t.y) - 0.5) * 7;
  // Tapered trunk with a root flare and two reaching branches.
  poly(ctx, [
    [t.x - 7, t.y + t.r * 0.78], [t.x - 3.4 + lean * 0.4, t.y + t.r * 0.05],
    [t.x + 3.4 + lean * 0.4, t.y + t.r * 0.05], [t.x + 7, t.y + t.r * 0.78],
  ], '#6e452a');
  ctx.strokeStyle = '#6e452a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(t.x + lean * 0.3, t.y + t.r * 0.18);
    ctx.quadraticCurveTo(
      t.x + dir * t.r * 0.3, t.y - t.r * 0.12,
      t.x + dir * t.r * 0.48 + sway, t.y - t.r * 0.34,
    );
    ctx.stroke();
  }
  if (t.pine) {
    // Four drooping tiers, each a scalloped skirt, lit from the left.
    for (let i = 0; i < 4; i++) {
      const w = t.r * (1.42 - i * 0.3);
      const yBase = t.y + t.r * 0.52 - i * t.r * 0.46;
      const tipX = t.x + sway * (i + 1) * 0.45 + lean * i * 0.22;
      const tipY = yBase - t.r * 0.92;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo(t.x + w * 0.34, yBase - t.r * 0.34, t.x + w / 2, yBase);
      for (let s = 4; s >= 0; s--) {
        const sx = t.x - w / 2 + (s / 4) * w;
        ctx.quadraticCurveTo(sx + w / 8, yBase + t.r * 0.13, sx, yBase);
      }
      ctx.quadraticCurveTo(t.x - w * 0.34, yBase - t.r * 0.34, tipX, tipY);
      ctx.fillStyle = ['#2a5f42', '#2f6b4a', '#357a52', '#3d8a5c'][i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,190,0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY + 4);
      ctx.quadraticCurveTo(t.x - w * 0.3, yBase - t.r * 0.3, t.x - w / 2 + 5, yBase - 3);
      ctx.stroke();
    }
  } else {
    // Canopy of clustered leaf-puffs: dark underlayer, mid greens,
    // sunlit crown. A few trees blush pink or carry orchard fruit.
    const blossom = t.hue > 0.9;
    const dark = blossom ? '#c97e9b' : '#3f7d3c';
    const mid = blossom ? ['#e5a3bc', '#edaec6', '#f2bcd0'] : ['#4d9448', '#57a24e', '#62ad57'];
    const lite = blossom ? '#f8d3e0' : '#7cc46a';
    const puffs = 11;
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < puffs; i++) {
        const a = seeded(t.x * 0.31 + i * 17 + layer * 131) * TAU;
        const dist = seeded(t.y * 0.29 + i * 23 + layer * 57) * t.r * (0.62 - layer * 0.14);
        const px = t.x + sway + lean * 0.5 + Math.cos(a) * dist;
        const py = t.y - t.r * (0.34 + layer * 0.17) + Math.sin(a) * dist * 0.66;
        const pr = t.r * (0.4 - layer * 0.05) * (0.8 + seeded(i * 7 + layer + t.x) * 0.45);
        circle(ctx, px, py, pr, layer === 0 ? dark : layer === 1 ? mid[i % 3] : lite);
      }
    }
    // Sun kiss on the upper-left crown.
    circle(ctx, t.x - t.r * 0.3 + sway, t.y - t.r * 0.78, t.r * 0.34, 'rgba(255,246,200,0.28)');
    circle(ctx, t.x - t.r * 0.12 + sway, t.y - t.r * 0.92, t.r * 0.2, 'rgba(255,246,200,0.22)');
    if (!blossom && t.hue > 0.72) {
      for (let i = 0; i < 7; i++) {
        const a = i * 1.13 + t.hue * 9;
        const fx = t.x + sway + Math.cos(a) * t.r * 0.58;
        const fy = t.y - t.r * 0.42 + Math.sin(a) * t.r * 0.42;
        circle(ctx, fx, fy, 4.6, '#d94f35');
        circle(ctx, fx - 1.4, fy - 1.6, 1.6, '#ffb59d');
      }
    }
  }
}

function drawWindmill(ctx, time) {
  const { x, y } = LANDMARKS[1];
  shadow(ctx, x, y + 96, 92, 24, 0.2);
  poly(ctx, [[x - 52, y + 96], [x - 34, y - 88], [x + 34, y - 88], [x + 52, y + 96]], '#f3e2c2');
  poly(ctx, [[x - 34, y - 88], [x + 34, y - 88], [x + 52, y + 96], [x + 18, y + 96]], 'rgba(160,110,60,0.18)');
  poly(ctx, [[x - 46, y - 84], [x, y - 138], [x + 46, y - 84]], '#b5493a');
  roundRectPath(ctx, x - 16, y + 44, 32, 52, 13);
  ctx.fillStyle = '#7a4a2d';
  ctx.fill();
  roundRectPath(ctx, x - 13, y - 46, 26, 26, 5);
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  ctx.strokeStyle = '#7a4a2d';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Four lattice sails, turning with the hill wind.
  ctx.save();
  ctx.translate(x, y - 104);
  ctx.rotate(time * 0.45);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#8c5a33';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -118);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,247,221,0.92)';
    ctx.fillRect(4, -116, 34, 82);
    ctx.strokeStyle = 'rgba(140,90,51,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, -116, 34, 82);
    for (let j = 1; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(4, -116 + j * 20);
      ctx.lineTo(38, -116 + j * 20);
      ctx.stroke();
    }
  }
  ctx.restore();
  circle(ctx, x, y - 104, 11, '#7a4a2d');
  circle(ctx, x, y - 104, 5, '#ffd678');
}

function drawArch(ctx, time) {
  const { x, y } = LANDMARKS[2];
  ellipse(ctx, x, y + 66, 190, 54, '#e8d29a');
  ellipse(ctx, x, y + 60, 158, 42, '#5fb6c9');
  shadow(ctx, x, y + 58, 150, 26, 0.2);
  // Two leaning stone legs and a broken crown — a drowned gate.
  const stone = (pts, fill) => poly(ctx, pts, fill);
  stone([[x - 128, y + 58], [x - 104, y - 96], [x - 58, y - 104], [x - 62, y + 58]], '#a8a294');
  stone([[x + 62, y + 58], [x + 58, y - 104], [x + 104, y - 96], [x + 128, y + 58]], '#98917f');
  stone([[x - 112, y - 92], [x - 40, y - 158], [x + 30, y - 150], [x - 52, y - 96]], '#b5ae9c');
  stone([[x + 44, y - 148], [x + 112, y - 90], [x + 56, y - 94], [x + 28, y - 128]], '#a8a294');
  ctx.strokeStyle = 'rgba(80,76,64,0.45)';
  ctx.lineWidth = 3;
  for (const [x1, y1, x2, y2] of [[-96, -40, -66, -34], [-92, 12, -64, 18], [66, -30, 96, -38], [64, 22, 98, 14]]) {
    ctx.beginPath();
    ctx.moveTo(x + x1, y + y1);
    ctx.lineTo(x + x2, y + y2);
    ctx.stroke();
  }
  // Moss caps and a slow drip of light through the gap.
  ellipse(ctx, x - 84, y - 104, 34, 12, '#5aa653');
  ellipse(ctx, x + 82, y - 102, 30, 11, '#4d9448');
  const drip = (time * 0.4) % 1;
  circle(ctx, x, y - 128 + drip * 150, 4.5, `rgba(255,214,120,${0.9 - drip * 0.6})`);
  for (let i = 0; i < 5; i++) {
    const rx = x - 120 + i * 58;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(rx, y + 62, 16 + Math.sin(time * 2 + i) * 4, 5, 0, 0, TAU);
    ctx.stroke();
  }
}

function drawPineWatch(ctx, time) {
  const { x, y } = LANDMARKS[3];
  shadow(ctx, x, y + 92, 86, 22, 0.2);
  for (const dx of [-38, 38]) {
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(x + dx * 1.25, y + 92);
    ctx.lineTo(x + dx * 0.72, y - 62);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 6;
  for (const [y1, y2] of [[58, 6], [6, 58]]) {
    ctx.beginPath();
    ctx.moveTo(x - 44, y + y1);
    ctx.lineTo(x + 44, y + y2);
    ctx.stroke();
  }
  // Ladder.
  ctx.strokeStyle = '#a9743f';
  ctx.lineWidth = 4;
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 92);
    ctx.lineTo(x + dx, y - 58);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 80 - i * 20);
    ctx.lineTo(x + 11, y + 80 - i * 20);
    ctx.stroke();
  }
  roundRectPath(ctx, x - 62, y - 128, 124, 72, 9);
  ctx.fillStyle = '#c99a5b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,45,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  poly(ctx, [[x - 76, y - 124], [x, y - 182], [x + 76, y - 124]], '#2f6b4a');
  roundRectPath(ctx, x - 34, y - 112, 68, 34, 6);
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  // Signal flag, snapping in the east wind.
  ctx.strokeStyle = '#7a4a2d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 180);
  ctx.lineTo(x, y - 226);
  ctx.stroke();
  const wave = Math.sin(time * 6) * 6;
  poly(ctx, [[x, y - 226], [x + 52, y - 214 + wave], [x, y - 198]], '#e4573d');
}

function drawLighthouse(ctx, time, dusk) {
  const { x, y } = LANDMARKS[4];
  // Rocky point and foam.
  ellipse(ctx, x + 30, y + 108, 230, 66, '#e8d29a');
  ellipse(ctx, x + 190, y + 128, 150, 42, '#5fb6c9');
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + 40 + i * 34, y + 128 + Math.sin(time * 1.8 + i * 1.4) * 5, 22, 6, 0, 0, TAU);
    ctx.stroke();
  }
  shadow(ctx, x, y + 96, 96, 24, 0.22);
  // Striped tower, slightly tapered.
  const tower = [[x - 48, y + 96], [x - 34, y - 150], [x + 34, y - 150], [x + 48, y + 96]];
  ctx.save();
  poly(ctx, tower, '#f7ead0');
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (const p of tower.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#c6453c';
  for (const yy of [y + 34, y - 52, y - 138]) ctx.fillRect(x - 56, yy, 112, 44);
  ctx.fillStyle = 'rgba(90,40,30,0.16)';
  ctx.fillRect(x + 8, y - 160, 48, 270);
  ctx.restore();
  poly(ctx, [[x - 34, y - 150], [x + 34, y - 150], [x + 48, y + 96], [x - 48, y + 96]], 'rgba(0,0,0,0)');
  // Gallery, lamp room, roof.
  roundRectPath(ctx, x - 48, y - 166, 96, 18, 6);
  ctx.fillStyle = '#4a3a30';
  ctx.fill();
  roundRectPath(ctx, x - 28, y - 214, 56, 50, 7);
  ctx.fillStyle = dusk > 0.25 ? '#ffe9a8' : '#bfe3ea';
  ctx.fill();
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, x, y - 189, 13 + dusk * 5, '#ffd678');
  poly(ctx, [[x - 40, y - 212], [x, y - 256], [x + 40, y - 212]], '#c6453c');
  // Rotating beam once the light matters.
  if (dusk > 0.12) {
    ctx.save();
    ctx.translate(x, y - 189);
    ctx.rotate(Math.PI - 0.45 + Math.sin(time * 0.5) * 0.55);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, `rgba(255,230,150,${0.62 * dusk})`);
    beam.addColorStop(1, 'rgba(255,230,150,0)');
    poly(ctx, [[0, 0], [560, -74], [560, 74]], beam);
    ctx.restore();
  }
  // The Sun Bell itself, in its little stone arch at the tower foot.
  const bx = x, by = y - 65;
  ctx.strokeStyle = '#8c8574';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(bx, by + 8, 44, Math.PI, 0);
  ctx.stroke();
  const swing = Math.sin(time * 2.4) * (0.06 + dusk * 0.05);
  ctx.save();
  ctx.translate(bx, by - 34);
  ctx.rotate(swing);
  poly(ctx, [[-9, 0], [9, 0], [24, 44], [30, 58], [-30, 58], [-24, 44]], '#e8a93d');
  ellipse(ctx, 0, 58, 30, 8, '#c9852a');
  circle(ctx, 0, 66, 7, '#8c5a33');
  ctx.restore();
  roundRectPath(ctx, x - 15, y + 48, 30, 48, 13);
  ctx.fillStyle = '#7a4a2d';
  ctx.fill();
}

function drawFalls(ctx, time) {
  const { x, y } = LANDMARKS[5];
  poly(ctx, [[x - 170, y + 120], [x - 120, y - 130], [x + 120, y - 130], [x + 170, y + 120]], '#8a9a7b');
  poly(ctx, [[x - 120, y - 130], [x + 120, y - 130], [x + 90, y - 60], [x - 90, y - 60]], '#a7b894');
  ellipse(ctx, x, y + 118, 190, 52, '#e8d29a');
  ellipse(ctx, x, y + 112, 164, 42, '#5fb6c9');
  // Falling water: layered translucent ribbons with travelling foam.
  for (let i = 0; i < 5; i++) {
    const fx = x - 52 + i * 26;
    const grad = ctx.createLinearGradient(0, y - 128, 0, y + 108);
    grad.addColorStop(0, 'rgba(220,245,255,0.95)');
    grad.addColorStop(1, 'rgba(120,200,230,0.75)');
    roundRectPath(ctx, fx - 10, y - 128, 20, 238, 9);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    for (let j = 0; j < 4; j++) {
      const fy = y - 110 + ((time * 190 + j * 62 + i * 27) % 215);
      ctx.beginPath();
      ctx.moveTo(fx - 6, fy);
      ctx.lineTo(fx + 6, fy + 16);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 7; i++) {
    const mist = (time * 0.5 + i / 7) % 1;
    circle(ctx, x - 70 + i * 23, y + 104 - mist * 26, 12 + mist * 18, `rgba(255,255,255,${0.4 * (1 - mist)})`);
  }
  // A faint rainbow in the spray, because storybooks insist.
  ctx.save();
  ctx.globalAlpha = 0.32;
  const bands = ['#e4573d', '#f2a541', '#ffd678', '#6ab45e', '#4aa8c4'];
  bands.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x, y + 116, 128 - i * 8, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });
  ctx.restore();
}

function drawOak(ctx, time) {
  const { x, y } = LANDMARKS[6];
  shadow(ctx, x, y + 66, 150, 34, 0.2);
  ctx.strokeStyle = '#6e452a';
  ctx.lineCap = 'round';
  for (const [dx, dy, w] of [[0, -120, 34], [-78, -96, 20], [82, -100, 20], [-40, -140, 16], [46, -146, 16]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y + 58);
    ctx.quadraticCurveTo(x + dx * 0.4, y - 10, x + dx, y + dy);
    ctx.stroke();
  }
  const sway = Math.sin(time * 0.7) * 3;
  const blobs = [
    [-105, -120, 78, '#4d9448'], [105, -124, 82, '#5aa653'], [0, -178, 104, '#6ab45e'],
    [-52, -158, 76, '#5aa653'], [58, -162, 78, '#4d9448'], [0, -112, 84, '#66ac58'],
  ];
  for (const [dx, dy, r, color] of blobs) circle(ctx, x + dx + sway, y + dy, r, color);
  circle(ctx, x - 40 + sway, y - 196, 42, 'rgba(255,255,220,0.22)');
  // Lanterns and a swing: somebody loves this tree.
  for (const dx of [-88, 0, 88]) {
    const ly = y - 66 + Math.sin(time * 1.6 + dx) * 4;
    ctx.strokeStyle = 'rgba(90,60,30,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + dx + sway, y - 108);
    ctx.lineTo(x + dx + sway, ly);
    ctx.stroke();
    circle(ctx, x + dx + sway, ly + 8, 15, 'rgba(255,205,92,0.35)');
    circle(ctx, x + dx + sway, ly + 8, 6.5, '#ffd678');
  }
  const swingA = Math.sin(time * 1.3) * 0.16;
  const sx = x + 118 + Math.sin(swingA) * 74;
  const sy = y - 96 + Math.cos(swingA) * 74;
  ctx.strokeStyle = '#7a4a2d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 118, y - 96);
  ctx.lineTo(sx, sy);
  ctx.stroke();
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(sx - 22, sy, 44, 8);
}

function drawHarbor(ctx, time) {
  const { x, y } = LANDMARKS[7];
  // Dock planks into the lake.
  ctx.save();
  ctx.translate(x + 60, y + 30);
  ctx.rotate(0.5);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(-16, -10, 230, 34);
  ctx.fillStyle = 'rgba(90,55,25,0.35)';
  for (let i = 0; i < 9; i++) ctx.fillRect(-10 + i * 26, -10, 4, 34);
  ctx.restore();
  // Two little boats bobbing at their ropes.
  for (const [dx, dy, hull, sail] of [[150, 96, '#c6453c', '#fff7dd'], [238, 30, '#2e6b8c', '#ffd678']]) {
    const bob = Math.sin(time * 1.7 + dx) * 4;
    ctx.save();
    ctx.translate(x + dx, y + dy + bob);
    ctx.rotate(Math.sin(time * 1.3 + dx) * 0.04);
    poly(ctx, [[-52, 0], [52, 0], [36, 26], [-36, 26]], hull);
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -78);
    ctx.stroke();
    poly(ctx, [[4, -76], [4, -8], [44, -8]], sail);
    poly(ctx, [[-4, -68], [-4, -8], [-34, -8]], 'rgba(255,255,255,0.75)');
    ctx.restore();
  }
  // Crates and barrels on the shore.
  for (const [dx, dy] of [[-70, 66], [-34, 78], [-52, 38]]) {
    roundRectPath(ctx, x + dx, y + dy, 34, 34, 4);
    ctx.fillStyle = '#c99a5b';
    ctx.fill();
    ctx.strokeStyle = '#8c5a33';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.lineTo(x + dx + 34, y + dy + 34);
    ctx.moveTo(x + dx + 34, y + dy);
    ctx.lineTo(x + dx, y + dy + 34);
    ctx.stroke();
  }
}

function drawVillageDressing(ctx, time) {
  // The well Elder Mira keeps.
  const wx = 790, wy = 1485;
  shadow(ctx, wx, wy + 30, 54, 15, 0.2);
  ellipse(ctx, wx, wy + 18, 46, 22, '#a8a294');
  ellipse(ctx, wx, wy + 8, 42, 19, '#bdb5a4');
  ellipse(ctx, wx, wy + 6, 30, 13, '#2f6b8c');
  ellipse(ctx, wx - 8, wy + 3, 14, 5, 'rgba(255,255,255,0.4)');
  for (const dx of [-40, 40]) {
    ctx.fillStyle = '#7a4a2d';
    ctx.fillRect(wx + dx - 4, wy - 62, 8, 72);
  }
  poly(ctx, [[wx - 56, wy - 58], [wx, wy - 96], [wx + 56, wy - 58]], '#b5493a');
  ctx.strokeStyle = 'rgba(90,60,30,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(wx, wy - 62);
  ctx.lineTo(wx, wy - 18);
  ctx.stroke();
  roundRectPath(ctx, wx - 11, wy - 20, 22, 20, 3);
  ctx.fillStyle = '#a9743f';
  ctx.fill();

  // Lantern posts and bunting across the green.
  const posts = [[600, 1360], [980, 1360], [600, 1620], [980, 1620], [790, 1290]];
  for (const [px, py] of posts) {
    ctx.fillStyle = '#5d4028';
    ctx.fillRect(px - 3, py - 64, 6, 66);
    circle(ctx, px, py - 72, 20, 'rgba(255,205,92,0.32)');
    circle(ctx, px, py - 72, 8, '#ffd678');
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 2;
    ctx.strokeRect(px - 8, py - 82, 16, 20);
  }
  const bunt = [[600, 1360, 980, 1360], [600, 1620, 980, 1620]];
  const flags = ['#e4573d', '#f2a541', '#ffd678', '#6ab45e', '#4aa8c4', '#c9a7eb'];
  for (const [x1, y1, x2, y2] of bunt) {
    ctx.strokeStyle = 'rgba(90,60,30,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 78);
    ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 34, x2, y2 - 78);
    ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const fx = x1 + (x2 - x1) * t;
      const fy = (1 - t) * (1 - t) * (y1 - 78) + 2 * (1 - t) * t * (y1 - 34) + t * t * (y2 - 78);
      const flutter = Math.sin(time * 5 + i * 1.7) * 3;
      poly(ctx, [[fx - 9, fy], [fx + 9, fy], [fx + flutter, fy + 20]], flags[i % flags.length]);
    }
  }

  // Bramble's pen, east of the green.
  const px = 1010, py = 1600;
  ellipse(ctx, px, py + 26, 118, 52, '#c9a86a');
  ellipse(ctx, px, py + 22, 104, 44, '#d9bc82');
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 6;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const fx = px + Math.cos(a) * 112;
    const fy = py + 24 + Math.sin(a) * 48;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 26);
    ctx.lineTo(fx, fy + 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(px, py + 2, 112, 48, 0, 0, TAU);
  ctx.lineWidth = 4;
  ctx.stroke();
  // Hay bale and water trough.
  circle(ctx, px - 66, py + 30, 24, '#e8c96a');
  ctx.strokeStyle = 'rgba(160,120,40,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px - 66, py + 30, 15, 0, TAU);
  ctx.stroke();
  roundRectPath(ctx, px + 42, py + 34, 56, 20, 7);
  ctx.fillStyle = '#7a4a2d';
  ctx.fill();
  ellipse(ctx, px + 70, py + 40, 24, 6, '#5fb6c9');
}

// ------------------------------------------------------------------ living

function drawPerson(ctx, p, time, opts = {}) {
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 3.4 : Math.sin(time * 2 + p.x * 0.01) * 0.8;
  const x = p.x, y = p.y - bob;
  const face = Math.cos(p.dir) >= 0 ? 1 : -1;
  shadow(ctx, p.x, p.y + 4, 17, 6, 0.22);
  // Legs mid-stride.
  ctx.strokeStyle = '#4a3a30';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const stride = p.moving ? Math.sin(p.walkPhase) * 9 : 0;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 5, y - 16);
    ctx.lineTo(x + s * 5 + stride * s * face, y - 1);
    ctx.stroke();
  }
  // Coat: a rounded trapezoid with a belt.
  poly(ctx, [[x - 14, y - 14], [x - 11, y - 44], [x + 11, y - 44], [x + 14, y - 14]], p.coat);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x - 13, y - 24, 26, 5);
  circle(ctx, x, y - 21.5, 3, '#ffd678');
  // Arms swing against the stride.
  ctx.strokeStyle = p.coat;
  ctx.lineWidth = 7;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 11, y - 40);
    ctx.lineTo(x + s * 16, y - 22 - stride * s * 0.7);
    ctx.stroke();
    circle(ctx, x + s * 16, y - 21 - stride * s * 0.7, 4, '#f2c49b');
  }
  // Head, hair bun or hat.
  circle(ctx, x, y - 54, 12.5, '#f2c49b');
  if (p.hat) {
    ellipse(ctx, x, y - 62, 17, 6, p.hat);
    poly(ctx, [[x - 10, y - 62], [x - 7, y - 76], [x + 7, y - 76], [x + 10, y - 62]], p.hat);
  } else {
    ctx.beginPath();
    ctx.arc(x, y - 57, 12.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fillStyle = p.hair || '#5d4028';
    ctx.fill();
    circle(ctx, x - face * 11, y - 64, 5.5, p.hair || '#5d4028');
  }
  // Eyes look where they walk.
  circle(ctx, x + face * 4 - 4, y - 53, 1.7, '#33241a');
  circle(ctx, x + face * 4 + 4, y - 53, 1.7, '#33241a');
  ctx.strokeStyle = '#a9603c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x + face * 4, y - 48, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  circle(ctx, x - 8, y - 49, 3, 'rgba(240,140,120,0.55)');
  circle(ctx, x + 8, y - 49, 3, 'rgba(240,140,120,0.55)');

  if (opts.scarf) {
    // Pip's red scarf streams behind — the courier's flag.
    const flutter = Math.sin(time * 7) * 5;
    const back = -face;
    poly(ctx, [
      [x + back * 6, y - 44],
      [x + back * (34 + (p.moving ? 12 : 0)), y - 40 + flutter],
      [x + back * (30 + (p.moving ? 12 : 0)), y - 30 + flutter],
      [x + back * 6, y - 36],
    ], '#d64541');
    ellipse(ctx, x, y - 43, 12, 6, '#e4573d');
  }
  if (opts.lantern) {
    const lx = x + face * 20;
    const ly = y - 18 + Math.sin(time * 3.2) * 2;
    circle(ctx, lx, ly, 26, 'rgba(255,205,92,0.30)');
    roundRectPath(ctx, lx - 6, ly - 8, 12, 16, 3);
    ctx.fillStyle = '#ffd678';
    ctx.fill();
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (opts.name) {
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(opts.name).width + 18;
    card(ctx, x - w / 2, y - 108, w, 26, 'rgba(255,247,221,0.92)');
    ctx.fillStyle = '#4a2c12';
    ctx.fillText(opts.name, x, y - 90);
  }
}

function drawMossback(ctx, m, time) {
  const face = Math.cos(m.dir) >= 0 ? 1 : -1;
  const bob = m.moving ? Math.abs(Math.sin(m.walkPhase)) * 3 : 0;
  const x = m.x, y = m.y - bob;
  shadow(ctx, m.x, m.y + 16, 62, 16, 0.24);
  // Stubby legs, alternating.
  ctx.fillStyle = '#5d7a4a';
  for (const [dx, phase] of [[-36, 0], [36, 0], [-30, Math.PI], [30, Math.PI]]) {
    const lift = m.moving ? Math.max(0, Math.sin(m.walkPhase + phase)) * 7 : 0;
    roundRectPath(ctx, x + dx - 10, y + 2 - lift, 20, 22, 8);
    ctx.fill();
  }
  // Tail.
  poly(ctx, [[x - face * 54, y - 8], [x - face * 84, y + 4], [x - face * 52, y + 12]], '#6b8a54');
  // Shell dome with mossy plates.
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 62, 44, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#5d8a4e';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 62, 44, 0, Math.PI, 0);
  ctx.strokeStyle = 'rgba(40,70,36,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const [dx, dy, r] of [[-34, -26, 17], [0, -38, 20], [34, -26, 17], [-16, -14, 14], [18, -14, 14]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, r, r * 0.72, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,220,0.13)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,70,36,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Grass tufts and tiny flowers growing on the shell — hence the name.
  for (let i = 0; i < 7; i++) {
    const gx = x - 42 + i * 14;
    const gy = y - 40 + Math.abs(i - 3) * 5;
    ctx.strokeStyle = '#7fb45a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + Math.sin(time * 2 + i) * 3, gy - 9, gx + 3, gy - 14);
    ctx.stroke();
    if (i % 2 === 0) circle(ctx, gx + 3, gy - 15, 3, i % 4 ? '#ff9fb2' : '#ffd678');
  }
  // Saddle blanket and lantern poles.
  roundRectPath(ctx, x - 30, y - 52, 60, 26, 9);
  ctx.fillStyle = '#b5493a';
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(x - 30, y - 34, 60, 5);
  for (const dx of [-44, 44]) {
    ctx.strokeStyle = '#7a4a2d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 30);
    ctx.quadraticCurveTo(x + dx * 1.25, y - 66, x + dx * 1.18, y - 78);
    ctx.stroke();
    circle(ctx, x + dx * 1.18, y - 72, 19, 'rgba(255,205,92,0.32)');
    circle(ctx, x + dx * 1.18, y - 72, 7, '#ffd678');
  }
  // Head: patient, ancient, faintly amused.
  const hx = x + face * 68;
  const hy = y - 22 + Math.sin(time * 1.8) * 2;
  ellipse(ctx, hx, hy, 24, 18, '#7ba05e');
  ellipse(ctx, hx + face * 12, hy + 4, 13, 10, '#8fb573');
  circle(ctx, hx + face * 6, hy - 6, 3.4, '#2c2418');
  circle(ctx, hx + face * 7.5, hy - 7.5, 1.2, '#ffffff');
  ctx.strokeStyle = '#4a6038';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(hx + face * 13, hy + 5, 6, face > 0 ? 0.1 : Math.PI - 0.9, face > 0 ? 1.1 : Math.PI - 0.1);
  ctx.stroke();
  circle(ctx, hx - face * 6, hy + 4, 5, 'rgba(240,150,130,0.5)');
  // A single leaf sprout, worn like a hat.
  ctx.strokeStyle = '#4d9448';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - face * 4, hy - 16);
  ctx.quadraticCurveTo(hx - face * 4, hy - 28, hx + face * 4, hy - 32);
  ctx.stroke();
  ellipse(ctx, hx + face * 9, hy - 33, 9, 5, '#6ab45e', face * -0.5);
}

function drawSheep(ctx, s, time) {
  const graze = Math.sin(time * 0.6 + s.phase) > 0.25;
  shadow(ctx, s.x, s.y + 12, 26, 8, 0.18);
  ctx.strokeStyle = '#5d5048';
  ctx.lineWidth = 4;
  for (const dx of [-14, 14]) {
    ctx.beginPath();
    ctx.moveTo(s.x + dx, s.y + 2);
    ctx.lineTo(s.x + dx, s.y + 14);
    ctx.stroke();
  }
  for (const [dx, dy, r] of [[-16, -6, 15], [0, -12, 18], [16, -6, 15], [0, -2, 17]]) {
    circle(ctx, s.x + dx, s.y + dy, r, '#f7f2e4');
  }
  const hx = s.x + 26;
  const hy = graze ? s.y + 8 : s.y - 10;
  ellipse(ctx, hx, hy, 11, 8, '#5d5048');
  circle(ctx, hx + 4, hy - 2, 1.8, '#ffffff');
  ellipse(ctx, hx - 4, hy - 7, 6, 3.4, '#5d5048', -0.6);
}

function drawDuck(ctx, d, time) {
  const x = d.x + Math.sin(time * 0.35 + d.phase) * 34;
  const y = d.y + Math.cos(time * 0.28 + d.phase * 1.7) * 16;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 24, 7, 0, 0, TAU);
  ctx.stroke();
  ellipse(ctx, x, y, 19, 12, '#f7f2e4');
  poly(ctx, [[x - 18, y - 2], [x - 30, y - 12], [x - 12, y + 4]], '#e8e0cc');
  circle(ctx, x + 15, y - 11, 8.5, '#2e7d6b');
  poly(ctx, [[x + 22, y - 12], [x + 34, y - 8], [x + 22, y - 5]], '#f2a541');
  circle(ctx, x + 17, y - 13, 1.8, '#1d1d1d');
}

function drawShard(ctx, x, y, time) {
  const bob = Math.sin(time * 2.2) * 8;
  const pulse = 0.75 + Math.sin(time * 3.4) * 0.25;
  circle(ctx, x, y + bob, 58 * pulse, 'rgba(255,205,92,0.28)');
  circle(ctx, x, y + bob, 34 * pulse, 'rgba(255,225,150,0.4)');
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 1.6) * 0.22);
  poly(ctx, [[0, -42], [20, -8], [0, 40], [-20, -8]], '#ffd678');
  poly(ctx, [[0, -42], [20, -8], [0, 6]], '#fff3c4');
  poly(ctx, [[0, 40], [-20, -8], [0, 6]], '#f2a541');
  ctx.strokeStyle = 'rgba(160,100,20,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(20, -8);
  ctx.lineTo(0, 40);
  ctx.lineTo(-20, -8);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const a = time * 1.8 + i * TAU / 6;
    circle(ctx, x + Math.cos(a) * 46, y + bob + Math.sin(a) * 30, 3.4, '#ffe9a8');
  }
  ellipse(ctx, x, y + 52, 30, 8, 'rgba(120,90,20,0.25)');
}

function drawRoute(ctx, route, time) {
  if (!route || route.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([2, 26]);
  ctx.lineDashOffset = -time * 60;
  ctx.strokeStyle = 'rgba(255,190,60,0.95)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (const p of route.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.setLineDash([2, 26]);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  const target = route[route.length - 1];
  const pulse = 1 + Math.sin(time * 4) * 0.16;
  ctx.strokeStyle = 'rgba(255,190,60,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y + 6, 44 * pulse, 16 * pulse, 0, 0, TAU);
  ctx.stroke();
  // Bobbing marker pin.
  const my = target.y - 92 + Math.sin(time * 3.2) * 7;
  poly(ctx, [[target.x - 15, my], [target.x + 15, my], [target.x, my + 30]], '#e4573d');
  circle(ctx, target.x, my - 8, 21, '#e4573d');
  circle(ctx, target.x, my - 8, 15, '#fff7dd');
  ctx.fillStyle = '#c6453c';
  ctx.font = '900 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(route.marker || '!', target.x, my - 1);
}

// ------------------------------------------------------------------ interface

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function drawHud(ctx, view, state) {
  const q = state.quest;
  const narrow = view.w < 700;
  const cardW = narrow ? Math.max(190, view.w - 176) : 372;
  const cardH = narrow ? 126 : 118;
  card(ctx, 14, 14, cardW, cardH);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8c5a33';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('✦ LANTERN VALE — THE SUNKEN BELL', 30, 38);
  ctx.fillStyle = '#4a2c12';
  ctx.font = `900 ${narrow ? 19 : 22}px Georgia, serif`;
  ctx.fillText(q.title, 30, 64);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#5d4028';
  wrapText(ctx, q.task, 30, 88, cardW - 32, 20);

  // Shards, fireflies, score, clock — one quiet strip under the card.
  const stripY = 14 + cardH + 10;
  card(ctx, 14, stripY, narrow ? 252 : 300, 40, 'rgba(35,58,38,0.88)');
  ctx.font = '700 16px Georgia, serif';
  for (let i = 0; i < 3; i++) {
    const x = 38 + i * 30;
    const got = state.shards > i;
    poly(ctx, [[x, stripY + 9], [x + 9, stripY + 20], [x, stripY + 32], [x - 9, stripY + 20]],
      got ? '#ffd678' : 'rgba(255,247,221,0.3)');
  }
  ctx.fillStyle = '#fff7dd';
  ctx.fillText(`✧ ${state.fireflies}`, 140, stripY + 27);
  ctx.fillText(`★ ${state.score}`, narrow ? 196 : 208, stripY + 27);
  if (!narrow) ctx.fillText(formatTime(state.elapsed), 262, stripY + 27);

  if (state.toast && state.toast.alpha > 0 && !state.mapOpen) {
    ctx.save();
    ctx.globalAlpha = state.toast.alpha;
    ctx.font = '900 30px Georgia, serif';
    const w = ctx.measureText(state.toast.text).width + 56;
    card(ctx, (view.w - w) / 2, 26, w, 58, 'rgba(35,58,38,0.92)');
    ctx.fillStyle = '#ffd678';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast.text, view.w / 2, 64);
    if (state.toast.sub) {
      ctx.font = 'italic 16px Georgia, serif';
      ctx.fillStyle = '#fff7dd';
      ctx.fillText(state.toast.sub, view.w / 2, 104);
    }
    ctx.restore();
  }

  if (state.titleAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = state.titleAlpha;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(20,40,20,0.55)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff7dd';
    ctx.font = `900 ${narrow ? 44 : 68}px Georgia, serif`;
    const titleY = narrow ? view.h * 0.3 : view.h * 0.2;
    ctx.fillText('Lantern Vale', view.w / 2, titleY);
    ctx.font = `italic ${narrow ? 19 : 25}px Georgia, serif`;
    ctx.fillStyle = '#ffd678';
    ctx.fillText('— the Sunken Bell —', view.w / 2, titleY + (narrow ? 32 : 42));
    ctx.restore();
  }

  if (state.prompt) {
    ctx.font = '700 18px Georgia, serif';
    const w = Math.min(view.w - 24, ctx.measureText(state.prompt).width + 44);
    const promptY = state.touch ? view.h - 196 : view.h - 96;
    card(ctx, (view.w - w) / 2, promptY, w, 46, 'rgba(35,58,38,0.92)');
    ctx.fillStyle = '#fff7dd';
    ctx.textAlign = 'center';
    ctx.fillText(state.prompt, view.w / 2, promptY + 29);
  }

  if (state.hintAlpha > 0.01 && !state.dialogue && !state.mapOpen && !(state.touch && narrow)) {
    ctx.save();
    ctx.globalAlpha = state.hintAlpha;
    ctx.font = '600 15px Georgia, serif';
    const text = state.touch
      ? 'Drag the stick to walk · Talk / Ride / Map on the right'
      : 'WASD or arrows to walk · Shift to run · E talk & gather · F ride Bramble · M map';
    const w = ctx.measureText(text).width + 36;
    card(ctx, (view.w - w) / 2, view.h - 52, w, 38, 'rgba(255,247,221,0.9)');
    ctx.fillStyle = '#5d4028';
    ctx.textAlign = 'center';
    ctx.fillText(text, view.w / 2, view.h - 28);
    ctx.restore();
  }

  if (state.dialogue) {
    const d = state.dialogue;
    const w = Math.min(760, view.w - 28);
    const x = (view.w - w) / 2;
    const y = view.h - 168;
    card(ctx, x, y, w, 140);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b5493a';
    ctx.font = '900 19px Georgia, serif';
    ctx.fillText(d.speaker, x + 26, y + 38);
    ctx.fillStyle = '#43301e';
    ctx.font = '19px Georgia, serif';
    wrapText(ctx, d.text, x + 26, y + 68, w - 52, 25);
    ctx.fillStyle = '#8c5a33';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.touch ? 'Tap Talk ▸' : 'E ▸', x + w - 24, y + 122);
  }

  if (state.finale) {
    const w = Math.min(560, view.w - 28);
    const x = (view.w - w) / 2;
    const y = view.h * 0.3;
    card(ctx, x, y, w, 218);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b5493a';
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText('♪ The vale is awake ♪', view.w / 2, y + 54);
    ctx.fillStyle = '#43301e';
    ctx.font = '19px Georgia, serif';
    const lines = [
      `Bell rung in ${formatTime(state.finale.time)} · Score ${state.score}`,
      `Landmarks found ${state.discovered.size} of ${LANDMARKS.length} · Fireflies ${state.fireflies}`,
      'Keep wandering — the vale is yours now.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, view.w / 2, y + 96 + i * 32));
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#8c5a33';
    ctx.fillText(state.touch ? 'Tap Talk to keep exploring' : 'Press E to keep exploring', view.w / 2, y + 196);
  }
}

function mapPoint(x, y, rect) {
  return {
    x: rect.x + (x / WORLD.w) * rect.w,
    y: rect.y + (y / WORLD.h) * rect.h,
  };
}

function drawMapBase(ctx, rect, state, detailed) {
  card(ctx, rect.x - 10, rect.y - 10, rect.w + 20, rect.h + 20, '#f3e2c2');
  ctx.save();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.clip();
  ctx.fillStyle = '#a8c98a';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Fields and forest washes.
  ctx.fillStyle = 'rgba(255,240,180,0.35)';
  for (const [x, y, w, h] of [[180, 880, 560, 300], [1980, 260, 560, 300], [2520, 980, 640, 340]]) {
    const p = mapPoint(x, y, rect);
    ctx.fillRect(p.x, p.y, w / WORLD.w * rect.w, h / WORLD.h * rect.h);
  }
  ctx.fillStyle = 'rgba(61,107,85,0.5)';
  ctx.beginPath();
  for (let x = 0; x <= WORLD.w; x += 170) {
    const p = mapPoint(x, 150 - Math.abs(Math.sin(x / 311)) * 90, rect);
    if (x === 0) ctx.moveTo(p.x, rect.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.lineTo(rect.x + rect.w, rect.y);
  ctx.closePath();
  ctx.fill();
  // River and lake.
  ctx.strokeStyle = '#4aa8c4';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(5, rect.w * 0.028);
  ctx.beginPath();
  for (let y = 0; y <= WORLD.h; y += 90) {
    const p = mapPoint(riverCenterX(y), y, rect);
    if (y === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  const lake = mapPoint(2450, 2020, rect);
  ellipse(ctx, lake.x, lake.y, rect.w * 0.088, rect.h * 0.07, '#4aa8c4');
  // Roads.
  ctx.strokeStyle = 'rgba(217,183,124,0.9)';
  ctx.lineWidth = Math.max(2, rect.w * 0.006);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach((pt, i) => {
      const p = mapPoint(pt.x, pt.y, rect);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }
  // Golden route.
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#e8a93d';
    ctx.lineWidth = Math.max(3, rect.w * 0.008);
    ctx.setLineDash([2, Math.max(7, rect.w * 0.02)]);
    ctx.beginPath();
    state.route.forEach((pt, i) => {
      const p = mapPoint(pt.x, pt.y, rect);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Landmarks.
  for (const lm of LANDMARKS) {
    const p = mapPoint(lm.x, lm.y, rect);
    const found = state.discovered.has(lm.id);
    circle(ctx, p.x, p.y, detailed ? 9 : 5, found ? '#b5493a' : 'rgba(122,74,45,0.55)');
    circle(ctx, p.x, p.y, detailed ? 4 : 2.2, '#fff7dd');
    if (detailed) {
      ctx.font = '700 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4a2c12';
      ctx.fillText(lm.name, p.x, p.y - 16);
    }
  }
  // Bramble, target, player.
  if (!state.player.mounted) {
    const mp = mapPoint(state.mount.x, state.mount.y, rect);
    circle(ctx, mp.x, mp.y, detailed ? 7 : 4.5, '#5d8a4e');
    if (detailed) {
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillStyle = '#3d6b55';
      ctx.textAlign = 'center';
      ctx.fillText('Bramble', mp.x, mp.y + 24);
    }
  }
  if (state.quest.target) {
    const tp = mapPoint(state.quest.target.x, state.quest.target.y, rect);
    const pulse = 1 + Math.sin(state.time * 4) * 0.25;
    ctx.strokeStyle = '#e4573d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, (detailed ? 15 : 10) * pulse, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#e4573d';
    ctx.font = `900 ${detailed ? 20 : 15}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('★', tp.x, tp.y + (detailed ? 7 : 5));
  }
  const pp = mapPoint(state.player.x, state.player.y, rect);
  ctx.save();
  ctx.translate(pp.x, pp.y);
  ctx.rotate(state.player.dir);
  poly(ctx, [[detailed ? 13 : 9, 0], [detailed ? -9 : -6, detailed ? 7 : 5], [detailed ? -9 : -6, detailed ? -7 : -5]], '#d64541');
  ctx.restore();
  circle(ctx, pp.x, pp.y, detailed ? 4.5 : 3, '#fff7dd');
  ctx.restore();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.strokeStyle = 'rgba(122,74,45,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawMinimap(ctx, view, state) {
  const w = view.w < 700 ? 128 : 218;
  const h = w * WORLD.h / WORLD.w;
  const rect = { x: view.w - w - 24, y: 24, w, h };
  drawMapBase(ctx, rect, state, false);
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a2c12';
  ctx.fillText(state.touch ? 'VALE MAP' : 'VALE MAP · M', rect.x + w / 2, rect.y + h + 26);
}

function drawFullMap(ctx, view, state) {
  ctx.fillStyle = 'rgba(23,40,26,0.62)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(view.w - 48, (view.h - 210) * WORLD.w / WORLD.h);
  const h = w * WORLD.h / WORLD.w;
  const rect = { x: (view.w - w) / 2, y: Math.max(64, (view.h - h) / 2 - 18), w, h };
  drawMapBase(ctx, rect, state, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7dd';
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('Map of Lantern Vale', view.w / 2, rect.y - 28);
  ctx.font = '17px Georgia, serif';
  ctx.fillText(
    `${state.quest.title} — ${state.quest.task}`,
    view.w / 2, rect.y + h + 42,
  );
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#ffd678';
  ctx.fillText(state.touch ? 'Tap Map to close' : 'Press M or Esc to close · gold dots are the bell’s remembered route',
    view.w / 2, rect.y + h + 68);
}

// ------------------------------------------------------------------ scene

export function drawScene(ctx, view, state) {
  const cam = state.camera;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  if (!staticLayer) staticLayer = buildStaticLayer(state.dressing);
  ctx.drawImage(
    staticLayer,
    Math.max(0, cam.x), Math.max(0, cam.y), view.w, view.h,
    Math.max(0, cam.x), Math.max(0, cam.y), view.w, view.h,
  );
  // Animated sparkle strokes over the still river.
  drawRiverSparkles(ctx, state.time, cam, view);

  drawRoute(ctx, state.route, state.time);

  // Y-sorted world: whoever stands lower on screen stands in front.
  const drawables = [];
  for (const h of HOUSES) drawables.push({ y: h.y + h.h / 2, draw: () => drawHouse(ctx, h, state.time) });
  for (const t of state.dressing.trees) {
    if (t.x < cam.x - 90 || t.x > cam.x + view.w + 90 || t.y < cam.y - 140 || t.y > cam.y + view.h + 90) continue;
    drawables.push({ y: t.y + t.r * 0.6, draw: () => drawTree(ctx, t, state.time) });
  }
  drawables.push({ y: 610, draw: () => drawWindmill(ctx, state.time) });
  drawables.push({ y: 720, draw: () => drawArch(ctx, state.time) });
  drawables.push({ y: 640, draw: () => drawPineWatch(ctx, state.time) });
  drawables.push({ y: 1880, draw: () => drawLighthouse(ctx, state.time, state.dusk) });
  drawables.push({ y: 470, draw: () => drawFalls(ctx, state.time) });
  drawables.push({ y: 2060, draw: () => drawOak(ctx, state.time) });
  drawables.push({ y: 2140, draw: () => drawHarbor(ctx, state.time) });
  drawables.push({ y: 1700, draw: () => drawVillageDressing(ctx, state.time) });
  for (const s of state.dressing.sheep) drawables.push({ y: s.y + 14, draw: () => drawSheep(ctx, s, state.time) });
  for (const d of state.dressing.ducks) drawables.push({ y: d.y + 12, draw: () => drawDuck(ctx, d, state.time) });
  for (const npc of state.npcs) {
    const near = Math.hypot(npc.x - state.player.x, npc.y - state.player.y) < 190;
    drawables.push({
      y: npc.y + 4,
      draw: () => drawPerson(ctx, npc, state.time, { name: near ? npc.name : null }),
    });
  }
  drawables.push({ y: state.mount.y + 18, draw: () => drawMossback(ctx, state.mount, state.time) });
  if (!state.player.mounted) {
    drawables.push({
      y: state.player.y + 6,
      draw: () => drawPerson(ctx, state.player, state.time, { scarf: true, lantern: true }),
    });
  } else {
    // Pip rides on the saddle, drawn just after Bramble.
    drawables.push({
      y: state.mount.y + 19,
      draw: () => drawPerson(ctx, {
        ...state.player,
        x: state.mount.x,
        y: state.mount.y - 34,
        moving: false,
      }, state.time, { scarf: true, lantern: true }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // The shard for the current leg, if this stage has one.
  if (state.shardSpot) drawShard(ctx, state.shardSpot.x, state.shardSpot.y, state.time);

  // Fireflies: faint by day, lanterns by dusk.
  for (const f of state.dressing.fireflies) {
    if (f.taken) continue;
    const fx = f.x + Math.sin(state.time * 0.9 + f.phase) * 22;
    const fy = f.y + Math.cos(state.time * 1.2 + f.phase * 1.6) * 16;
    const glow = 0.35 + state.dusk * 0.65;
    circle(ctx, fx, fy, 13 * glow, `rgba(255,230,140,${0.3 * glow})`);
    circle(ctx, fx, fy, 3.4, '#ffe98a');
  }

  // Particles: petals, pickup sparkles, bell rings.
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.42, 0, 0, TAU);
      ctx.stroke();
    } else if (p.kind === 'petal') {
      ellipse(ctx, p.x, p.y, 6, 3.4, p.color, p.rot);
    } else {
      circle(ctx, p.x, p.y, p.r, p.color);
    }
    ctx.restore();
  }
  for (const fw of state.fireworks) {
    for (const spark of fw.sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
      circle(ctx, spark.x, spark.y, 3.6, spark.color);
      ctx.restore();
    }
  }

  ctx.restore();

  // Dusk wash + vignette, then interface.
  if (state.dusk > 0.02) {
    ctx.fillStyle = `rgba(38,42,92,${state.dusk * 0.34})`;
    ctx.fillRect(0, 0, view.w, view.h);
    const warm = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.2, view.w / 2, view.h / 2, view.h * 0.85);
    warm.addColorStop(0, `rgba(255,170,80,${state.dusk * 0.1})`);
    warm.addColorStop(1, 'rgba(20,20,60,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  // Golden-hour wash from the upper left, fading as dusk takes over.
  const sun = ctx.createRadialGradient(view.w * 0.18, -view.h * 0.25, 0, view.w * 0.18, -view.h * 0.25, view.h * 1.35);
  sun.addColorStop(0, `rgba(255,214,130,${0.2 * (1 - state.dusk * 0.7)})`);
  sun.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, view.w, view.h);
  const vig = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.55, view.w / 2, view.h / 2, view.h * 1.05);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(18,36,22,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, view.w, view.h);

  drawHud(ctx, view, state);
  if (state.mapOpen) drawFullMap(ctx, view, state);
  else drawMinimap(ctx, view, state);
}
