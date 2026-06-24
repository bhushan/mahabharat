// input.js — keyboard state as semantic actions. Bindings are physical key
// codes (KeyW, Space) so they survive non-Latin keyboard layouts.
(function (root) {
  'use strict';

  const BIND = {
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    jump: ['Space', 'ArrowUp', 'KeyW'],
    shoot: ['KeyF', 'KeyJ'],
    confirm: ['Enter', 'Space'],
    skip: ['Escape'],
    restart: ['KeyR'],
  };

  const held = {};
  const pressed = {}; // edge-triggered, cleared when consumed

  const PREVENT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

  window.addEventListener('keydown', (e) => {
    if (PREVENT.has(e.code)) e.preventDefault();
    if (!held[e.code]) pressed[e.code] = true;
    held[e.code] = true;
  });
  window.addEventListener('keyup', (e) => { held[e.code] = false; });

  const isHeld = (action) => BIND[action].some((c) => held[c]);

  // True once per physical press; consuming clears every code in the binding.
  function pressedOnce(action) {
    let hit = false;
    for (const c of BIND[action]) if (pressed[c]) hit = true;
    if (hit) for (const c of BIND[action]) pressed[c] = false;
    return hit;
  }

  function clear() { for (const k in pressed) pressed[k] = false; }

  root.MB = root.MB || {};
  root.MB.Input = { isHeld, pressedOnce, clear };
})(window);
