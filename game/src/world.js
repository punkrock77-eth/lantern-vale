// Lantern Vale — world data: one hand-placed valley, seeded dressing.
// Everything the player can walk to lives here so render.js stays a painter
// and main.js stays the referee.

export const WORLD = { w: 3400, h: 2400 };

export const START = { x: 700, y: 1610 };

// The river bends down the middle of the vale. Its centre line is a sine
// curve; the bridge and the stepping-stone ford are the dry crossings, and
// a mossback can swim anywhere, slowly.
export function riverCenterX(y) {
  return 1620 + Math.sin(y / 430) * 210 + Math.sin(y / 173) * 55;
}
export const RIVER_HALF = 92;
export const BRIDGE = { y: 1210, half: 58 };
export const FORD = { y: 690, half: 74 };

export const LANDMARKS = [
  { id: 'village', name: 'Lantern Village', x: 700, y: 1480, icon: 'house', r: 300 },
  { id: 'windmill', name: 'Windmill Hill', x: 520, y: 520, icon: 'windmill', r: 240 },
  { id: 'arch', name: 'The Sunken Arch', x: 1830, y: 640, icon: 'arch', r: 240 },
  { id: 'pinewatch', name: 'Pine Watch', x: 2760, y: 540, icon: 'tower', r: 250 },
  { id: 'lighthouse', name: 'Bell Lighthouse', x: 2960, y: 1760, icon: 'lighthouse', r: 280 },
  { id: 'falls', name: 'Crystal Falls', x: 1180, y: 330, icon: 'falls', r: 230 },
  { id: 'oak', name: 'The Old Oak', x: 1050, y: 1980, icon: 'oak', r: 230 },
  { id: 'harbor', name: 'Reed Harbor', x: 2380, y: 2050, icon: 'boat', r: 260 },
];

// The quest chain. Each stage names where the golden route leads and what
// the tracker card says; dialogue lives with the stage that triggers it.
export const QUEST = [
  {
    id: 'elder',
    title: 'The bell has gone quiet',
    task: 'Follow the golden route to Elder Mira at the village well.',
    target: { x: 790, y: 1435 },
    marker: '!',
  },
  {
    id: 'shard-windmill',
    title: 'Three shards of morning',
    task: 'Climb Windmill Hill, north-west, and take the first Sun Shard.',
    target: { x: 585, y: 455 },
    marker: '◆',
  },
  {
    id: 'shard-arch',
    title: 'Three shards of morning',
    task: 'Cross the river to the Sunken Arch. A mossback swims; the bridge walks.',
    target: { x: 1830, y: 585 },
    marker: '◆',
  },
  {
    id: 'shard-pine',
    title: 'Three shards of morning',
    task: 'Ride east to Pine Watch for the last Sun Shard.',
    target: { x: 2760, y: 470 },
    marker: '◆',
  },
  {
    id: 'keeper',
    title: 'Carry the morning home',
    task: 'Bring the three shards to Keeper Bram at the Bell Lighthouse.',
    target: { x: 2885, y: 1845 },
    marker: '!',
  },
  {
    id: 'bell',
    title: 'Ring it true',
    task: 'Stand at the great bell and ring the vale awake. Press E.',
    target: { x: 2960, y: 1695 },
    marker: '♪',
  },
  {
    id: 'free',
    title: 'The vale is awake',
    task: 'Free roam: gather fireflies, find every landmark, ride anywhere.',
    target: null,
    marker: '',
  },
];

export const DIALOGUE = {
  elder: [
    ['Elder Mira', 'Pip! There you are. The Sun Bell slept through dawn again — three of its shards scattered when the storm took the tower.'],
    ['Elder Mira', 'Windmill Hill, the Sunken Arch, Pine Watch. Follow the golden route on your map, little courier.'],
    ['Elder Mira', 'And take Bramble the mossback from his pen if your legs complain. He swims the river and loves a shortcut.'],
  ],
  keeper: [
    ['Keeper Bram', 'Three shards, still warm. You crossed the whole vale for these, Pip.'],
    ['Keeper Bram', 'Set them in the bell, then ring it like you mean it. The harbour boats steer by that sound.'],
  ],
  bell: [
    ['The Sun Bell', 'One clear note rolls over the river, the pines, the harbour — and every lantern in the vale answers.'],
  ],
};

export const HOUSES = [
  { x: 520, y: 1400, w: 150, h: 110, roof: '#b5493a', wall: '#f3e2c2', chimney: true },
  { x: 900, y: 1380, w: 140, h: 104, roof: '#7a4a8c', wall: '#f7ead0', chimney: true },
  { x: 560, y: 1680, w: 132, h: 98, roof: '#2e7d6b', wall: '#f3e2c2', chimney: false },
  { x: 940, y: 1660, w: 158, h: 112, roof: '#c97b2d', wall: '#f9efdb', chimney: true },
  { x: 700, y: 1240, w: 124, h: 92, roof: '#8c3b54', wall: '#f3e2c2', chimney: false },
  { x: 2080, y: 1880, w: 140, h: 100, roof: '#2e6b8c', wall: '#eef0dc', chimney: true },
  { x: 2260, y: 1700, w: 126, h: 94, roof: '#b5493a', wall: '#f7ead0', chimney: false },
  { x: 2140, y: 1080, w: 134, h: 98, roof: '#5d7a35', wall: '#f3e2c2', chimney: true },
];

