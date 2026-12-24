/**
 * Package the docs player (`apps/website/demos/App.tsx`) once for the web into
 * `apps/website/public/player/`: one app that hosts every demo, each demo's module a chunk of its
 * own fetched when the page names it, so the runtime is downloaded once and cached across demos
 * (instead of packaging each demo as a page of its own).
 *
 * The page takes the panel's `?demo=<id>` (written to NSH Storage for the player to read; a running
 * player takes the next as a message),
 * `?idiom=phone|desktop` and `?theme=light|dark` through `player-options.ts`. The shared steps (the runtime, the flattening) are `package-web.ts`'s.
 *
 *   bun apps/website/scripts/build-player.ts
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { catalog } from "../../../scripts/registry/catalog";
import { type PaletteId, PREFERENCES_KEY } from "../../showcase/lib/palettes";
import { ensureWebRuntime, packageOne } from "./package-web";
import { addPlayerOptions } from "./player-options";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** An app's `nsh.json` id: its NSH Storage keys are `nsh:<id>:<key>`. */
function appId(cwd: string): string {
  return (JSON.parse(fs.readFileSync(path.join(cwd, "nsh.json"), "utf8")) as { id: string }).id;
}

const cat = catalog();
const docsId = appId(cat.paths.demos);
const playerTheme = {
  base: "nsh-gallery" as PaletteId,
  preferences: `nsh:${docsId}:${PREFERENCES_KEY}`,
  demo: `nsh:${docsId}:demo`,
};
const outDir = path.join(docsRoot, "public", "player");

ensureWebRuntime();
await packageOne({
  name: "player",
  entry: "App.tsx",
  cwd: cat.paths.demos,
  outDir,
  after: (buildDir: string, name: string) => addPlayerOptions(buildDir, name, playerTheme),
});
console.log(`player → ${path.relative(process.cwd(), outDir)}`);
