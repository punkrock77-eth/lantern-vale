// Lantern Vale — The Sunken Bell.
// An original open-world courier tale: cross one whole valley on foot or
// aboard Bramble the mossback, gather three Sun Shards from its landmarks,
// and ring the lighthouse bell awake. No assets, no network — canvas,
// WebAudio, and the map the bell remembers.

import { WORLD, START, LANDMARKS, QUEST, DIALOGUE, NPCS, COLLIDERS, BRIDGE, FORD, RIVER_HALF, riverCenterX, buildDressing } from './world.js';
import { drawScene } from './render.js';
import { ValeAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
if (!ctx) document.getElementById('fallback').hidden = false;

const audio = new ValeAudio();
const dressing = buildDressing();
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

const state = {
  time: 0,
  elapsed: 0,
  dusk: 0,
  camera: { x: 0, y: 0 },
  player: {
    x: START.x, y: START.y, dir: -Math.PI / 2, moving: false,
    walkPhase: 0, mounted: false, coat: '#2e7d6b', hat: '#f2c14e', hair: '#5d4028',
  },
  mount: { x: 1010, y: 1600, dir: Math.PI, moving: false, walkPhase: 0 },
  npcs: NPCS.map((n) => ({
    ...n, dir: Math.PI / 2, moving: false, walkPhase: Math.random() * 6,
    tx: n.x, ty: n.y, pause: Math.random() * 3, lineIndex: 0,
  })),
  dressing,
  stage: 0,
  quest: QUEST[0],
  shards: 0,
  shardSpot: null,
  fireflies: 0,
  score: 0,
  discovered: new Set(['village']),
  route: [],
  particles: [],
  fireworks: [],
  dialogue: null,
  toast: null,
  prompt: null,
  mapOpen: false,
  finale: null,
  titleAlpha: 1,
  hintAlpha: 1,
  touch: false,
  stepDistance: 0,
  splashCooldown: 0,
  petalTimer: 0,
  fireworkTimer: 0,
};

const view = { w: 1280, h: 720 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  canvas.width = Math.round(view.w * dpr);
  canvas.height = Math.round(view.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ helpers

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function toast(text, sub = '') {
  state.toast = { text, sub, alpha: 1, timer: 3.4 };
}

function burst(x, y, color, count = 22, speed = 150) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      r: 2.5 + Math.random() * 3.5, color, life: 0.9, maxLife: 0.9,
    });
  }
}

function inRiver(x, y) {
  return Math.abs(x - riverCenterX(y)) < RIVER_HALF - 8;
}
function onDryCrossing(x, y) {
  const nearBridge = Math.abs(y - BRIDGE.y) < BRIDGE.half && Math.abs(x - riverCenterX(BRIDGE.y)) < RIVER_HALF + 90;
  const nearFord = Math.abs(y - FORD.y) < FORD.half && Math.abs(x - riverCenterX(FORD.y)) < RIVER_HALF + 40;
  return nearBridge || nearFord;
}

function computeRoute() {
  const target = state.quest.target;
  if (!target) {
    state.route = [];
    return;
  }
  const from = state.player.mounted ? state.mount : state.player;
  const points = [{ x: from.x, y: from.y }];
  const sideFrom = Math.sign(from.x - riverCenterX(from.y));
  const sideTo = Math.sign(target.x - riverCenterX(target.y));
  // On foot, the remembered route respects the river: via the bridge.
  if (!state.player.mounted && sideFrom !== 0 && sideTo !== 0 && sideFrom !== sideTo) {
    const bx = riverCenterX(BRIDGE.y);
    points.push({ x: bx - sideFrom * (RIVER_HALF + 150), y: BRIDGE.y });
    points.push({ x: bx + sideTo * (RIVER_HALF + 150), y: BRIDGE.y });
  }
  points.push({ x: target.x, y: target.y });
  points.marker = state.quest.marker;
  state.route = points;
}

function setStage(next) {
  state.stage = next;
  state.quest = QUEST[next];
  state.shardSpot = [1, 2, 3].includes(next) ? { ...QUEST[next].target } : null;
  computeRoute();
}

