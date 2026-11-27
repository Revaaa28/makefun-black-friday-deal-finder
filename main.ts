// The Drop List — hand-in program for black-friday-deal-finder-01.
//
// The site itself is the plain static bundle in app/ (HTML, CSS and ES
// modules; no build step, and nothing it shows is fetched from the
// network). This program packages that site for the competition: it
// copies app/ and screenshots/ into the output directory and writes
// dossier.json there with the make.fun frontend library vendored in
// vendor/. The library file must stay exactly as the kit shipped it —
// the scorer rebuilds the dossier with its own copy and compares bytes.
//
// Run it locally the same way the grader does, with MAKEFUN_OUTPUT_DIR
// naming the target directory:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps passed to buildDossier are the competition's own: at most 4
// screenshots of 256 KiB each, at most 993 files and 16 MiB in app/, and
// the dossier text capped at 160 KiB.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(target, { recursive: true });
cpSync(join(root, "app"), join(target, "app"), { recursive: true });

const shotsDir = join(target, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), shotsDir, { recursive: true });
}

writeFileSync(join(target, "dossier.json"), buildDossier(target, DOSSIER_CAPS));
