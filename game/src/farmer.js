// Gobble & Go — the farmer who chases Tom.
// One job: the farmer AI. He runs behind Tom, closes in when Tom
// stumbles, searches the haystacks when Tom hides, and lunges when
// he gets close enough to almost grab a tail feather.

import { GROUND_Y, FARMER_LUNGE_GAP } from './config.js';

export function createFarmer() {
  return {
    // gap: meters behind Tom. 0 means caught.
    gap: 26,
    x: -160,
    y: GROUND_Y - 150,
    width: 92,
    height: 150,
    state: 'chase',
    searchTimer: 0,
    lungeTimer: 0,
    lungeTelegraph: 0,
    runCycle: 0,
    lookDirection: 1,
    spotted: false,
  };
}

export function updateFarmer(farmer, dt, tomHiding, tomStumbling, playerSpeed) {
  farmer.runCycle += dt * (playerSpeed / 30);

  if (farmer.state === 'search') {
    farmer.searchTimer -= dt;
    farmer.lookDirection = Math.sin(farmer.searchTimer * 6) > 0 ? 1 : -1;
    if (farmer.searchTimer <= 0) farmer.state = 'chase';
    return;
  }

  if (farmer.state === 'lunge') {
    farmer.lungeTimer -= dt;
    if (farmer.lungeTimer <= 0) {
      farmer.state = 'chase';
      farmer.lungeTelegraph = 0;
    }
    return;
  }

  // Chase: clean running slowly pulls Tom away from the farmer;
  // stumbling lets the farmer close in fast.
  let drift = -0.6;
  if (tomStumbling) drift = 6.5;
  if (tomHiding) drift = 0;
  farmer.gap -= drift * dt;
  farmer.gap = Math.min(40, farmer.gap);

  if (farmer.gap <= FARMER_LUNGE_GAP && farmer.lungeTelegraph <= 0) {
    farmer.state = 'lunge';
    farmer.lungeTimer = 0.85;
    farmer.lungeTelegraph = 0.45;
    farmer.spotted = true;
  }
}

export function farmerStartsSearch(farmer, seconds) {
  farmer.state = 'search';
  farmer.searchTimer = seconds;
  farmer.spotted = false;
}

export function farmerLungeGain(farmer) {
  // During a lunge the farmer eats up the gap fast.
  if (farmer.state === 'lunge' && farmer.lungeTelegraph <= 0) {
    farmer.gap -= 9 * 0.016;
  }
  if (farmer.lungeTelegraph > 0) farmer.lungeTelegraph -= 0.016;
}

export function farmerScreenX(farmer) {
  // The farmer is drawn at the left edge, closer to Tom as the gap shrinks.
  // gap 34 -> fully off-screen (pitchfork included); gap 0 -> on top of Tom.
  const t = Math.max(0, Math.min(1, 1 - farmer.gap / 34));
  return -170 + t * 440;
}

export function farmerIsVisible(farmer) {
  return farmer.gap < 34;
}