function openDialogue(lines, onDone = null) {
  const queue = lines.map(([speaker, text]) => ({ speaker, text }));
  state.dialogue = { ...queue[0], queue: queue.slice(1), onDone };
  audio.talk();
}

function advanceDialogue() {
  const d = state.dialogue;
  if (!d) return false;
  if (d.queue.length) {
    const next = d.queue[0];
    state.dialogue = { ...next, queue: d.queue.slice(1), onDone: d.onDone };
    audio.talk();
  } else {
    state.dialogue = null;
    if (d.onDone) d.onDone();
  }
  return true;
}

function collectShard() {
  const spot = state.shardSpot;
  state.shards += 1;
  state.score += 300;
  burst(spot.x, spot.y - 10, '#ffd678', 34, 210);
  audio.pickup();
  const names = ['the Windmill Shard', 'the Arch Shard', 'the Pine Shard'];
  toast(`◆ ${names[state.shards - 1]} gathered`, `${state.shards} of 3 — the bell is remembering its voice`);
  setStage(state.stage + 1);
}

function ringBell() {
  const bell = { x: 2960, y: 1695 };
  audio.bell();
  state.score += 500 + Math.max(0, 600 - Math.floor(state.elapsed));
  for (let i = 0; i < 3; i++) {
    state.particles.push({
      kind: 'ring', x: bell.x, y: bell.y - 30, vx: 0, vy: 0,
      r: 30 + i * 10, color: 'rgba(255,214,120,0.85)', life: 2.2, maxLife: 2.2, grow: 190,
    });
  }
  burst(bell.x, bell.y - 60, '#ffd678', 46, 260);
  setStage(6);
  state.finale = { time: state.elapsed };
  state.fireworkTimer = 0;
  toast('♪ The Sun Bell rings true', 'Every lantern in the vale answers');
}

function launchFirework() {
  const cx = state.camera.x + view.w * (0.2 + Math.random() * 0.6);
  const cy = state.camera.y + view.h * (0.12 + Math.random() * 0.3);
  const colors = ['#ffd678', '#ff9fb2', '#8fd0ff', '#b5e48c', '#c9a7eb'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const sparks = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const v = 130 + Math.random() * 110;
    sparks.push({
      x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      color, life: 1.5, maxLife: 1.5,
    });
  }
  state.fireworks.push({ sparks });
  audio.tone(180 + Math.random() * 120, { type: 'triangle', dur: 0.5, gain: 0.07, slide: -90 });
}

// ------------------------------------------------------------------ actions

function nearestNpc(maxDist = 120) {
  let best = null;
  let bestD = maxDist;
  for (const npc of state.npcs) {
    const d = dist(state.player, npc);
    if (d < bestD) { best = npc; bestD = d; }
  }
  return best;
}

function interact() {
  audio.wake();
  if (state.finale) {
    state.finale = null;
    return;
  }
  if (advanceDialogue()) return;
  const p = state.player;
  if (state.stage === 0 && dist(p, QUEST[0].target) < 130) {
    openDialogue(DIALOGUE.elder, () => {
      setStage(1);
      toast('✦ The golden route wakes', 'North-west to Windmill Hill — or ride Bramble');
    });
    return;
  }
  if (state.shardSpot && dist(p, state.shardSpot) < 120) {
    collectShard();
    return;
  }
  if (state.stage === 4 && dist(p, QUEST[4].target) < 140) {
    openDialogue(DIALOGUE.keeper, () => setStage(5));
    return;
  }
  if (state.stage === 5 && dist(p, QUEST[5].target) < 150) {
    openDialogue(DIALOGUE.bell, ringBell);
    return;
  }
  const npc = nearestNpc(115);
  if (npc) {
    const line = npc.lines[npc.lineIndex % npc.lines.length];
    npc.lineIndex += 1;
    openDialogue([[npc.name, line]]);
  }
}

