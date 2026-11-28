// Hands the entry in: copies this directory's app/ and screenshots/ into the output directory, then writes
// dossier.json there. The dossier must be exactly what the vendored library produces from the copied files, so
// app/ and screenshots/ are the only input and vendor/ is never edited. MAKEFUN_OUTPUT_DIR names the directory;
// the grader's /output is the default.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's gate.json: text_max_bytes shapes the dossier, the rest only refuse what the scorer would refuse.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const root = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const page = join(root, 'app', 'index.html');

const refuse = (why: string): never => {
  console.error(`main.ts: cannot build the entry: ${why}`);
  process.exit(1);
};

if (!existsSync(page)) refuse(`no page at app/index.html (an app needs its page at the root of app/)`);

mkdirSync(outDir, { recursive: true });
for (const dir of ['app', 'screenshots']) {
  const from = join(root, dir);
  if (existsSync(from)) cpSync(from, join(outDir, dir), { recursive: true });
}

let dossier;
try {
  dossier = buildDossier(outDir, CAPS);
} catch (error) {
  refuse((error as Error).message);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`main.ts: app/ and screenshots/ copied to ${outDir}; dossier.json written (${dossier.length} bytes)`);
