// DUSKPINE — canvas 2D renderer, "eternal dusk" poster look:
// layered indigo->teal->amber light, slanted god-ray shafts, pines in
// three depth silhouettes, long shadows, horizontal mist, and BIG
// readable actors: a black bear with cream muzzle + pale chest blaze
// and glowing red eyes, a large lit cabin, campfire and workbench.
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
  if (f > DUSK_FRACTION + 0.08) return 0.5; // cap: night never near-black
  const t = (f - (DUSK_FRACTION - 0.06)) / 0.14;
  return 0.5 * Math.max(0, Math.min(1, t));
}

function label(ctx, x, y, text, fg, scale = 1) {
  ctx.font = `bold ${Math.round(13 * scale)}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 16 * scale;
  ctx.fillStyle = 'rgba(5,6,10,0.82)';
  ctx.fillRect(x - w / 2, y - 15 * scale, w, 21 * scale);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, state, world, W, H) {
  const cam = cameraFor(state, W, H);
  const dark = darkness(state);
  const t = state.tick / 60;

  drawGround(ctx, cam, W, H, dark);
  drawGodRays(ctx, W, H, dark, t);
  if (world.variant === 'B') drawRiver(ctx, cam, W, H, t);

  const drawables = [];
  for (const n of world.nodes) if (n.hp > 0) drawables.push(n);
  for (const s of state.structures) drawables.push(s);
  for (const b of world.bears) drawables.push({ kind: 'bear', bear: b, x: b.x, y: b.y });
  drawables.push({ kind: 'player', x: state.player.x, y: state.player.y });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) {
    const sx = d.x - cam.x, sy = d.y - cam.y;
    if (sx < -190 || sx > W + 190 || sy < -230 || sy > H + 190) continue;
    // Node labels only near the stage centre — no clipped edge clutter,
    // and never where the HUD banners live. Pines get a looser band:
    // their RESIN tag sits on the ground under the trunk.
    const near = Math.abs(sx - W / 2) < 440 && sy > 185 && sy < 615;
    const nearPine = Math.abs(sx - W / 2) < 440 && sy > 110 && sy < 615;
    if (d.kind === 'pine') drawPine(ctx, d, sx, sy, t, dark, nearPine);
    else if (d.kind === 'bush') drawBush(ctx, d, sx, sy, near);
    else if (d.kind === 'flint') drawFlint(ctx, sx, sy, near);
    else if (d.kind === 'stump') drawStump(ctx, sx, sy);
    else if (d.kind === 'cabin') drawCabin(ctx, sx, sy, t);
    else if (d.kind === 'fence') drawFence(ctx, sx, sy);
    else if (d.kind === 'campfire') drawFire(ctx, d, sx, sy, t);
    else if (d.kind === 'bench') drawBench(ctx, sx, sy);
    else if (d.kind === 'logpile') drawLogpile(ctx, sx, sy);
    else if (d.kind === 'smokehouse') drawSmokehouse(ctx, sx, sy, t);
    else if (d.kind === 'bear') drawBear(ctx, d.bear, sx, sy, t);
    else if (d.kind === 'player') drawPlayer(ctx, state, sx, sy, t);
  }

  drawGatherPopup(ctx, state, cam, t);
  drawMotes(ctx, state, world, cam, W, H, dark, t);
  drawMist(ctx, cam, W, H, t);
  if (dark > 0.02) drawNight(ctx, state, cam, W, H, dark, t);
  drawDuskGrade(ctx, W, H, dark);

  if (state.player.hurtT > 0) {
    ctx.fillStyle = `rgba(178,30,20,${Math.min(0.16, state.player.hurtT * 0.18)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,60,40,0.6)';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdf6b';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(60,0,0,0.85)';
    ctx.lineWidth = 9;
    ctx.strokeText('MAULED!', W / 2, 150);
    ctx.fillText('MAULED!', W / 2, 150);
    ctx.textAlign = 'left';
  }
  if (state.player.cold && state.phase === 'night') {
    ctx.strokeStyle = 'rgba(170,220,255,0.55)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
  }
}