export const NPCS = [
  { name: 'Elder Mira', x: 790, y: 1435, home: { x: 790, y: 1435 }, coat: '#7a4a8c', hat: '#f2c14e', wander: 26, lines: ['The route is gold because the bell remembers it.', 'Bramble pretends not to hear his name. He hears.'] },
  { name: 'Keeper Bram', x: 2885, y: 1845, home: { x: 2885, y: 1845 }, coat: '#2e6b8c', hat: '#e8e3d5', wander: 30, lines: ['Mind the gulls. They judge everyone.', 'That light has never once been late.'] },
  { name: 'Tomas the Baker', x: 860, y: 1560, home: { x: 860, y: 1560 }, coat: '#c97b2d', hat: '#fff7dd', wander: 90, lines: ['Morning rolls! Still warm, mostly.', 'The windmill owes me flour and gossip.'] },
  { name: 'Wren', x: 620, y: 1540, home: { x: 620, y: 1540 }, coat: '#2e7d6b', hat: '#b5493a', wander: 120, lines: ['I counted forty fireflies last night. Forty!', 'Race you to the Old Oak. Later. Maybe.'] },
  { name: 'Fisher June', x: 2420, y: 2090, home: { x: 2420, y: 2090 }, coat: '#8c3b54', hat: '#2e7d6b', wander: 70, lines: ['River runs clear today. Good crossing weather.', 'The arch hums when the shards are near. True story.'] },
  { name: 'Old Fen', x: 1080, y: 1920, home: { x: 1080, y: 1920 }, coat: '#5d7a35', hat: '#7a4a2d', wander: 60, lines: ['This oak was old when I was rude and young.', 'Sit a spell. The vale is in no hurry.'] },
];

// Deterministic scatter so every visit — and every screenshot — is the
// same vale. A tiny LCG is plenty for trees and flowers.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clearOf(x, y, spots, pad) {
  return spots.every((p) => Math.hypot(p.x - x, p.y - y) > pad);
}

export function buildDressing() {
  const rand = rng(20261224);
  const keepClear = [
    ...LANDMARKS, ...HOUSES, START,
    { x: 1010, y: 1600 }, // mossback pen
    { x: riverCenterX(BRIDGE.y), y: BRIDGE.y },
  ];
  const trees = [];
  for (let i = 0; i < 520 && trees.length < 300; i++) {
    const x = 60 + rand() * (WORLD.w - 120);
    const y = 90 + rand() * (WORLD.h - 160);
    if (Math.abs(x - riverCenterX(y)) < RIVER_HALF + 46) continue;
    if (!clearOf(x, y, keepClear, 130)) continue;
    const pine = x > 2250 || y < 620;
    trees.push({ x, y, r: 26 + rand() * 30, pine, hue: rand() });
  }
  const flowers = [];
  for (let i = 0; i < 900; i++) {
    const x = 40 + rand() * (WORLD.w - 80);
    const y = 60 + rand() * (WORLD.h - 110);
    if (Math.abs(x - riverCenterX(y)) < RIVER_HALF + 8) continue;
    flowers.push({ x, y, c: ['#ffd678', '#ff9fb2', '#ffffff', '#c9a7eb'][i % 4], s: 2 + rand() * 2.4 });
  }
  const rocks = [];
  for (let i = 0; i < 130; i++) {
    const x = 50 + rand() * (WORLD.w - 100);
    const y = 70 + rand() * (WORLD.h - 130);
    rocks.push({ x, y, r: 8 + rand() * 20, a: rand() * Math.PI });
  }
  const fireflies = [];
  for (let i = 0; i < 24; i++) {
    let x = 0, y = 0;
    do {
      x = 140 + rand() * (WORLD.w - 280);
      y = 160 + rand() * (WORLD.h - 320);
    } while (Math.abs(x - riverCenterX(y)) < RIVER_HALF + 30);
    fireflies.push({ x, y, phase: rand() * Math.PI * 2, taken: false });
  }
  const sheep = [];
  for (let i = 0; i < 9; i++) {
    sheep.push({ x: 380 + rand() * 420, y: 960 + rand() * 260, phase: rand() * 9, dir: rand() * Math.PI * 2 });
  }
  const ducks = [];
  for (let i = 0; i < 6; i++) {
    ducks.push({ x: 2260 + rand() * 420, y: 1880 + rand() * 220, phase: rand() * 9 });
  }
  return { trees, flowers, rocks, fireflies, sheep, ducks };
}

// Dirt roads the eye can follow even without the golden route.
export const ROADS = [
  [{ x: 700, y: 1610 }, { x: 790, y: 1435 }, { x: 760, y: 1100 }, { x: 640, y: 760 }, { x: 585, y: 500 }],
  [{ x: 790, y: 1435 }, { x: 1080, y: 1330 }, { x: riverCenterX(BRIDGE.y) - 160, y: BRIDGE.y }, { x: riverCenterX(BRIDGE.y) + 180, y: BRIDGE.y }, { x: 2050, y: 1080 }, { x: 2400, y: 820 }, { x: 2760, y: 560 }],
  [{ x: 2050, y: 1080 }, { x: 2320, y: 1420 }, { x: 2620, y: 1660 }, { x: 2885, y: 1845 }],
  [{ x: 700, y: 1610 }, { x: 900, y: 1840 }, { x: 1050, y: 1980 }],
  [{ x: 1830, y: 640 }, { x: 2050, y: 1080 }],
  [{ x: 2620, y: 1660 }, { x: 2440, y: 1980 }, { x: 2380, y: 2050 }],
];

export const COLLIDERS = [
  ...HOUSES.map((h) => ({ x: h.x, y: h.y + 18, r: Math.max(h.w, h.h) * 0.42 })),
  { x: 520, y: 520, r: 62 },     // windmill
  { x: 2960, y: 1760, r: 66 },   // lighthouse
  { x: 2760, y: 540, r: 52 },    // pine watch tower
  { x: 1050, y: 1980, r: 58 },   // old oak trunk
  { x: 790, y: 1485, r: 40 },    // village well
];
