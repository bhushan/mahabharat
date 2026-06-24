// level.js — data for the first level, "The March to Kurukshetra".
// Coordinates are in world space (pixels). The camera scrolls horizontally.
// A platform is {x,y,w,h}. An enemy spawns at {x,y} and patrols within
// [patrolMin, patrolMax]. The goal is the chariot banner at the far right.
(function (root) {
  'use strict';

  const GROUND_Y = 460;
  const H = 540; // canvas height

  const LEVEL_1 = {
    name: 'The March to Kurukshetra',
    width: 3600,
    height: H,
    groundY: GROUND_Y,
    spawn: { x: 60, y: GROUND_Y - 48 },
    goal: { x: 3460, y: GROUND_Y - 150, w: 60, h: 150 },

    // Solid ground is built as a continuous floor plus a couple of pits the
    // player must jump. Pits are encoded as gaps in the ground segments.
    platforms: [
      // Ground segments (with two pits at 760-880 and 2180-2320)
      { x: 0,    y: GROUND_Y, w: 760,  h: 80 },
      { x: 880,  y: GROUND_Y, w: 1300, h: 80 },
      { x: 2320, y: GROUND_Y, w: 1280, h: 80 },

      // Floating ledges (ramparts / rocks)
      { x: 360,  y: 360, w: 120, h: 24 },
      { x: 620,  y: 280, w: 110, h: 24 },
      { x: 980,  y: 360, w: 140, h: 24 },
      { x: 1240, y: 300, w: 120, h: 24 },
      { x: 1480, y: 230, w: 120, h: 24 },
      { x: 1760, y: 330, w: 150, h: 24 },
      { x: 2040, y: 280, w: 120, h: 24 },
      { x: 2480, y: 340, w: 130, h: 24 },
      { x: 2760, y: 270, w: 120, h: 24 },
      { x: 3040, y: 330, w: 150, h: 24 },
    ],

    // Kaurava ranks. type: 'melee' (patrols), 'thrower' (stands, lobs spears),
    // 'brute' (slow, takes two hits). groundY is where their feet rest.
    enemies: [
      { x: 420,  patrolMin: 360, patrolMax: 470, groundY: 360 },
      { x: 1020, patrolMin: 980, patrolMax: 1110, groundY: 360 },
      { x: 1300, patrolMin: 1000, patrolMax: 1480, groundY: GROUND_Y },
      { x: 1480, patrolMin: 1480, patrolMax: 1600, groundY: 230, type: 'thrower' },
      { x: 1620, patrolMin: 1540, patrolMax: 1720, groundY: GROUND_Y },
      { x: 1820, patrolMin: 1760, patrolMax: 1900, groundY: 330 },
      { x: 2520, patrolMin: 2480, patrolMax: 2600, groundY: 340 },
      { x: 2700, patrolMin: 2380, patrolMax: 2900, groundY: GROUND_Y, type: 'brute' },
      { x: 2780, patrolMin: 2760, patrolMax: 2880, groundY: 270, type: 'thrower' },
      { x: 3100, patrolMin: 3060, patrolMax: 3180, groundY: 330 },
      { x: 3300, patrolMin: 2980, patrolMax: 3420, groundY: GROUND_Y, type: 'brute' },
    ],

    // Collectible Akshaya coins (score + a bit of guidance along the path).
    coins: [
      { x: 380, y: 320 }, { x: 410, y: 320 }, { x: 440, y: 320 },
      { x: 660, y: 240 }, { x: 690, y: 240 },
      { x: 1020, y: 320 }, { x: 1280, y: 260 },
      { x: 1520, y: 190 }, { x: 1550, y: 190 },
      { x: 1800, y: 290 }, { x: 2080, y: 240 },
      { x: 2520, y: 300 }, { x: 2800, y: 230 },
      { x: 3080, y: 290 }, { x: 3110, y: 290 },
    ],
  };

  const api = { LEVEL_1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Level = api;
})(typeof self !== 'undefined' ? self : this);
