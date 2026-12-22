import fs from "node:fs";
import path from "node:path";

import type { NshUiConfig } from "../types";

/** True when `candidate` sits strictly inside `root` (`root` itself and sibling prefixes return false). */
export function isSubpath(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return (
    relative !== "" &&
    relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function resolveRealTarget(targetPath: string, seen = new Set<string>()): string {
  const missing: string[] = [];
  let current = path.resolve(targetPath);
  for (;;) {
    try {
      const real = fs.realpathSync(current);
      return missing.length === 0 ? real : path.join(real, ...missing);
    } catch {
      try {
        const stat = fs.lstatSync(current);
        if (stat.isSymbolicLink()) {
          if (seen.has(current)) {
            throw new Error(`Symlink loop detected at ${targetPath}`);
          }
          seen.add(current);
          const resolvedLink = path.resolve(path.dirname(current), fs.readlinkSync(current));
          const realTarget = resolveRealTarget(resolvedLink, seen);
          return missing.length === 0 ? realTarget : path.join(realTarget, ...missing);
        }
      } catch (err) {
        if (err instanceof Error && err.message.startsWith("Symlink loop detected")) throw err;
      }
      const parent = path.dirname(current);
      if (parent === current) {
        return missing.length === 0 ? current : path.join(current, ...missing);
      }
      missing.unshift(path.basename(current));
      current = parent;
    }
  }
}

/**
 * Resolve `target` against `uiRoot` and verify it remains strictly inside `uiRoot`
 * (including after symlink resolution). Throws a descriptive error naming `itemName` and `target`
 * on absolute paths or escapes.
 */
export function resolveSafeTarget(uiRoot: string, target: string, itemName: string): string {
  if (!target || target.trim() === "") {
    throw new Error(`Invalid target path "${target}" for item "${itemName}": path is empty.`);
  }
  if (path.isAbsolute(target) || path.posix.isAbsolute(target) || path.win32.isAbsolute(target)) {
    throw new Error(
      `Refusing target path "${target}" for item "${itemName}": target must be relative to ${uiRoot}.`,
    );
  }
  const resolvedRoot = path.resolve(uiRoot);
  const absolute = path.resolve(resolvedRoot, target);
  if (!isSubpath(resolvedRoot, absolute)) {
    throw new Error(
      `Refusing target path "${target}" for item "${itemName}": path escapes ${uiRoot}.`,
    );
  }
  const realRoot = resolveRealTarget(resolvedRoot);
  const realTarget = resolveRealTarget(absolute);
  if (!isSubpath(realRoot, realTarget)) {
    throw new Error(
      `Refusing target path "${target}" for item "${itemName}": path escapes ${uiRoot} via symlink.`,
    );
  }
  return absolute;
}

/** The registry's own layout: where an app with the default aliases has each part. */
const UI_DIR = "components/ui";
const LIB_DIR = "lib/ui";

/** Where a file lands with the default aliases, relative to the app. */
export function defaultTarget(file: { path: string; type: string; target?: string }): string {
  if (file.target) return file.target.replace(/^\.\//, "");
  const base = path.posix.basename(file.path);
  if (file.type === "registry:ui") return path.posix.join(UI_DIR, base);
  if (file.type === "registry:lib") return path.posix.join(LIB_DIR, base);
  return base;
}

/**
 * A path of the registry's layout, in the layout the app chose (`nsh-ui.json`'s `aliases`):
 * `lib/ui/theme.ts` follows `theme`, the rest of `lib/ui` follows `lib`, `components/ui` follows
 * `ui`. Anything else (`theme.json`, `themes/…`, `locales/…`) stays. Takes a module path without its
 * extension too.
 */
export function placed(target: string, aliases: NshUiConfig["aliases"]): string {
  const theme = /^lib\/ui\/theme(\.tsx?)?$/.exec(target);
  if (theme) return path.posix.normalize(aliases.theme) + (theme[1] ?? "");
  for (const [dir, alias] of [
    [UI_DIR, aliases.ui],
    [LIB_DIR, aliases.lib],
  ] as const) {
    if (target.startsWith(`${dir}/`)) return path.posix.join(alias, target.slice(dir.length + 1));
  }
  return target;
}

/** Relative import from one file to another module (no extension), both relative to the app. */
export function relativeImport(fromFile: string, toModule: string) {
  const rel = path.posix.relative(path.posix.dirname(fromFile), toModule);
  return rel.startsWith(".") ? rel : `./${rel}`;
}
