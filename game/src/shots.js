// Gobble & Go — deterministic screenshot states.
// One job: put the game into a fixed, lively pose for each screenshot
// (?shot=start|play|chase|end&seed=N), by pre-simulating the real game
// with a fixed seed. Screenshots are real renders of the game code.

import { createGame, startRun, updateGame } from './game.js';
import { createAudio } from './audio.js';
import { createWorld, stageForMeters } from './world.js';
import { ESCAPE_METERS } from './config.js';

function silentAudio() {
  const audio = createAudio();
  // Screenshots run headless: never open a real AudioContext.
  audio.updateMusic = () => {};
  audio.playGobble = () => {};
  audio.playJump = () => {};
  audio.playFlap = () => {};
  audio.playDash = () => {};
  audio.playCorn = () => {};
  audio.playFeather = () => {};
  audio.playThud = () => {};
  audio.playAlarm = () => {};
  audio.playHide = () => {};
  audio.playCaught = () => {};
  audio.playFanfare = () => {};
  return audio;
}

function fakeInput(held, pressed) {
  return {
    isHeld: (action) => held.has(action),
    wasPressed: (action) => pressed.has(action),
    consumePointerJump: () => false,
    endFrame: () => {},
  };
}

function simulate(game, audio, seconds, holdJumpAt) {
  const dt = 1 / 60;
  const steps = Math.floor(seconds / dt);
  for (let i = 0; i < steps; i++) {
    const pressed = new Set();
    if (holdJumpAt && holdJumpAt.includes(i)) pressed.add('jump');
    updateGame(game, fakeInput(new Set(), pressed), audio, dt);
    if (game.state !== 'playing') break;
  }
}

export function applyShot(game, shot, seed) {
  const audio = silentAudio();
  if (shot === 'start') {
    // Title screen over a quiet farmyard, farmer peeking in at the edge.
    game.state = 'title';
    game.world = createWorld(seed);
    game.farmer.gap = 16;
    return game;
  }
  if (shot === 'play') {
    // Mid-run in the farmyard: obstacles, corn arc, farmer trailing.
    startRun(game, audio, seed);
    simulate(game, audio, 6.5, [90, 210, 330]);
    game.state = 'playing';
    return game;
  }
  if (shot === 'chase') {
    // Deep in the kitchen: the farmer is right behind Tom, a knife flies.
    startRun(game, audio, seed);
    // Fast-forward the distance so the stage is the kitchen.
    game.world.meters = 1500;
    game.world.scrolledPx = 1500 * 50;
    game.stageIndex = stageForMeters(1500);
    game.farmer.gap = 5.5;
    game.hearts = 1;
    game.corn = 14;
    game.score = 18450;
    game.jumps = 18;
    game.perfectJumps = 11;
    game.hides = 2;
    simulate(game, audio, 2.2, [40, 110]);
    game.farmer.gap = 5.5;
    game.state = 'playing';
    return game;
  }
  if (shot === 'end') {
    // The escape: Tom made it to the forest.
    startRun(game, audio, seed);
    game.world.meters = ESCAPE_METERS - 4;
    game.world.scrolledPx = (ESCAPE_METERS - 4) * 50;
    game.stageIndex = stageForMeters(ESCAPE_METERS - 4);
    game.hearts = 3;
    game.farmer.gap = 30;
    game.corn = 23;
    game.feathers = 2;
    game.score = 24180;
    game.jumps = 41;
    game.perfectJumps = 26;
    game.hides = 3;
    simulate(game, audio, 1.2, []);
    if (game.state !== 'escaped') {
      game.state = 'escaped';
      game.score = 24880;
    }
    return game;
  }
  return game;
}

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || '7') || 7;
  return { shot, seed };
}

export function createShotGame(shot, seed) {
  const game = createGame(seed);
  return applyShot(game, shot, seed);
}
