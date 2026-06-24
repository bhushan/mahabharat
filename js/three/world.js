// world.js — builds the 3D Kurukshetra environment: lighting, golden-hour sky,
// fog, a textured ground plane and scattered ruins to give the space scale.
import * as THREE from 'three';

export function createWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9a567);
  scene.fog = new THREE.FogExp2(0xd9a567, 0.010);

  // Sky-bounce + warm key light from a low sun.
  scene.add(new THREE.HemisphereLight(0xffe6b0, 0x3a241a, 0.85));
  const sun = new THREE.DirectionalLight(0xffd49a, 2.4);
  sun.position.set(-40, 55, -25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  const r = 70;
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 250 });
  scene.add(sun);

  // Ground: the painted dirt texture, tiled.
  const tex = new THREE.TextureLoader().load('assets/ground.png');
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  tex.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Scattered ruined pillars / rocks — deterministic placement (no RNG so the
  // layout is stable between runs).
  const stone = new THREE.MeshStandardMaterial({ color: 0x8a7250, roughness: 0.9 });
  const obstacles = [];
  const spots = [
    [18, -22, 2.2, 7], [-26, -10, 2.6, 5], [34, 14, 2, 9], [-18, 28, 3, 4],
    [10, 40, 2.4, 6], [-40, -34, 3.2, 8], [46, -40, 2, 5], [-8, -48, 2.8, 6],
    [60, 20, 2.6, 7], [-55, 35, 2.2, 5],
  ];
  for (const [x, z, rad, h] of spots) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.15, h, 8), stone);
    m.position.set(x, h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    obstacles.push({ x, z, r: rad });
  }

  return { scene, sun, obstacles };
}
