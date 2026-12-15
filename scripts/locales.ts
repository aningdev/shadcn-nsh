// Installs the library's words, `packages/ui/locales/ui.yml`, into this repository's apps as
// each app's `locales/ui.yml`, the file `nsh/i18n` reads: what the registry's `i18n` item does
// for a user's app. A symlink where the system makes one, so an edit to the library's file reaches
// a running app; a copy on Windows, whose git and file system do not make one without Developer
// Mode. The installed files are ignored by git; `scripts/lint/boundary.test.ts` checks they are
// the library's file. Runs as the root `postinstall`.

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
  if (process.platform !== "win32") {
    try {
      symlinkSync(relative(dirname(path), library), path);
      return "linked";
    } catch {
      // A file system that refuses symlinks: copy instead.
    }
  }
  copyFileSync(library, path);
  return "copied";
}

if (import.meta.main) {
  for (const target of LOCALE_TARGETS) install(target);
}