function toggleRide() {
  audio.wake();
  const p = state.player;
  if (p.mounted) {
    p.mounted = false;
    p.x = state.mount.x + 74;
    p.y = state.mount.y + 26;
    state.mount.moving = false;
    toast('Bramble waits, patient as geology');
  } else if (dist(p, state.mount) < 150) {
    p.mounted = true;
    p.x = state.mount.x;
    p.y = state.mount.y;
    audio.mount();
    toast('Riding Bramble', 'Faster on land, and he swims the river');
  } else {
    toast('Bramble is too far to call', 'His pen is east of the village green');
  }
  computeRoute();
}

function currentPrompt() {
  if (state.dialogue || state.finale || state.mapOpen) return null;
  const p = state.player;
  const key = state.touch ? 'Talk' : 'E';
  if (state.stage === 0 && dist(p, QUEST[0].target) < 130) return `${key} — Talk to Elder Mira`;
  if (state.shardSpot && dist(p, state.shardSpot) < 120) return `${key} — Gather the Sun Shard`;
  if (state.stage === 4 && dist(p, QUEST[4].target) < 140) return `${key} — Give Keeper Bram the shards`;
  if (state.stage === 5 && dist(p, QUEST[5].target) < 150) return `${key} — Ring the Sun Bell`;
  if (!p.mounted && dist(p, state.mount) < 150) return state.touch ? 'Ride — Climb onto Bramble' : 'F — Ride Bramble the mossback';
  if (p.mounted) return state.touch ? 'Ride — Hop down' : 'F — Hop down';
  const npc = nearestNpc(115);
  if (npc) return `${key} — Talk to ${npc.name}`;
  return null;
}

// ------------------------------------------------------------------ input

const keys = new Set();
const stick = { active: false, x: 0, y: 0 };

window.addEventListener('keydown', (event) => {
  const k = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) event.preventDefault();
  if (event.repeat) return;
  audio.wake();
  keys.add(k);
  if (k === 'e' || k === 'enter' || k === ' ') interact();
  if (k === 'f') toggleRide();
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'escape') state.mapOpen = false;
  if (k === 'p') toast(audio.toggleMute() ? 'Sound off' : 'Sound on');
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('pointerdown', () => audio.wake(), { passive: true });
window.addEventListener('contextmenu', (event) => event.preventDefault());

function enableTouch() {
  if (state.touch) return;
  state.touch = true;
  document.body.classList.add('touch');
}
if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) enableTouch();
window.addEventListener('touchstart', enableTouch, { passive: true });

const stickEl = document.getElementById('stick');
const knobEl = document.getElementById('stick-knob');
let stickPointer = null;
function stickMove(event) {
  const rect = stickEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = (event.clientX - cx) / (rect.width / 2);
  let dy = (event.clientY - cy) / (rect.height / 2);
  const len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; }
  stick.x = dx;
  stick.y = dy;
  stick.active = Math.hypot(dx, dy) > 0.18;
  knobEl.style.transform = `translate(calc(-50% + ${dx * 34}px), calc(-50% + ${dy * 34}px))`;
}
stickEl.addEventListener('pointerdown', (event) => {
  stickPointer = event.pointerId;
  stickEl.setPointerCapture(event.pointerId);
  stickMove(event);
});
stickEl.addEventListener('pointermove', (event) => {
  if (event.pointerId === stickPointer) stickMove(event);
});
const stickEnd = (event) => {
  if (event.pointerId !== stickPointer) return;
  stickPointer = null;
  stick.active = false;
  stick.x = 0;
  stick.y = 0;
  knobEl.style.transform = 'translate(-50%, -50%)';
};
stickEl.addEventListener('pointerup', stickEnd);
stickEl.addEventListener('pointercancel', stickEnd);

document.getElementById('btn-act').addEventListener('click', interact);
document.getElementById('btn-ride').addEventListener('click', toggleRide);
document.getElementById('btn-map').addEventListener('click', () => {
  state.mapOpen = !state.mapOpen;
});

function inputVector() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (stick.active) { x = stick.x; y = stick.y; }
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y, active: len > 0.12 };
}

// ------------------------------------------------------------------ update

