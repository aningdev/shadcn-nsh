import fs from "node:fs/promises";
import path from "node:path";

import { DEFAULT_CONFIG, type NshUiConfig } from "../types";
import { isNotFound, isRecord } from "./registry-schema";

export const CONFIG_FILE = "nsh-ui.json";

/** `files` as a string map, or undefined when the field is absent or not that shape. */
function filesFrom(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const files: Record<string, string> = {};
  for (const [key, hash] of Object.entries(value)) {
    if (typeof hash !== "string" || key.trim() === "") continue;
    files[key.replaceAll("\\", "/")] = hash;
  }
  return Object.keys(files).length > 0 ? files : undefined;
}

/** Keys in code-unit order, the order `nsh-ui.json` writes `files` in. */
export function sortedFiles(files: Record<string, string>): Record<string, string> {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(files).toSorted()) sorted[key] = files[key]!;
  return sorted;
}

/** The aliases the file states, over the defaults. A key this CLI has no use for is dropped. */
function aliasesFrom(value: unknown): NshUiConfig["aliases"] {
  const { ui, lib, theme } = DEFAULT_CONFIG().aliases;
  const stated = isRecord(value) ? value : {};
  const at = (key: string, fallback: string) => {
    const alias = stated[key];
    return typeof alias === "string" && alias.trim() !== "" ? alias : fallback;
  };
  return { ui: at("ui", ui), lib: at("lib", lib), theme: at("theme", theme) };
}

export async function readConfig(cwd: string): Promise<NshUiConfig | null> {
  const file = path.join(cwd, CONFIG_FILE);
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const defaults = DEFAULT_CONFIG();
    const { files: rawFiles, aliases: rawAliases, ...rest } = parsed;
    const files = filesFrom(rawFiles);
    return {
      ...defaults,
      ...rest,
      aliases: aliasesFrom(rawAliases),
      ...(files ? { files } : {}),
    } as NshUiConfig;
  } catch {
    return null;
  }
}

/**
 * Write `config` over `nsh-ui.json`, keeping every key the file already has that this CLI does
 * not own. `registry`, `theme` and `aliases` are replaced; `files` is replaced only when `config`
 * carries it, and then with its keys sorted. A missing file is created.
 */
export async function writeConfig(cwd: string, config: NshUiConfig) {
  const patch: Record<string, unknown> = {
    registry: config.registry,
    theme: config.theme,
    aliases: config.aliases,
  };
  if (config.files !== undefined) patch.files = sortedFiles(config.files);
  await patchConfig(cwd, patch);
}

/** Overlay `patch` onto the `nsh-ui.json` already on disk. Keys the patch omits stay. */
export async function patchConfig(cwd: string, patch: Record<string, unknown>) {
  const file = path.join(cwd, CONFIG_FILE);
  let existing: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(file, "utf8"));
    if (isRecord(parsed)) existing = parsed;
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
  const next: Record<string, unknown> = { ...existing, ...patch };
  await fs.writeFile(file, `${JSON.stringify(next, null, 2)}\n`, "utf8");
}

export async function findNshJson(cwd: string) {
  const file = path.join(cwd, "nsh.json");
  try {
    await fs.access(file);
    return file;
  } catch {
    return null;
  }
}
