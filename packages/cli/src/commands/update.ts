import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";

import { TEMPLATE_TYPE } from "../types";
import { readApp } from "../utils/app";
import { installDependencies, installNshDependencies } from "../utils/deps";
import { changeSummary } from "../utils/diff";
import {
  contentHash,
  isThemeJson,
  matchesRecord,
  readInstalled,
  recordInstalled,
  recordKey,
  registryForUpdate,
  relocationLines,
  relocationReport,
} from "../utils/installed";
import { isItemInstalled, isThemeFile, planItems, type PlannedFile } from "../utils/plan";
import { fetchIndex, resolveTree } from "../utils/registry";

export type UpdateOptions = {
  cwd: string;
  overwrite?: boolean;
  registry?: string;
  /** Print what would be written; write nothing, including `nsh-ui.json`. */
  dryRun?: boolean;
};

/**
 * Bring installed files up to the registry.
 *
 * A missing file is written. One identical to the registry is skipped and recorded. One whose
 * bytes still match the install record — the app has not edited it — is replaced. Anything else
 * is kept, unless `--overwrite`. `theme.json` only gains keys it lacks; `--overwrite` does not
 * replace its colors. With no names, every installed item is updated and a file the registry
 * has renamed or dropped is reported, not deleted. `--dry-run` prints the same lines as
 * `would …` and writes nothing.
 *
 * Returns 0 when the files were handled, including when some were kept. Returns 1 when a
 * package or `nshm` install fails.
 */
export async function runUpdate(names: string[], opts: UpdateOptions): Promise<number> {
  const cwd = path.resolve(opts.cwd);
  const dryRun = opts.dryRun === true;
  const { ws, config, hasConfig } = await readApp(cwd);
  if (!hasConfig) throw new Error("No nsh-ui.json — run init first.");

  const storedRegistry = config.registry;
  const choice = registryForUpdate(storedRegistry, opts.registry);
  config.registry = choice.registry;
  if (choice.replaceStored) {
    console.log(`${dryRun ? "would update" : "update"} nsh-ui.json registry`);
  }

  const index = await fetchIndex(config);
  const targets = names.length === 0 ? installedNames(ws.uiRoot, config, index) : names;
  if (names.length > 0) {
    for (const name of names) {
      const item = index.items.find((entry) => entry.name === name);
      if (item?.type === TEMPLATE_TYPE) {
        throw new Error(
          `${name} is an app template, not a component: start a new app with \`shadcn-nsh create <dir> --template ${name.replace(/^template-/, "")}\`.`,
        );
      }
      if (item == null || !isItemInstalled(ws.uiRoot, config, item)) {
        throw new Error(`${name} is not installed — run shadcn-nsh add ${name}.`);
      }
    }
  }
  if (targets.length === 0) {
    console.log("Nothing installed.");
    if (!dryRun && config.registry !== storedRegistry) {
      await recordInstalled(ws.uiRoot, config, {}, { registry: config.registry });
    }
    return 0;
  }

  const items = await resolveTree(config, targets);
  const template = items.find((item) => item.type === TEMPLATE_TYPE);
  if (template) {
    throw new Error(
      `${template.name} is an app template, not a component: start a new app with \`shadcn-nsh create <dir> --template ${template.name.replace(/^template-/, "")}\`.`,
    );
  }

  const record = readInstalled(config);
  const planned = await planItems(ws.uiRoot, config, items);
  const updates: Record<string, string> = {};
  const kept: PlannedFile[] = [];
  let updated = 0;
  let added = 0;

  for (const file of planned) {
    const action = decide(file, record, opts.overwrite === true);
    const shown = file.path;
    const summary = changeSummary(file.added, file.removed);

    if (action === "skip") {
      remember(updates, file, file.content);
      console.log(`skip ${shown} (identical)`);
      continue;
    }
    if (action === "add") {
      added += 1;
      if (dryRun) console.log(`would write ${shown}`);
      else {
        await writeFile(file.absolute, file.content);
        remember(updates, file, file.content);
        console.log(`write ${shown}`);
      }
      continue;
    }
    if (action === "merge") {
      updated += 1;
      const count = file.missing?.length ?? 0;
      const merged = file.merged ?? file.content;
      if (dryRun) console.log(`would merge ${shown} (${count} keys missing)`);
      else {
        await writeFile(file.absolute, merged);
        console.log(`merge ${shown} (added ${count} keys)`);
      }
      continue;
    }
    if (action === "update") {
      updated += 1;
      if (dryRun) console.log(`would update ${shown} ${summary}`);
      else {
        await writeFile(file.absolute, file.content);
        remember(updates, file, file.content);
        console.log(`update ${shown} ${summary}`);
      }
      continue;
    }
    if (isThemeFile(file)) {
      console.log(`kept ${shown} (the app's colors stay)`);
      continue;
    }
    kept.push(file);
    console.log(`kept ${shown}`);
  }

  if (!dryRun) {
    const extra = config.registry === storedRegistry ? {} : { registry: config.registry };
    await recordInstalled(ws.uiRoot, config, updates, extra);
  }

  const installed = await installDependencies(ws.uiRoot, items, { dryRun });
  const nshInstalled = await installNshDependencies(ws.uiRoot, items, { dryRun, apps: ws.apps });

  console.log(`\nUpdated ${updated}, added ${added}, kept ${kept.length}.`);
  if (kept.length > 0) {
    console.log("Kept:");
    for (const file of kept) {
      console.log(
        `  ${file.path} — run shadcn-nsh diff ${file.item}, or shadcn-nsh update --overwrite`,
      );
    }
  }

  if (names.length === 0) {
    const { moves, orphans } = await relocationReport(ws.uiRoot, config, index);
    for (const line of relocationLines(moves, orphans)) console.log(line);
  }

  return installed?.ok === false || nshInstalled?.ok === false ? 1 : 0;
}