function tryMove(body, dx, dy, mounted) {
  // Axis-separated movement so walls and riverbanks slide instead of stick.
  const attempt = (nx, ny) => {
    nx = clamp(nx, 56, WORLD.w - 56);
    ny = clamp(ny, 96, WORLD.h - 56);
    if (!mounted && inRiver(nx, ny) && !onDryCrossing(nx, ny)) return null;
    for (const c of COLLIDERS) {
      const d = Math.hypot(nx - c.x, ny - c.y);
      if (d < c.r * 0.72) return null;
    }
    return { x: nx, y: ny };
  };
  let next = attempt(body.x + dx, body.y + dy);
  if (!next) next = attempt(body.x + dx, body.y);
  if (!next) next = attempt(body.x, body.y + dy);
  if (next) {
    body.x = next.x;
    body.y = next.y;
    return true;
  }
  return false;
}

function updatePlayer(dt) {
  const p = state.player;
  const input = inputVector();
  const frozen = Boolean(state.dialogue || state.mapOpen || state.finale);
  p.moving = false;
  state.mount.moving = false;
  if (frozen || !input.active) return;

  const running = keys.has('shift') || (stick.active && Math.hypot(stick.x, stick.y) > 0.92);
  const body = p.mounted ? state.mount : p;
  let speed = p.mounted ? (running ? 475 : 385) : (running ? 345 : 238);
  if (p.mounted && inRiver(body.x, body.y) && !onDryCrossing(body.x, body.y)) speed = 195;
  const dx = input.x * speed * dt;
  const dy = input.y * speed * dt;
  const moved = tryMove(body, dx, dy, p.mounted);
  if (!moved && !p.mounted && state.splashCooldown <= 0) {
    const aheadX = p.x + input.x * 46;
    const aheadY = p.y + input.y * 46;
    if (inRiver(aheadX, aheadY) && !onDryCrossing(aheadX, aheadY)) {
      toast('Too deep to wade', 'Cross by the bridge, the stepping stones — or on Bramble');
      audio.splash();
      state.splashCooldown = 4;
    }
  }
  if (moved) {
    body.dir = Math.atan2(input.y, input.x);
    body.moving = true;
    body.walkPhase += dt * (p.mounted ? 7.5 : running ? 13 : 10.5);
    if (p.mounted) {
      p.x = body.x;
      p.y = body.y;
      p.dir = body.dir;
      p.walkPhase = body.walkPhase;
    }
    state.stepDistance += Math.hypot(dx, dy);
    const stride = p.mounted ? 92 : 64;
    if (state.stepDistance > stride) {
      state.stepDistance = 0;
      if (inRiver(body.x, body.y) && !onDryCrossing(body.x, body.y)) audio.splash();
      else audio.step(p.mounted);
    }
  }
}

function updateNpcs(dt) {
  for (const npc of state.npcs) {
    const d = Math.hypot(npc.tx - npc.x, npc.ty - npc.y);
    if (d < 8) {
      npc.moving = false;
      npc.pause -= dt;
      if (npc.pause <= 0) {
        npc.pause = 2 + Math.random() * 4;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * npc.wander;
        npc.tx = npc.home.x + Math.cos(a) * r;
        npc.ty = npc.home.y + Math.sin(a) * r * 0.7;
      }
      continue;
    }
    const speed = 42;
    npc.dir = Math.atan2(npc.ty - npc.y, npc.tx - npc.x);
    npc.x += Math.cos(npc.dir) * speed * dt;
    npc.y += Math.sin(npc.dir) * speed * dt;
    npc.moving = true;
    npc.walkPhase += dt * 8;
  }
  for (const sheep of state.dressing.sheep) {
    if (Math.sin(state.time * 0.23 + sheep.phase) > 0.55) {
      sheep.x += Math.cos(sheep.dir) * 13 * dt;
      sheep.y += Math.sin(sheep.dir) * 13 * dt;
      sheep.x = clamp(sheep.x, 300, 920);
      sheep.y = clamp(sheep.y, 900, 1280);
    } else if (Math.random() < dt * 0.08) {
      sheep.dir = Math.random() * Math.PI * 2;
    }
  }
}

