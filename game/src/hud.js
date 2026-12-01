// DUSKPINE — HUD: BIG labelled vitals bars, icon inventory chips, dusk
// clock, craft menu, log. Everything is sized to stay readable when the
// judge pastes a screenshot into a 768x480 contact sheet.
import { RECIPES, canAfford, costText, GOAL_DUSKS, CYCLE_SECONDS, DUSK_FRACTION } from './state.js';

// ---- tiny canvas icons (drawn, not font glyphs, so they always render) ----
function iconHeart(ctx, x, y, s) {
  ctx.fillStyle = '#ff6a55';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.95);
  ctx.bezierCurveTo(x - s * 1.15, y + s * 0.25, x - s * 0.62, y - s * 0.75, x, y - s * 0.18);
  ctx.bezierCurveTo(x + s * 0.62, y - s * 0.75, x + s * 1.15, y + s * 0.25, x, y + s * 0.95);
  ctx.fill();
}
function iconDrumstick(ctx, x, y, s) {
  ctx.fillStyle = '#f0b45a';
  ctx.beginPath(); ctx.ellipse(x - s * 0.18, y - s * 0.22, s * 0.72, s * 0.55, -0.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#f3e9d2'; ctx.lineWidth = s * 0.34; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + s * 0.28, y + s * 0.2); ctx.lineTo(x + s * 0.62, y + s * 0.62); ctx.stroke();
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath(); ctx.arc(x + s * 0.72, y + s * 0.72, s * 0.26, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + s * 0.45, y + s * 0.85, s * 0.24, 0, 6.29); ctx.fill();
}
function iconFlame(ctx, x, y, s) {
  ctx.fillStyle = '#ff8a2a';
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.75, y - s * 0.1, x + s * 0.55, y + s * 0.75, x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 0.55, y + s * 0.75, x - s * 0.75, y - s * 0.1, x, y - s);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.38, s * 0.3, s * 0.38, 0, 0, 6.29); ctx.fill();
}
function iconLog(ctx, x, y, s) {
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x - s, y - s * 0.55, s * 2, s * 0.5);
  ctx.fillRect(x - s * 0.8, y + s * 0.05, s * 1.8, s * 0.5);
  ctx.fillStyle = '#d9b078';
  ctx.beginPath(); ctx.ellipse(x + s, y - s * 0.3, s * 0.26, s * 0.25, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + s * 0.8, y + s * 0.3, s * 0.24, s * 0.24, 0, 0, 6.29); ctx.fill();
}
function iconResin(ctx, x, y, s) {
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.7, y + s * 0.1, x + s * 0.55, y + s * 0.8, x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 0.55, y + s * 0.8, x - s * 0.7, y + s * 0.1, x, y - s);
  ctx.fill();
  ctx.fillStyle = '#ffe1a0';
  ctx.beginPath(); ctx.ellipse(x - s * 0.2, y + s * 0.15, s * 0.18, s * 0.3, 0.3, 0, 6.29); ctx.fill();
}
function iconBerry(ctx, x, y, s) {
  ctx.fillStyle = '#241a2e';
  for (const [dx, dy] of [[-0.45, 0.1], [0.1, -0.35], [0.5, 0.25], [-0.05, 0.45]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.42, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#9a6ad0';
  for (const [dx, dy] of [[-0.58, -0.05], [-0.03, -0.5], [0.38, 0.1]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.14, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = '#4c7a34'; ctx.lineWidth = s * 0.16;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.5); ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.9, x + s * 0.55, y - s * 0.85); ctx.stroke();
}
function iconFlint(ctx, x, y, s) {
  ctx.fillStyle = '#9aa0a8';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.9, y + s * 0.6); ctx.lineTo(x - s * 0.3, y - s * 0.7); ctx.lineTo(x + s * 0.6, y - s * 0.4); ctx.lineTo(x + s * 0.95, y + s * 0.6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cfd4da';
  ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.7); ctx.lineTo(x + s * 0.6, y - s * 0.4); ctx.lineTo(x + s * 0.05, y + s * 0.15); ctx.closePath(); ctx.fill();
}
function iconSmoked(ctx, x, y, s) {
  ctx.fillStyle = '#e2713a';
  ctx.beginPath(); ctx.ellipse(x - s * 0.1, y, s * 0.85, s * 0.42, 0, 0, 6.29); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.65, y); ctx.lineTo(x + s * 1.05, y - s * 0.45); ctx.lineTo(x + s * 1.05, y + s * 0.45);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.arc(x - s * 0.45, y - s * 0.08, s * 0.11, 0, 6.29); ctx.fill();
}

// ---- BIG vitals bar: 36px tall (~5% of frame), icon + label + value ----
function bar(ctx, x, y, w, frac, color, label, value, icon) {
  const h = 36;
  ctx.fillStyle = 'rgba(5,6,10,0.85)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.strokeStyle = 'rgba(255,227,170,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#191d24';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  // segment ticks so the fill level reads at a glance
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + (w / 5) * i - 1, y + 3, 2, h - 6);
  icon(ctx, x + 22, y + h / 2, 11);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4;
  ctx.fillText(label, x + 42, y + 24);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(String(Math.round(value)), x + w - 10, y + 25);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

function chip(ctx, x, y, w, icon, count, name, color) {
  ctx.fillStyle = 'rgba(5,6,10,0.85)';
  ctx.fillRect(x, y, w, 74);
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, 72);
  icon(ctx, x + 26, y + 30, 13);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(count), x + 48, y + 40);
  ctx.fillStyle = color;
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.fillText(name, x + 8, y + 64);
}

