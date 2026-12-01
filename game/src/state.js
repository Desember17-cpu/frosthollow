// DUSKPINE — game state, inventory, crafting recipes, day/night clock.
// Pure data + rules; no DOM here so the simulation stays deterministic.

export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const CYCLE_SECONDS = 110;      // one full endless dusk
export const DUSK_FRACTION = 0.55;     // first 55% is bright dusk, rest is night
export const GOAL_DUSKS = 6;           // survive 6 endless dusks to win

export const RECIPES = [
  { id: 'axe',      name: 'Stone Axe',    cost: { log: 1, flint: 1 },        desc: 'Chop pines 2x faster' },
  { id: 'torch',    name: 'Resin Torch',  cost: { log: 1, resin: 2 },        desc: 'Carried light, bears hate it' },
  { id: 'campfire', name: 'Campfire',     cost: { log: 2, flint: 1 },        desc: 'Warmth zone, burns log fuel' },
  { id: 'fence',    name: 'Bear Fence',   cost: { log: 3 },                  desc: 'Spiked logs block the bear' },
  { id: 'cabin',    name: 'Log Cabin',    cost: { log: 8, resin: 2 },        desc: 'Safe warm shelter all night' },
  { id: 'smokehouse', name: 'Smokehouse', cost: { log: 4, resin: 3 },        desc: 'Smoke berries into lasting food' },
];

export function newState() {
  return {
    tick: 0,
    time: 0,               // seconds inside the current cycle
    dusk: 1,               // which endless dusk we are on
    phase: 'dusk',         // 'dusk' | 'night'
    over: false,
    won: false,
    message: 'The dusk never ends. Gather before true dark.',
    messageT: 0,
    player: {
      x: WORLD_W / 2, y: WORLD_H / 2, r: 16, dir: 1, moving: false,
      health: 100, hunger: 82, warmth: 100,
      hasAxe: false, hasTorch: false, swing: 0, hurtT: 0, cold: false,
    },
    inv: { log: 0, resin: 0, berry: 6, flint: 0, smoked: 0 },
    structures: [],        // {kind:'cabin'|'fence'|'campfire'|'smokehouse', x,y, fuel}
    gatherTarget: null,    // resource node currently being gathered
    gatherT: 0,
    craftOpen: false,
    kills: 0,
    log: [],               // event log lines for HUD
  };
}

export function phaseAt(time) {
  return time / CYCLE_SECONDS < DUSK_FRACTION ? 'dusk' : 'night';
}

export function canAfford(inv, recipe) {
  return Object.entries(recipe.cost).every(([k, v]) => (inv[k] || 0) >= v);
}

export function payCost(inv, recipe) {
  for (const [k, v] of Object.entries(recipe.cost)) inv[k] -= v;
}

export function costText(recipe) {
  return Object.entries(recipe.cost).map(([k, v]) => `${v} ${k}`).join(' + ');
}