function installedNames(
  uiRoot: string,
  config: Parameters<typeof isItemInstalled>[1],
  index: Awaited<ReturnType<typeof fetchIndex>>,
): string[] {
  return index.items
    .filter((item) => item.type !== TEMPLATE_TYPE && isItemInstalled(uiRoot, config, item))
    .map((item) => item.name);
}

/** What `update` does with one planned file. `keep` is the app's own edit. */
function decide(
  file: PlannedFile,
  record: Record<string, string>,
  overwrite: boolean,
): "add" | "skip" | "merge" | "update" | "keep" {
  if (isThemeFile(file)) {
    if (file.status === "create") return "add";
    if (file.status === "same") return "skip";
    if (file.status === "merge") return "merge";
    return "keep";
  }
  if (file.status === "create") return "add";
  if (file.status === "same") return "skip";
  const untouched = file.existing != null && matchesRecord(file.existing, record, file.path);
  if (untouched || overwrite) return "update";
  return "keep";
}

function remember(updates: Record<string, string>, file: PlannedFile, content: string) {
  if (!isThemeJson(file.path)) updates[recordKey(file.path)] = contentHash(content);
}

async function writeFile(absolute: string, content: string) {
  await fs.mkdir(path.dirname(absolute), { recursive: true });
  await fs.writeFile(absolute, content, "utf8");
}

export const update = new Command()
  .name("update")
  .description("Update installed files the app has not edited; keep the ones it has")
  .argument("[items...]", "item names (default: every installed item)")
  .option("-c, --cwd <cwd>", "app or monorepo directory", process.cwd())
  .option("-o, --overwrite", "replace files the app has changed", false)
  .option("--dry-run", "print what would be written; write nothing", false)
  .option("--registry <url>", "registry URL template containing {name}")
  .action(async (items: string[], opts: UpdateOptions) => {
    process.exitCode = await runUpdate(items, opts);
  });
