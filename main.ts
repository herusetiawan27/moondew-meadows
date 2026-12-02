// Moondew Meadows — the hand-in program for make.fun's best gardening game.
//
// The game itself is the static site in game/ (open game/index.html in a
// browser and play; there is no build step). This program's one job is to
// hand that game in the way the competition expects: copy game/ and
// screenshots/ from beside this file into the output directory, then write
// the dossier the judge reads with buildDossier from the vendored library.
//
// Run it locally the same way the grader does, with MAKEFUN_OUTPUT_DIR
// standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: the dossier text is capped at 160 KiB,
// screenshots at 4 files of 256 KiB each, and game/ at 993 entries, 48 MiB
// in all, with no path under it longer than 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// A friendly pre-flight before the library's own verdict: the problems a
// maker can fix in a minute (a missing page, a fifth screenshot, one image
// over the size cap) are cheaper to read here than as a dossier refusal.
function preflightProblems(dir: string): string[] {
  const problems: string[] = [];
  if (!existsSync(join(dir, 'game', 'index.html'))) {
    problems.push('game/index.html is missing — the page the browser opens must sit at game/\'s root');
  }
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length > caps.screenshots.max) {
      problems.push(`screenshots/ holds ${shots.length} files (max ${caps.screenshots.max}): ${shots.join(', ')}`);
    }
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > caps.screenshots.max_bytes) {
        problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
      }
    }
  }
  return problems;
}

const problems = preflightProblems(outputDir);
if (problems.length > 0) {
  console.error('main.ts: not handed in — fix these first:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Moondew Meadows handed in: dossier.json (${dossier.length} bytes) written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the dossier library refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
