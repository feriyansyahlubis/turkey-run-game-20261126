// Gobble & Go — the game itself: state machine, collisions, scoring.
// One job: own the run (title / playing / paused / caught / escaped),
// move Tom, the farmer and the world, and decide what every touch means.

import {
  GROUND_Y,
  TURKEY_X,
  MAX_HEARTS,
  BASE_RUN_SPEED,
  SPEED_PER_STAGE,
  SPEED_PER_100M,
  FARMER_START_GAP,
  OBSTACLE_HIT_GAP_LOSS,
  MUD_GAP_LOSS,
  CORN_GAP_GAIN,
  FEATHER_GAP_GAIN,
  HIDE_GAP_GAIN,
  SCORE_PER_METER,
  SCORE_CORN,
  SCORE_FEATHER,
  SCORE_STAGE_BONUS,
  SCORE_PERFECT_JUMP,
  ESCAPE_METERS,
  STAGES,
} from './config.js';
import { createTurkey, updateTurkey, turkeyHitbox, stumbleTurkey, hideTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerStartsSearch } from './farmer.js';
import { createWorld, updateWorld, stageForMeters, nearestHaystack, resetWorld } from './world.js';

export function createGame(seed) {
  return {
    seed,
    state: 'title',
    tom: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(seed),
    score: 0,
    hearts: MAX_HEARTS,
    corn: 0,
    feathers: 0,
    hides: 0,
    jumps: 0,
    perfectJumps: 0,
    stageIndex: 0,
    stageAnnounce: 0,
    stageAnnounceText: '',
    invulnerable: 0,
    hideCooldown: 0,
    inMud: false,
    messages: [],
    bestScore: 0,
    runTime: 0,
    endReason: '',
    alarmPlayed: false,
  };
}

export function startRun(game, audio, seedOverride) {
  game.state = 'playing';
  game.tom = createTurkey();
  game.farmer = createFarmer();
  resetWorld(game.world, seedOverride ?? (game.seed + Math.floor(Math.random() * 100000)));
  game.score = 0;
  game.hearts = MAX_HEARTS;
  game.corn = 0;
  game.feathers = 0;
  game.hides = 0;
  game.jumps = 0;
  game.perfectJumps = 0;
  game.stageIndex = 0;
  game.stageAnnounce = 0;
  game.invulnerable = 0;
  game.hideCooldown = 0;
  game.messages = [];
  game.runTime = 0;
  game.endReason = '';
  game.alarmPlayed = false;
  audio.playGobble();
}

export function runSpeedFor(game) {
  const stageBonus = game.stageIndex * SPEED_PER_STAGE;
  const distanceBonus = Math.floor(game.world.meters / 100) * SPEED_PER_100M;
  return BASE_RUN_SPEED + stageBonus + distanceBonus;
}

