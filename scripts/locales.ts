// Installs the library's words, `packages/ui/locales/ui.yml`, into this repository's apps as
// each app's `locales/ui.yml`, the file `nsh/i18n` reads: what the registry's `i18n` item does
// for a user's app. A symlink where the system makes one, so an edit to the library's file reaches
// a running app; a copy where the system refuses one (Windows without Developer Mode), which goes
// stale when the library's words change: run `bun install` again after pulling. Never commit an
// app's `ui.yml`, as a symlink least of all: git on Windows checks a symlink out as a one-line text
// file, and the app shows raw keys (`zh-SG.ui.colorPicker.formatHex`). The installed files are
// ignored by git; `scripts/lint/boundary.test.ts` checks they are the library's file and that every
// app's `locales` directory is listed here. `nsh` reads files, not a linked directory, so each
// app gets the file itself. Runs as the root `postinstall`.

import { copyFileSync, lstatSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const library = join(root, "packages/ui/locales/ui.yml");

/** The apps of this repository that read the library's words. */
export const LOCALE_TARGETS = [
  "apps/gallery/locales/ui.yml",
  "apps/gallery/tests/locales/ui.yml",
  "apps/showcase/locales/ui.yml",
  "apps/showcase/tests/locales/ui.yml",
  "apps/studio/locales/ui.yml",
  "apps/studio/tests/locales/ui.yml",
  "apps/website/demos/locales/ui.yml",
] as const;

function install(target: string): "linked" | "copied" {
  const path = join(root, target);
  mkdirSync(dirname(path), { recursive: true });
  try {
    lstatSync(path);
    rmSync(path, { force: true });
  } catch {
    // Not there yet.
  }
  try {
    symlinkSync(relative(dirname(path), library), path, "file");
    return "linked";
  } catch {
    // A system that refuses symlinks (Windows without Developer Mode): copy instead.
  }
  copyFileSync(library, path);
  return "copied";
}

if (import.meta.main) {
  const copied = LOCALE_TARGETS.filter((target) => install(target) === "copied");
  if (copied.length > 0) {
    console.warn(
      `locales: copied the library's ui.yml into ${copied.length} apps (no symlinks here); run \`bun install\` again after pulling, or turn on Developer Mode for links that stay current`,
    );
  }
}
