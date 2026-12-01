// frosthollow — render3d-cave.js — varian 3D B: gua es (interior biru, kristal).
import * as THREE from 'three';
import { daylight, isNight } from './state.js';

export function createCaveRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(1280, 720, false);
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06121f);
  scene.fog = new THREE.Fog(0x06121f, 12, 42);
  const camera = new THREE.PerspectiveCamera(55, 1280 / 720, 0.1, 120);
  camera.position.set(0, 8, 12);
  camera.lookAt(0, 0, 0);
  const hemi = new THREE.HemisphereLight(0x6fb7e8, 0x0a2036, 0.7);
  scene.add(hemi);
  const fireLight = new THREE.PointLight(0xff8c2e, 20, 14, 1.5);
  fireLight.position.set(0.5, 1.2, 0.5);
  scene.add(fireLight);
  const crystalLight = new THREE.PointLight(0x4fd8ff, 6, 16, 1.5);
  crystalLight.position.set(-6, 3, -6);
  scene.add(crystalLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0xbfe0f2, roughness: 0.35, metalness: 0.25 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  // Dinding gua: kubus es besar mengelilingi arena
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2f6f9e, roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 9 + (i % 3), 3), wallMat);
    wall.position.set(Math.cos(a) * 24, 3.5, Math.sin(a) * 24);
    wall.rotation.y = -a + Math.PI / 2;
    scene.add(wall);
  }
  // Stalaktit es
  const iceMat = new THREE.MeshStandardMaterial({ color: 0x9fd8f2, roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.5 + (i % 4), 6), iceMat);
    c.rotation.x = Math.PI;
    c.position.set(-14 + i * 2.1, 7.5, -10 + (i % 3) * 7);
    scene.add(c);
  }
  // Kristal es bercahaya
  const crysMat = new THREE.MeshStandardMaterial({ color: 0x54e0ff, roughness: 0.15, metalness: 0.4, emissive: 0x1a7fa8, emissiveIntensity: 0.7 });
  const crystals = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.7 + (i % 3) * 0.3), crysMat);
    c.position.set(-11 + i * 3, 0.7, -9 + (i % 2) * 16);
    c.rotation.set(i, i * 0.7, 0.4);
    crystals.add(c);
  }
  scene.add(crystals);
  // Mulut gua: cahaya siang masuk
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(10, 7),
    new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.85 }));
  mouth.position.set(0, 3.5, -24);
  scene.add(mouth);

  const shelter = new THREE.Group();
  const sw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 2.4), new THREE.MeshStandardMaterial({ color: 0xcfe4f2, roughness: 0.4 }));
  sw.position.y = 0.75; shelter.add(sw);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.3, 4), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: 0.3 }));
  roof.position.y = 2.1; roof.rotation.y = Math.PI / 4; shelter.add(roof);
  shelter.position.set(-2.5, 0, -1.5);
  scene.add(shelter);

  const fire = new THREE.Group();
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 8), new THREE.MeshBasicMaterial({ color: 0xffa02e }));
  flame.position.y = 0.7; fire.add(flame);
  const flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
  flameIn.position.y = 0.65; fire.add(flameIn);
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: 0x888888 }));
    const a = (i / 6) * Math.PI * 2;
    st.position.set(Math.cos(a) * 0.55, 0.1, Math.sin(a) * 0.55);
    fire.add(st);
  }
  fire.position.set(0.5, 0, 0.5);
  scene.add(fire);

  const player = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 4, 10), new THREE.MeshStandardMaterial({ color: 0xc23b2e }));
  body.position.y = 1.0; player.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe8b98a }));
  head.position.y = 1.95; player.add(head);
  scene.add(player);

  function makeWolf() {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0xdfe9f0 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 0.42), m);
    b.position.y = 0.55; g.add(b);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.36), m);
    h.position.set(0.7, 0.72, 0); g.add(h);
    return g;
  }
  const wolfMeshes = [];
  for (let i = 0; i < 4; i++) { const wm = makeWolf(); scene.add(wm); wolfMeshes.push(wm); }

  const logMat = new THREE.MeshStandardMaterial({ color: 0x8a6238 });
  const logsGroup = new THREE.Group();
  scene.add(logsGroup);
  let built = false;
  return {
    render(w, t) {
      if (!built) {
        built = true;
        for (const l of w.logs) {
          const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.1, 8), logMat);
          m.rotation.z = Math.PI / 2; m.position.set(l.x, 0.18, l.z);
          logsGroup.add(m);
        }
      }
      const dl = daylight(w);
      mouth.material.opacity = 0.25 + dl * 0.6;
      hemi.intensity = 0.5 + dl * 0.3;
      fireLight.intensity = w.fire.lit ? 24 : 0;
      flame.scale.y = w.fire.lit ? 1 + Math.sin(t * 9) * 0.12 : 0.01;
      flameIn.scale.y = flame.scale.y;
      crystals.rotation.y = t * 0.08;
      player.position.set(w.player.x, 0, w.player.z);
      player.rotation.y = w.player.face;
      shelter.visible = w.shelter.built;
      w.wolves.forEach((wolf, i) => {
        wolfMeshes[i].position.set(wolf.x, 0, wolf.z);
        wolfMeshes[i].rotation.y = Math.atan2(w.player.x - wolf.x, w.player.z - wolf.z);
      });
      camera.position.set(w.player.x * 0.5, 8.5, w.player.z * 0.5 + 12);
      camera.lookAt(w.player.x, 0.5, w.player.z - 2);
      renderer.render(scene, camera);
    },
  };
}
