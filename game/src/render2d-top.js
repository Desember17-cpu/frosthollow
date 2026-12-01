// frosthollow — render2d-top.js — varian 2D A: canvas top-down salju.
import { daylight, isNight } from './state.js';

export function createTopRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 720;
  canvas.width = W; canvas.height = H;
  function worldToScreen(x, z, w) {
    return { x: W / 2 + (x - w.player.x) * 34, y: H / 2 + (z - w.player.z) * 34 + 40 };
  }
  function drawPine(s, r) {
    ctx.fillStyle = '#1d4d33';
    ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f8ff';
    ctx.beginPath(); ctx.arc(s.x - r * 0.25, s.y - r * 0.25, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3d28';
    ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.18, 0, Math.PI * 2); ctx.fill();
  }
  return {
    render(w, t) {
      const dl = daylight(w);
      const night = isNight(w);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      if (night) { g.addColorStop(0, '#0a1626'); g.addColorStop(1, '#12283f'); }
      else { g.addColorStop(0, '#bcd8ee'); g.addColorStop(1, '#eef4fa'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // Aurora pita
      if (w.aurora > 0.3) {
        ctx.globalAlpha = w.aurora * 0.4;
        ctx.fillStyle = '#39e6a3';
        ctx.beginPath();
        ctx.moveTo(0, 60);
        for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 60 + Math.sin(x * 0.01 + t) * 26);
        for (let x = W; x >= 0; x -= 40) ctx.lineTo(x, 130 + Math.sin(x * 0.01 + t) * 26);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // Jejak kaki
      ctx.fillStyle = 'rgba(160,180,200,0.7)';
      for (const f of w.footprints) {
        const s = worldToScreen(f.x, f.z, w);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      }
      // Lubang es
      for (const h of w.holes) {
        const s = worldToScreen(h.x, h.z, w);
        ctx.fillStyle = '#2a6ea8';
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7ec4ee';
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Pinus
      for (const p of w.pines) {
        const s = worldToScreen(p.x, p.z, w);
        if (s.x < -40 || s.x > W + 40 || s.y < -40 || s.y > H + 40) continue;
        drawPine(s, 16 * p.s);
      }
      // Log
      for (const l of w.logs) {
        if (l.taken) continue;
        const s = worldToScreen(l.x, l.z, w);
        ctx.fillStyle = '#8a6238';
        ctx.fillRect(s.x - 16, s.y - 6, 32, 12);
        ctx.fillStyle = '#c9a06a';
        ctx.beginPath(); ctx.arc(s.x + 16, s.y, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Shelter
      if (w.shelter.built) {
        const s = worldToScreen(w.shelter.x, w.shelter.z, w);
        ctx.fillStyle = '#dde9f5';
        ctx.fillRect(s.x - 55, s.y - 40, 110, 80);
        ctx.fillStyle = '#f6faff';
        ctx.beginPath(); ctx.moveTo(s.x - 62, s.y - 40); ctx.lineTo(s.x, s.y - 72); ctx.lineTo(s.x + 62, s.y - 40); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2b1d12'; ctx.fillRect(s.x - 12, s.y + 8, 24, 32);
        ctx.fillStyle = '#223'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SNOW-SHELTER', s.x, s.y - 82);
      }
      // Campfire + cahaya
      if (w.fire.lit) {
        const s = worldToScreen(w.fire.x, w.fire.z, w);
        const glow = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 120 + Math.sin(t * 5) * 10);
        glow.addColorStop(0, 'rgba(255,160,46,0.55)'); glow.addColorStop(1, 'rgba(255,160,46,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(s.x, s.y, 130, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#777';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * 16, s.y + Math.sin(a) * 16, 6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ff8c2e';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 26 - Math.sin(t * 9) * 4); ctx.lineTo(s.x - 12, s.y + 8); ctx.lineTo(s.x + 12, s.y + 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 14); ctx.lineTo(s.x - 6, s.y + 6); ctx.lineTo(s.x + 6, s.y + 6); ctx.closePath(); ctx.fill();
      }
      // Serigala
      for (const wolf of w.wolves) {
        const s = worldToScreen(wolf.x, wolf.z, w);
        ctx.fillStyle = wolf.flash > 0 ? '#ffdddd' : '#e8eef2';
        ctx.beginPath(); ctx.ellipse(s.x, s.y, 26, 13, Math.atan2(w.player.z - wolf.z, w.player.x - wolf.x), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s.x + 24, s.y - 4, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff2222';
        ctx.beginPath(); ctx.arc(s.x + 28, s.y - 7, 3, 0, Math.PI * 2); ctx.fill();
        if (wolf.state === 'attack') {
          ctx.fillStyle = '#ff2222'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('!', s.x, s.y - 24);
        }
      }
      // Pemain (parka merah)
      const ps = worldToScreen(w.player.x, w.player.z, w);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(ps.x, ps.y + 16, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c23b2e';
      ctx.beginPath(); ctx.arc(ps.x, ps.y, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8b98a';
      ctx.beginPath(); ctx.arc(ps.x, ps.y - 4, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath(); ctx.arc(ps.x, ps.y - 6, 10, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ps.x, ps.y); ctx.lineTo(ps.x + Math.sin(w.player.face) * 24, ps.y + Math.cos(w.player.face) * 24); ctx.stroke();
      // Label arah bahaya
      ctx.fillStyle = night ? '#ffd' : '#223';
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(night ? '🌌 MALAM — AURORA PENUH · SERIGALA MENDEKAT' : '☀️ SIANG — KUMPULKAN LOG SEBELUM MALAM', 24, H - 24);
      if (w.blizzard > 0.5) {
        ctx.fillStyle = 'rgba(255,255,255,' + (w.blizzard * 0.35) + ')';
        for (let i = 0; i < 120; i++) {
          const x = ((i * 97 + t * 300) % W), y = ((i * 57 + t * 200) % H);
          ctx.fillRect(x, y, 4, 2);
        }
      }
    },
  };
}
