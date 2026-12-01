// DUSKPINE — entry: fixed-timestep 60 Hz simulation, bear AI, gathering,
// crafting, warmth/hunger survival, and deterministic screenshot scenes.
import { newState, phaseAt, RECIPES, canAfford, payCost, CYCLE_SECONDS, GOAL_DUSKS, WORLD_W, WORLD_H } from './state.js';
import { buildWorld, nearestNode } from './world.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const variant = params.get('variant') || 'B'; // duel winner: river-cliff forest

const sfx = new Sfx();
const input = new Input(canvas);
let state = newState();
let world = buildWorld(variant);

function say(msg) { state.message = msg; state.messageT = 4; }
function log(line) { state.log.push(line); if (state.log.length > 6) state.log.shift(); }

function nearWarmth() {
  const p = state.player;
  if (p.hasTorch) return true;
  for (const s of state.structures) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (s.kind === 'campfire' && s.fuel > 0 && d < 200) return true;
    if (s.kind === 'cabin' && d < 130) return true;
  }
  return false;
}

function fenceBetween(bear) {
  const p = state.player;
  for (const s of state.structures) {
    if (s.kind !== 'fence') continue;
    const dBear = Math.hypot(s.x - bear.x, s.y - bear.y);
    const dP = Math.hypot(s.x - p.x, s.y - p.y);
    if (dBear < 90 && dP < 130) return true;
  }
  return false;
}

function craft(id) {
  const r = RECIPES.find((x) => x.id === id);
  if (!r || !canAfford(state.inv, r)) { say('Not enough materials.'); return; }
  const p = state.player;
  payCost(state.inv, r);
  sfx.craft();
  if (id === 'axe') { p.hasAxe = true; log('Crafted Stone Axe — chopping is faster.'); }
  else if (id === 'torch') { p.hasTorch = true; log('Crafted Resin Torch — light + bear ward.'); }
  else if (id === 'campfire') { state.structures.push({ kind: 'campfire', x: p.x + 44, y: p.y + 10, fuel: 60 }); log('Campfire lit. Feed it logs to keep the cold out.'); }
  else if (id === 'fence') { state.structures.push({ kind: 'fence', x: p.x + p.dir * 56, y: p.y, fuel: 0 }); log('Bear Fence raised — spiked pine logs.'); }
  else if (id === 'cabin') { state.structures.push({ kind: 'cabin', x: p.x, y: p.y - 70, fuel: 0 }); log('Log Cabin built — a warm roof against the night.'); }
  else if (id === 'smokehouse') { state.structures.push({ kind: 'smokehouse', x: p.x - 60, y: p.y + 16, fuel: 0 }); log('Smokehouse built — berries smoke into lasting food.'); }
  say(`Built: ${r.name}`);
}

function gatherStep(dt) {
  const p = state.player;
  const node = nearestNode(world, p.x, p.y, 58);
  state.gatherTarget = node;
  if (!node || !input.keys.has('e')) { state.gatherT = 0; return; }
  const need = node.kind === 'pine' ? (p.hasAxe ? 0.55 : 1.1) : 0.7;
  state.gatherT += dt;
  p.swing = 0.2;
  if (state.gatherT >= need) {
    state.gatherT = 0;
    node.hp -= 1;
    if (node.kind === 'pine') {
      state.inv.log += 1; sfx.chop();
      if (node.resin) { state.inv.resin += 1; log('+1 pine log, +1 resin'); }
      else log('+1 pine log');
      if (node.hp <= 0) { sfx.crack(); log('A pine crashes down in the dusk.'); }
    } else if (node.kind === 'bush') {
      state.inv.berry += 2; sfx.pick(); log('+2 blackberries');
      node.berries = Math.max(0, node.berries - 2);
      if (node.hp <= 0) log('Bush picked bare.');
    } else if (node.kind === 'flint') {
      state.inv.flint += 1; sfx.pick(); log('+1 flint');
    }
  }
}