// Ground: teal-green needle floor lit by a warm amber pool from the
// upper-left (the low sun), cooling to indigo at the far edges. Flat
// poster bands only — no smooth gradients, so screenshots stay small.
function drawGround(ctx, cam, W, H, dark) {
  ctx.fillStyle = '#3f6a42';
  ctx.fillRect(0, 0, W, H);
  // Sun pool: concentric flat ellipses, poster-style.
  ctx.fillStyle = 'rgba(255,176,84,0.10)';
  ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.32, 700, 430, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,176,84,0.10)';
  ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.32, 480, 300, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,100,0.12)';
  ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.32, 280, 180, 0, 0, 6.29); ctx.fill();
  // Poster-tone clearings.
  const tones = ['rgba(38,84,86,0.35)', 'rgba(122,106,44,0.30)', 'rgba(52,96,58,0.35)', 'rgba(30,62,80,0.28)'];
  for (let i = 0; i < 13; i++) {
    const gx = ((i * 373.7) % WORLD_W) - cam.x, gy = ((i * 211.3) % WORLD_H) - cam.y;
    if (gx > -180 && gx < W + 180 && gy > -140 && gy < H + 140) {
      ctx.fillStyle = tones[i % 4];
      ctx.beginPath(); ctx.ellipse(gx, gy, 150, 78, i, 0, 6.29); ctx.fill();
    }
  }
  // Pine-needle speckle (deterministic, cheap).
  ctx.fillStyle = 'rgba(20,30,16,0.25)';
  for (let i = 0; i < 48; i++) {
    const gx = ((i * 197.3) % WORLD_W) - cam.x, gy = ((i * 149.7) % WORLD_H) - cam.y;
    if (gx > 0 && gx < W && gy > 0 && gy < H) ctx.fillRect(gx, gy, 7, 2);
  }
  if (dark < 0.1) { ctx.fillStyle = 'rgba(255,196,96,0.10)'; ctx.fillRect(0, 0, W, H); }
}

// Slanted light shafts cutting through the pines from the low sun.
// Flat translucent quads — poster bands of light, cheap to compress.
function drawGodRays(ctx, W, H, dark, t) {
  const a = dark > 0.25 ? 0.035 : 0.075 + Math.sin(t * 0.4) * 0.01;
  ctx.fillStyle = `rgba(255,205,110,${a})`;
  for (let i = 0; i < 5; i++) {
    const x0 = -140 + i * 300;
    ctx.beginPath();
    ctx.moveTo(x0, -20); ctx.lineTo(x0 + 120, -20);
    ctx.lineTo(x0 + 120 + 330, H + 20); ctx.lineTo(x0 + 330, H + 20);
    ctx.closePath(); ctx.fill();
  }
}

// Final grade: flat indigo bands up top, a warm flat glow low-left,
// and a vignette frame.
function drawDuskGrade(ctx, W, H, dark) {
  ctx.fillStyle = `rgba(38,32,92,${0.16 + dark * 0.12})`;
  ctx.fillRect(0, 0, W, 90);
  ctx.fillStyle = `rgba(38,32,92,${0.10 + dark * 0.08})`;
  ctx.fillRect(0, 90, W, 110);
  ctx.fillStyle = 'rgba(38,32,92,0.06)';
  ctx.fillRect(0, 200, W, 130);
  ctx.fillStyle = 'rgba(255,140,54,0.10)';
  ctx.beginPath(); ctx.ellipse(W * 0.14, H * 0.98, 430, 210, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(10,10,30,0.35)';
  ctx.lineWidth = 26;
  ctx.strokeRect(0, 0, W, H);
}

function drawMist(ctx, cam, W, H, t) {
  ctx.fillStyle = 'rgba(235,242,255,0.07)';
  for (let i = 0; i < 4; i++) {
    const my = ((i * 397 + t * 10) % (WORLD_H + 300)) - 150 - cam.y;
    if (my > -60 && my < H + 60) ctx.fillRect(0, my, W, 52);
  }
}

function drawRiver(ctx, cam, W, H, t) {
  const rx = WORLD_W - 330 - cam.x;
  if (rx > W + 60 || rx + 360 < 0) return;
  // Cliff edge: pale rock face catching the dusk light.
  ctx.fillStyle = '#8a7a5c';
  ctx.fillRect(rx - 34, 0, 36, H);
  ctx.fillStyle = '#6d5c40';
  for (let i = 0; i < 8; i++) ctx.fillRect(rx - 34, i * 97 + 20, 36, 7);
  ctx.fillStyle = '#25648a';
  ctx.fillRect(rx, 0, 330, H);
  ctx.strokeStyle = 'rgba(255,196,110,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = ((i * 233 + t * 30) % (H + 120)) - 60;
    ctx.beginPath(); ctx.moveTo(rx + 30 + (i % 3) * 80, y); ctx.lineTo(rx + 115 + (i % 3) * 80, y); ctx.stroke();
  }
  label(ctx, Math.min(rx + 150, W - 90), 44, 'CLIFF RIVER', '#bfe3ff', 0.95);
}

