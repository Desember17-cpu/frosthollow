// frosthollow — input.js — keyboard + mouse, tanpa network.
export function bindInput() {
  const input = { up: false, down: false, left: false, right: false, mouseX: 0, mouseY: 0 };
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    sync();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
    if (window.__fh && window.__fh.onKey) window.__fh.onKey(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; sync(); });
  window.addEventListener('mousemove', (e) => { input.mouseX = e.clientX; input.mouseY = e.clientY; });
  window.addEventListener('blur', () => { for (const k of Object.keys(keys)) keys[k] = false; sync(); });
  function sync() {
    input.up = !!(keys['w'] || keys['arrowup']);
    input.down = !!(keys['s'] || keys['arrowdown']);
    input.left = !!(keys['a'] || keys['arrowleft']);
    input.right = !!(keys['d'] || keys['arrowright']);
  }
  return input;
}
