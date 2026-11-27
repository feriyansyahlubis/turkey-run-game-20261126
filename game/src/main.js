// Gobble & Go — bootstrap and fixed-step loop.
// One job: wire the canvas, input, audio and game together, run the
// loop, and render every frame. Screenshot mode (?shot=...) renders
// one deterministic frame instead of playing.

import { createGame, updateGame } from './game.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { parseShot, createShotGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const shot = parseShot();

if (shot) {
  const game = createShotGame(shot.shot, shot.seed);
  render(ctx, game, 1.234);
  document.title = `Gobble & Go — ${shot.shot}`;
} else {
  const audio = createAudio();
  const input = createInput(canvas);
  const seed = (Date.now() % 100000) + 1;
  const game = createGame(seed);
  let lastTime = performance.now();
  let time = 0;

  canvas.addEventListener('pointerdown', () => audio.unlock());

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    time += dt;
    updateGame(game, input, audio, dt);
    render(ctx, game, time);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  render(ctx, game, 0);
  requestAnimationFrame(frame);
}