function updateBear(b, dt) {
  const p = state.player;
  const d = Math.hypot(p.x - b.x, p.y - b.y);
  b.snortT -= dt;
  if (b.snortT <= 0) { b.snortT = 4 + (b.x % 3); if (d < 420) sfx.snort(); }
  if (state.phase === 'night') {
    const warded = p.hasTorch || nearWarmth() || fenceBetween(b);
    b.mode = warded ? 'stalk' : 'hunt';
  } else {
    b.mode = d < 300 ? 'stalk' : 'lurk';
  }
  let speed = 0;
  if (b.mode === 'hunt') speed = 118;
  else if (b.mode === 'stalk') speed = d > 190 ? 46 : -30;
  else speed = 16;
  if (d > 1) {
    b.dir = p.x >= b.x ? 1 : -1;
    b.x += ((p.x - b.x) / d) * speed * dt;
    b.y += ((p.y - b.y) / d) * speed * dt;
  }
  b.attackT -= dt;
  if (b.mode === 'hunt' && d < 52 && b.attackT <= 0) {
    b.attackT = 1.1;
    p.health -= 14;
    p.hurtT = 0.9;
    sfx.hurt(); sfx.snort();
    log('The black bear mauls you! Fight back with firelight!');
    p.x += (p.x - b.x) * 0.12; p.y += (p.y - b.y) * 0.12;
  }
}

function update(dt) {
  const p = state.player;
  state.tick += 1;
  if (state.messageT > 0) state.messageT -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.swing > 0) p.swing -= dt;
  if (state.over) return;

  // Clock: endless dusk cycle.
  state.time += dt;
  if (state.time >= CYCLE_SECONDS) {
    state.time -= CYCLE_SECONDS;
    state.dusk += 1;
    if (state.dusk > GOAL_DUSKS) { state.won = true; state.over = true; }
    else { log(`Dusk ${state.dusk} — the light returns, barely.`); sfx.bird(); }
    // Smokehouse converts berries slowly each new dusk.
    if (state.structures.some((s) => s.kind === 'smokehouse') && state.inv.berry >= 3) {
      state.inv.berry -= 3; state.inv.smoked += 2; log('Smokehouse: 3 berries -> 2 smoked food.');
    }
  }
  state.phase = phaseAt(state.time);

  // Movement.
  const ax = input.axis();
  p.moving = ax.x !== 0 || ax.y !== 0;
  if (p.moving) {
    const len = Math.hypot(ax.x, ax.y);
    const sp = 168;
    p.x = Math.max(24, Math.min(WORLD_W - 24, p.x + (ax.x / len) * sp * dt));
    p.y = Math.max(24, Math.min(WORLD_H - 24, p.y + (ax.y / len) * sp * dt));
    if (ax.x !== 0) p.dir = ax.x > 0 ? 1 : -1;
  }

  gatherStep(dt);

  // Crafting keys.
  if (input.wasPressed('c')) state.craftOpen = !state.craftOpen;
  if (state.craftOpen) {
    for (let i = 0; i < RECIPES.length; i++) {
      if (input.wasPressed(String(i + 1))) craft(RECIPES[i].id);
    }
  }
  // Eat: berries quick, smoked food better.
  if (input.wasPressed('f')) {
    if (state.inv.smoked > 0) { state.inv.smoked -= 1; p.hunger = Math.min(100, p.hunger + 42); sfx.pick(); log('Ate smoked food (+42 hunger).'); }
    else if (state.inv.berry > 0) { state.inv.berry -= 1; p.hunger = Math.min(100, p.hunger + 18); sfx.pick(); log('Ate blackberries (+18 hunger).'); }
  }
  // Feed the fire with a log (sacrifice: walls or warmth).
  if (input.wasPressed('g')) {
    const fire = state.structures.find((s) => s.kind === 'campfire' && Math.hypot(s.x - p.x, s.y - p.y) < 90);
    if (fire && state.inv.log > 0) { state.inv.log -= 1; fire.fuel = Math.min(120, fire.fuel + 45); sfx.fire(); log('Fed the campfire a pine log.'); }
  }

  // Campfires burn down.
  for (const s of state.structures) {
    if (s.kind === 'campfire' && s.fuel > 0) s.fuel -= dt;
  }

  // Survival pressures.
  p.hunger = Math.max(0, p.hunger - dt * 0.55);
  const warm = nearWarmth();
  if (state.phase === 'night' && !warm) {
    p.cold = true;
    p.warmth = Math.max(0, p.warmth - dt * 6.5);
  } else {
    p.cold = false;
    p.warmth = Math.min(100, p.warmth + dt * (state.phase === 'night' ? 5 : 2.5));
  }
  if (p.warmth <= 0) p.health -= dt * 4.2;
  if (p.hunger <= 0) p.health -= dt * 2.4;
  if (p.health <= 0) { p.health = 0; state.over = true; }

  for (const b of world.bears) updateBear(b, dt);
}