// Pines in three depth silhouettes: far pale blue-grey, mid dark teal,
// near almost black — the layered poster forest of Duskpine.
function pineDepth(n) {
  const h = Math.sin(n.x * 12.9898 + n.y * 78.233) * 43758.5453;
  return Math.floor((h - Math.floor(h)) * 3); // 0 far, 1 mid, 2 near
}
const PINE_TONES = [
  ['#7e97a3', '#8fa8ae', '#9db8ba', '#5d6d75'],
  ['#1e5c46', '#256b50', '#2f7d5b', '#3c2c1c'],
  ['#0d2018', '#122a1e', '#173526', '#241a10'],
];
function drawPine(ctx, n, x, y, t, dark, near) {
  const d = pineDepth(n);
  const [c0, c1, c2, trunk] = PINE_TONES[d];
  const s = d === 2 ? 1.34 : d === 1 ? 1.16 : 0.98;
  // Long slanted dusk shadow stretching east.
  ctx.fillStyle = 'rgba(8,14,20,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 105 * s, y + 18, 110 * s, 13, 0.1, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 7 * s, y - 74 * s, 14 * s, 80 * s);
  if (n.resin) {
    // BIG glowing resin vein — a gather item you can spot instantly.
    ctx.fillStyle = 'rgba(255,150,30,0.30)';
    ctx.beginPath(); ctx.ellipse(x + 3, y - 40 * s, 13, 20 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f59a23';
    ctx.beginPath(); ctx.ellipse(x + 3, y - 40 * s, 6.5, 14 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(x + 3, y - 47 * s, 3, 7 * s, 0, 0, 6.29); ctx.fill();
    if (near) label(ctx, x, y + 32, 'RESIN', '#ffcf7d', 0.85);
  }
  const sway = Math.sin(t * 0.7 + n.sway) * 2;
  const tiers = [c0, c1, c2];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = tiers[i];
    ctx.beginPath();
    ctx.moveTo(x - (48 - i * 7) * s + sway, y - (50 + i * 19) * s);
    ctx.lineTo(x + sway, y - (112 + i * 21) * s);
    ctx.lineTo(x + (48 - i * 7) * s + sway, y - (50 + i * 19) * s);
    ctx.closePath(); ctx.fill();
  }
  if (n.hp < 3) {
    ctx.strokeStyle = '#e8cf96'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x - 8, y - 22 + n.hp * 9); ctx.lineTo(x + 8, y - 28 + n.hp * 9); ctx.stroke();
  }
}

function drawBush(ctx, n, x, y, near) {
  ctx.fillStyle = 'rgba(8,14,8,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 12, 40, 10, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2c5c26';
  ctx.beginPath(); ctx.ellipse(x, y, 38, 25, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath(); ctx.ellipse(x - 9, y - 8, 25, 17, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 13, y - 4, 20, 14, 0, 0, 6.29); ctx.fill();
  // BIG blackberries with violet shine — readable at thumbnail size.
  const spots = [[-16, -4], [2, -14], [18, 1], [-5, 7], [11, -9], [-20, 8]];
  const count = Math.min(6, Math.max(3, n.berries + 2));
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = '#17101f';
    ctx.beginPath(); ctx.arc(x + spots[i][0], y + spots[i][1], 6.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#a678e8';
    ctx.beginPath(); ctx.arc(x + spots[i][0] - 2, y + spots[i][1] - 2, 2.4, 0, 6.29); ctx.fill();
  }
  if (near) label(ctx, x, y - 44, 'BERRIES', '#dcbcff', 0.85);
}

function drawFlint(ctx, x, y, near) {
  ctx.fillStyle = '#878c94';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 9); ctx.lineTo(x - 4, y - 12); ctx.lineTo(x + 12, y - 6); ctx.lineTo(x + 16, y + 9);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c3c8cf';
  ctx.beginPath(); ctx.moveTo(x - 4, y - 12); ctx.lineTo(x + 12, y - 6); ctx.lineTo(x + 2, y + 3); ctx.closePath(); ctx.fill();
  if (near) label(ctx, x, y - 26, 'FLINT', '#e8ecf2', 0.75);
}

