// controller.js — camera-relative third-person movement with gravity, jump,
// arena bounds and simple cylinder-obstacle collision. Returns the character's
// pose each frame; rendering/animation live elsewhere.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SPEED = 6, JUMP = 7.5, GRAV = 20, BOUND = 230, RADIUS = 0.6;

export function createController(obstacles) {
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  const pos = new THREE.Vector3(0, 0, 0);
  let vy = 0, grounded = true, facing = Math.PI;
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();

  function update(dt, camYaw) {
    const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);

    // Camera-relative ground directions. Forward = from camera toward target.
    fwd.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    right.set(Math.cos(camYaw), 0, -Math.sin(camYaw));
    move.set(0, 0, 0).addScaledVector(fwd, f).addScaledVector(right, s);

    const speed = move.length();
    if (speed > 0.001) { move.normalize(); facing = Math.atan2(move.x, move.z); }
    pos.addScaledVector(move, SPEED * dt);

    if (keys.Space && grounded) { vy = JUMP; grounded = false; }
    vy -= GRAV * dt;
    pos.y += vy * dt;
    if (pos.y <= 0) { pos.y = 0; vy = 0; grounded = true; }

    // Push out of cylinder obstacles (XZ only).
    for (const o of obstacles) {
      const dx = pos.x - o.x, dz = pos.z - o.z;
      const d = Math.hypot(dx, dz), min = o.r + RADIUS;
      if (d < min && d > 1e-4) { pos.x = o.x + dx / d * min; pos.z = o.z + dz / d * min; }
    }
    pos.x = clamp(pos.x, -BOUND, BOUND);
    pos.z = clamp(pos.z, -BOUND, BOUND);

    return { pos, facing, speed, grounded };
  }

  return { update, pos };
}
