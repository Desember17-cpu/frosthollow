// DUSKPINE — hand-in entrypoint for best-survival-game-20261130-2200.
// Copy pattern: this file only copies the committed game/ and screenshots/
// trees into MAKEFUN_OUTPUT_DIR and writes the dossier the scorer expects.
// Authored by hand for the Duskpine challenger build (@desember179).
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the output directory itself; never delete it (the grader's
// sandbox may own it) — only the copied children are ours to place.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

// Caps below are the bounty's own gate values for this competition; passing
// them here makes this program fail locally exactly where the scorer would.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`duskpine: dossier written to ${join(outDir, 'dossier.json')}`);
