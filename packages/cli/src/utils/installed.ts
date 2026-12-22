import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { DEFAULT_REGISTRY, type NshUiConfig, type RegistryIndex } from "../types";
import { patchConfig, sortedFiles } from "./config";
import { defaultTarget, isSubpath } from "./paths";

/**
 * The first 16 hex characters of the sha256 of `content`: the install record for one file.
 * `content` is what was written into the app, imports already rewritten.
 */
export function contentHash(content: string): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

/** A path relative to the ui root, with posix separators: the key `files` uses. */
export function recordKey(relativePath: string): string {
  return relativePath.replaceAll("\\", "/");
}

/** `theme.json` is merged by key and belongs to the app, so the record never tracks it. */
export function isThemeJson(relativePath: string): boolean {
  return path.posix.basename(recordKey(relativePath)) === "theme.json";
}

/** The install record, or `{}` when the app has none. */
export function readInstalled(config: NshUiConfig): Record<string, string> {
  const files = config.files;
  if (files == null) return {};
  const out: Record<string, string> = {};
  for (const [key, hash] of Object.entries(files)) {
    if (typeof hash === "string") out[recordKey(key)] = hash;
  }
  return out;
}

/**
 * True when the bytes on disk are still the ones this CLI wrote. No record means the app is
 * older than the record: the edit is treated as the app's own.
 */
export function matchesRecord(
  existing: string,
  record: Record<string, string>,
  relativePath: string,
): boolean {
  const hash = record[recordKey(relativePath)];
  return hash != null && contentHash(existing) === hash;
}

const ALIAS_ROOTS: { root: string; alias: keyof NshUiConfig["aliases"] }[] = [
  { root: "lib/ui/theme", alias: "theme" },
  { root: "components/ui", alias: "ui" },
  { root: "lib/ui", alias: "lib" },
  { root: "components", alias: "components" },
];

/**
 * A default install path (`lib/ui/surface.tsx`) through this app's aliases. The longest alias
 * root wins, so `lib/ui/theme` is not read as a file under `lib`. Paths outside those roots
 * (`theme.json`, `themes/shadcn.ts`) stay as they are.
 */
