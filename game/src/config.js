// Gobble & Go — configuration: view, physics, stages, scoring.
// One job: every tunable number for the turkey escape run lives here.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const GROUND_Y = 648;
export const HORIZON_Y = 430;

export const GRAVITY = 2800;
export const JUMP_VELOCITY = 1100;
export const FLAP_VELOCITY = 920;
export const DASH_SPEED = 620;
export const DASH_TIME = 0.22;
export const BASE_RUN_SPEED = 350;
export const SPEED_PER_STAGE = 26;
export const SPEED_PER_100M = 6;

export const TURKEY_X = 300;
export const TURKEY_WIDTH = 66;
export const TURKEY_HEIGHT = 84;
export const SLIDE_HEIGHT = 46;
export const MAX_HEARTS = 3;

export const FARMER_START_GAP = 26;
export const FARMER_CATCH_GAP = 0;
export const FARMER_OFFSCREEN_GAP = 34;
export const FARMER_LUNGE_GAP = 7;
export const OBSTACLE_HIT_GAP_LOSS = 7;
export const MUD_GAP_LOSS = 3;
export const CORN_GAP_GAIN = 0.6;
export const FEATHER_GAP_GAIN = 4;
export const HIDE_GAP_GAIN = 10;

export const SCORE_PER_METER = 10;
export const SCORE_CORN = 25;
export const SCORE_FEATHER = 150;
export const SCORE_STAGE_BONUS = 500;
export const SCORE_PERFECT_JUMP = 15;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    startMeters: 0,
    skyTop: '#f7b733',
    skyBottom: '#fde9b8',
    ground: '#b5773a',
    groundDark: '#8f5a28',
    grass: '#7da23c',
    accent: '#e07840',
    obstacles: ['fence', 'haybale', 'mud', 'pumpkin'],
  },
  {
    id: 'barn',
    name: 'THE BARN',
    startMeters: 500,
    skyTop: '#e8823a',
    skyBottom: '#f6cf8e',
    ground: '#9a6a33',
    groundDark: '#75501f',
    grass: '#8a7a3a',
    accent: '#c94f2e',
    obstacles: ['fence', 'haybale', 'mud', 'pumpkin', 'knife'],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    startMeters: 1100,
    skyTop: '#d95f43',
    skyBottom: '#f2b880',
    ground: '#7c4a2d',
    groundDark: '#5d3620',
    grass: '#a08a4a',
    accent: '#b3372a',
    obstacles: ['fence', 'oven', 'knife', 'pumpkin', 'mud'],
  },
];

export const ESCAPE_METERS = 1800;
export const FOREST_NAME = 'THE FOREST';

export const OBSTACLE_DEFS = {
  fence: { width: 34, height: 96, kind: 'jump' },
  haybale: { width: 92, height: 104, kind: 'jump' },
  pumpkin: { width: 74, height: 62, kind: 'jump' },
  mud: { width: 150, height: 26, kind: 'slow' },
  oven: { width: 130, height: 150, kind: 'jump' },
  knife: { width: 90, height: 34, kind: 'duck' },
};

export const CONTROLS_TEXT = [
  'SPACE / UP / CLICK — jump (twice = flap)',
  'DOWN — slide / hide in a haystack',
  'SHIFT / X — dash away from the farmer',
  'P — pause    M — mute    R — restart',
];
