import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";
import { parse } from "jsonc-parser";

import { DEFAULT_CONFIG, TEMPLATE_TYPE, type RegistryItem } from "../types";
import { installDependencies, installNshDependencies } from "../utils/deps";
import { installItems } from "../utils/install";
import { setJsonValue } from "../utils/jsonc-edit";
import { fetchItem, resolveTree } from "../utils/registry";
import { isRecord } from "../utils/registry-schema";
import { runInit } from "./init";

/**
 * The theme a template app is built on. The app template offers every theme the library ships
 * (`themes/apple`, `material`, `winui`, `nsh-gallery`, and `native`, the platform's own), so
 * it installs them all: `init --theme native`.
 */
const TEMPLATE_THEME = "native";

/**
 * The keys of the template's `nsh.json` the new app keeps from `nsh init` instead: who the app is
 * (`name`, `id`, `version`, `build`), and what `shadcn-nsh init` writes (`theme`, `resolve`).
 * Every other key is the template's (`appearance`, `window` with its title bar, …).
 */
const OWN_KEYS = new Set(["name", "id", "version", "build", "theme", "resolve"]);

/** The file `nsh init` writes that the template replaces with its own tests (`tests/`). */
const SCAFFOLD_TEST = "App.test.tsx";

export type CreateOptions = {
  /** The app's directory, resolved against `cwd`: created when missing, refused when not empty. */
  dir: string;
  cwd: string;
  /** The app's display name (`nsh.json` `name`, the window's title). Default: the directory's name. */
  name?: string;
  /** The template to start from: the registry item `template-<name>`. Default: `app`. */
  template?: string;
  /** Registry URL template containing `{name}`. */
  registry?: string;
  /**
   * Makes the empty NSH app in `dir`: `nsh init <dir> --template ts --name <name>`. A test passes
   * its own, so the command runs without an `nsh` on the machine.
   */
  scaffold?: (dir: string, name: string) => Promise<void>;
};

/** `nsh init`: the app's `nsh.json`, `App.tsx`, `tsconfig.json` and editor declarations. */
async function nshInit(dir: string, name: string): Promise<void> {
  // Its own lines name `App.test.tsx` and `nsh run <dir>`, which the template changes: shown
  // only when it fails, and the next steps are printed at the end.
  const result = spawnSync("nsh", ["init", dir, "--template", "ts", "--name", name], {
    encoding: "utf8",
  });
  if (result.error && (result.error as NodeJS.ErrnoException).code === "ENOENT") {
    throw new Error(
      "No `nsh` on PATH. Install the Native Shell CLI (https://nsh.dev/), then run create again.",
    );
  }
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.stderr.write(`${result.stdout ?? ""}${result.stderr ?? ""}`);
    throw new Error(`nsh init exited ${result.status}`);
  }
  console.log(`nsh init ${path.basename(dir)} (an empty TSX app)`);
}

/** Whether `dir` is missing or holds nothing. */
async function isEmpty(dir: string): Promise<boolean> {
  try {
    return (await fs.readdir(dir)).length === 0;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
    throw error;
  }
}

/** The template item, checked to be one before anything is written. */
async function fetchTemplate(item: string, registry?: string): Promise<RegistryItem> {
  let fetched: RegistryItem;
  try {
    fetched = await fetchItem({ ...DEFAULT_CONFIG(), ...(registry ? { registry } : {}) }, item);
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot read the template ${item}: ${why}`, { cause: error });
  }
  if (fetched.type !== TEMPLATE_TYPE) {
    throw new Error(`${item} is a ${fetched.type} item, not a template (${TEMPLATE_TYPE}).`);
  }
  return fetched;
}

/**
 * `text` (the app's `nsh.json`) with the template's settings in it: every key of `template` but
 * the ones the app keeps (`OWN_KEYS`), and the window titled after the app. Edited in place, so
 * what `nsh init` and `shadcn-nsh init` wrote keeps its order and formatting.
 */
export function mergeManifest(text: string, template: string, name: string): string {
  const from: unknown = parse(template, [], { allowTrailingComma: true });
  if (!isRecord(from)) throw new Error("The template's nsh.json is not a JSON object");
  let merged = text;
  for (const [key, value] of Object.entries(from)) {
    if (OWN_KEYS.has(key)) continue;
    merged = setJsonValue(merged, [key], value);
  }
  if (isRecord(from.window) && "title" in from.window) {
    merged = setJsonValue(merged, ["window", "title"], name);
  }
  return merged;
}

/**
 * Make a new app from a template: `nsh init`, then `shadcn-nsh init --theme native`, then the
 * template's files at the app's root with the components they import (its
 * `registryDependencies`), and the template's `nsh.json` settings merged into the app's.
 *
 * Refuses a directory that holds anything, before writing: a template overwrites `App.tsx`.
 * Returns 1 when a package or NSH module the items declare could not be installed (the files are
 * written; the command to run by hand is printed).
 */
export async function runCreate(opts: CreateOptions): Promise<number> {
  const dir = path.resolve(opts.cwd, opts.dir);
  const name = opts.name ?? path.basename(dir);
  const templateItem = `template-${opts.template ?? "app"}`;

  if (!(await isEmpty(dir))) {
    throw new Error(`${dir} is not empty. Pick a new directory, or empty this one.`);
  }
  const template = await fetchTemplate(templateItem, opts.registry);
  const manifest = template.files.find((file) => file.target === "nsh.json");

  await (opts.scaffold ?? nshInit)(dir, name);
  await fs.rm(path.join(dir, SCAFFOLD_TEST), { force: true });

  const config = await runInit({ cwd: dir, theme: TEMPLATE_THEME, registry: opts.registry });
  const items = (await resolveTree(config, [templateItem], opts.registry)).map((item) =>
    item.name === templateItem
      ? { ...item, files: item.files.filter((file) => file.target !== "nsh.json") }
      : item,
  );
  // A fresh app: what `nsh init` wrote that the template has (`App.tsx`) is the template's now.
  await installItems(dir, config, items, { overwrite: true });
  const installed = await installDependencies(dir, items);
  const nshInstalled = await installNshDependencies(dir, items);

  if (manifest?.content != null) {
    const nshJson = path.join(dir, "nsh.json");
    const before = await fs.readFile(nshJson, "utf8");
    const after = mergeManifest(before, manifest.content, name);
    if (after !== before) {
      await fs.writeFile(nshJson, after);
      console.log("update nsh.json (the template's window and settings)");
    }
  }

  const shown = path.relative(path.resolve(opts.cwd), dir) || ".";
  console.log(`\nCreated ${name} in ${shown}. Next:`);
  if (shown !== ".") console.log(`  cd ${/[\s"'$\\]/.test(shown) ? JSON.stringify(shown) : shown}`);
  console.log("  nsh run                 # this computer's own window");
  console.log("  nsh run --target ios    # or android, web, …");
  console.log("  nsh test");
  return installed?.ok === false || nshInstalled?.ok === false ? 1 : 0;
}

export const create = new Command()
  .name("create")
  .description("Create an app from a template (runs nsh init, then init and add for you)")
  .argument("<dir>", "the new app's directory (created; must be empty)")
  .option("-c, --cwd <cwd>", "working directory", process.cwd())
  .option("--name <name>", "the app's display name (default: the directory's name)")
  .option("-t, --template <name>", "the template to start from", "app")
  .option("--registry <url>", "registry URL template containing {name}")
  .action(
    async (
      dir: string,
      opts: { cwd: string; name?: string; template: string; registry?: string },
    ) => {
      process.exitCode = await runCreate({ dir, ...opts });
    },
  );
