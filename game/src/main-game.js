// frosthollow — main-game.js — boot, fixed-step 60 Hz, interaksi, scene staged.
import { newWorld, stageScene, tick, RECIPES, applyCraft, canCraft } from './state.js';
import { bindInput } from './input.js';
import { buildHud, updateHud } from './hud.js';
import { createTundraRenderer } from './render3d-tundra.js';
import { createCaveRenderer } from './render3d-cave.js';
import { createTopRenderer } from './render2d-top.js';
import { createSideRenderer } from './render2d-side.js';

const params = new URLSearchParams(location.search);
const mode = params.get('mode') || '3da'; // 3da | 3db | 2da | 2db
const sceneName = params.get('scene') || '';
const world = newWorld();
if (sceneName) stageScene(world, sceneName);
const input = bindInput();
buildHud(world);

const canvas = document.getElementById('game');
let renderer;
if (mode === '3db') renderer = createCaveRenderer(canvas);
else if (mode === '2da') renderer = createTopRenderer(canvas);
else if (mode === '2db') renderer = createSideRenderer(canvas);
else renderer = createTundraRenderer(canvas);

function nearestLog() {
  let best = null, bd = 1e9;
  for (const l of world.logs) {
    if (l.taken) continue;
    const d = Math.hypot(world.player.x - l.x, world.player.z - l.z);
    if (d < bd) { bd = d; best = l; }
  }
  return bd < 1.6 ? best : null;
}
function nearestHole() {
  let best = null, bd = 1e9;
  for (const h of world.holes) {
    const d = Math.hypot(world.player.x - h.x, world.player.z - h.z);
    if (d < bd) { bd = d; best = h; }
  }
  return bd < 1.8 ? best : null;
}

window.__fh = {
  onKey(k) {
    if (k === 'e') {
      const log = nearestLog();
      if (log) {
        log.taken = true; world.inv.logs += 1; world.collected += 1;
        world.msg = 'Pine log +1 — total ' + world.inv.logs + ' log.';
        return;
      }
      const hole = nearestHole();
      if (hole && hole.fish > 0) {
        hole.fish -= 1; world.inv.fish += 1;
        world.msg = 'Icefish +1! Makan (C→4) atau bakar jadi bahan bakar api?';
        return;
      }
      world.msg = 'Tidak ada yang bisa dikumpulkan di sini.';
    }
    if (k === 'c') { world.craftOpen = !world.craftOpen; world.craftSel = 0; }
    if (k === 'f') {
      if (world.fire.lit) { world.msg = 'Api sudah menyala — fuel ' + Math.round(world.fire.fuel) + '%.'; }
      else if (world.inv.fish >= 1 && world.inv.logs >= 1) {
        world.inv.fish -= 1; world.inv.logs -= 1; world.fire.lit = true; world.fire.fuel = 100; world.sacrificed += 1;
        world.msg = 'Api menyala! 1 ikan dikorbankan jadi bahan bakar.';
      } else world.msg = 'Butuh 1 log + 1 ikan untuk menyalakan api.';
    }
    if (['1', '2', '3', '4'].includes(k) && world.craftOpen) {
      const idx = Number(k) - 1;
      world.craftSel = idx;
      const r = RECIPES[idx];
      if (r && applyCraft(world, r)) world.msg = r.name + ' berhasil! ' + r.desc;
      else if (r) world.msg = 'Bahan kurang untuk ' + r.name + '.';
    }
    if (k === 'arrowup' || k === 'arrowdown') {
      if (world.craftOpen) {
        world.craftSel = (world.craftSel + (k === 'arrowdown' ? 1 : RECIPES.length - 1)) % RECIPES.length;
      }
    }
    if (k === 'enter' && world.craftOpen) {
      const r = RECIPES[world.craftSel];
      if (r && applyCraft(world, r)) world.msg = r.name + ' berhasil! ' + r.desc;
    }
  },
};

let last = performance.now();
let acc = 0;
let elapsed = 0;
function frame(now) {
  const dtMs = Math.min(100, now - last);
  last = now;
  acc += dtMs / 1000;
  const step = 1 / 60;
  let n = 0;
  while (acc >= step && n < 5) { tick(world, input, step); acc -= step; n += 1; elapsed += step; }
  if (n === 5) acc = 0;
  try { renderer.render(world, elapsed); } catch (err) {
    document.getElementById('err').textContent = 'render: ' + err.message;
  }
  updateHud(world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
