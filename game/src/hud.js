// DUSKPINE — HUD: vitals bars, inventory, dusk clock, craft menu, log.
import { RECIPES, canAfford, costText, GOAL_DUSKS, CYCLE_SECONDS, DUSK_FRACTION } from './state.js';

function bar(ctx, x, y, w, frac, color, label, value) {
  ctx.fillStyle = 'rgba(8,10,6,0.72)';
  ctx.fillRect(x - 2, y - 2, w + 4, 20);
  ctx.fillStyle = '#232323';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 16);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${Math.round(value)}`, x + 5, y + 12);
}

export function drawHud(ctx, state, W, H) {
  const p = state.player;
  // Title + dusk clock (top center).
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,10,6,0.6)';
  ctx.fillRect(W / 2 - 190, 8, 380, 46);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('D U S K P I N E', W / 2, 29);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '13px system-ui, sans-serif';
  const remain = Math.max(0, CYCLE_SECONDS - state.time);
  ctx.fillText(`Dusk ${state.dusk} of ${GOAL_DUSKS} · ${state.phase === 'dusk' ? 'DUSK — gather!' : 'NIGHT — bear hunts!'} · ${Math.ceil(remain)}s`, W / 2, 47);
  // Phase progress strip.
  ctx.fillStyle = '#232323'; ctx.fillRect(W / 2 - 180, 56, 360, 5);
  ctx.fillStyle = '#ff8a2a'; ctx.fillRect(W / 2 - 180, 56, 360 * DUSK_FRACTION, 5);
  ctx.fillStyle = '#7fb2ff'; ctx.fillRect(W / 2 - 180 + 360 * (state.time / CYCLE_SECONDS), 55, 3, 7);

  // Vitals (top left).
  bar(ctx, 16, 14, 190, p.health / 100, p.health < 30 ? '#d43a26' : '#c23c2a', 'HEALTH', p.health);
  bar(ctx, 16, 40, 190, p.hunger / 100, '#d9a441', 'HUNGER', p.hunger);
  bar(ctx, 16, 66, 190, p.warmth / 100, p.cold ? '#7fb2ff' : '#e2713a', 'WARMTH', p.warmth);

  // Inventory (bottom left).
  const inv = state.inv;
  ctx.fillStyle = 'rgba(8,10,6,0.72)';
  ctx.fillRect(12, H - 118, 252, 106);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, H - 94);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`Pine logs: ${inv.log}    Resin: ${inv.resin}`, 24, H - 70);
  ctx.fillText(`Blackberries: ${inv.berry}   Flint: ${inv.flint}`, 24, H - 48);
  ctx.fillText(`Smoked food: ${inv.smoked}   ${p.hasAxe ? '· Stone Axe' : ''}${p.hasTorch ? ' · Resin Torch' : ''}`, 24, H - 26);

  // Controls (bottom right).
  ctx.fillStyle = 'rgba(8,10,6,0.6)';
  ctx.fillRect(W - 300, H - 84, 288, 72);
  ctx.fillStyle = '#cfc4a8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD move · E gather · C craft · F eat berry', W - 288, H - 60);
  ctx.fillText('Logs: cabin walls OR campfire fuel — choose!', W - 288, H - 40);
  ctx.fillText('Night: stay near fire, cabin or torch light.', W - 288, H - 22);

  // Message + event log (top right).
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe1a8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  if (state.messageT > 0) ctx.fillText(state.message, W - 16, 26);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(243,233,210,0.85)';
  state.log.slice(-4).forEach((line, i) => ctx.fillText(line, W - 16, 52 + i * 16));

  if (state.craftOpen) drawCraft(ctx, state, W, H);
  if (state.over) {
    ctx.fillStyle = 'rgba(4,4,8,0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = state.won ? '#ffd23d' : '#ff5a3c';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(state.won ? 'YOU OUTLASTED THE DUSK' : 'THE PINE DARK TOOK YOU', W / 2, H / 2 - 16);
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(state.won ? `Survived ${GOAL_DUSKS} endless dusks among the pines.` : `You fell on dusk ${state.dusk}. Press R to try again.`, W / 2, H / 2 + 24);
  }
}

export function craftRows(state) {
  return RECIPES.map((r) => ({ recipe: r, afford: canAfford(state.inv, r) }));
}

function drawCraft(ctx, state, W, H) {
  const pw = 460, ph = 356, x = W / 2 - pw / 2, y = H / 2 - ph / 2;
  ctx.fillStyle = 'rgba(10,12,6,0.92)';
  ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, pw, ph);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('CRAFT — DUSKPINE WORKBENCH', W / 2, y + 34);
  ctx.textAlign = 'left';
  craftRows(state).forEach((row, i) => {
    const ry = y + 58 + i * 44;
    ctx.fillStyle = row.afford ? 'rgba(255,179,71,0.14)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x + 14, ry - 20, pw - 28, 38);
    ctx.fillStyle = row.afford ? '#ffd98a' : '#8d8574';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${row.recipe.name}`, x + 26, ry - 2);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = row.afford ? '#f3e9d2' : '#77705f';
    ctx.fillText(`${costText(row.recipe)} — ${row.recipe.desc}`, x + 26, ry + 14);
  });
  ctx.fillStyle = '#cfc4a8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press 1-6 to build · C to close. Buildings appear at your feet.', W / 2, y + ph - 14);
}