function updateDiscoveries() {
  for (const lm of LANDMARKS) {
    if (state.discovered.has(lm.id)) continue;
    if (dist(state.player, lm) < lm.r) {
      state.discovered.add(lm.id);
      state.score += 100;
      toast(`✦ ${lm.name}`, `Landmark found · ${state.discovered.size} of ${LANDMARKS.length}`);
      audio.discover();
      burst(state.player.x, state.player.y - 40, '#b5e48c', 18, 130);
    }
  }
  for (const f of state.dressing.fireflies) {
    if (f.taken) continue;
    if (Math.hypot(f.x - state.player.x, f.y - state.player.y) < (state.player.mounted ? 64 : 48)) {
      f.taken = true;
      state.fireflies += 1;
      state.score += 25;
      audio.firefly();
      burst(f.x, f.y, '#ffe98a', 12, 90);
      if (state.fireflies % 6 === 0) toast(`✧ ${state.fireflies} fireflies in your lantern jar`);
    }
  }
  // Walking into a shard gathers it — no button hunt at the pretty moment.
  if (state.shardSpot && dist(state.player, state.shardSpot) < 58) collectShard();
}

function updateParticles(dt) {
  state.petalTimer -= dt;
  if (state.petalTimer <= 0) {
    state.petalTimer = 0.24;
    state.particles.push({
      kind: 'petal',
      x: state.camera.x + Math.random() * view.w,
      y: state.camera.y - 16,
      vx: -26 - Math.random() * 30,
      vy: 34 + Math.random() * 30,
      r: 5, rot: Math.random() * Math.PI,
      color: Math.random() < 0.6 ? 'rgba(255,183,197,0.85)' : 'rgba(255,240,190,0.85)',
      life: 7, maxLife: 7,
    });
  }
  for (const p of state.particles) {
    p.life -= dt;
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    if (p.kind === 'spark') p.vy += 260 * dt;
    if (p.kind === 'petal') {
      p.rot += dt * 2.2;
      p.x += Math.sin(state.time * 2 + p.rot) * 22 * dt;
    }
    if (p.kind === 'ring') p.r += (p.grow || 160) * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const fw of state.fireworks) {
    for (const spark of fw.sparks) {
      spark.life -= dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 120 * dt;
      spark.vx *= 0.985;
    }
    fw.sparks = fw.sparks.filter((s) => s.life > 0);
  }
  state.fireworks = state.fireworks.filter((fw) => fw.sparks.length > 0);
  if (state.stage === 6 && state.elapsed - (state.finale ? state.finale.time : 0) < 26) {
    state.fireworkTimer -= dt;
    if (state.fireworkTimer <= 0) {
      state.fireworkTimer = 0.85;
      launchFirework();
    }
  }
}

function updateCamera(dt) {
  const focus = state.player.mounted ? state.mount : state.player;
  const targetX = clamp(focus.x - view.w / 2, 0, Math.max(0, WORLD.w - view.w));
  const targetY = clamp(focus.y - view.h / 2, 0, Math.max(0, WORLD.h - view.h));
  const ease = 1 - Math.exp(-dt * 4.2);
  state.camera.x += (targetX - state.camera.x) * ease;
  state.camera.y += (targetY - state.camera.y) * ease;
  if (view.w >= WORLD.w) state.camera.x = (WORLD.w - view.w) / 2;
  if (view.h >= WORLD.h) state.camera.y = (WORLD.h - view.h) / 2;
}

function update(dt) {
  state.time += dt;
  if (!state.mapOpen) state.elapsed += dt;
  state.splashCooldown = Math.max(0, state.splashCooldown - dt);
  // A seven-minute day: gold morning, long afternoon, lantern dusk.
  const cycle = (state.elapsed % 420) / 420;
  state.dusk = shot === 4 ? 0.85 : clamp(1 - Math.abs(cycle - 0.8) / 0.2, 0, 0.92);
  state.titleAlpha = clamp(1 - Math.max(0, state.elapsed - 3.2) / 1.6, 0, 1);
  if (shot === 1) state.titleAlpha = 1;
  state.hintAlpha = clamp(1 - Math.max(0, state.elapsed - 14) / 3, 0, 1);
  if (state.toast) {
    state.toast.timer -= dt;
    state.toast.alpha = clamp(state.toast.timer / 0.7, 0, 1);
    if (state.toast.timer <= 0) state.toast = null;
  }
  updatePlayer(dt);
  updateNpcs(dt);
  updateDiscoveries();
  updateParticles(dt);
  updateCamera(dt);
  computeRoute();
  state.prompt = currentPrompt();
  audio.birdsong(dt, 1 - state.dusk);
}