// ---- Deterministic screenshot scenes -------------------------------------
// Poster compositions: every mandatory survival element is BIG, central
// and labelled. Cover: cabin right third with lit windows, hero centre
// foreground, TWO black bears on open ground, campfire + bench + log
// pile + berry bush + resin pine all inside the hero clearing.
function setupScene(name) {
  const p = state.player;
  p.hasAxe = true;
  const bear = world.bears[0];
  const bear2 = world.bears[1];
  const bear3 = world.bears[2];
  bear3.x = 120; bear3.y = 120; // parked far off-camera
  // Keep the hero clearing open: push stray nodes away from the stage.
  const clearAround = (cx, cy, r) => {
    for (const n of world.nodes) {
      if (Math.hypot(n.x - cx, n.y - cy) < r) { n.x = 130 + (n.x % 240); n.y = 120 + (n.y % 200); }
    }
  };
  if (name === 'cover') {
    state.time = CYCLE_SECONDS * 0.3;
    p.health = 86; p.hunger = 63; p.warmth = 78;
    state.inv = { log: 7, resin: 5, berry: 9, flint: 3, smoked: 2 };
    state.structures.push({ kind: 'cabin', x: p.x + 235, y: p.y - 95, fuel: 0 });
    state.structures.push({ kind: 'campfire', x: p.x + 118, y: p.y + 58, fuel: 46 });
    state.structures.push({ kind: 'bench', x: p.x - 218, y: p.y + 96, fuel: 0 });
    state.structures.push({ kind: 'logpile', x: p.x - 96, y: p.y + 88, fuel: 0 });
    state.structures.push({ kind: 'fence', x: p.x + 268, y: p.y + 96, fuel: 0 });
    const bush = world.nodes.find((n) => n.kind === 'bush');
    bush.x = p.x + 54; bush.y = p.y + 34; bush.berries = 4;
    const resinPine = world.nodes.find((n) => n.kind === 'pine' && n.resin);
    resinPine.x = p.x - 268; resinPine.y = p.y - 215;
    state.gatherTarget = bush; state.gatherT = 0.6;
    // Bear 1 enters from the light shafts on the left; bear 2 crosses the
    // open lower-right ground. Both fully readable, neither behind a trunk.
    bear.x = p.x - 318; bear.y = p.y - 30; bear.mode = 'stalk'; bear.dir = 1; bear.hp = 5;
    bear2.x = p.x + 322; bear2.y = p.y + 196; bear2.mode = 'stalk'; bear2.dir = -1; bear2.hp = 6;
    clearAround(p.x, p.y, 235);
    clearAround(p.x + 235, p.y - 95, 175);
    clearAround(bear.x, bear.y, 175);
    clearAround(bear2.x, bear2.y, 165);
    clearAround(p.x - 218, p.y + 96, 115);
    clearAround(p.x - 96, p.y + 88, 100);
    clearAround(p.x + 118, p.y + 58, 95);
    // Re-place the staged nodes clearAround may have shoved away.
    bush.x = p.x + 54; bush.y = p.y + 34;
    resinPine.x = p.x - 268; resinPine.y = p.y - 215;
    log('A black bear watches from the open clearing…');
  } else if (name === 'night') {
    state.time = CYCLE_SECONDS * 0.78;
    p.health = 72; p.hunger = 48; p.warmth = 35;
    p.hasTorch = true;
    state.inv = { log: 4, resin: 6, berry: 5, flint: 2, smoked: 3 };
    state.structures.push({ kind: 'campfire', x: p.x + 84, y: p.y + 44, fuel: 42 });
    state.structures.push({ kind: 'cabin', x: p.x - 268, y: p.y - 84, fuel: 0 });
    state.structures.push({ kind: 'logpile', x: p.x - 108, y: p.y + 92, fuel: 0 });
    bear.x = p.x + 252; bear.y = p.y - 66; bear.mode = 'hunt'; bear.dir = -1; bear.hp = 5;
    bear2.x = p.x - 356; bear2.y = p.y + 150; bear2.mode = 'stalk'; bear2.dir = 1; bear2.hp = 6;
    clearAround(p.x, p.y, 200);
    clearAround(bear.x, bear.y, 165);
    clearAround(bear2.x, bear2.y, 150);
    clearAround(p.x - 268, p.y - 84, 160);
    log('Night. The bear hunts — stay in the firelight.');
  } else if (name === 'craft') {
    state.time = CYCLE_SECONDS * 0.42;
    p.health = 90; p.hunger = 70; p.warmth = 82;
    state.inv = { log: 9, resin: 7, berry: 6, flint: 4, smoked: 1 };
    state.craftOpen = true;
    state.structures.push({ kind: 'cabin', x: p.x - 360, y: p.y - 60, fuel: 0 });
    state.structures.push({ kind: 'bench', x: p.x + 370, y: p.y + 160, fuel: 0 });
    state.structures.push({ kind: 'smokehouse', x: p.x + 370, y: p.y - 130, fuel: 0 });
    state.structures.push({ kind: 'logpile', x: p.x - 390, y: p.y + 160, fuel: 0 });
    bear.x = p.x - 405; bear.y = p.y + 70; bear.mode = 'lurk'; bear.dir = 1; bear.hp = 6;
    bear2.x = p.x + 356; bear2.y = p.y + 16; bear2.mode = 'lurk'; bear2.dir = -1; bear2.hp = 6;
    clearAround(p.x, p.y, 175);
    clearAround(bear.x, bear.y, 150);
    clearAround(bear2.x, bear2.y, 150);
    clearAround(p.x - 360, p.y - 60, 155);
    clearAround(p.x + 370, p.y - 130, 120);
    clearAround(p.x + 370, p.y + 160, 120);
    clearAround(p.x - 390, p.y + 160, 110);
  } else if (name === 'threat') {
    state.time = CYCLE_SECONDS * 0.85;
    p.health = 34; p.hunger = 30; p.warmth = 12; p.cold = true; p.hurtT = 0.8;
    state.inv = { log: 2, resin: 3, berry: 4, flint: 1, smoked: 0 };
    bear.x = p.x + 128; bear.y = p.y + 10; bear.mode = 'hunt'; bear.dir = -1; bear.hp = 4;
    bear2.x = p.x - 330; bear2.y = p.y - 95; bear2.mode = 'stalk'; bear2.dir = 1; bear2.hp = 6;
    state.structures.push({ kind: 'campfire', x: p.x - 216, y: p.y + 96, fuel: 8 });
    state.structures.push({ kind: 'fence', x: p.x - 96, y: p.y + 128, fuel: 0 });
    clearAround(p.x, p.y, 175);
    clearAround(bear.x, bear.y, 160);
    clearAround(bear2.x, bear2.y, 150);
    clearAround(p.x - 216, p.y + 96, 155);
    clearAround(p.x - 96, p.y + 128, 120);
    log('MAULED! The fire is dying — run to the light!');
  }
  state.phase = phaseAt(state.time);
}

// ---- Boot + fixed-step loop ----------------------------------------------
if (scene) setupScene(scene);
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  while (acc >= STEP) {
    if (!scene) update(STEP);
    else { state.tick += 1; if (state.player.hurtT > 0 && scene !== 'threat') state.player.hurtT = 0; }
    acc -= STEP;
  }
  drawWorld(ctx, state, world, W, H);
  drawHud(ctx, state, W, H);
  input.endFrame();
}
requestAnimationFrame(frame);

window.addEventListener('keydown', (e) => {
  sfx.ensure();
  if (e.key.toLowerCase() === 'r' && state.over) {
    state = newState();
    world = buildWorld(variant);
  }
});
canvas.addEventListener('pointerdown', () => sfx.ensure());
