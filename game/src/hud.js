// frosthollow — hud.js — HUD DOM: bar, inventory, craft, pesan, jam.
import { RECIPES, canCraft, isNight } from './state.js';

export function buildHud(w) {
  const el = document.getElementById('hud');
  el.innerHTML =
    '<div class="hud-top">' +
    '<div class="title">FROSTHOLLOW <span id="day">DAY 1</span></div>' +
    '<div class="clock" id="clock">SIANG</div></div>' +
    '<div class="bars">' +
    '<div class="bar"><span>HEALTH</span><div class="track"><div id="hp" class="fill hp"></div></div><b id="hpv">82</b></div>' +
    '<div class="bar"><span>HUNGER</span><div class="track"><div id="hu" class="fill hu"></div></div><b id="huv">74</b></div>' +
    '<div class="bar"><span>WARMTH</span><div class="track"><div id="wa" class="fill wa"></div></div><b id="wav">68</b></div>' +
    '</div>' +
    '<div class="inv" id="inv"></div>' +
    '<div class="obj" id="obj"></div>' +
    '<div class="craft" id="craft" style="display:none"></div>' +
    '<div class="hint">WASD gerak &nbsp;·&nbsp; E kumpul / mancing &nbsp;·&nbsp; C craft &nbsp;·&nbsp; F api &nbsp;·&nbsp; 1-4 pilih craft</div>';
  return el;
}

function bar(id, v) {
  const f = document.getElementById(id);
  if (f) f.style.width = Math.max(0, Math.min(100, v)) + '%';
}

export function updateHud(w) {
  const day = document.getElementById('day');
  if (day) day.textContent = 'DAY ' + w.day;
  const clock = document.getElementById('clock');
  if (clock) {
    const night = isNight(w);
    clock.textContent = w.blizzard > 0.5 ? 'BLIZZARD' : (night ? 'MALAM · AURORA' : 'SIANG');
    clock.className = 'clock' + (night ? ' night' : '') + (w.blizzard > 0.5 ? ' storm' : '');
  }
  bar('hp', w.player.hp); bar('hu', w.player.hunger); bar('wa', w.player.warmth);
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = Math.round(v); };
  set('hpv', w.player.hp); set('huv', w.player.hunger); set('wav', w.player.warmth);
  const inv = document.getElementById('inv');
  if (inv) inv.innerHTML =
    '<span>🪵 LOG ' + w.inv.logs + '</span><span>🐟 FISH ' + w.inv.fish + '</span>' +
    '<span>🦊 FUR ' + w.inv.fur + '</span><span>🪨 STONE ' + w.inv.stone + '</span>' +
    '<span>🔥 FUEL ' + Math.round(w.fire.fuel) + '%</span>';
  const obj = document.getElementById('obj');
  if (obj) obj.textContent = '◎ ' + w.msg;
  const craft = document.getElementById('craft');
  if (craft) {
    if (w.craftOpen) {
      craft.style.display = 'block';
      craft.innerHTML = '<b>CRAFT — pilih 1-4 (ikan = makan ATAU bakar!)</b>' + RECIPES.map((r, i) => {
        const ok = canCraft(w, r);
        const cost = Object.entries(r.cost).map(([k, v]) => v + ' ' + k).join(' + ');
        return '<div class="recipe' + (w.craftSel === i ? ' sel' : '') + (ok ? '' : ' no') + '">' +
          (i + 1) + '. ' + r.name + ' — ' + cost + ' · ' + r.desc + (ok ? ' ✓' : ' ✗') + '</div>';
      }).join('');
    } else craft.style.display = 'none';
  }
  const flash = document.getElementById('hitflash');
  if (flash) flash.style.opacity = w.hitFlash > 0 ? String(0.45 * w.hitFlash) : '0';
}
