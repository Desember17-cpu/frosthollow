// DUSKPINE — world generation: pine forest, resin trunks, blackberry
// bushes, flint stones, the black bear, and (variant B) a river cliff.
import { Rng } from './rng.js';
import { WORLD_W, WORLD_H } from './state.js';

export function buildWorld(variant) {
  const rng = new Rng('duskpine-forest-2026');
  const nodes = [];
  // Dense tall pines. Some carry amber resin veins (gatherable).
  for (let i = 0; i < 210; i++) {
    const x = rng.range(40, WORLD_W - 40);
    const y = rng.range(40, WORLD_H - 40);
    if (Math.hypot(x - WORLD_W / 2, y - WORLD_H / 2) < 280) continue;
    if (variant === 'B' && x > WORLD_W - 360) continue; // river takes the east
    nodes.push({ kind: 'pine', x, y, hp: 3, resin: rng.chance(0.34), r: 26, sway: rng.range(0, 6.28) });
  }
  for (let i = 0; i < 26; i++) {
    nodes.push({ kind: 'bush', x: rng.range(50, WORLD_W - 50), y: rng.range(50, WORLD_H - 50), hp: 2, r: 20, berries: rng.int(2, 4) });
  }
  for (let i = 0; i < 30; i++) {
    nodes.push({ kind: 'flint', x: rng.range(50, WORLD_W - 50), y: rng.range(50, WORLD_H - 50), hp: 1, r: 12 });
  }
  for (let i = 0; i < 14; i++) {
    nodes.push({ kind: 'stump', x: rng.range(50, WORLD_W - 50), y: rng.range(50, WORLD_H - 50), hp: 99, r: 14 });
  }
  const bears = [];
  for (let i = 0; i < 3; i++) {
    bears.push({
      x: rng.range(150, WORLD_W - 150), y: rng.range(150, WORLD_H - 150),
      r: 26, mode: 'lurk', dir: 1, hp: 6, attackT: 0, snortT: rng.range(2, 6),
    });
  }
  // Deterministic decorative fireflies / falling needles anchors.
  const motes = [];
  for (let i = 0; i < 90; i++) {
    motes.push({ x: rng.range(0, WORLD_W), y: rng.range(0, WORLD_H), ph: rng.range(0, 6.28), sp: rng.range(0.2, 0.7) });
  }
  return { nodes, bears, motes, variant };
}

export function nearestNode(world, x, y, maxDist) {
  let best = null, bd = maxDist;
  for (const n of world.nodes) {
    if (n.hp <= 0) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
