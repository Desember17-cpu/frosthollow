// frosthollow — state.js
// Satu-satunya sumber kebenaran state gim. Deterministik: RNG seed tetap,
// tidak ada Date.now / Math.random di jalur tampilan.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SEED = 20261201;

export function newWorld() {
  const rnd = mulberry32(SEED);
  const pines = [];
  for (let i = 0; i < 46; i++) {
    const ang = rnd() * Math.PI * 2;
    const r = 9 + rnd() * 26;
    pines.push({ x: Math.cos(ang) * r, z: Math.sin(ang) * r, h: 2.2 + rnd() * 2.4, s: 0.8 + rnd() * 0.7 });
  }
  const logs = [];
  for (let i = 0; i < 8; i++) logs.push({ x: -8 + rnd() * 16, z: -6 + rnd() * 14, taken: false });
  const holes = [];
  for (let i = 0; i < 4; i++) holes.push({ x: -10 + rnd() * 20, z: 4 + rnd() * 10, fish: 3 });
  const wolves = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.4;
    wolves.push({ x: Math.cos(ang) * 15, z: Math.sin(ang) * 15, hp: 3, state: 'stalk', flash: 0 });
  }
  return {
    day: 1, time: 0.32, // 0..1, 0.32 = siang terang
    player: { x: 0, z: 3, vx: 0, vz: 0, face: 0, hp: 82, hunger: 74, warmth: 68 },
    inv: { logs: 4, fish: 3, fur: 1, stone: 2 },
    shelter: { built: true, x: -2.5, z: -1.5, hp: 100 },
    fire: { lit: true, fuel: 78, x: 0.5, z: 0.5 },
    pines, logs, holes, wolves,
    footprints: [],
    msg: 'Kumpulkan pine log — craft snow-shelter sebelum malam.',
    craftOpen: false, craftSel: 0, hitFlash: 0, collected: 0,
    blizzard: 0, aurora: 0.25, sacrificed: 0,
  };
}

// Staged states deterministik untuk screenshot (?scene=...).
export function stageScene(w, scene) {
  if (scene === 'cover') {
    w.time = 0.30; w.aurora = 0.2; w.blizzard = 0;
    w.player.x = 1.2; w.player.z = 4.2; w.player.hp = 82; w.player.hunger = 74; w.player.warmth = 68;
    w.inv = { logs: 4, fish: 3, fur: 1, stone: 2 };
    w.shelter.built = true; w.fire.lit = true; w.fire.fuel = 78;
    w.logs[0].x = 3.4; w.logs[0].z = 5.6; w.logs[0].taken = false;
    w.wolves[0].x = 6.5; w.wolves[0].z = 0.2; w.wolves[0].state = 'stalk';
    w.wolves[1].x = -5.5; w.wolves[1].z = 1.0; w.wolves[1].state = 'stalk';
    w.msg = 'Pine log di depan — tekan E untuk mengumpulkan.';
    w.footprints = [{ x: 0.4, z: 2.2 }, { x: 0.8, z: 3.0 }, { x: 1.0, z: 3.8 }];
  } else if (scene === 'night') {
    w.time = 0.92; w.aurora = 1; w.blizzard = 0.25;
    w.player.x = 0.8; w.player.z = 2.0; w.player.hp = 64; w.player.hunger = 52; w.player.warmth = 41;
    w.inv = { logs: 6, fish: 2, fur: 2, stone: 2 };
    w.shelter.built = true; w.fire.lit = true; w.fire.fuel = 55;
    w.wolves[0].x = 5.5; w.wolves[0].z = -1.5; w.wolves[0].state = 'hunt';
    w.wolves[1].x = -5; w.wolves[1].z = -3; w.wolves[1].state = 'hunt';
    w.wolves[2].x = 7; w.wolves[2].z = 4; w.wolves[2].state = 'hunt';
    w.msg = 'MALAM — serigala mendekat! Tetap dekat api unggun.';
  } else if (scene === 'craft') {
    w.time = 0.55; w.aurora = 0.35; w.blizzard = 0;
    w.craftOpen = true; w.craftSel = 1;
    w.player.x = -1.2; w.player.z = 0.8; w.player.hp = 88; w.player.hunger = 66; w.player.warmth = 72;
    w.inv = { logs: 7, fish: 4, fur: 2, stone: 3 };
    w.shelter.built = true; w.fire.lit = true; w.fire.fuel = 82;
    w.msg = 'Craft: Snow-Shelter (5 log) — Fur Cloak (2 fur + 2 log).';
  } else if (scene === 'threat') {
    w.time = 0.97; w.aurora = 0.9; w.blizzard = 0.85; w.hitFlash = 1;
    w.player.x = 0.5; w.player.z = 1.5; w.player.hp = 47; w.player.hunger = 38; w.player.warmth = 29;
    w.inv = { logs: 2, fish: 1, fur: 1, stone: 1 };
    w.shelter.built = true; w.fire.lit = true; w.fire.fuel = 22;
    w.wolves[0].x = 2.2; w.wolves[0].z = 0.2; w.wolves[0].state = 'attack'; w.wolves[0].flash = 1;
    w.wolves[1].x = -2.5; w.wolves[1].z = -0.5; w.wolves[1].state = 'attack';
    w.wolves[2].x = 3.5; w.wolves[2].z = 3.5; w.wolves[2].state = 'hunt';
    w.msg = 'BLIZZARD! Serigala menyerang — api hampir padam!';
  }
  return w;
}