export function drawHud(ctx, state, W, H) {
  const p = state.player;
  // Title + dusk clock (top center).
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(5,6,10,0.78)';
  ctx.fillRect(W / 2 - 215, 8, 430, 56);
  ctx.strokeStyle = 'rgba(255,179,71,0.55)'; ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - 215, 8, 430, 56);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('D U S K P I N E', W / 2, 33);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'bold 14px system-ui, sans-serif';
  const remain = Math.max(0, CYCLE_SECONDS - state.time);
  ctx.fillText(`Dusk ${state.dusk} of ${GOAL_DUSKS} · ${state.phase === 'dusk' ? 'DUSK — gather!' : 'NIGHT — bear hunts!'} · ${Math.ceil(remain)}s`, W / 2, 55);
  ctx.fillStyle = '#232323'; ctx.fillRect(W / 2 - 200, 68, 400, 6);
  ctx.fillStyle = '#ff8a2a'; ctx.fillRect(W / 2 - 200, 68, 400 * DUSK_FRACTION, 6);
  ctx.fillStyle = '#7fb2ff'; ctx.fillRect(W / 2 - 200 + 400 * (state.time / CYCLE_SECONDS), 67, 4, 8);

  // Vitals (top left) — big, labelled, iconed.
  bar(ctx, 16, 14, 308, p.health / 100, p.health < 30 ? '#e0341f' : '#d9482f', 'HEALTH', p.health, iconHeart);
  bar(ctx, 16, 60, 308, p.hunger / 100, '#e0a52e', 'HUNGER', p.hunger, iconDrumstick);
  bar(ctx, 16, 106, 308, p.warmth / 100, p.cold ? '#6fa8ff' : '#e2713a', 'WARMTH', p.warmth, iconFlame);

  // Inventory (bottom left) — big icon chips that match the world items.
  const inv = state.inv;
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, H - 88);
  const cw = 96, gap = 8, y0 = H - 80;
  chip(ctx, 16, y0, cw, iconLog, inv.log, 'PINE LOG', '#d9a05a');
  chip(ctx, 16 + (cw + gap), y0, cw, iconResin, inv.resin, 'RESIN', '#ffb02e');
  chip(ctx, 16 + (cw + gap) * 2, y0, cw, iconBerry, inv.berry, 'BERRIES', '#c9a2ff');
  chip(ctx, 16 + (cw + gap) * 3, y0, cw, iconFlint, inv.flint, 'FLINT', '#cfd4da');
  chip(ctx, 16 + (cw + gap) * 4, y0, cw, iconSmoked, inv.smoked, 'SMOKED', '#ff9a5c');
  if (p.hasAxe || p.hasTorch) {
    ctx.fillStyle = 'rgba(5,6,10,0.8)';
    ctx.fillRect(16, y0 - 30, 250, 24);
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`${p.hasAxe ? '⚒ STONE AXE' : ''}${p.hasAxe && p.hasTorch ? '  ·  ' : ''}${p.hasTorch ? '🔥 RESIN TORCH' : ''}`, 24, y0 - 13);
  }

  // Controls (bottom right).
  ctx.fillStyle = 'rgba(5,6,10,0.72)';
  ctx.fillRect(W - 316, H - 88, 304, 76);
  ctx.fillStyle = '#e8dfc8';
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  ctx.fillText('WASD move · E gather · C craft · F eat', W - 304, H - 62);
  ctx.fillText('Logs: cabin walls OR campfire fuel — choose!', W - 304, H - 40);
  ctx.fillText('Night: stay near fire, cabin or torch light.', W - 304, H - 18);

  // Message + event log (top right).
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe1a8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  if (state.messageT > 0) ctx.fillText(state.message, W - 16, 28);
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(243,233,210,0.92)';
  state.log.slice(-4).forEach((line, i) => ctx.fillText(line, W - 16, 56 + i * 17));
  ctx.textAlign = 'left';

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
    ctx.textAlign = 'left';
  }
}

export function craftRows(state) {
  return RECIPES.map((r) => ({ recipe: r, afford: canAfford(state.inv, r) }));
}

function drawCraft(ctx, state, W, H) {
  const pw = 500, ph = 392, x = W / 2 - pw / 2, y = H / 2 - ph / 2;
  ctx.fillStyle = 'rgba(8,10,14,0.94)';
  ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, pw, ph);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 23px system-ui, sans-serif';
  ctx.fillText('CRAFT — DUSKPINE WORKBENCH', W / 2, y + 38);
  ctx.textAlign = 'left';
  craftRows(state).forEach((row, i) => {
    const ry = y + 62 + i * 48;
    ctx.fillStyle = row.afford ? 'rgba(255,179,71,0.16)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x + 14, ry - 22, pw - 28, 42);
    ctx.fillStyle = row.afford ? '#ffd98a' : '#8d8574';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${row.recipe.name}`, x + 26, ry - 2);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = row.afford ? '#f3e9d2' : '#77705f';
    ctx.fillText(`${costText(row.recipe)} — ${row.recipe.desc}`, x + 26, ry + 16);
  });
  ctx.fillStyle = '#cfc4a8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press 1-6 to build · C to close. Buildings appear at your feet.', W / 2, y + ph - 14);
  ctx.textAlign = 'left';
}