function drawStump(ctx, x, y) {
  ctx.fillStyle = '#5d4028';
  ctx.beginPath(); ctx.ellipse(x, y, 19, 11, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c49a63';
  ctx.beginPath(); ctx.ellipse(x, y - 3, 15, 8, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#8a6136'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - 3, 8, 4.5, 0, 0, 6.29); ctx.stroke();
}

// BIG log cabin: centre-stage shelter, two amber windows, smoking chimney.
function drawCabin(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(5,8,10,0.45)';
  ctx.beginPath(); ctx.ellipse(x + 36, y + 52, 128, 20, 0, 0, 6.29); ctx.fill();
  // Chimney + drifting smoke.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(x + 52, y - 108, 22, 44);
  ctx.fillStyle = 'rgba(232,236,244,0.55)';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.35 + i / 3) % 1;
    ctx.beginPath();
    ctx.ellipse(x + 63 + ph * 26, y - 118 - ph * 52, 9 + ph * 13, 6 + ph * 8, 0, 0, 6.29);
    ctx.fill();
  }
  // Log walls.
  ctx.fillStyle = '#7c5228';
  ctx.fillRect(x - 92, y - 52, 184, 96);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#8a5c30' : '#6f4822';
    ctx.fillRect(x - 92, y - 52 + i * 16, 184, 14);
    ctx.fillStyle = '#d9b078';
    ctx.beginPath(); ctx.ellipse(x - 92, y - 45 + i * 16, 5, 6, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 92, y - 45 + i * 16, 5, 6, 0, 0, 6.29); ctx.fill();
  }
  // Roof.
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.moveTo(x - 108, y - 50); ctx.lineTo(x, y - 100); ctx.lineTo(x + 108, y - 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x - 108, y - 50); ctx.lineTo(x, y - 100); ctx.lineTo(x + 108, y - 50); ctx.lineTo(x + 92, y - 50); ctx.lineTo(x, y - 88); ctx.lineTo(x - 92, y - 50); ctx.closePath(); ctx.fill();
  // Two glowing windows + door.
  for (const wx of [x - 58, x + 26]) {
    ctx.fillStyle = 'rgba(255,170,60,0.35)';
    ctx.fillRect(wx - 6, y - 32, 44, 44);
    ctx.fillStyle = '#ffc95e';
    ctx.fillRect(wx, y - 26, 32, 32);
    ctx.fillStyle = '#8a5a1d';
    ctx.fillRect(wx + 14, y - 26, 4, 32);
    ctx.fillRect(wx, y - 11, 32, 4);
  }
  ctx.fillStyle = '#241407';
  ctx.fillRect(x - 12, y - 24, 26, 68);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(x + 8, y + 8, 3, 0, 6.29); ctx.fill();
  label(ctx, x, y - 122, 'LOG CABIN', '#ffd98a', 1.05);
}

