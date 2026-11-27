// Gobble & Go — the world Tom runs through.
// One job: generate the road ahead (obstacles, corn, golden feathers,
// haystacks to hide in) and the passing scenery, per stage, from a seed.

import {
  GROUND_Y,
  STAGES,
  OBSTACLE_DEFS,
  ESCAPE_METERS,
} from './config.js';
import { createSeededRandom, pickFrom, rangeRandom } from './rng.js';

export function stageForMeters(meters) {
  let stage = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (meters >= STAGES[i].startMeters) stage = i;
  }
  return stage;
}

export function stageNameForMeters(meters) {
  return STAGES[stageForMeters(meters)].name;
}

export function createWorld(seed) {
  const random = createSeededRandom(seed);
  return {
    random,
    meters: 0,
    scrolledPx: 0,
    obstacles: [],
    pickups: [],
    haystacks: [],
    scenery: [],
    clouds: [],
    spawnInPx: 420,
    cloudsSpawned: 0,
    knifeTimer: 0,
    idCounter: 1,
  };
}

function nextId(world) {
  world.idCounter += 1;
  return world.idCounter;
}

function spawnObstacle(world, type, x) {
  const def = OBSTACLE_DEFS[type];
  const y = type === 'knife' ? GROUND_Y - 100 : GROUND_Y - def.height;
  world.obstacles.push({
    id: nextId(world),
    type,
    x,
    y,
    width: def.width,
    height: def.height,
    passed: false,
    spin: 0,
  });
}

function spawnCornArc(world, x, count, baseY) {
  for (let i = 0; i < count; i++) {
    world.pickups.push({
      id: nextId(world),
      kind: 'corn',
      x: x + i * 46,
      y: baseY - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 70,
      taken: false,
      bob: world.random() * Math.PI * 2,
    });
  }
}

function spawnFeather(world, x) {
  world.pickups.push({
    id: nextId(world),
    kind: 'feather',
    x,
    y: GROUND_Y - 250,
    taken: false,
    bob: 0,
  });
}

function spawnPie(world, x) {
  world.pickups.push({
    id: nextId(world),
    kind: 'pie',
    x,
    y: GROUND_Y - 64,
    taken: false,
    bob: 0,
  });
}

function spawnHaystack(world, x) {
  world.haystacks.push({ id: nextId(world), x, y: GROUND_Y - 112, width: 130, height: 112 });
}

function spawnPattern(world, stageIndex) {
  const random = world.random;
  const stage = STAGES[stageIndex];
  const x = 1320;
  const roll = random();
  const kinds = stage.obstacles;

  if (roll < 0.16) {
    // Corn trail on the flat, free points for a clean run.
    spawnCornArc(world, x, 5, GROUND_Y - 70);
    world.spawnInPx = rangeRandom(random, 300, 420);
    return;
  }
  if (roll < 0.26 && stageIndex >= 0) {
    // Haystack hide spot with a corn lure beside it.
    spawnHaystack(world, x);
    spawnCornArc(world, x + 190, 3, GROUND_Y - 70);
    world.spawnInPx = rangeRandom(random, 460, 580);
    return;
  }
  if (roll < 0.34 && stageIndex >= 1) {
    // A flying carving knife: slide under it or jump it.
    spawnObstacle(world, 'knife', x);
    world.spawnInPx = rangeRandom(random, 420, 560);
    return;
  }
  if (roll < 0.42 && stageIndex >= 2) {
    // The oven, with a feather above it for a brave flap.
    spawnObstacle(world, 'oven', x);
    spawnFeather(world, x + 60);
    world.spawnInPx = rangeRandom(random, 520, 640);
    return;
  }
  if (roll < 0.62) {
    // One jumpable obstacle, corn arcing over it.
    const type = pickFrom(random, kinds.filter((k) => k !== 'knife' && k !== 'oven'));
    spawnObstacle(world, type, x);
    if (type !== 'mud') spawnCornArc(world, x - 40, 3, GROUND_Y - 150);
    world.spawnInPx = rangeRandom(random, 480, 620);
    return;
  }
  if (roll < 0.78) {
    // Two obstacles with a gap between them.
    const first = pickFrom(random, kinds.filter((k) => k !== 'knife' && k !== 'oven'));
    const second = pickFrom(random, kinds.filter((k) => k !== 'knife' && k !== 'oven'));
    spawnObstacle(world, first, x);
    spawnObstacle(world, second, x + 340);
    spawnCornArc(world, x + 150, 3, GROUND_Y - 150);
    world.spawnInPx = rangeRandom(random, 620, 760);
    return;
  }
  if (roll < 0.88 && random() < 0.5) {
    // Golden feather, high up: only a flap reaches it.
    spawnFeather(world, x + 80);
    world.spawnInPx = rangeRandom(random, 380, 500);
    return;
  }
  if (roll < 0.93) {
    // A slice of apple pie on the ground: restores one heart.
    spawnPie(world, x + 80);
    world.spawnInPx = rangeRandom(random, 380, 500);
    return;
  }
  // Mud stretch: wade and lose the farmer ground, or jump it.
  spawnObstacle(world, 'mud', x);
  world.spawnInPx = rangeRandom(random, 480, 620);
}

