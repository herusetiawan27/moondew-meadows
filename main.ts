// Moondew Meadows — the hand-in program for the best gardening game
// bounty. The game itself is the static site in game/ (open
// game/index.html in a desktop browser and play; no build step, no
// network). This program copies game/ and screenshots/ beside it into
// the output directory and writes dossier.json there with the vendored
// make.fun library, exactly as the grader will rebuild it.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.)

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses what the gate
// would refuse: at most 4 screenshots of 256 KiB each, at most 993
// files and 48 MiB under game/, no game/ path over 1,000 bytes, and
// the dossier's source text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(out, { recursive: true });
// Fail fast with a plain message when the playable game is missing,
// instead of handing in an empty game/ folder.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('dossier refused: game/index.html is missing');
  process.exitCode = 1;
  process.exit(1);
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(out, 'screenshots')).length;
  console.log(`Moondew Meadows handed in: dossier.json ${dossier.length} bytes, ${shotCount} screenshots -> ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
}
