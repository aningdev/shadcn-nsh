/**
 * Package each catalog demo (`apps/website/demos/<id>.tsx`, from `scripts/registry/catalog.ts`), the site's
 * own page demos (`PAGE_DEMOS`: the themes page's showcase), the showcase app
 * (`apps/showcase/App.tsx`, framed on the home page) and the Theme Studio
 * (`apps/studio/App.tsx`, framed on `/studio`) with `nsh package --target web` into
 * apps/website/public/<name>/ (flattened index.html).
 *
 * The catalog's `--check` already guarantees every component has its demo, that the page demos
 * exist and that no other demo is orphaned; this script only packages the set, sorted by name so
 * the log is stable. The shared steps (the runtime first, the pool, the flattening) live in
 * `package-web.ts`.
 *
 * Each packaged page then gets the panel's `?idiom=` and `?theme=` (`player-options.ts`).
 *
 * The set's shared runtime and tables are then kept once, under `public/_nsh/`
 * (`share-packaged.ts`) — the difference between 1.1 GB and a couple of hundred MB. `--only`
 * leaves that alone: rebuilding `_nsh` from a few apps would break the other demos' pages.
 *
 * A full run first drops `public/demos/<id>/` for an `id` the catalog no longer packages: a renamed
 * or removed demo would otherwise stay behind as a page the checks keep measuring (`check:first-frame`
 * reads the directory, not the catalog) and keep shipping.
 *
 *   bun apps/website/scripts/build-demos.ts [--only <id>,<id>]   # one or a few, while iterating;
 *                                                                # `--only showcase` the app alone
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { catalog, PAGE_DEMOS } from "../../../scripts/registry/catalog";
import type { PaletteId } from "../demos/palettes";
import {
  ensureWebRuntime,
  PACKAGE_CONCURRENCY,
  packageOne,
  runPool,
  type WebPackage,
} from "./package-web";
import { addPlayerOptions } from "./player-options";
import { sharePackaged } from "./share-packaged";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(docsRoot, "../..");

/** An app's `nsh.json` id: its NSH Storage keys are `nsh:<id>:<key>`. */
function appId(cwd: string): string {
  return (JSON.parse(fs.readFileSync(path.join(cwd, "nsh.json"), "utf8")) as { id: string }).id;
}

const cat = catalog();
const paletteKey = (id: string) => `nsh:${id}:palette`;
const docsId = appId(cat.paths.demos);
const showcaseId = appId(path.join(repoRoot, "apps/showcase"));
const studioId = appId(path.join(repoRoot, "apps/studio"));

const demosPlayer = {
  base: "nsh-gallery" as PaletteId,
  palettes: [paletteKey(docsId)],
};
const showcasePlayer = {
  base: "nsh-gallery" as PaletteId,
  palettes: [paletteKey(showcaseId), paletteKey(docsId)],
  appearance: `nsh:${showcaseId}:appearance`,
};
const studioPlayer = {
  base: "nsh-gallery" as PaletteId,
  appearance: `nsh:${studioId}:appearance`,
  studio: `nsh:${studioId}:config`,
};

const args = process.argv.slice(2);
const onlyAt = args.indexOf("--only");
/** `--only <id>,<id>`: just those demos (the whole set otherwise). */
const onlyArg = onlyAt >= 0 ? args[onlyAt + 1] : undefined;
const only = onlyArg
  ? new Set(
      onlyArg
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    )
  : undefined;

/** The apps this script packages: the component demos, the page demos, and the showcase app. */
const apps: WebPackage[] = [
  ...cat.components.map((component) => component.demo),
  ...PAGE_DEMOS.map((id) => path.join(cat.paths.demos, `${id}.tsx`)),
].map((entry) => ({
  name: path.basename(entry, ".tsx"),
  entry,
  cwd: cat.paths.demos,
  outDir: path.join(docsRoot, "public", "demos", path.basename(entry, ".tsx")),
  after: (outDir: string, name: string) => addPlayerOptions(outDir, name, demosPlayer),
}));

// The showcase app is an app of its own (`nsh.json`, `theme.ts`, `tests/`), not a demo file: its
// entry resolves from its own directory. Its package goes to `public/showcase/`, which the home
// page frames (`ShowcaseFrame`).
apps.push({
  name: "showcase",
  entry: "App.tsx",
  cwd: path.join(repoRoot, "apps/showcase"),
  outDir: path.join(docsRoot, "public", "showcase"),
  after: (outDir: string, name: string) => addPlayerOptions(outDir, name, showcasePlayer),
});

// The Theme Studio is an app too: its package goes to `public/studio-app/`, framed on `/studio`.
// Not `public/studio/`: the prerendered `/studio` page is written as `studio/index.html`, and a
// static host serves a folder's `index.html` for `/studio`, so the two would take one path.
apps.push({
  name: "studio",
  entry: "App.tsx",
  cwd: path.join(repoRoot, "apps/studio"),
  outDir: path.join(docsRoot, "public", "studio-app"),
  after: (outDir: string, name: string) => addPlayerOptions(outDir, name, studioPlayer),
});

const entries = apps
  .filter((app) => !only || only.has(app.name))
  .sort((a, b) => a.name.localeCompare(b.name));

if (entries.length === 0) {
  console.error("The catalog has no component demos");
  process.exit(1);
}

if (!only) pruneStaleDemos();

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

if (!only) {
  const sharing = sharePackaged(entries, path.join(docsRoot, "public"));
  console.log(
    `${sharing.files} files kept once under public/_nsh/: ${mb(sharing.saved)} MB not copied per app, ` +
      `${mb(sharing.dropped)} MB of .gz/.br dropped`,
  );
  if (sharing.differing.length > 0) {
    console.error(
      `Same name, different bytes (kept with each app): ${sharing.differing.join(", ")}`,
    );
    process.exitCode = 1;
  }
}

/** Remove the packaged demos the catalog no longer has; `--only` leaves the rest alone. */
function pruneStaleDemos(): void {
  const demosDir = path.join(docsRoot, "public", "demos");
  if (!fs.existsSync(demosDir)) return;
  const keep = new Set(
    entries
      .filter((app) => app.outDir.startsWith(demosDir))
      .map((app) => path.basename(app.outDir)),
  );
  const stale = fs
    .readdirSync(demosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !keep.has(entry.name))
    .map((entry) => entry.name)
    .sort();
  for (const name of stale) fs.rmSync(path.join(demosDir, name), { recursive: true, force: true });
  if (stale.length > 0) console.log(`pruned stale demo(s): ${stale.join(", ")}`);
}

/** A byte count in MB, to one decimal. */
function mb(bytes: number): string {
  return (bytes / 1024 / 1024).toFixed(1);
}
