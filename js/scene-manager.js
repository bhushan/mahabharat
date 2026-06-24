// scene-manager.js — owns the active scene and fades between them. A scene is
// any object with optional enter(data) / exit() / update(dt) / render(ctx).
(function (root) {
  'use strict';

  const registry = {};
  let current = null;
  let pending = null;
  let fade = 0;        // 0 = clear, 1 = black
  let fadeTarget = 0;
  const SPEED = 0.07;

  function register(name, scene) { registry[name] = scene; }

  function start(name, data) {
    current = registry[name];
    if (current && current.enter) current.enter(data || {});
  }

  // Fade to black, swap at black, fade back in.
  function go(name, data) {
    pending = { name, data: data || {} };
    fadeTarget = 1;
  }

  function update(dt) {
    if (fade < fadeTarget) fade = Math.min(fadeTarget, fade + SPEED);
    else if (fade > fadeTarget) fade = Math.max(fadeTarget, fade - SPEED);

    if (pending && fade >= 1) {
      if (current && current.exit) current.exit();
      start(pending.name, pending.data);
      pending = null;
      fadeTarget = 0;
    }
    if (current && current.update) current.update(dt);
  }

  function render(ctx, W, H) {
    if (current && current.render) current.render(ctx);
    if (fade > 0) {
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  root.MB = root.MB || {};
  root.MB.Scenes = { register, start, go, update, render };
})(window);
