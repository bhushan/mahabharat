// fullscreen.js — viewport concern only: toggle the game frame in/out of the
// browser Fullscreen API and keep the button label in sync. CSS handles the
// aspect-correct scaling.
(function () {
  'use strict';
  const frame = document.querySelector('.frame');
  const btn = document.getElementById('fs-btn');
  if (!frame || !btn) return;

  const req = frame.requestFullscreen || frame.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const active = () => document.fullscreenElement || document.webkitFullscreenElement;

  function toggle() {
    if (!active()) { if (req) req.call(frame); }
    else if (exit) exit.call(document);
  }

  btn.addEventListener('click', toggle);
  frame.addEventListener('dblclick', toggle);

  function sync() {
    const on = !!active();
    document.body.classList.toggle('is-fullscreen', on);
    btn.textContent = on ? '🗗' : '⛶';
    btn.title = on ? 'Exit fullscreen (or double-click)' : 'Fullscreen (or double-click)';
  }
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
})();