function spawnScenery(world, stageIndex) {
  const random = world.random;
  const roll = random();
  const kind = roll < 0.34 ? 'tree' : roll < 0.58 ? 'bush' : roll < 0.78 ? 'fencepost' : 'flower';
  world.scenery.push({
    id: nextId(world),
    kind,
    x: 1340,
    parallax: 0.45,
    size: rangeRandom(random, 0.6, 1.05),
    variant: Math.floor(random() * 3),
  });
  if (world.clouds.length < 6 && random() < 0.6) {
    world.clouds.push({
      id: nextId(world),
      x: 1340,
      y: rangeRandom(random, 60, 220),
      scale: rangeRandom(random, 0.7, 1.5),
      speed: rangeRandom(random, 8, 20),
    });
  }
}

export function updateWorld(world, dt, speed, stageIndex) {
  const move = speed * dt;
  world.scrolledPx += move;
  world.meters = world.scrolledPx / 50;

  for (const o of world.obstacles) {
    // Knives are thrown: they keep flying even when Tom stops to hide.
    const knifeMin = 220 * dt;
    o.x -= o.type === 'knife' ? Math.max(move * 1.35, knifeMin) : move;
    if (o.type === 'knife') o.spin += dt * 9;
  }
  for (const p of world.pickups) {
    p.x -= move;
    p.bob += dt * 3;
  }
  for (const h of world.haystacks) h.x -= move;
  for (const s of world.scenery) s.x -= move * s.parallax;
  for (const c of world.clouds) c.x -= (move * 0.12 + c.speed * dt);

  world.obstacles = world.obstacles.filter((o) => o.x > -260);
  world.pickups = world.pickups.filter((p) => p.x > -80 && !p.taken);
  world.haystacks = world.haystacks.filter((h) => h.x > -220);
  world.scenery = world.scenery.filter((s) => s.x > -220);
  world.clouds = world.clouds.filter((c) => c.x > -260);

  world.spawnInPx -= move;
  if (world.spawnInPx <= 0 && world.meters < ESCAPE_METERS - 60) {
    spawnPattern(world, stageIndex);
  }
  if (world.scenery.length < 9 && world.random() < dt * 2.2) spawnScenery(world, stageIndex);
  if (world.clouds.length < 5 && world.random() < dt * 0.5) spawnScenery(world, stageIndex);
}

export function nearestHaystack(world, turkeyX) {
  let best = null;
  let bestDist = 130;
  for (const h of world.haystacks) {
    const dist = Math.abs(h.x + h.width / 2 - turkeyX);
    if (dist < bestDist) {
      bestDist = dist;
      best = h;
    }
  }
  return best;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
}
