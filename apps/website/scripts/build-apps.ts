/**
 * Package the apps the site frames as standalone pages — the showcase app
 * (`apps/showcase/App.tsx`, framed on the home page) and the Theme Studio
 * (`apps/studio/App.tsx`, framed on `/studio`) — with `nsh package --target web` into
 * `apps/website/public/<name>/` (flattened index.html).
 *
 * Component demos are not packaged here: the player (`build-player.ts`) hosts every one of them,
 * selected with `?demo=<id>`. The shared steps (the runtime first, the pool, the flattening) live
 * in `package-web.ts`. Each packaged page then gets its panel's `?idiom=` and `?theme=`
 * (`player-options.ts`).
 *
 * A full run removes the retired `public/demos/` directory: those per-demo packages are no longer
 * produced or referenced.
 *
 *   bun apps/website/scripts/build-apps.ts [--only showcase,studio]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { PaletteId } from "../../showcase/lib/palettes";
import {
  ensureWebRuntime,
  PACKAGE_CONCURRENCY,
  packageOne,
  runPool,
  type WebPackage,
} from "./package-web";
import { addPlayerOptions } from "./player-options";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(docsRoot, "../..");

/** An app's `nsh.json` id: its NSH Storage keys are `nsh:<id>:<key>`. */
function appId(cwd: string): string {
  return (JSON.parse(fs.readFileSync(path.join(cwd, "nsh.json"), "utf8")) as { id: string }).id;
}

const showcaseId = appId(path.join(repoRoot, "apps/showcase"));
const studioId = appId(path.join(repoRoot, "apps/studio"));
const docsId = appId(path.join(docsRoot, "demos"));
const showcasePlayer = {
  base: "nsh-gallery" as PaletteId,
  palettes: [`nsh:${showcaseId}:palette`, `nsh:${docsId}:palette`],
  appearance: `nsh:${showcaseId}:appearance`,
};
const studioPlayer = {
  base: "nsh-gallery" as PaletteId,
  appearance: `nsh:${studioId}:appearance`,
  studio: `nsh:${studioId}:config`,
};

const args = process.argv.slice(2);
const onlyAt = args.indexOf("--only");
/** `--only <name>,<name>`: just those apps (both otherwise). */
const onlyArg = onlyAt >= 0 ? args[onlyAt + 1] : undefined;
const only = onlyArg
  ? new Set(
      onlyArg
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    )
  : undefined;

/** The apps this script packages. */
const apps: WebPackage[] = [
  // The showcase app is an app of its own (`nsh.json`, `theme.ts`, `tests/`), not a demo file: its
  // entry resolves from its own directory. Its package goes to `public/showcase/`, which the home
  // page frames (`ShowcaseFrame`).
  {
    name: "showcase",
    entry: "App.tsx",
    cwd: path.join(repoRoot, "apps/showcase"),
    outDir: path.join(docsRoot, "public", "showcase"),
    after: (outDir: string, name: string) => addPlayerOptions(outDir, name, showcasePlayer),
  },
  // The Theme Studio is an app too: its package goes to `public/studio-app/`, framed on `/studio`.
  // Not `public/studio/`: the prerendered `/studio` page is written as `studio/index.html`, and a
  // static host serves a folder's `index.html` for `/studio`, so the two would take one path.
  {
    name: "studio",
    entry: "App.tsx",
    cwd: path.join(repoRoot, "apps/studio"),
    outDir: path.join(docsRoot, "public", "studio-app"),
    after: (outDir: string, name: string) => addPlayerOptions(outDir, name, studioPlayer),
  },
];

const entries = apps
  .filter((app) => !only || only.has(app.name))
  .sort((a, b) => a.name.localeCompare(b.name));

if (entries.length === 0) {
  console.error(`No app matched --only ${onlyArg ?? ""}`.trim());
  process.exit(1);
}

if (!only) {
  fs.rmSync(path.join(docsRoot, "public", "demos"), { recursive: true, force: true });
}

ensureWebRuntime();

const started = Date.now();
const failed = await runPool(entries, PACKAGE_CONCURRENCY, packageOne);
const elapsedSec = ((Date.now() - started) / 1000).toFixed(1);

if (failed) {
  console.error(
    `\n${failed} app(s) failed in ${elapsedSec}s. Is \`nsh\` installed and web target available?`,
  );
  process.exit(1);
}

console.log(`\n${entries.length} apps packaged under apps/website/public/ in ${elapsedSec}s`);
