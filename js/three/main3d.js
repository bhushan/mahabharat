// main3d.js — boots the 3D experience: renderer, world, character, camera rig
// and controller, driven by a fixed-ish render loop.
import * as THREE from 'three';
import { createWorld } from './world.js';
import { createCameraRig } from './camera-rig.js';
import { createController } from './controller.js';
import { createCharacter } from './character.js';

try {
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1000);
const { scene, obstacles } = createWorld();
const rig = createCameraRig(camera, renderer.domElement);
const ctrl = createController(obstacles);
const char = createCharacter(scene);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
let curYaw = ctrl.pos ? 0 : 0; // smoothed facing

function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  const st = ctrl.update(dt, rig.state.yaw);

  char.root.position.copy(st.pos);
  // Smoothly turn toward movement facing.
  const targetYaw = st.facing + char.yawOffset;
  curYaw += shortestAngle(curYaw, targetYaw) * Math.min(1, dt * 12);
  char.root.rotation.y = curYaw;

  // Pick an animation state from the controller's output and blend to it.
  const state = !st.grounded ? 'jump' : (st.speed > 0.01 ? 'run' : 'idle');
  char.setState(state);
  char.update(dt);

  rig.update(st.pos);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function shortestAngle(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

frame();
} catch (e) {
  const el = document.getElementById('err');
  if (el) el.textContent += 'Fatal: ' + (e && e.message) + '\n';
  throw e;
}