export function throughAliases(defaultTargetPath: string, aliases: NshUiConfig["aliases"]): string {
  const normalized = defaultTargetPath.replaceAll("\\", "/").replace(/^\.\//, "");
  const ordered = [...ALIAS_ROOTS].sort((a, b) => b.root.length - a.root.length);
  for (const { root, alias } of ordered) {
    if (normalized === root || normalized.startsWith(`${root}/`)) {
      const base = aliases[alias].replace(/^\.\//, "").replace(/\/$/, "");
      return `${base}${normalized.slice(root.length)}`.replace(/^\//, "");
    }
  }
  return normalized;
}

/**
 * The public registry an installed app may still name.
 *
 * `init` writes `DEFAULT_REGISTRY` into `nsh-ui.json`. That constant is pinned to the CLI's own
 * version (`…/v<version>/public/r/{name}.json`). Before releases were pinned (2026-11-18) it was
 * the same URL with `main` instead of `v<version>`, and every release since then has written its
 * own tag. Both are this project's public registry, so an app that still has either is reading
 * an older release than the CLI that is running. A URL the app chose itself — another host, a
 * fork, a `file:` path, a branch — is not rewritten.
 */
const PUBLIC_REGISTRY =
  /^https:\/\/raw\.githubusercontent\.com\/aningdev\/shadcn-nsh\/(main|v\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)\/public\/r\/\{name\}\.json$/;

export function isPublicRegistry(url: string): boolean {
  return PUBLIC_REGISTRY.test(url);
}

/**
 * The registry `update` fetches. An explicit `--registry` is used as given. `replaceStored` is
 * false then: the command persists that override itself when it differs from the stored value,
 * and does not announce it. Otherwise a stale public URL becomes this CLI's `DEFAULT_REGISTRY`,
 * and `replaceStored` tells the command to say so.
 */
export function registryForUpdate(
  stored: string,
  override?: string,
): { registry: string; replaceStored: boolean } {
  if (override) return { registry: override, replaceStored: false };
  if (isPublicRegistry(stored) && stored !== DEFAULT_REGISTRY) {
    return { registry: DEFAULT_REGISTRY, replaceStored: true };
  }
  return { registry: stored, replaceStored: false };
}

/**
 * Merge `updates` into the install record and write them onto `nsh-ui.json`. `theme.json` is
 * dropped. Entries absent from `updates` stay, so a file the app edited keeps the hash of the
 * last content this CLI wrote. Keys are sorted. Nothing is written when there is nothing to add
 * and `extra` is empty.
 */
export async function recordInstalled(
  uiRoot: string,
  config: NshUiConfig,
  updates: Record<string, string>,
  extra: Record<string, unknown> = {},
): Promise<void> {
  const next = readInstalled(config);
  let changed = false;
  for (const [key, hash] of Object.entries(updates)) {
    const posix = recordKey(key);
    if (isThemeJson(posix)) continue;
    if (next[posix] !== hash) changed = true;
    next[posix] = hash;
  }
  const patch: Record<string, unknown> = { ...extra };
  if (changed) {
    const sorted = sortedFiles(next);
    config.files = sorted;
    patch.files = sorted;
  }
  if (Object.keys(patch).length === 0) return;
  await patchConfig(uiRoot, patch);
}

export type MoveNotice = {
  /** Where the old file is in this app, aliases applied. */
  from: string;
  /** The new path, aliases applied. Absent when the registry deleted the file. */
  to?: string;
};

/** A relative path inside `uiRoot`, or null when it escapes or walks through `..`. */
function locate(uiRoot: string, relative: string): string | null {
  if (relative.split(/[\\/]/).includes("..")) return null;
  const root = path.resolve(uiRoot);
  const absolute = path.resolve(root, relative);
  if (!isSubpath(root, absolute)) return null;
  return absolute;
}

async function exists(file: string | null): Promise<boolean> {
  if (file == null) return false;
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

/** Install paths the index still ships, through this app's aliases (`defaultTarget`). */
function currentTargets(index: RegistryIndex, aliases: NshUiConfig["aliases"]): Set<string> {
  const targets = new Set<string>();
  for (const item of index.items) {
    for (const file of item.files ?? []) {
      targets.add(recordKey(defaultTarget(file, aliases).replace(/^\.\//, "")));
    }
  }
  return targets;
}

/**
 * Old install paths that are still on disk, and recorded paths the registry no longer ships.
 * A path a `moved` entry already explains is not repeated as an orphan. Missing files are
 * skipped: there is nothing left to delete or to retarget.
 */
export async function relocationReport(
  uiRoot: string,
  config: NshUiConfig,
  index: RegistryIndex,
): Promise<{ moves: MoveNotice[]; orphans: string[] }> {
  const moves: MoveNotice[] = [];
  for (const move of index.moved ?? []) {
    const from = throughAliases(move.from, config.aliases);
    if (!(await exists(locate(uiRoot, from)))) continue;
    moves.push({
      from,
      to: move.to === undefined ? undefined : throughAliases(move.to, config.aliases),
    });
  }
  const explained = new Set(moves.map((move) => move.from));
  const shipped = currentTargets(index, config.aliases);
  const orphans: string[] = [];
  for (const key of Object.keys(readInstalled(config)).sort()) {
    if (explained.has(key) || shipped.has(key) || isThemeJson(key)) continue;
    if (await exists(locate(uiRoot, key))) orphans.push(key);
  }
  return { moves, orphans };
}

/** The lines `diff` and `update` print for {@link relocationReport}. Empty when there is nothing. */
export function relocationLines(moves: MoveNotice[], orphans: string[]): string[] {
  const lines: string[] = [];
  if (moves.length > 0) {
    lines.push("These files moved. Update your imports, then delete the old file:");
    for (const move of moves) lines.push(`  ${move.from} → ${move.to ?? "deleted"}`);
  }
  if (orphans.length > 0) {
    lines.push("Recorded, and no longer in the registry:");
    for (const file of orphans) lines.push(`  ${file}`);
  }
  return lines;
}
