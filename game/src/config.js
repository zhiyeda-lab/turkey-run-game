// Gobble Run — tuning constants for the whole game.
// One place for every number the other files share: lane geometry, run length,
// speeds, scoring and the autumn palette for the farmyard and the kitchen.
'use strict';

const CONFIG = {
  // Lanes: three running lanes across the track, turkey runs toward -Z.
  laneX: [-2.3, 0, 2.3],
  trackWidth: 8.4,

  // A run: farmyard first, then the kitchen, then the back door to freedom.
  kitchenStartsAt: 420,      // metres where the farmyard becomes the kitchen
  escapeDistance: 900,       // metres: reach it and the turkey is free

  // Speeds (metres per second), ramping up with distance.
  startSpeed: 13,
  maxSpeed: 30,
  speedRampPerMeter: 0.016,

  // The farmer: gap is in metres behind the turkey. Stumbles close it,
  // corn and clean running open it again. Zero means caught.
  farmerStartGap: 14,
  farmerMaxGap: 22,
  farmerCatchGap: 0.6,
  farmerStumbleGain: 4.2,    // metres the farmer gains when the turkey hits something
  farmerCornLoss: 0.9,       // metres the farmer loses when the turkey grabs corn
  farmerDriftPerSecond: 0.55, // slow recovery while running clean

  // Jumping and ducking.
  jumpVelocity: 9.4,
  gravity: 26,
  duckSeconds: 0.55,

  // Scoring.
  scorePerMeter: 1,
  cornScore: 25,
  nearMissScore: 10,

  // Lives: three feathers. Lose one per hit; lose them all and dinner is served.
  startFeathers: 3,

  // Spawning: gap between obstacle rows shrinks as the run goes on.
  spawnGapStart: 26,
  spawnGapMin: 13,

  // Autumn palette.
  colors: {
    skyFarm: 0xf7b267,       // late-afternoon farm sky
    skyKitchen: 0x8d6e63,    // warm kitchen haze
    groundFarm: 0xb5651d,    // dirt track
    groundKitchen: 0xe8dcc8, // kitchen tiles
    fogFarm: 0xf7b267,
    fogKitchen: 0xa1887f,
  },
};

// Obstacle kinds the spawner can drop into a lane.
// clearBy says how the turkey gets past: switch lanes (any), jump, or duck.
const OBSTACLE_KINDS = {
  oven:    { clearBy: 'lane', label: 'oven' },
  knife:   { clearBy: 'jump', label: 'carving knife' },
  cleaver: { clearBy: 'duck', label: 'hanging cleaver' },
  hay:     { clearBy: 'lane', label: 'hay bale' },
};