// ------------------------------------------------------------------ staging

// Screenshot staging (?shot=1..4): real game states, posed at the moments
// that show the vale best. Play itself never reads these.
function stageShot() {
  const p = state.player;
  if (shot === 1) {
    p.x = 700; p.y = 1610; p.dir = -Math.PI / 2.4;
    state.mount.x = 838; state.mount.y = 1752; state.mount.dir = Math.PI;
    setStage(0);
  } else if (shot === 2) {
    p.x = 640; p.y = 660; p.dir = -Math.PI / 2.2;
    state.mount.x = 760; state.mount.y = 730; state.mount.dir = Math.PI * 0.9;
    state.shards = 0;
    setStage(1);
    state.elapsed = 65;
  } else if (shot === 3) {
    const bx = riverCenterX(BRIDGE.y);
    state.mount.x = bx - 30; state.mount.y = BRIDGE.y + 6; state.mount.dir = 0;
    p.mounted = true;
    p.x = state.mount.x; p.y = state.mount.y; p.dir = 0;
    state.shards = 1;
    setStage(2);
    state.elapsed = 150;
  } else if (shot === 4) {
    p.x = 2860; p.y = 1780; p.dir = -Math.PI / 3;
    state.mount.x = 2760; state.mount.y = 1880; state.mount.dir = -0.4;
    state.shards = 3;
    setStage(5);
    state.elapsed = 330;
    state.dusk = 0.85;
    state.camera.x = clamp(2960 - view.w / 2, 0, WORLD.w - view.w);
    state.camera.y = clamp(1720 - view.h / 2, 0, WORLD.h - view.h);
  }
  state.camera.x = clamp(p.x - view.w / 2, 0, Math.max(0, WORLD.w - view.w));
  state.camera.y = clamp(p.y - view.h / 2, 0, Math.max(0, WORLD.h - view.h));
  if (shot === 4) {
    state.camera.x = clamp(2960 - view.w / 2, 0, Math.max(0, WORLD.w - view.w));
    state.camera.y = clamp(1700 - view.h / 2, 0, Math.max(0, WORLD.h - view.h));
    for (let i = 0; i < 3; i++) launchFirework();
  }
  computeRoute();
}
if (shot >= 1 && shot <= 4) stageShot();
else setStage(0);

// A small, honest test surface for automated playtests: read state, warp
// between quest legs, and press the same buttons a player presses.
window.__lanternVale = {
  snapshot() {
    return {
      stage: state.stage,
      quest: state.quest.id,
      shards: state.shards,
      fireflies: state.fireflies,
      score: state.score,
      discovered: [...state.discovered],
      player: { x: Math.round(state.player.x), y: Math.round(state.player.y), mounted: state.player.mounted },
      mount: { x: Math.round(state.mount.x), y: Math.round(state.mount.y) },
      dialogue: state.dialogue ? state.dialogue.speaker : null,
      finale: Boolean(state.finale),
      prompt: state.prompt,
      routePoints: state.route.length,
    };
  },
  warp(x, y) {
    state.player.x = x;
    state.player.y = y;
    if (state.player.mounted) {
      state.mount.x = x;
      state.mount.y = y;
    }
    state.camera.x = clamp(x - view.w / 2, 0, Math.max(0, WORLD.w - view.w));
    state.camera.y = clamp(y - view.h / 2, 0, Math.max(0, WORLD.h - view.h));
    computeRoute();
  },
  interact,
  ride: toggleRide,
  setStage,
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(dt);
  drawScene(ctx, view, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
