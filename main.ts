// Package Aurora Mail Run from the location of this file, even from another cwd.
// The flight deck and all four stills are already playable static content.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const limits: DossierCaps = {
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
  screenshots: { max: 4, max_bytes: 262144 },
  text_max_bytes: 163840,
};

mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(root, folder), join(destination, folder), { recursive: true });
}
const dossier = buildDossier(destination, limits);
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`Aurora Mail Run • dossier.json • ${dossier.byteLength} bytes`);