export function isNight(w) { return w.time > 0.62 || w.time < 0.08; }
export function daylight(w) {
  // 1 = siang penuh, 0 = malam penuh
  if (w.time >= 0.08 && w.time <= 0.55) return 1;
  if (w.time > 0.55 && w.time < 0.68) return 1 - (w.time - 0.55) / 0.13;
  if (w.time >= 0.68 || w.time < 0.02) return 0;
  return (w.time - 0.02) / 0.06;
}

export const RECIPES = [
  { id: 'shelter', name: 'Snow-Shelter', cost: { logs: 5 }, desc: '+Warmth di malam hari' },
  { id: 'cloak', name: 'Fur Cloak', cost: { fur: 2, logs: 2 }, desc: '+Warmth, tahan blizzard' },
  { id: 'fire', name: 'Campfire', cost: { logs: 3, fish: 1 }, desc: 'Api: cahaya + usir serigala' },
  { id: 'eat', name: 'Eat Icefish', cost: { fish: 1 }, desc: '+25 Hunger (korbankan bahan bakar)' },
];

export function canCraft(w, r) {
  return Object.entries(r.cost).every(([k, v]) => (w.inv[k] || 0) >= v);
}
export function applyCraft(w, r) {
  if (!canCraft(w, r)) return false;
  for (const [k, v] of Object.entries(r.cost)) w.inv[k] -= v;
  if (r.id === 'shelter') { w.shelter.built = true; w.shelter.hp = 100; }
  if (r.id === 'cloak') { w.player.warmth = Math.min(100, w.player.warmth + 30); }
  if (r.id === 'fire') { w.fire.lit = true; w.fire.fuel = 100; w.sacrificed += 1; }
  if (r.id === 'eat') { w.player.hunger = Math.min(100, w.player.hunger + 25); }
  return true;
}

// Satu tick simulasi (dt detik). Dipanggil fixed-step 60 Hz.
export function tick(w, input, dt) {
  const speed = 5.2;
  let mx = 0, mz = 0;
  if (input.up) mz -= 1;
  if (input.down) mz += 1;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;
  const len = Math.hypot(mx, mz) || 1;
  w.player.x += (mx / len) * speed * dt * (mx || mz ? 1 : 0);
  w.player.z += (mz / len) * speed * dt * (mx || mz ? 1 : 0);
  w.player.x = Math.max(-16, Math.min(16, w.player.x));
  w.player.z = Math.max(-14, Math.min(14, w.player.z));
  if (mx || mz) w.player.face = Math.atan2(mx, mz);
  w.time = (w.time + dt / 240) % 1; // 1 hari = 240 dtk
  if (w.time > 0.98) { w.day += 1; w.time = 0.02; }
  const night = isNight(w);
  w.player.hunger = Math.max(0, w.player.hunger - dt * 0.25);
  w.player.warmth = Math.max(0, w.player.warmth - dt * (night ? 1.1 : 0.25) + (w.fire.lit && Math.hypot(w.player.x - w.fire.x, w.player.z - w.fire.z) < 4 ? dt * 2.2 : 0));
  if (w.fire.lit) w.fire.fuel = Math.max(0, w.fire.fuel - dt * 0.5);
  if (w.fire.fuel <= 0) w.fire.lit = false;
  if (w.player.hunger <= 0 || w.player.warmth <= 0) w.player.hp = Math.max(0, w.player.hp - dt * 2);
  w.aurora = night ? Math.min(1, w.aurora + dt * 0.05) : Math.max(0.2, w.aurora - dt * 0.05);
  // Serigala: siang menjauh, malam mendekat; api menyala mengusir.
  for (const wolf of w.wolves) {
    const dx = w.player.x - wolf.x, dz = w.player.z - wolf.z;
    const d = Math.hypot(dx, dz) || 1;
    const nearFire = Math.hypot(wolf.x - w.fire.x, wolf.z - w.fire.z) < 4.5 && w.fire.lit;
    let sp = 0;
    if (night && !nearFire) { wolf.state = d < 2.2 ? 'attack' : 'hunt'; sp = wolf.state === 'attack' ? 3.4 : 2.2; }
    else { wolf.state = 'stalk'; sp = -1.2; }
    wolf.x += (dx / d) * sp * dt;
    wolf.z += (dz / d) * sp * dt;
    if (wolf.state === 'attack' && d < 1.6) { w.player.hp = Math.max(0, w.player.hp - dt * 8); w.hitFlash = 1; }
    wolf.flash = Math.max(0, wolf.flash - dt * 3);
  }
  w.hitFlash = Math.max(0, w.hitFlash - dt * 2);
  if (Math.hypot(w.player.x, w.player.z) < 30 && (mx || mz) && w.footprints.length < 60) {
    const last = w.footprints[w.footprints.length - 1];
    if (!last || Math.hypot(w.player.x - last.x, w.player.z - last.z) > 0.9)
      w.footprints.push({ x: w.player.x, z: w.player.z });
  }
}
