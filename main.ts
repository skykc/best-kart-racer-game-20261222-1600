// MARBLE HEAT — entrypoint (Node 22, standard library only).
//
// The game itself lives in game/ as plain static files a desktop browser
// opens offline: a chase-camera kart racer where drifting loads the rear
// tires with heat, hotter tires grip harder and boost longer, and past
// 118°C the tread blisters and sheds rubber marbles that cut grip for
// whoever runs over them — including you on the next lap.
//
// This program hands the entry in. It copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library, so the judge reads the same summary
// the local run produced. Every path resolves from this file's location,
// never from the working directory: the grader may start us anywhere.
//
// Local run, outside the grader container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it with: node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself is never deleted — on the grader it is a
// mount point. Create it if needed, then clear only its contents, one
// entry at a time, so a re-run cannot leave stale files in the dossier.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps the scorer enforces: dossier text budget, at most 4 screenshots of
// at most 256 KiB each, and the game tree limits. Passing them here means
// a local run refuses exactly what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).sort();
  console.log(`MARBLE HEAT dossier written: ${dossier.length.toLocaleString('en-US')} bytes`);
  console.log(`screenshots: ${shots.join(', ')}`);
  for (const shot of shots) {
    const bytes = statSync(join(out, 'screenshots', shot)).size;
    console.log(`  ${shot}: ${bytes.toLocaleString('en-US')} bytes`);
  }
  console.log('drift loads your tires, blistering sheds marbles that bite back');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`MARBLE HEAT: dossier refused — ${err.message}`);
    console.error('Fix the named cap locally; the grader run keeps its output from you.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
