/**
 * `bun run registry:build`, defined once: write `public/r` from `registry.json` (and check each
 * item's imports match its registry dependencies), then format it in-process with oxfmt.
 * `bun run test:install` calls the same function to build a fresh copy in a temporary directory,
 * so the committed artifact and what the test compares it with cannot be built two ways.
 *
 * A copied file is the file itself, headers and credit line included: an app that reads a
 * copied file reads the same text as this repository.
 *
 *   bun run registry:build
 *   bun run registry:build --check   # fail when the committed `public/r` is not what a build writes
 */
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { format } from "vite-plus/fmt";

import { runBuild } from "../../packages/cli/src/commands/build";

const repo = path.resolve(import.meta.dir, "../..");

/**
 * A failure that names the step it happened in, for the scripts that run several commands
 * (`bun run test:install` prints the step, then the reason).
 */
export class StepFailure extends Error {
  /** The step's label, as the caller names it (`"registry build"`). */
  readonly step: string;

  constructor(step: string, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "StepFailure";
    this.step = step;
  }
}

/**
 * Format every `.json` in `dir` with oxfmt, the formatter `vp fmt` runs: `registry:build` writes
 * items a reader opens, so they use the repository's formatting, and no external `vp` command is
 * needed to rebuild or check them.
 */
async function formatRegistry(dir: string): Promise<void> {
  for (const name of await readdir(dir)) {
    if (!name.endsWith(".json")) continue;
    const file = path.join(dir, name);
    const source = await readFile(file, "utf8");
    const formatted = await format(file, source);
    if (formatted.errors.length > 0) {
      const first = formatted.errors[0]!;
      throw new StepFailure("registry format", `${file}: ${first.message}`);
    }
    if (formatted.code !== source) await writeFile(file, formatted.code, "utf8");
  }
}

/** Build `registry.json` into `output` (created if missing), each item formatted as `vp fmt` would. */
export async function buildRegistry(output: string): Promise<void> {
  const code = await runBuild("./registry.json", { cwd: repo, output });
  if (code !== 0) throw new StepFailure("registry build", `building ${output} exited ${code}`);
  await formatRegistry(output);
}

/** A registry item as this check reads it: only its name, type and dependencies matter. */
export type RegistryItem = {
  name?: string;
  type?: string;
  dependencies?: string[];
};

/**
 * A `registry:ui` item has no `dependencies`: a component's runtime is `nsh` and `nsh/base`, which
 * the CLI installs, and its look comes from the theme files the item lists in `registryDependencies`.
 * A package dependency on a component would install two of it.
 */
export function dependencyProblems(items: RegistryItem[]): string[] {
  return items.flatMap((item) => {
    if (item.type !== "registry:ui" || !item.dependencies || item.dependencies.length === 0) {
      return [];
    }
    return [
      `registry.json: ${item.name ?? "(unnamed)"} (registry:ui) declares dependencies: ${item.dependencies.join(", ")}`,
    ];
  });
}

/** The files of `dir` and their contents, by name. */
async function contents(dir: string): Promise<Map<string, string>> {
  const names = (await readdir(dir)).sort();
  return new Map(
    await Promise.all(
      names.map(async (name) => [name, await readFile(path.join(dir, name), "utf8")] as const),
    ),
  );
}

/**
 * Name every file of `public/r` that differs from `built`, is missing, or is left over: a
 * component edited after the last build ships its old source to apps.
 */
export async function compareRegistry(built: string): Promise<string[]> {
  const [fresh, committed] = await Promise.all([
    contents(built),
    contents(path.join(repo, "public/r")),
  ]);
  return [...new Set([...fresh.keys(), ...committed.keys()])].sort().flatMap((name) => {
    if (!committed.has(name)) return [`public/r/${name} is missing`];
    if (!fresh.has(name)) return [`public/r/${name} is not built from registry.json`];
    return fresh.get(name) === committed.get(name) ? [] : [`public/r/${name} is stale`];
  });
}

/**
 * Build into a temporary directory and compare it with the committed `public/r`.
 */
async function checkRegistry(): Promise<string[]> {
  const registry = JSON.parse(await readFile(path.join(repo, "registry.json"), "utf8")) as {
    items?: RegistryItem[];
  };
  const fresh = await mkdtemp(path.join(tmpdir(), "registry-check-"));
  try {
    await buildRegistry(fresh);
    const problems = dependencyProblems(registry.items ?? []);
    return [...problems, ...(await compareRegistry(fresh))];
  } finally {
    await rm(fresh, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  try {
    if (process.argv.includes("--check")) {
      const problems = await checkRegistry();
      if (problems.length > 0) {
        console.error(problems.map((p) => `registry:build: ${p}`).join("\n"));
        console.error("registry:build: run `bun run registry:build` and commit public/r");
        process.exit(1);
      }
      console.log("registry ok — public/r is what registry.json builds");
    } else {
      await buildRegistry(path.join(repo, "public/r"));
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`registry:build: ${detail}`);
    process.exit(1);
  }
}
