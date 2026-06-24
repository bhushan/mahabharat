// assets.js — image registry + loader with progress. Single concern: getting
// pixels into memory and reporting how far along we are.
(function (root) {
  'use strict';
  const images = {};
  let total = 0;
  let loaded = 0;

  function loadImages(map) {
    total += Object.keys(map).length;
    for (const name in map) {
      const img = new Image();
      img.onload = img.onerror = () => { loaded++; };
      img.src = map[name];
      images[name] = img;
    }
  }

  const img = (name) => images[name];
  const ready = (name) => {
    const i = images[name];
    return !!(i && i.complete && i.naturalWidth > 0);
  };
  const progress = () => (total === 0 ? 1 : loaded / total);
  const allReady = () => loaded >= total;

  root.MB = root.MB || {};
  root.MB.Assets = { loadImages, img, ready, progress, allReady };
})(window);
