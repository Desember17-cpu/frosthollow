// frosthollow — render3d-tundra.js — varian 3D A: tundra Arktik, salju partikel.
import * as THREE from 'three';
import { daylight, isNight } from './state.js';

export function createTundraRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(1280, 720, false);
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc4e0);
  scene.fog = new THREE.Fog(0x9fc4e0, 18, 55);
  const camera = new THREE.PerspectiveCamera(55, 1280 / 720, 0.1, 120);
  camera.position.set(0, 9, 13);
  camera.lookAt(0, 0, 0);

  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x5a6b7a, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2cc, 1.6);
  sun.position.set(8, 14, 6);
  scene.add(sun);
  const fireLight = new THREE.PointLight(0xff8c2e, 0, 12, 1.6);
  fireLight.position.set(0.5, 1.2, 0.5);
  scene.add(fireLight);

  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef4fa, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), snowMat);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  // Bukit salju rendah
  const hillMat = new THREE.MeshStandardMaterial({ color: 0xdfeaf5, roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(6 + (i % 3), 12, 8), hillMat);
    h.scale.y = 0.22;
    h.position.set(-26 + i * 9, -0.4, -20 + (i % 2) * 6);
    scene.add(h);
  }
  // Aurora: pita hijau transparan di langit
  const auroraMat = new THREE.MeshBasicMaterial({ color: 0x39e6a3, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
  const aurora = new THREE.Mesh(new THREE.PlaneGeometry(50, 7), auroraMat);
  aurora.position.set(0, 16, -28);
  scene.add(aurora);
  const aurora2 = aurora.clone();
  aurora2.material = new THREE.MeshBasicMaterial({ color: 0x7a5cff, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
  aurora2.position.set(-6, 19, -30);
  aurora2.rotation.z = 0.25;
  scene.add(aurora2);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 1 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1d4d33, roughness: 0.9 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1 });
  const pinesGroup = new THREE.Group();
  scene.add(pinesGroup);

  const logMat = new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 1 });
  const logsGroup = new THREE.Group();
  scene.add(logsGroup);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a6ea8, roughness: 0.25, metalness: 0.3 });
  const holesGroup = new THREE.Group();
  scene.add(holesGroup);

  // Shelter: dinding salju + atap
  const shelterMat = new THREE.MeshStandardMaterial({ color: 0xdde9f5, roughness: 1 });
  const shelter = new THREE.Group();
  const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 2.6), shelterMat);
  sw.position.y = 0.8; shelter.add(sw);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.4, 4), new THREE.MeshStandardMaterial({ color: 0xf6faff, roughness: 1 }));
  roof.position.y = 2.2; roof.rotation.y = Math.PI / 4; shelter.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), new THREE.MeshStandardMaterial({ color: 0x2b1d12 }));
  door.position.set(0, 0.65, 1.32); shelter.add(door);
  shelter.position.set(-2.5, 0, -1.5);
  scene.add(shelter);

  // Campfire: batu + kayu + api kerucut + asap
  const fire = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 1 });
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), stoneMat);
    const a = (i / 6) * Math.PI * 2;
    st.position.set(Math.cos(a) * 0.55, 0.1, Math.sin(a) * 0.55);
    fire.add(st);
  }
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa02e, transparent: true, opacity: 0.95 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 8), flameMat);
  flame.position.y = 0.7; fire.add(flame);
  const flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
  flameIn.position.y = 0.65; fire.add(flameIn);
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xbbbbbb, transparent: true, opacity: 0.35 });
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), smokeMat);
  smoke.position.y = 2.0; fire.add(smoke);
  fire.position.set(0.5, 0, 0.5);
  scene.add(fire);

  // Pemain: parka merah (kontras di salju) + topi bulu
  const player = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 4, 10), new THREE.MeshStandardMaterial({ color: 0xc23b2e, roughness: 0.8 }));
  body.position.y = 1.0; player.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe8b98a, roughness: 0.8 }));
  head.position.y = 1.95; player.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 1 }));
  hat.position.y = 2.0; player.add(hat);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.25), new THREE.MeshStandardMaterial({ color: 0x7a5230 }));
  pack.position.set(0, 1.05, -0.45); player.add(pack);
  scene.add(player);

  // Serigala putih: badan + kepala + telinga + ekor
  function makeWolf() {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0xe8eef2, roughness: 1 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 0.42), m);
    b.position.y = 0.55; g.add(b);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.36), m);
    h.position.set(0.7, 0.72, 0); g.add(h);
    const sn = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: 0x9aa5ad }));
    sn.position.set(0.95, 0.66, 0); g.add(sn);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), m);
      ear.position.set(0.62, 0.98, s * 0.12); g.add(ear);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), m);
      leg.position.set(0.4, 0.25, s * 0.14); g.add(leg);
      const leg2 = leg.clone(); leg2.position.x = -0.4; g.add(leg2);
    }
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.6, 6), m);
    tail.rotation.z = Math.PI / 3; tail.position.set(-0.75, 0.6, 0); g.add(tail);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
      eye.position.set(0.9, 0.78, s * 0.1); g.add(eye);
    }
    return g;
  }
  const wolfMeshes = [];
  for (let i = 0; i < 4; i++) { const wm = makeWolf(); scene.add(wm); wolfMeshes.push(wm); }

  // Partikel salju
  const snowCount = 700;
  const snowGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 1] = Math.random() * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.9 }));
  scene.add(snowPts);

  // Jejak kaki
  const fpMat = new THREE.MeshStandardMaterial({ color: 0xc9d8e8, roughness: 1 });
  const fpGroup = new THREE.Group();
  scene.add(fpGroup);

  let built = false;
  function buildStatic(w) {
    if (built) return; built = true;
    for (const p of w.pines) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 6), trunkMat);
      trunk.position.y = 0.45; g.add(trunk);
      for (let k = 0; k < 3; k++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 - k * 0.28, 1.3, 8), pineMat);
        cone.position.y = 1.1 + k * 0.85; g.add(cone);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9 - k * 0.22, 0.4, 8), snowCapMat);
        cap.position.y = 1.55 + k * 0.85; g.add(cap);
      }
      g.position.set(p.x, 0, p.z); g.scale.setScalar(p.s);
      pinesGroup.add(g);
    }
    for (const l of w.logs) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.1, 8), logMat);
      m.rotation.z = Math.PI / 2; m.rotation.y = 0.4;
      m.position.set(l.x, 0.18, l.z);
      logsGroup.add(m);
    }
    for (const h of w.holes) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), holeMat);
      m.rotation.x = -Math.PI / 2; m.position.set(h.x, 0.02, h.z);
      holesGroup.add(m);
    }
  }

  return {
    render(w, t) {
      buildStatic(w);
      const dl = daylight(w);
      const night = isNight(w);
      scene.background.setHex(night ? 0x0a1626 : 0x9fc4e0);
      scene.fog.color.setHex(night ? 0x0a1626 : 0x9fc4e0);
      hemi.intensity = night ? 0.25 : 1.1;
      sun.intensity = dl * 1.6;
      sun.color.setHex(night ? 0x8fb4ff : 0xfff2cc);
      auroraMat.opacity = 0.12 + w.aurora * 0.35;
      aurora.position.x = Math.sin(t * 0.1) * 3;
      fireLight.intensity = w.fire.lit ? (night ? 26 : 10) : 0;
      flame.scale.y = w.fire.lit ? 1 + Math.sin(t * 9) * 0.12 : 0.01;
      flameIn.scale.y = flame.scale.y;
      smoke.position.y = 2.0 + Math.sin(t * 1.4) * 0.25;
      smoke.material.opacity = 0.2 + Math.sin(t * 0.8) * 0.08;
      snowPts.visible = true;
      snowPts.material.opacity = 0.35 + w.blizzard * 0.6;
      const p = snowGeo.attributes.position;
      for (let i = 0; i < snowCount; i++) {
        let y = p.getY(i) - 0.03 - w.blizzard * 0.12;
        if (y < 0) y = 14;
        p.setY(i, y);
        p.setX(i, p.getX(i) + Math.sin(t + i) * 0.004 + w.blizzard * 0.05);
      }
      p.needsUpdate = true;
      player.position.set(w.player.x, 0, w.player.z);
      player.rotation.y = w.player.face;
      player.position.y = Math.sin(t * 6) * 0.03;
      shelter.position.set(w.shelter.x, 0, w.shelter.z);
      shelter.visible = w.shelter.built;
      fire.visible = true;
      w.wolves.forEach((wolf, i) => {
        const m = wolfMeshes[i];
        m.position.set(wolf.x, 0, wolf.z);
        m.rotation.y = Math.atan2(w.player.x - wolf.x, w.player.z - wolf.z);
        m.position.y = wolf.state === 'attack' ? Math.abs(Math.sin(t * 8)) * 0.15 : 0;
        m.scale.setScalar(wolf.flash > 0 ? 1.35 : 1.25);
      });
      fpGroup.clear();
      for (const f of w.footprints.slice(-24)) {
        const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), fpMat);
        m.rotation.x = -Math.PI / 2; m.position.set(f.x, 0.015, f.z);
        fpGroup.add(m);
      }
      // Kamera: ikuti pemain, lihat bahaya (serigala terdekat) di frame
      const cx = w.player.x * 0.55, cz = w.player.z * 0.55 + 4;
      camera.position.set(cx, 9.5, cz + 9);
      camera.lookAt(w.player.x, 0.5, w.player.z - 2);
      renderer.render(scene, camera);
    },
  };
}
