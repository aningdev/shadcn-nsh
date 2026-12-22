import fs from "node:fs/promises";
import path from "node:path";

import { TEMPLATE_TYPE, type NshUiConfig, type RegistryItem } from "../types";
import { changeSummary } from "./diff";
import { contentHash, recordInstalled, recordKey } from "./installed";
import { binaryLabel, isThemeFile, planItems, type PlannedFile } from "./plan";

export type InstallOptions = {
  /** Replace files the app has changed. Without it they are kept and reported. */
  overwrite?: boolean;
  /** Report what would happen; write nothing. */
  dryRun?: boolean;
};

export type InstallResult = {
  /** Every file the items ship, resolved against the app. */
  planned: PlannedFile[];
  /** Paths written (or merged), relative to the app. */
  written: string[];
};

/**
 * Write `items` into the app at `uiRoot`.
 *
 * A file the app does not have is written; one identical to the registry's is skipped; a
 * `theme.json` that only lacks keys is merged; any other file the app has is its own and is
 * kept, unless `overwrite` replaces it (reporting how much changes). With `dryRun` the same
 * lines are printed as `would …` and nothing is written.
 */
export async function installItems(
  uiRoot: string,
  config: NshUiConfig,
  items: RegistryItem[],
  opts: InstallOptions = {},
): Promise<InstallResult> {
  const planned = await planItems(uiRoot, config, items);
  const written: string[] = [];
  // Hashes of content that now matches the registry. A file the app edited is left out, so its
  // record stays the hash of the last content this CLI wrote. `theme.json` and a template's files
  // are the app's own from the start, so `update` never replaces them and neither is recorded.
  const updates: Record<string, string> = {};
  const templates = new Set(
    items.filter((item) => item.type === TEMPLATE_TYPE).map((item) => item.name),
  );
  const remember = (file: PlannedFile) => {
    if (!isThemeFile(file) && !templates.has(file.item)) {
      updates[recordKey(file.path)] = contentHash(file.bytes ?? file.content);
    }
  };

  for (const file of planned) {
    const shown = file.path;

    if (file.status === "same") {
      remember(file);
      console.log(`skip ${shown} (identical)`);
      continue;
    }

    if (file.status === "create") {
      if (opts.dryRun) console.log(`would write ${shown}`);
      else {
        await writePlanned(file);
        written.push(shown);
        remember(file);
        console.log(`write ${shown}`);
      }
      continue;
    }

    if (file.status === "merge" && !opts.overwrite) {
      const count = file.missing?.length ?? 0;
      if (opts.dryRun) {
        console.log(`would merge ${shown} (${count} keys missing)`);
      } else {
        await writePlanned(file, file.merged);
        written.push(shown);
        console.log(`merge ${shown} (added ${count} keys)`);
      }
      continue;
    }

    // `differs`, or a `theme.json` the app has changed and `--overwrite` was given.
    const summary = file.bytes
      ? binaryLabel(file.bytes.length)
      : changeSummary(file.added, file.removed);
    if (!opts.overwrite) {
      // A recolored or customized theme.json is the app's own and `diff` reports no difference
      // for it, so do not send the reader there.
      console.log(
        isThemeFile(file)
          ? `kept ${shown} (the app's colors stay)`
          : `kept ${shown}, differs (run diff)`,
      );
    } else if (opts.dryRun) {
      console.log(`would overwrite ${shown} ${summary}`);
    } else {
      await writePlanned(file);
      written.push(shown);
      remember(file);
      console.log(`overwrite ${shown} ${summary}`);
    }
  }

  if (!opts.dryRun) await recordInstalled(uiRoot, config, updates);

  return { planned, written };
}

/** Write a planned file: its bytes, or `content` (the registry's text unless a merge made another). */
export async function writePlanned(file: PlannedFile, content = file.content) {
  await fs.mkdir(path.dirname(file.absolute), { recursive: true });
  if (file.bytes) await fs.writeFile(file.absolute, file.bytes);
  else await fs.writeFile(file.absolute, content, "utf8");
}
