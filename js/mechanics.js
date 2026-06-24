// mechanics.js — pure helpers for game feel (timers, jump shaping, camera).
// UMD so it runs in the browser and in Node unit tests.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.MB = root.MB || {}; root.MB.Mechanics = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Count a timer down by dt, clamped at zero.
  const tickTimer = (t, dt) => Math.max(0, t - dt);

  // A jump fires only if the coyote window (recently grounded) AND the buffer
  // window (recently pressed) are both still open.
  const canJump = (coyote, buffer) => coyote > 0 && buffer > 0;

  // Variable jump height: if the player releases jump while still rising,
  // chop the upward velocity so a tap is a short hop and a hold is a full leap.
  const jumpCut = (vy, releasedThisFrame, factor) =>
    (releasedThisFrame && vy < 0) ? vy * factor : vy;

  // Camera look-ahead offset based on facing.
  const lookAhead = (facing, amount) => facing * amount;

  // Ease a magnitude toward zero (for screen shake, flashes), snapping small
  // remainders to exactly zero so effects fully clear.
  const decay = (v, rate) => {
    const n = v * (1 - rate);
    return Math.abs(n) < 1e-3 ? 0 : n;
  };

  return { tickTimer, canJump, jumpCut, lookAhead, decay };
});
