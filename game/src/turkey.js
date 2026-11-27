// Gobble & Go — Tom the turkey, the player.
// One job: Tom's body, movement, jumping, flapping, sliding, dashing
// and hiding. No rendering here; render.js draws what this returns.

import {
  GROUND_Y,
  GRAVITY,
  JUMP_VELOCITY,
  FLAP_VELOCITY,
  DASH_SPEED,
  DASH_TIME,
  TURKEY_X,
  TURKEY_WIDTH,
  TURKEY_HEIGHT,
  SLIDE_HEIGHT,
} from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - TURKEY_HEIGHT,
    vy: 0,
    width: TURKEY_WIDTH,
    height: TURKEY_HEIGHT,
    onGround: true,
    flapsLeft: 1,
    sliding: false,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashing: false,
    hiding: false,
    hideTimer: 0,
    stumbleTimer: 0,
    runCycle: 0,
    squash: 0,
  };
}

export function turkeyHitbox(tom) {
  const height = tom.sliding || tom.hiding ? SLIDE_HEIGHT : TURKEY_HEIGHT;
  return {
    x: tom.x + 6,
    y: tom.y + (TURKEY_HEIGHT - height),
    width: tom.width - 12,
    height,
  };
}

export function updateTurkey(tom, input, dt, runSpeed, audio) {
  tom.dashCooldown = Math.max(0, tom.dashCooldown - dt);
  tom.runCycle += dt * (runSpeed / 34);

  if (tom.stumbleTimer > 0) {
    tom.stumbleTimer -= dt;
    tom.sliding = false;
  }

  if (tom.hiding) {
    tom.hideTimer -= dt;
    if (tom.hideTimer <= 0 || !input.isHeld('slide')) {
      tom.hiding = false;
    }
    tom.y = GROUND_Y - SLIDE_HEIGHT;
    return;
  }

  if (tom.dashTimer > 0) {
    tom.dashTimer -= dt;
    tom.dashing = tom.dashTimer > 0;
  } else {
    tom.dashing = false;
  }

  if (tom.onGround) {
    tom.flapsLeft = 1;
    if (input.wasPressed('jump')) {
      tom.vy = -JUMP_VELOCITY;
      tom.onGround = false;
      tom.squash = -0.18;
      audio.playJump();
    } else if (input.wasPressed('dash') && tom.dashCooldown <= 0) {
      tom.dashTimer = DASH_TIME;
      tom.dashCooldown = 1.1;
      tom.dashing = true;
      audio.playDash();
    }
  } else if (input.wasPressed('jump') && tom.flapsLeft > 0) {
    tom.flapsLeft -= 1;
    tom.vy = -FLAP_VELOCITY;
    tom.squash = -0.12;
    audio.playFlap();
  }

  tom.sliding = input.isHeld('slide') && tom.onGround && tom.stumbleTimer <= 0;
  if (tom.sliding) tom.slideTimer += dt;
  else tom.slideTimer = 0;

  tom.vy += GRAVITY * dt;
  tom.y += tom.vy * dt;
  if (tom.y >= GROUND_Y - TURKEY_HEIGHT) {
    if (!tom.onGround && tom.vy > 500) tom.squash = 0.22;
    tom.y = GROUND_Y - TURKEY_HEIGHT;
    tom.vy = 0;
    tom.onGround = true;
  }
  tom.squash *= Math.pow(0.001, dt);
}

export function stumbleTurkey(tom) {
  tom.stumbleTimer = 0.55;
  tom.vy = -420;
  tom.onGround = false;
  tom.sliding = false;
  tom.hiding = false;
}

export function hideTurkey(tom, seconds) {
  tom.hiding = true;
  tom.hideTimer = seconds;
  tom.sliding = false;
  tom.vy = 0;
}

export function turkeySpeedBoost(tom) {
  return tom.dashing ? DASH_SPEED : 0;
}
