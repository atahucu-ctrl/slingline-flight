// SLINGLINE — the crate swings, you fly the pendulum (Node 22, standard
// library only). The game is this directory's game/ folder: static files, no
// library, no network request, played with keyboard and mouse. Fly a bush
// plane on 24 sunset sling sorties over an archipelago: a crate hangs on a
// 30 m cable and swings as a real pendulum — roll and pitch pump or damp it,
// swing feeds trim pull, drag, stall speed and cable tension. Damp her,
// drop the crate in the ship-deck or island ring, or cut the cable and live.
// 24 sorties x 6 loads x 4 airframes x 3 winds = 1,728 sling flights,
// 36 refits, 42 feats, 42 faults, 5,184 medals.
// This program hands the entry in: it copies game/ and screenshots/ beside
// this file to /output and writes /output/dossier.json with the vendored
// make.fun library. The first screenshot by name is the cover.
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('SLINGLINE dossier written to ' + join(out, 'dossier.json'));