function addMessage(game, text, color) {
  game.messages.push({ text, x: TURKEY_X + 40, y: GROUND_Y - 190, ttl: 1.4, color });
  if (game.messages.length > 5) game.messages.shift();
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function hitObstacle(game, audio) {
  if (game.invulnerable > 0) return;
  game.hearts -= 1;
  game.invulnerable = 1.4;
  game.farmer.gap = Math.max(0, game.farmer.gap - OBSTACLE_HIT_GAP_LOSS);
  stumbleTurkey(game.tom);
  audio.playThud();
  addMessage(game, 'OUCH!', '#d43d2a');
  if (game.hearts <= 0) {
    endCaught(game, audio, 'Tom tripped one time too many — the farmer grabbed him!');
  }
}

function endCaught(game, audio, reason) {
  game.state = 'caught';
  game.endReason = reason;
  game.bestScore = Math.max(game.bestScore, Math.floor(game.score));
  audio.playCaught();
}

function endEscaped(game, audio) {
  game.state = 'escaped';
  game.score += game.hearts * 200;
  game.bestScore = Math.max(game.bestScore, Math.floor(game.score));
  audio.playFanfare();
}

export function updateGame(game, input, audio, dt) {
  dt = Math.min(dt, 0.05);

  if (game.state === 'title') {
    if (input.wasPressed('confirm') || input.wasPressed('jump')) {
      audio.unlock();
      startRun(game, audio);
    }
    return;
  }

  if (game.state === 'caught' || game.state === 'escaped') {
    if (input.wasPressed('restart') || input.wasPressed('confirm')) {
      startRun(game, audio);
    }
    return;
  }

  if (game.state === 'paused') {
    if (input.wasPressed('pause') || input.wasPressed('confirm')) game.state = 'playing';
    return;
  }

  // Playing.
  if (input.wasPressed('pause')) {
    game.state = 'paused';
    return;
  }
  if (input.wasPressed('mute')) audio.toggleMute();
  if (input.wasPressed('restart')) {
    startRun(game, audio);
    return;
  }

  game.runTime += dt;
  game.invulnerable = Math.max(0, game.invulnerable - dt);
  game.hideCooldown = Math.max(0, game.hideCooldown - dt);

  const tom = game.tom;
  const wasAirborne = !tom.onGround;
  const wasDashing = tom.dashing;
  const wasHiding = tom.hiding;
  updateTurkey(tom, input, dt, runSpeedFor(game), audio);
  if (wasHiding && !tom.hiding) game.hideCooldown = 2;
  if (tom.onGround === false && wasAirborne === false) game.jumps += 1;
  if (tom.dashing && !wasDashing) {
    // A well-timed dash buys real distance from the farmer.
    game.farmer.gap = Math.min(40, game.farmer.gap + 3);
  }

  // Hide in a haystack: hold DOWN beside one.
  const haystack = nearestHaystack(game.world, TURKEY_X + 30);
  if (!tom.hiding && haystack && game.hideCooldown <= 0 && input.isHeld('slide') && tom.onGround && game.farmer.state !== 'search') {
    hideTurkey(tom, 2.2);
    farmerStartsSearch(game.farmer, 2.2);
    game.farmer.gap = Math.min(40, game.farmer.gap + HIDE_GAP_GAIN);
    game.hides += 1;
    audio.playHide();
    addMessage(game, 'HIDDEN! The farmer searches...', '#7da23c');
  }

  // The world scrolls only while Tom runs.
  let speed = runSpeedFor(game);
  if (tom.hiding) speed = 0;
  if (tom.dashing) {
    speed += 240;
    game.farmer.gap = Math.min(40, game.farmer.gap + 2 * dt);
  }
  game.inMud = false;
  const hitbox = turkeyHitbox(tom);
  for (const o of game.world.obstacles) {
    if (o.type === 'mud' && boxesOverlap(hitbox, o) && tom.onGround) game.inMud = true;
  }
  if (game.inMud) {
    speed *= 0.55;
    game.farmer.gap = Math.max(0, game.farmer.gap - MUD_GAP_LOSS * dt);
  }

  updateWorld(game.world, dt, speed, game.stageIndex);
  game.score += (speed * dt / 50) * SCORE_PER_METER;

  // Stage changes.
  const stageIndex = stageForMeters(game.world.meters);
  if (stageIndex !== game.stageIndex) {
    game.stageIndex = stageIndex;
    game.score += SCORE_STAGE_BONUS;
    game.stageAnnounce = 2.4;
    game.stageAnnounceText = STAGES[stageIndex].name;
    audio.playGobble();
    addMessage(game, `${STAGES[stageIndex].name}! +${SCORE_STAGE_BONUS}`, '#f7b733');
  }
  if (game.stageAnnounce > 0) game.stageAnnounce -= dt;

  // Collisions with obstacles. Hitboxes are inset a little on purpose:
  // a graze of the very edge of a fence is not a stumble.
  for (const o of game.world.obstacles) {
    if (o.type === 'mud') continue;
    if (o.x > TURKEY_X + 200 || o.x + o.width < TURKEY_X - 120) continue;
    const obstacleBox = { x: o.x + 8, y: o.y + 10, width: o.width - 16, height: o.height - 10 };
    if (boxesOverlap(hitbox, obstacleBox)) {
      hitObstacle(game, audio);
      if (game.state !== 'playing') return;
      break;
    }
    // Perfect jump: cleared an obstacle while airborne.
    if (!o.passed && o.x + o.width < TURKEY_X && !tom.onGround) {
      o.passed = true;
      game.perfectJumps += 1;
      game.score += SCORE_PERFECT_JUMP;
      addMessage(game, `CLEAN! +${SCORE_PERFECT_JUMP}`, '#f7b733');
    } else if (!o.passed && o.x + o.width < TURKEY_X) {
      o.passed = true;
    }
  }

  // Pickups.
  for (const p of game.world.pickups) {
    if (p.taken) continue;
    const bobY = p.y + Math.sin(p.bob) * 5;
    const box = { x: p.x - 18, y: bobY - 18, width: 36, height: 36 };
    if (boxesOverlap(hitbox, box)) {
      p.taken = true;
      if (p.kind === 'corn') {
        game.corn += 1;
        game.score += SCORE_CORN;
        game.farmer.gap = Math.min(40, game.farmer.gap + CORN_GAP_GAIN);
        audio.playCorn();
      } else if (p.kind === 'pie') {
        game.hearts = Math.min(MAX_HEARTS, game.hearts + 1);
        game.score += 100;
        audio.playFeather();
        addMessage(game, 'APPLE PIE! +1 HEART', '#ff9a3c');
      } else {
        game.feathers += 1;
        game.score += SCORE_FEATHER;
        game.farmer.gap = Math.min(40, game.farmer.gap + FEATHER_GAP_GAIN);
        audio.playFeather();
        addMessage(game, `GOLDEN FEATHER! +${SCORE_FEATHER}`, '#ffd94d');
      }
    }
  }

  // The farmer.
  updateFarmer(game.farmer, dt, tom.hiding, tom.stumbleTimer > 0, speed);
  if (game.farmer.state === 'lunge') {
    game.farmer.gap = Math.max(0, game.farmer.gap - 4.5 * dt);
  }
  if (game.farmer.gap <= 8 && !game.alarmPlayed) {
    game.alarmPlayed = true;
    audio.playAlarm();
    addMessage(game, "HE'S RIGHT BEHIND YOU!", '#d43d2a');
  }
  if (game.farmer.gap > 12) game.alarmPlayed = false;
  if (game.farmer.gap <= 0) {
    endCaught(game, audio, 'The farmer caught Tom by the tail feathers!');
    return;
  }

  // Escape!
  if (game.world.meters >= ESCAPE_METERS) {
    endEscaped(game, audio);
    return;
  }

  // Floating messages drift up and fade.
  for (const m of game.messages) {
    m.ttl -= dt;
    m.y -= 26 * dt;
  }
  game.messages = game.messages.filter((m) => m.ttl > 0);

  audio.updateMusic(dt, true);
}
