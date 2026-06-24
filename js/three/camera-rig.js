// camera-rig.js — third-person orbit/follow camera. Drag to orbit, wheel to
// zoom; it smoothly trails the target. Exposes `yaw` so movement can be made
// camera-relative.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createCameraRig(camera, dom) {
  const state = { yaw: Math.PI, pitch: 0.45, dist: 7 };
  const target = new THREE.Vector3();
  let dragging = false, lx = 0, ly = 0;

  dom.addEventListener('mousedown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    state.yaw -= (e.clientX - lx) * 0.005;
    state.pitch = clamp(state.pitch + (e.clientY - ly) * 0.005, 0.08, 1.25);
    lx = e.clientX; ly = e.clientY;
  });
  dom.addEventListener('wheel', (e) => {
    state.dist = clamp(state.dist + e.deltaY * 0.01, 3.5, 16);
    e.preventDefault();
  }, { passive: false });

  function update(focus) {
    target.lerp(new THREE.Vector3(focus.x, focus.y + 1.1, focus.z), 0.18);
    const cp = state.pitch, cy = state.yaw;
    const off = new THREE.Vector3(
      Math.sin(cy) * Math.cos(cp),
      Math.sin(cp),
      Math.cos(cy) * Math.cos(cp)
    ).multiplyScalar(state.dist);
    camera.position.copy(target).add(off);
    camera.lookAt(target);
  }

  return { state, update };
}
