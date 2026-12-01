// frosthollow — main.ts
// Copy-pattern hand-in: salin game/ + screenshots/ ke MAKEFUN_OUTPUT_DIR,
// lalu tulis dossier.json dari buildDossier. Gim TIDAK dirender di sini.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
mkdirSync(outDir, { recursive: true });

for (const name of ['game', 'screenshots']) {
  const src = join(here, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) {
    console.error('missing: ' + src);
    process.exit(1);
  }
  cpSync(src, dst, { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier: string;
try {
  dossier = buildDossier(outDir, caps);
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('frosthollow dossier written to ' + join(outDir, 'dossier.json'));
console.log('game files: ' + countFiles(join(outDir, 'game')));

function countFiles(dir: string): number {
  let n = 0;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}
