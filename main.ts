// Lantern Vale — entry builder.
// Copies the playable game and its screenshots to the output directory and
// writes the dossier the judges read, using the kit's own builder unchanged.
// Deterministic: sorted file order, no timestamps, no network.

import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, 'out');

mkdirSync(outDir, { recursive: true });

// game/ — the static browser game, exactly as it plays from disk.
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });

// screenshots/ — real renders of the game's own code, in name order.
const shotsDir = join(outDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
const shots = readdirSync(join(here, 'screenshots'))
  .filter((name) => /\.(png|jpe?g)$/i.test(name))
  .sort();
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}
for (const name of shots) {
  cpSync(join(here, 'screenshots', name), join(shotsDir, name));
}

// dossier.json — source outline plus screenshots, capped as the kit asks.
const dossier = buildDossier(here, {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`Lantern Vale: game/, ${shots.length} screenshots and dossier.json (${dossier.length} bytes) written to ${outDir}`);