function drawFence(ctx, x, y) {
  ctx.fillStyle = '#77552f';
  for (let i = -2; i <= 2; i++) {
    const fx = x + i * 26;
    ctx.beginPath();
    ctx.moveTo(fx - 8, y + 20); ctx.lineTo(fx - 8, y - 24); ctx.lineTo(fx, y - 44); ctx.lineTo(fx + 8, y - 24); ctx.lineTo(fx + 8, y + 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8f6a3d';
    ctx.fillRect(fx - 8, y - 24, 4, 44);
    ctx.fillStyle = '#77552f';
  }
  ctx.fillStyle = '#54381f';
  ctx.fillRect(x - 62, y - 10, 124, 8);
  ctx.fillRect(x - 62, y + 8, 124, 7);
  label(ctx, x, y - 58, 'BEAR FENCE', '#ffd98a', 0.8);
}

// BIG campfire with stone ring, log stack and a fuel bar.
function drawFire(ctx, s, x, y, t) {
  ctx.fillStyle = 'rgba(255,130,30,0.20)';
  ctx.beginPath(); ctx.ellipse(x, y, 62, 30, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#43464e';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.29;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 27, y + Math.sin(a) * 15, 7.5, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x - 20, y + 9); ctx.lineTo(x + 20, y - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 20, y - 6); ctx.lineTo(x + 20, y + 9); ctx.stroke();
  const f = 1 + Math.sin(t * 11 + x) * 0.16;
  ctx.fillStyle = '#ff7a26';
  ctx.beginPath(); ctx.ellipse(x, y - 13 * f, 17, 27 * f, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffc93d';
  ctx.beginPath(); ctx.ellipse(x, y - 8 * f, 9.5, 16 * f, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.ellipse(x, y - 4 * f, 4.5, 8 * f, 0, 0, 6.29); ctx.fill();
  // Spark / resin motes rising off the flames.
  ctx.fillStyle = 'rgba(255,190,90,0.9)';
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.9 + i * 0.27 + x * 0.01) % 1;
    ctx.beginPath(); ctx.arc(x + Math.sin(ph * 9 + i) * 10, y - 16 - ph * 44, 2.4 - ph * 1.2, 0, 6.29); ctx.fill();
  }
  if (s.fuel !== undefined) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 32, y + 26, 64, 9);
    ctx.fillStyle = s.fuel < 15 ? '#e0341f' : '#ff9a3d';
    ctx.fillRect(x - 31, y + 27, 62 * Math.max(0, Math.min(1, s.fuel / 60)), 7);
  }
  label(ctx, x, y - 58, 'CAMPFIRE', '#ffc95e', 0.95);
}

// Crafting bench: plank top, legs, an axe and a resin pot resting on it.
function drawBench(ctx, x, y) {
  ctx.fillStyle = 'rgba(5,8,10,0.4)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + 26, 66, 12, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(x - 52, y + 2, 12, 26);
  ctx.fillRect(x + 40, y + 2, 12, 26);
  ctx.fillStyle = '#a97d4e';
  ctx.fillRect(x - 64, y - 12, 128, 16);
  ctx.fillStyle = '#8a6136';
  ctx.fillRect(x - 64, y + 0, 128, 4);
  // Axe resting on the top.
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 34, y - 10); ctx.lineTo(x - 8, y - 26); ctx.stroke();
  ctx.fillStyle = '#b9bfc7';
  ctx.beginPath(); ctx.ellipse(x - 4, y - 28, 11, 6.5, 0.6, 0, 6.29); ctx.fill();
  // Resin pot.
  ctx.fillStyle = '#3c3f45';
  ctx.beginPath(); ctx.ellipse(x + 30, y - 16, 13, 10, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f59a23';
  ctx.beginPath(); ctx.ellipse(x + 30, y - 20, 10, 5, 0, 0, 6.29); ctx.fill();
  // Half-built plank.
  ctx.fillStyle = '#d9b078';
  ctx.fillRect(x + 2, y - 14, 20, 5);
  label(ctx, x, y - 46, 'CRAFTING BENCH', '#ffd98a', 0.9);
}

