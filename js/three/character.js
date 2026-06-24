// character.js — loads the textured rigged Arjuna as the display mesh, then
// borrows animation clips from same-rig clip GLBs (idle/run/jump) and blends
// between them with crossfades. Movement is driven by the controller, so clip
// root motion is stripped to keep animations in-place.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/addons/loaders/GLTFLoader.js';

const MODEL_YAW = 0;
const FADE = 0.22;
const CLIPS = { idle: 'models/idle.glb', run: 'models/run.glb', jump: 'models/jump.glb' };

export function createCharacter(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const char = {
    root, mixer: null, actions: {}, current: null, currentName: null,
    ready: false, yawOffset: MODEL_YAW, setState, update,
  };
  _placeholder(char);

  const loader = new GLTFLoader();
  loader.load('models/arjuna.glb', (gltf) => {
    const model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

    // Normalize to ~1.8m with feet at y=0 (matrices must be current first).
    model.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    model.scale.setScalar(1.8 / (size.y || 1));
    model.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(model);
    model.position.y -= box.min.y;

    root.clear();
    root.add(model);
    char.mixer = new THREE.AnimationMixer(model);
    char._model = model;

    // The base model ships with the walk clip.
    if (gltf.animations[0]) char.actions.walk = char.mixer.clipAction(_inPlace(gltf.animations[0]));

    // Pull the other clips off same-rig GLBs and bind them to this model.
    for (const name in CLIPS) {
      loader.load(CLIPS[name],
        (g) => {
          if (!g.animations[0]) return;
          char.actions[name] = char.mixer.clipAction(_inPlace(g.animations[0]), model);
          if (name === 'idle') setState.call(char, char.currentName || 'idle');
        },
        undefined,
        (err) => console.warn(`[character] clip "${name}" not loaded yet:`, err?.message || err)
      );
    }

    char.ready = true;
    setState.call(char, 'idle'); // falls back to walk until idle arrives
  }, undefined, (err) => console.warn('[character] base GLB not loaded:', err?.message || err));

  return char;
}

// Crossfade to a named state, falling back gracefully while clips stream in.
function setState(name) {
  const next = this.actions[name] || this.actions.walk || this.actions.idle;
  if (!next || next === this.current) { this.currentName = name; return; }
  next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(FADE).play();
  if (this.current) this.current.fadeOut(FADE);
  this.current = next;
  this.currentName = name;
}

function update(dt) { if (this.mixer) this.mixer.update(dt); }

// Strip root/position tracks so the clip animates in place; the controller owns
// world translation (otherwise animation + controller would fight).
function _inPlace(clip) {
  const c = clip.clone();
  c.tracks = c.tracks.filter((t) => !t.name.endsWith('.position'));
  return c;
}

function _placeholder(char) {
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 1.0, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.8 }));
  body.position.y = 0.9; body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xc98a5e, roughness: 0.7 }));
  head.position.y = 1.75; head.castShadow = true;
  char.root.add(body, head);
}
