// DUSKPINE — canvas 2D top-down renderer. Tall pines with long slanted
// dusk shadows, low mist, resin fireflies at night, warm light pools.
import { WORLD_W, WORLD_H, DUSK_FRACTION, CYCLE_SECONDS } from './state.js';

let lightCanvas = null;

export function cameraFor(state, W, H) {
  const p = state.player;
  return {
    x: Math.max(0, Math.min(WORLD_W - W, p.x - W / 2)),
    y: Math.max(0, Math.min(WORLD_H - H, p.y - H / 2)),
  };
}

function darkness(state) {
  const f = state.time / CYCLE_SECONDS;
  if (f < DUSK_FRACTION - 0.06) return 0;
  if (f > DUSK_FRACTION + 0.08) return 0.55;
  const t = (f - (DUSK_FRACTION - 0.06)) / 0.14;
  return 0.55 * Math.max(0, Math.min(1, t));
}

export function drawWorld(ctx, state, world, W, H) {
  const cam = cameraFor(state, W, H);
  const dark = darkness(state);
  const t = state.tick / 60;

  // Ground: pine-needle floor — bright late-afternoon tones so the world
  // reads clearly even at thumbnail size (cover stays labelled DUSK).
  ctx.fillStyle = '#5d7f38';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6d9142';
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 373.7) % WORLD_W) - cam.x, gy = ((i * 211.3) % WORLD_H) - cam.y;
    if (gx > -160 && gx < W + 160 && gy > -120 && gy < H + 120) {
      ctx.beginPath(); ctx.ellipse(gx, gy, 130, 70, i, 0, 6.29); ctx.fill();
    }
  }
  // Warm afternoon sunlight wash over the whole scene.
  if (dark < 0.25) {
    ctx.fillStyle = 'rgba(255,196,96,0.16)';
    ctx.fillRect(0, 0, W, H);
  }
  // Low mist bands drifting.
  ctx.fillStyle = 'rgba(255,240,200,0.10)';
  for (let i = 0; i < 4; i++) {
    const my = ((i * 397 + t * 12) % (WORLD_H + 300)) - 150 - cam.y;
    ctx.fillRect(0, my, W, 46);
  }

  if (world.variant === 'B') drawRiver(ctx, cam, W, H, t);

  // Gatherable ground items & structures under the canopy sort.
  const drawables = [];
  for (const n of world.nodes) if (n.hp > 0) drawables.push(n);
  for (const s of state.structures) drawables.push(s);
  for (const b of world.bears) drawables.push({ kind: 'bear', bear: b, x: b.x, y: b.y });
  drawables.push({ kind: 'player', x: state.player.x, y: state.player.y });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) {
    const sx = d.x - cam.x, sy = d.y - cam.y;
    if (sx < -120 || sx > W + 120 || sy < -160 || sy > H + 160) continue;
    if (d.kind === 'pine') drawPine(ctx, d, sx, sy, t, dark);
    else if (d.kind === 'bush') drawBush(ctx, d, sx, sy);
    else if (d.kind === 'flint') drawFlint(ctx, sx, sy);
    else if (d.kind === 'stump') drawStump(ctx, sx, sy);
    else if (d.kind === 'cabin') drawCabin(ctx, sx, sy);
    else if (d.kind === 'fence') drawFence(ctx, sx, sy);
    else if (d.kind === 'campfire') drawFire(ctx, d, sx, sy, t);
    else if (d.kind === 'smokehouse') drawSmokehouse(ctx, sx, sy, t);
    else if (d.kind === 'bear') drawBear(ctx, d.bear, sx, sy, t);
    else if (d.kind === 'player') drawPlayer(ctx, state, sx, sy, t);
  }

  drawMotes(ctx, state, world, cam, W, H, dark, t);
  if (dark > 0.02) drawNight(ctx, state, cam, W, H, dark, t);
  if (state.player.hurtT > 0) {
    // Hit flash: capped well under 35% so the world stays readable.
    ctx.fillStyle = `rgba(178,30,20,${Math.min(0.18, state.player.hurtT * 0.2)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,60,40,0.55)';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdf6b';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(60,0,0,0.85)';
    ctx.lineWidth = 8;
    ctx.strokeText('MAULED!', W / 2, 130);
    ctx.fillText('MAULED!', W / 2, 130);
  }
  if (state.player.cold && state.phase === 'night') {
    ctx.strokeStyle = 'rgba(170,220,255,0.5)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
  }
}

function drawRiver(ctx, cam, W, H, t) {
  const rx = WORLD_W - 330 - cam.x;
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(rx - 26, 0, 30, H);
  ctx.fillStyle = '#3a6d8c';
  ctx.fillRect(rx, 0, 330, H);
  ctx.strokeStyle = 'rgba(255,180,90,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = ((i * 233 + t * 30) % (H + 120)) - 60;
    ctx.beginPath(); ctx.moveTo(rx + 30 + (i % 3) * 80, y); ctx.lineTo(rx + 110 + (i % 3) * 80, y); ctx.stroke();
  }
  ctx.fillStyle = '#6d6a63';
  for (let i = 0; i < 9; i++) {
    const cx = rx - 14, cy = ((i * 173) % WORLD_H) - cam.y;
    ctx.beginPath(); ctx.ellipse(cx, cy, 16, 10, i, 0, 6.29); ctx.fill();
  }
}

function drawPine(ctx, n, x, y, t, dark) {
  // Long slanted dusk shadow stretching east.
  ctx.fillStyle = 'rgba(10,16,6,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + 88, y + 16, 96, 13, 0.12, 0, 6.29);
  ctx.fill();
  // Trunk: tall vertical pine bole.
  ctx.fillStyle = '#6e4c2c';
  ctx.fillRect(x - 6, y - 64, 12, 70);
  ctx.fillStyle = '#86603a';
  ctx.fillRect(x - 6, y - 64, 4, 70);
  if (n.resin) {
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.ellipse(x + 2, y - 34, 4, 9, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(x + 2, y - 38, 2, 4, 0, 0, 6.29); ctx.fill();
  }
  // Layered canopy.
  const sway = Math.sin(t * 0.7 + n.sway) * 2;
  const greens = ['#35682a', '#417c33', '#4f903d'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(x - 40 + i * 6 + sway, y - 44 - i * 16);
    ctx.lineTo(x + sway, y - 96 - i * 18);
    ctx.lineTo(x + 40 - i * 6 + sway, y - 44 - i * 16);
    ctx.closePath(); ctx.fill();
  }
  if (n.hp < 3) {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 7, y - 20 + n.hp * 8); ctx.lineTo(x + 7, y - 26 + n.hp * 8); ctx.stroke();
  }
  if (dark > 0.3 && n.resin) {
    ctx.fillStyle = 'rgba(255,170,60,0.8)';
    ctx.beginPath(); ctx.arc(x + 2, y - 34, 3, 0, 6.29); ctx.fill();
  }
}

function drawBush(ctx, n, x, y) {
  ctx.fillStyle = '#3a6028';
  ctx.beginPath(); ctx.ellipse(x, y, 24, 16, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4c7a34';
  ctx.beginPath(); ctx.ellipse(x - 6, y - 5, 16, 11, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#14100f';
  const spots = [[-10, -2], [2, -8], [11, 1], [-3, 4], [7, -3]];
  for (let i = 0; i < Math.min(n.berries, 5); i++) {
    ctx.beginPath(); ctx.arc(x + spots[i][0], y + spots[i][1], 3.4, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = 'rgba(90,60,120,0.55)';
  for (let i = 0; i < Math.min(n.berries, 5); i++) {
    ctx.beginPath(); ctx.arc(x + spots[i][0] - 1, y + spots[i][1] - 1, 1.4, 0, 6.29); ctx.fill();
  }
}

function drawFlint(ctx, x, y) {
  ctx.fillStyle = '#7c7f85';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 6); ctx.lineTo(x - 3, y - 8); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 11, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a9adb5';
  ctx.beginPath(); ctx.moveTo(x - 3, y - 8); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 1, y + 2); ctx.closePath(); ctx.fill();
}

function drawStump(ctx, x, y) {
  ctx.fillStyle = '#5d4028';
  ctx.beginPath(); ctx.ellipse(x, y, 15, 9, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#a97d4e';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 12, 7, 0, 0, 6.29); ctx.fill();
}

function drawCabin(ctx, x, y) {
  ctx.fillStyle = 'rgba(8,10,4,0.45)';
  ctx.beginPath(); ctx.ellipse(x + 30, y + 26, 78, 16, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#86603a';
  ctx.fillRect(x - 58, y - 34, 116, 62);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#8f6a42' : '#755430';
    ctx.fillRect(x - 58, y - 34 + i * 15, 116, 13);
  }
  ctx.fillStyle = '#54381f';
  ctx.beginPath();
  ctx.moveTo(x - 68, y - 34); ctx.lineTo(x, y - 66); ctx.lineTo(x + 68, y - 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(x - 10, y - 14, 20, 24);
  ctx.fillStyle = '#2c1c0e';
  ctx.fillRect(x + 34, y - 20, 16, 48);
}

function drawFence(ctx, x, y) {
  ctx.fillStyle = '#6b4a2c';
  for (let i = -2; i <= 2; i++) {
    const fx = x + i * 20;
    ctx.beginPath();
    ctx.moveTo(fx - 6, y + 16); ctx.lineTo(fx - 6, y - 18); ctx.lineTo(fx, y - 34); ctx.lineTo(fx + 6, y - 18); ctx.lineTo(fx + 6, y + 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#54381f';
  ctx.fillRect(x - 48, y - 8, 96, 6);
}

function drawFire(ctx, s, x, y, t) {
  ctx.fillStyle = '#3c3f45';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.29;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, y + Math.sin(a) * 10, 5, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 14, y + 6); ctx.lineTo(x + 14, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 14, y + 6); ctx.stroke();
  const f = 1 + Math.sin(t * 11 + x) * 0.18;
  ctx.fillStyle = '#ff7a26';
  ctx.beginPath(); ctx.ellipse(x, y - 8 * f, 11, 17 * f, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffc93d';
  ctx.beginPath(); ctx.ellipse(x, y - 5 * f, 6, 10 * f, 0, 0, 6.29); ctx.fill();
  if (s.fuel !== undefined) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 22, y + 18, 44, 6);
    ctx.fillStyle = '#ff9a3d'; ctx.fillRect(x - 22, y + 18, 44 * Math.max(0, s.fuel / 60), 6);
  }
}

function drawSmokehouse(ctx, x, y, t) {
  ctx.fillStyle = '#4c3420';
  ctx.fillRect(x - 30, y - 26, 60, 48);
  ctx.fillStyle = '#33220f';
  ctx.beginPath(); ctx.moveTo(x - 38, y - 26); ctx.lineTo(x, y - 48); ctx.lineTo(x + 38, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(220,220,220,0.5)';
  const sy = y - 52 - ((t * 14) % 26);
  ctx.beginPath(); ctx.ellipse(x + 8, sy, 8, 5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 14, sy - 14, 11, 6, 0, 0, 6.29); ctx.fill();
}

function drawBear(ctx, b, x, y, t) {
  const hunt = b.mode === 'hunt';
  ctx.fillStyle = 'rgba(5,5,2,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 16, y + 16, 40, 9, 0, 0, 6.29); ctx.fill();
  // Light brown-grey fur: high contrast against the green forest floor.
  ctx.fillStyle = hunt ? '#7d5f3d' : '#8a6b45';
  ctx.beginPath(); ctx.ellipse(x, y, 34, 22, 0, 0, 6.29); ctx.fill();       // body
  ctx.strokeStyle = '#f5e7c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, 34, 22, 0, 0, 6.29); ctx.stroke();     // pale outline
  ctx.fillStyle = '#96754e';
  ctx.beginPath(); ctx.ellipse(x + 30 * b.dir, y - 8, 15, 12, 0, 0, 6.29); ctx.fill(); // head
  ctx.beginPath(); ctx.arc(x + 22 * b.dir, y - 20, 5, 0, 6.29); ctx.fill();  // ears
  ctx.beginPath(); ctx.arc(x + 38 * b.dir, y - 19, 5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2e2013';
  ctx.beginPath(); ctx.ellipse(x + 44 * b.dir, y - 4, 6, 4.5, 0, 0, 6.29); ctx.fill(); // snout
  // Glowing red eyes, always.
  ctx.fillStyle = 'rgba(255,40,20,0.35)';
  ctx.beginPath(); ctx.arc(x + 33 * b.dir, y - 11, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff2a18';
  ctx.beginPath(); ctx.arc(x + 33 * b.dir, y - 11, 3, 0, 6.29); ctx.fill(); // eye
  if (hunt) {
    ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + (40 + i * 4) * b.dir, y + 1); ctx.lineTo(x + (43 + i * 4) * b.dir, y + 6); ctx.stroke();
    }
  }
  const bob = Math.sin(t * (hunt ? 9 : 3) + x) * 2;
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x - 24, y + 14 + bob, 9, 12);
  ctx.fillRect(x + 16, y + 14 - bob, 9, 12);
  // Name label + HP bar above every visible bear.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,8,4,0.78)';
  ctx.fillRect(x - 46, y - 62, 92, 16);
  ctx.fillStyle = '#ffd9c2';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('BLACK BEAR', x, y - 50);
  ctx.fillStyle = 'rgba(10,8,4,0.78)';
  ctx.fillRect(x - 28, y - 44, 56, 7);
  ctx.fillStyle = '#e2483a';
  ctx.fillRect(x - 27, y - 43, 54 * Math.max(0, Math.min(1, (b.hp ?? 6) / 6)), 5);
}

function drawPlayer(ctx, state, x, y, t) {
  const p = state.player;
  // "YOU" label above the (enlarged) character.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,8,4,0.8)';
  ctx.fillRect(x - 22, y - 96, 44, 17);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('YOU', x, y - 83);
  ctx.beginPath(); ctx.moveTo(x - 6, y - 79); ctx.lineTo(x + 6, y - 79); ctx.lineTo(x, y - 72); ctx.closePath();
  ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.save();
  ctx.translate(x, y); ctx.scale(1.5, 1.5); ctx.translate(-x, -y);
  const bob = p.moving ? Math.sin(t * 10) * 2 : 0;
  ctx.fillStyle = 'rgba(5,8,3,0.45)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 16, 20, 6, 0, 0, 6.29); ctx.fill();
  // Legs + coat (amber survival jacket against the green).
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x - 9, y + 6 + bob, 7, 12);
  ctx.fillRect(x + 3, y + 6 - bob, 7, 12);
  ctx.fillStyle = '#e8762a';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 14, 16, 0, 0, 6.29); ctx.fill();
  // Bright outline so the hero pops from the forest at any size.
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y - 2, 14, 16, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#a34e14';
  ctx.fillRect(x - 14, y - 6, 28, 5);
  // Head + hood.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 24, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a3c10';
  ctx.beginPath(); ctx.arc(x, y - 27, 10, 0, 3.4); ctx.fill();
  // Tool in hand: axe or torch.
  const hx = x + 16 * p.dir, hy = y - 4 + (p.swing > 0 ? -8 : 0);
  if (p.hasTorch) {
    ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6 * p.dir, y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath(); ctx.ellipse(hx, hy - 6, 5, 9, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath(); ctx.ellipse(hx, hy - 4, 2.6, 5, 0, 0, 6.29); ctx.fill();
  } else if (p.hasAxe) {
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6 * p.dir, y + 2); ctx.lineTo(hx, hy - 6); ctx.stroke();
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath(); ctx.ellipse(hx + 3 * p.dir, hy - 8, 7, 4.5, 0.6 * p.dir, 0, 6.29); ctx.fill();
  }
  // Gather progress ring.
  if (state.gatherTarget && state.gatherT > 0) {
    ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 44, 10, -1.57, -1.57 + 6.29 * Math.min(1, state.gatherT / 1.1)); ctx.stroke();
  }
  ctx.restore();
}

function drawMotes(ctx, state, world, cam, W, H, dark, t) {
  for (const m of world.motes) {
    const x = m.x - cam.x + Math.sin(t * m.sp + m.ph) * 14;
    const y = m.y - cam.y + Math.cos(t * m.sp * 0.8 + m.ph) * 10;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    if (dark > 0.25) {
      // Resin fireflies glow in the dark.
      ctx.fillStyle = 'rgba(190,255,120,0.85)';
      ctx.beginPath(); ctx.arc(x, y, 2.1, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(190,255,120,0.18)';
      ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.29); ctx.fill();
    } else {
      // Drifting wood dust / pine needles in dusk light.
      ctx.fillStyle = 'rgba(255,205,130,0.5)';
      ctx.fillRect(x, y, 3, 1.6);
    }
  }
}

function drawNight(ctx, state, cam, W, H, dark, t) {
  if (!lightCanvas) { lightCanvas = document.createElement('canvas'); }
  if (lightCanvas.width !== W) { lightCanvas.width = W; lightCanvas.height = H; }
  const lc = lightCanvas.getContext('2d');
  lc.clearRect(0, 0, W, H);
  lc.fillStyle = `rgba(16,26,64,${dark})`;
  lc.fillRect(0, 0, W, H);
  lc.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, strength) => {
    const g = lc.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g;
    lc.beginPath(); lc.arc(x, y, r, 0, 6.29); lc.fill();
  };
  const p = state.player;
  // Moonlight: the lowered darkness cap (0.55) itself is the blue wash —
  // silhouettes stay readable all night without a full-screen gradient.
  hole(p.x - cam.x, p.y - cam.y, p.hasTorch ? 320 : 150, 0.97);
  for (const s of state.structures) {
    if (s.kind === 'campfire') hole(s.x - cam.x, s.y - cam.y, 330 + Math.sin(t * 9 + s.x) * 14, 0.98);
    if (s.kind === 'cabin') hole(s.x - cam.x, s.y - cam.y, 250, 0.92);
    if (s.kind === 'smokehouse') hole(s.x - cam.x, s.y - cam.y, 120, 0.65);
  }
  lc.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightCanvas, 0, 0);
  // Blue moonlight tint + warm tint inside fire light.
  ctx.fillStyle = 'rgba(110,150,255,0.10)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,140,40,0.05)';
  ctx.fillRect(0, 0, W, H);
}