// A neat stack of gathered pine logs — inventory made visible in-world.
function drawLogpile(ctx, x, y) {
  ctx.fillStyle = 'rgba(5,8,10,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 16, 58, 10, 0, 0, 6.29); ctx.fill();
  const rows = [[-30, 6], [0, 6], [30, 6], [-15, -10], [15, -10], [0, -26]];
  for (const [dx, dy] of rows) {
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 17, 12, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d9b078';
    ctx.beginPath(); ctx.ellipse(x + dx + 8, y + dy, 8, 9, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#a97d4e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x + dx + 8, y + dy, 4.5, 5.5, 0, 0, 6.29); ctx.stroke();
  }
  label(ctx, x, y - 52, 'PINE LOGS', '#ffd98a', 0.9);
}

function drawSmokehouse(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(5,8,10,0.4)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + 30, 52, 10, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#54381f';
  ctx.fillRect(x - 42, y - 34, 84, 62);
  ctx.fillStyle = '#3a2410';
  ctx.beginPath(); ctx.moveTo(x - 52, y - 34); ctx.lineTo(x, y - 64); ctx.lineTo(x + 52, y - 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffc95e';
  ctx.fillRect(x - 8, y - 12, 16, 20);
  ctx.fillStyle = 'rgba(226,230,238,0.55)';
  const sy = y - 70 - ((t * 16) % 30);
  ctx.beginPath(); ctx.ellipse(x + 10, sy, 10, 6, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 17, sy - 16, 13, 7, 0, 0, 6.29); ctx.fill();
  label(ctx, x, y - 84, 'SMOKEHOUSE', '#ffd98a', 0.85);
}

// THE BLACK BEAR — big, black, unmistakable: cream muzzle, pale chest
// blaze, glowing red eyes, raised hackles and bared fangs when hunting.
function drawBear(ctx, b, x, y, t) {
  const hunt = b.mode === 'hunt';
  const s = hunt ? 1.22 : 1.08;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  ctx.fillStyle = 'rgba(4,4,8,0.42)';
  ctx.beginPath(); ctx.ellipse(x + 18, y + 34, 78, 15, 0, 0, 6.29); ctx.fill();
  const bob = Math.sin(t * (hunt ? 9 : 3) + x) * 2.5;
  // Legs with pale claws.
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(x - 52, y + 22 + bob, 17, 26);
  ctx.fillRect(x + 34, y + 22 - bob, 17, 26);
  ctx.fillStyle = '#e8e2d4';
  for (const lx of [x - 52, x + 34]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(lx + 2 + i * 6, y + 48 + (lx < x ? bob : -bob));
      ctx.lineTo(lx + 5 + i * 6, y + 48 + (lx < x ? bob : -bob));
      ctx.lineTo(lx + 3.5 + i * 6, y + 54 + (lx < x ? bob : -bob));
      ctx.closePath(); ctx.fill();
    }
  }
  // Body: near-black fur with a faint blue sheen on the back.
  ctx.fillStyle = '#16120f';
  ctx.beginPath(); ctx.ellipse(x, y, 66, 40, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#241d18';
  ctx.beginPath(); ctx.ellipse(x - 6, y - 12, 52, 24, -0.08, 0, 6.29); ctx.fill();
  if (hunt) { // raised hackles along the spine
    ctx.fillStyle = '#0c0a09';
    for (let i = 0; i < 6; i++) {
      const hx = x - 44 + i * 15;
      ctx.beginPath();
      ctx.moveTo(hx, y - 32); ctx.lineTo(hx + 6, y - 46); ctx.lineTo(hx + 12, y - 31);
      ctx.closePath(); ctx.fill();
    }
  }
  // Signature pale chest blaze.
  ctx.fillStyle = '#e6d3a3';
  ctx.beginPath(); ctx.ellipse(x + 40 * b.dir, y + 8, 13, 19, 0.25 * b.dir, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#cbb37e';
  ctx.beginPath(); ctx.ellipse(x + 40 * b.dir, y + 8, 7, 12, 0.25 * b.dir, 0, 6.29); ctx.fill();
  // Head.
  ctx.fillStyle = '#1d1712';
  ctx.beginPath(); ctx.ellipse(x + 58 * b.dir, y - 14, 27, 21, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#16120f';
  ctx.beginPath(); ctx.arc(x + 42 * b.dir, y - 34, 9, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 72 * b.dir, y - 33, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath(); ctx.arc(x + 42 * b.dir, y - 34, 4.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 72 * b.dir, y - 33, 4.5, 0, 6.29); ctx.fill();
  // Cream muzzle + black nose.
  ctx.fillStyle = '#e6d3a3';
  ctx.beginPath(); ctx.ellipse(x + 82 * b.dir, y - 6, 15, 10.5, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#060505';
  ctx.beginPath(); ctx.ellipse(x + 94 * b.dir, y - 10, 6.5, 5, 0, 0, 6.29); ctx.fill();
  if (hunt) { // bared fangs
    ctx.fillStyle = '#f5f0e2';
    for (let i = 0; i < 3; i++) {
      const fx = x + (74 + i * 8) * b.dir;
      ctx.beginPath();
      ctx.moveTo(fx - 3 * b.dir, y + 1); ctx.lineTo(fx + 3 * b.dir, y + 1); ctx.lineTo(fx, y + 10);
      ctx.closePath(); ctx.fill();
    }
  }
  // Glowing red eyes — visible across the clearing, day or night.
  ctx.fillStyle = 'rgba(255,40,20,0.32)';
  ctx.beginPath(); ctx.arc(x + 64 * b.dir, y - 19, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff2d16';
  ctx.beginPath(); ctx.arc(x + 64 * b.dir, y - 19, 4.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd9d0';
  ctx.beginPath(); ctx.arc(x + 65 * b.dir, y - 20.5, 1.6, 0, 6.29); ctx.fill();
  ctx.restore();
  // Name label + HP bar above every visible bear.
  ctx.font = 'bold 15px system-ui, sans-serif';
  const tw = ctx.measureText('BLACK BEAR').width + 20;
  ctx.fillStyle = 'rgba(5,6,10,0.85)';
  ctx.fillRect(x - tw / 2, y - 96 * s, tw, 24);
  ctx.strokeStyle = 'rgba(255,80,50,0.7)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x - tw / 2, y - 96 * s, tw, 24);
  ctx.fillStyle = '#ffd9c2';
  ctx.textAlign = 'center';
  ctx.fillText('BLACK BEAR', x, y - 96 * s + 17);
  ctx.fillStyle = 'rgba(5,6,10,0.85)';
  ctx.fillRect(x - 42, y - 96 * s + 28, 84, 10);
  ctx.fillStyle = '#e2483a';
  ctx.fillRect(x - 41, y - 96 * s + 29, 82 * Math.max(0, Math.min(1, (b.hp ?? 6) / 6)), 8);
  ctx.textAlign = 'left';
}

function drawPlayer(ctx, state, x, y, t) {
  const p = state.player;
  // "YOU" label + pointer above the (enlarged) character.
  ctx.font = 'bold 15px system-ui, sans-serif';
  const tw = ctx.measureText('YOU').width + 22;
  ctx.fillStyle = 'rgba(5,6,10,0.85)';
  ctx.fillRect(x - tw / 2, y - 122, tw, 24);
  ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(x - tw / 2, y - 122, tw, 24);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText('YOU', x, y - 105);
  ctx.beginPath(); ctx.moveTo(x - 7, y - 98); ctx.lineTo(x + 7, y - 98); ctx.lineTo(x, y - 90); ctx.closePath();
  ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.textAlign = 'left';
  ctx.save();
  ctx.translate(x, y); ctx.scale(2.0, 2.0); ctx.translate(-x, -y);
  const bob = p.moving ? Math.sin(t * 10) * 2 : 0;
  ctx.fillStyle = 'rgba(5,8,3,0.45)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 17, 21, 6, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(x - 9, y + 6 + bob, 7, 13);
  ctx.fillRect(x + 3, y + 6 - bob, 7, 13);
  // Amber survival jacket with a bright outline — pops at any size.
  ctx.fillStyle = '#e8762a';
  ctx.beginPath(); ctx.ellipse(x, y - 2, 14.5, 16.5, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y - 2, 14.5, 16.5, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#a34e14';
  ctx.fillRect(x - 14, y - 6, 28, 5);
  ctx.fillStyle = '#8a4416'; // chest pocket, offset so the coat never reads as a cross
  ctx.fillRect(x - 11, y + 4, 7, 6);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 25, 9.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a3c10';
  ctx.beginPath(); ctx.arc(x, y - 28, 10.5, 0, 3.4); ctx.fill();
  const hx = x + 16 * p.dir, hy = y - 4 + (p.swing > 0 ? -8 : 0);
  if (p.hasTorch) {
    ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6 * p.dir, y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath(); ctx.ellipse(hx, hy - 6, 5.5, 10, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath(); ctx.ellipse(hx, hy - 4, 3, 5.5, 0, 0, 6.29); ctx.fill();
  } else if (p.hasAxe) {
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6 * p.dir, y + 2); ctx.lineTo(hx, hy - 6); ctx.stroke();
    ctx.fillStyle = '#c3c8cf';
    ctx.beginPath(); ctx.ellipse(hx + 3 * p.dir, hy - 8, 7.5, 5, 0.6 * p.dir, 0, 6.29); ctx.fill();
  }
  if (state.gatherTarget && state.gatherT > 0) {
    // Progress ring rides at the shoulder, clear of the YOU label.
    ctx.strokeStyle = 'rgba(5,6,10,0.6)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(x + 31, y - 33, 10, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(x + 31, y - 33, 10, -1.57, -1.57 + 6.29 * Math.min(1, state.gatherT / 1.1)); ctx.stroke();
  }
  ctx.restore();
}

// Floating gather popup: names the item being collected, ties the world
// node to the inventory chips.
function drawGatherPopup(ctx, state, cam, t) {
  const node = state.gatherTarget;
  if (!node || state.gatherT <= 0) return;
  const p = state.player;
  const x = p.x - cam.x, y = p.y - cam.y - 176 + Math.sin(t * 3) * 3;
  const text = node.kind === 'bush' ? '+2 BERRIES' : node.kind === 'pine' ? (node.resin ? '+1 LOG  +1 RESIN' : '+1 PINE LOG') : '+1 FLINT';
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(5,6,10,0.88)';
  ctx.fillRect(x - w / 2, y - 19, w, 30);
  ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - 19, w, 30);
  ctx.fillStyle = '#ffd23d';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
  ctx.textAlign = 'left';
  // dotted link from popup down to the node itself
  const nx = node.x - cam.x, ny = node.y - cam.y;
  ctx.strokeStyle = 'rgba(255,210,61,0.65)'; ctx.lineWidth = 2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(nx, ny - 30); ctx.stroke();
  ctx.setLineDash([]);
}

function drawMotes(ctx, state, world, cam, W, H, dark, t) {
  for (const m of world.motes) {
    const x = m.x - cam.x + Math.sin(t * m.sp + m.ph) * 14;
    const y = m.y - cam.y + Math.cos(t * m.sp * 0.8 + m.ph) * 10;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    if (dark > 0.25) {
      // Resin fireflies glow in the dark: one bright core, no halo —
      // keeps the night PNG small.
      ctx.fillStyle = 'rgba(190,255,120,0.9)';
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.29); ctx.fill();
    } else {
      // Golden resin dust drifting in the light shafts.
      ctx.fillStyle = 'rgba(255,205,130,0.65)';
      ctx.fillRect(x, y, 3.4, 2);
    }
  }
}

function drawNight(ctx, state, cam, W, H, dark, t) {
  if (!lightCanvas) { lightCanvas = document.createElement('canvas'); }
  if (lightCanvas.width !== W) { lightCanvas.width = W; lightCanvas.height = H; }
  const lc = lightCanvas.getContext('2d');
  lc.clearRect(0, 0, W, H);
  lc.fillStyle = `rgba(14,22,58,${dark})`;
  lc.fillRect(0, 0, W, H);
  lc.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, strength) => {
    // Stepped poster rings instead of a smooth gradient: four flat
    // discs, alpha rising toward the centre — same light-pool read,
    // a fraction of the PNG entropy.
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const rr = r * (1 - i / steps);
      lc.fillStyle = `rgba(0,0,0,${strength * 0.62})`;
      lc.beginPath(); lc.arc(x, y, rr, 0, 6.29); lc.fill();
    }
  };
  const p = state.player;
  hole(p.x - cam.x, p.y - cam.y, p.hasTorch ? 340 : 170, 0.97);
  for (const s of state.structures) {
    if (s.kind === 'campfire') hole(s.x - cam.x, s.y - cam.y, 350 + Math.sin(t * 9 + s.x) * 14, 0.98);
    if (s.kind === 'cabin') hole(s.x - cam.x, s.y - cam.y, 270, 0.92);
    if (s.kind === 'smokehouse') hole(s.x - cam.x, s.y - cam.y, 130, 0.65);
  }
  lc.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightCanvas, 0, 0);
  // Moon: pale disc + blue wash so the whole night stays readable.
  ctx.fillStyle = 'rgba(200,220,255,0.16)';
  ctx.beginPath(); ctx.arc(W - 130, 84, 40, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#dfe9ff';
  ctx.beginPath(); ctx.arc(W - 130, 84, 27, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,220,0.5)';
  ctx.beginPath(); ctx.arc(W - 140, 76, 6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(W - 120, 94, 4.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(110,150,255,0.10)';
  ctx.fillRect(0, 0, W, H);
}
