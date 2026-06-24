// physics.js — pure, side-effect-light helpers for movement & collision.
// Loadable as a plain <script> (attaches to window.Physics) and as a Node
// module (module.exports) so the same code is unit-tested and shipped.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Physics = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Axis-aligned bounding-box overlap. Edge-touching is NOT an overlap,
  // which keeps an entity standing exactly on a platform from "colliding".
  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Accelerate an entity downward, capping at terminal velocity so fast
  // falls can't tunnel through thin platforms.
  function applyGravity(e, gravity, maxFall) {
    e.vy = Math.min(e.vy + gravity, maxFall);
    return e;
  }

  // Move an entity by its velocity and resolve against solid platforms,
  // one axis at a time (horizontal first, then vertical). Mutates the
  // entity's position/velocity and sets e.onGround.
  function moveAndCollide(e, platforms) {
    // --- Horizontal ---
    e.x += e.vx;
    for (const p of platforms) {
      if (!rectsOverlap(e, p)) continue;
      if (e.vx > 0) e.x = p.x - e.w;
      else if (e.vx < 0) e.x = p.x + p.w;
      e.vx = 0;
    }

    // --- Vertical ---
    e.onGround = false;
    e.y += e.vy;
    for (const p of platforms) {
      if (!rectsOverlap(e, p)) continue;
      if (e.vy > 0) {
        e.y = p.y - e.h;
        e.onGround = true;
      } else if (e.vy < 0) {
        e.y = p.y + p.h;
      }
      e.vy = 0;
    }
    return e;
  }

  // True when the player is descending onto the top half of an enemy — a
  // "stomp" — rather than colliding from the side or below.
  function isStomp(player, enemy) {
    const playerFeet = player.y + player.h;
    return player.vy > 0 && playerFeet <= enemy.y + enemy.h * 0.5;
  }

  function arrowHits(arrow, enemy) {
    return rectsOverlap(arrow, enemy);
  }

  return {
    rectsOverlap,
    clamp,
    applyGravity,
    moveAndCollide,
    isStomp,
    arrowHits,
  };
});
