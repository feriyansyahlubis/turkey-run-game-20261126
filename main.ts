// Gobble & Go — hand-in program for turkey-run-game-01.
// Node 22, standard library only. It gathers this repository's game/
// and screenshots/ into the grader's output directory and writes the
// dossier the judge reads, using the vendored make.fun library.
//
// The output directory itself is never removed: on the grader it is a
// mounted volume, and removing it fails. Only its contents are cleared,
// then the entry is copied in fresh. The program is deterministic: two
// runs over the same repository write byte-identical files.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function clearDirectoryContents(dir) {
  // Remove every child entry, never the directory itself.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  if (!lstatSync(dir).isDirectory()) {
    rmSync(dir, { force: true });
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyEntry(name) {
  const source = join(repoRoot, name);
  if (!existsSync(source)) return;
  cpSync(source, join(outputDir, name), { recursive: true });
}

clearDirectoryContents(outputDir);
copyEntry('game');
copyEntry('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// Report what was handed in, one line per top-level entry.
const handedIn = readdirSync(outputDir).sort().join(', ');
process.stdout.write(`gobble-and-go: wrote ${handedIn} to ${dirname(join(outputDir, 'dossier.json'))}\n`);
