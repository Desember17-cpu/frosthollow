// frosthollow — render2d-side.js — varian 2D B: canvas side-view hutan pinus.
import { daylight, isNight } from './state.js';

export function createSideRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 720;
  canvas.width = W; canvas.height = H;
  const GROUND = 560;
  function sx(x, w) { return W / 2 + (x - w.player.x) * 46; }
  function drawPineSide(x, h, s) {
    ctx.fillStyle = '#5a3d28'; ctx.fillRect(x - 5 * s, GROUND - 30 * s, 10 * s, 30 * s);
    ctx.fillStyle = '#1d4d33';
    for (let k = 0; k < 3; k++) {
      const y = GROUND - 20 * s - k * 34 * s, ww = (46 - k * 12) * s;
      ctx.beginPath(); ctx.moveTo(x, y - 44 * s); ctx.lineTo(x - ww, y); ctx.lineTo(x + ww, y); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#f4f8ff';
    ctx.beginPath(); ctx.moveTo(x, GROUND - 150 * s); ctx.lineTo(x - 20 * s, GROUND - 118 * s); ctx.lineTo(x + 20 * s, GROUND - 118 * s); ctx.closePath(); ctx.fill();
  }
  return {
    render(w, t) {
      const dl = daylight(w);
      const night = isNight(w);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      if (night) { g.addColorStop(0, '#060d1a'); g.addColorStop(0.6, '#0d2036'); g.addColorStop(1, '#1a2f45'); }
      else { g.addColorStop(0, '#8fb8dd'); g.addColorStop(0.6, '#cfe2f2'); g.addColorStop(1, '#eef4fa'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // Bulan / matahari
      ctx.fillStyle = night ? '#f4f1de' : '#fff2b0';
      ctx.beginPath(); ctx.arc(1080, 110, night ? 42 : 52, 0, Math.PI * 2); ctx.fill();
      // Aurora
      if (w.aurora > 0.3) {
        ctx.globalAlpha = w.aurora * 0.45;
        ctx.fillStyle = '#39e6a3';
        ctx.beginPath(); ctx.moveTo(0, 90);
        for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 90 + Math.sin(x * 0.008 + t) * 30);
        for (let x = W; x >= 0; x -= 40) ctx.lineTo(x, 170 + Math.sin(x * 0.008 + t) * 30);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // Pegunungan
      ctx.fillStyle = night ? '#16283e' : '#a9c4de';
      ctx.beginPath(); ctx.moveTo(0, 420);
      for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 380 + Math.sin(x * 0.01 + 2) * 46);
      ctx.lineTo(W, GROUND); ctx.lineTo(0, GROUND); ctx.closePath(); ctx.fill();
      // Hutan latar (parallax)
      for (const p of w.pines) {
        const x = sx(p.x, w) * 0.6 + 200;
        if (x < -80 || x > W + 80) continue;
        drawPineSide(x, 0, 0.55 * p.s);
      }
      // Tanah salju
      ctx.fillStyle = night ? '#c7d6e6' : '#f2f7fc';
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = 'rgba(180,200,220,0.5)';
      for (let i = 0; i < 12; i++) ctx.fillRect((i * 211) % W, GROUND + 30 + (i % 4) * 30, 90, 8);
      // Lubang es
      for (const h of w.holes) {
        const x = sx(h.x, w);
        ctx.fillStyle = '#2a6ea8';
        ctx.beginPath(); ctx.ellipse(x, GROUND + 40, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7ec4ee';
        ctx.beginPath(); ctx.ellipse(x, GROUND + 40, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Pinus depan
      for (const p of w.pines) {
        const x = sx(p.x, w);
        if (x < -80 || x > W + 80) continue;
        drawPineSide(x, 0, p.s);
      }
      // Log
      for (const l of w.logs) {
        if (l.taken) continue;
        const x = sx(l.x, w);
        ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 26, GROUND - 12, 52, 12);
        ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.arc(x + 26, GROUND - 6, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Shelter
      if (w.shelter.built) {
        const x = sx(w.shelter.x, w);
        ctx.fillStyle = '#dde9f5'; ctx.fillRect(x - 70, GROUND - 110, 140, 110);
        ctx.fillStyle = '#f6faff';
        ctx.beginPath(); ctx.moveTo(x - 80, GROUND - 110); ctx.lineTo(x, GROUND - 165); ctx.lineTo(x + 80, GROUND - 110); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2b1d12'; ctx.fillRect(x - 16, GROUND - 58, 32, 58);
        ctx.fillStyle = '#223'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SNOW-SHELTER', x, GROUND - 178);
      }
      // Campfire
      if (w.fire.lit) {
        const x = sx(w.fire.x, w);
        const glow = ctx.createRadialGradient(x, GROUND - 30, 4, x, GROUND - 30, 150);
        glow.addColorStop(0, 'rgba(255,160,46,0.5)'); glow.addColorStop(1, 'rgba(255,160,46,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, GROUND - 30, 150, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#777';
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 20 + i * 10, GROUND - 4, 7, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#ff8c2e';
        ctx.beginPath(); ctx.moveTo(x, GROUND - 78 - Math.sin(t * 9) * 6); ctx.lineTo(x - 18, GROUND - 8); ctx.lineTo(x + 18, GROUND - 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.moveTo(x, GROUND - 44); ctx.lineTo(x - 9, GROUND - 8); ctx.lineTo(x + 9, GROUND - 8); ctx.closePath(); ctx.fill();
        // Asap
        ctx.fillStyle = 'rgba(200,200,200,0.5)';
        ctx.beginPath(); ctx.arc(x + Math.sin(t) * 8, GROUND - 110 - Math.sin(t * 0.7) * 10, 12, 0, Math.PI * 2); ctx.fill();
      }
      // Serigala (side profile)
      for (const wolf of w.wolves) {
        const x = sx(wolf.x, w);
        const y = GROUND + (wolf.z - w.player.z) * 6;
        ctx.fillStyle = wolf.flash > 0 ? '#ffdddd' : '#e8eef2';
        ctx.fillRect(x - 34, y - 42, 68, 26);
        ctx.beginPath(); ctx.arc(x + 34, y - 34, 14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + 28, y - 46); ctx.lineTo(x + 34, y - 60); ctx.lineTo(x + 40, y - 46); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff2222'; ctx.beginPath(); ctx.arc(x + 40, y - 36, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8eef2';
        ctx.fillRect(x - 28, y - 16, 8, 16); ctx.fillRect(x + 20, y - 16, 8, 16);
        ctx.fillRect(x - 34, y - 36, 22, 7);
        if (wolf.state === 'attack') {
          ctx.fillStyle = '#ff2222'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('!', x, y - 70);
        }
      }
      // Pemain side-view
      const px = W / 2, py = GROUND;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(px, py + 4, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c23b2e';
      ctx.fillRect(px - 16, py - 72, 32, 52);
      ctx.beginPath(); ctx.arc(px, py - 72, 16, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(px + 4, py - 92, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.arc(px + 4, py - 96, 15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.fillRect(px - 14, py - 20, 10, 20); ctx.fillRect(px + 4, py - 20, 10, 20);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(px - 26, py - 66, 10, 34);
      ctx.fillStyle = night ? '#ffd' : '#223';
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(night ? '🌌 MALAM — AURORA PENUH · SERIGALA MENDEKAT' : '☀️ SIANG — KUMPULKAN LOG SEBELUM MALAM', 24, H - 24);
      if (w.blizzard > 0.5) {
        ctx.fillStyle = 'rgba(255,255,255,' + (w.blizzard * 0.3) + ')';
        for (let i = 0; i < 140; i++) {
          ctx.fillRect((i * 97 + t * 320) % W, (i * 57 + t * 240) % H, 4, 2);
        }
      }
    },
  };
}
