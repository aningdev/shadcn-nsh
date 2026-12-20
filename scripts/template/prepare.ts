/**
 * `bun run template:prepare`: install this repository's components into `templates/app`, the way
 * an app receives them, so the template runs and type checks here. The template commits only its
 * own files; what `shadcn-nsh init` and `add` write (`components/ui/`, `lib/ui/`, `themes/`,
 * `theme.json`, `locales/ui.yml`, `nsh-ui.json`, `DESIGN.md`) is ignored at the repository's root
 * and rebuilt from the committed registry (`public/r`) every time: the installed directories are
 * removed first, so an item the template no longer imports (or the registry no longer has) does not
 * linger and break the type check.
 *
 * The items are the ones the template imports: every `@/components/ui/<name>` in its sources, and
 * every `@/lib/ui/<name>` but the theme, which `init` installs.
 *
 *   bun run template:prepare
 */
import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

import { startRegistryServer } from "../../packages/cli/src/commands/serve";

const repo = path.resolve(import.meta.dir, "../..");
const template = path.join(repo, "templates/app");
const cli = path.join(repo, "packages/cli/src/index.ts");
/** What `shadcn-nsh` writes: not the template's own sources. */
const GENERATED = new Set(["components/ui", "lib/ui", "themes", ".nsh", "node_modules"]);

/** The template's own `.ts` and `.tsx` files. */
async function sources(dir = template): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (GENERATED.has(path.relative(template, full))) continue;
    if (entry.isDirectory()) files.push(...(await sources(full)));
    else if (/\.tsx?$/.test(entry.name)) files.push(full);
  }
  return files;
}

/** The registry items the template imports. */
async function items() {
  const names = new Set<string>();
  for (const file of await sources()) {
    const text = await readFile(file, "utf8");
    for (const match of text.matchAll(/["']@\/(?:components|lib)\/ui\/([a-z0-9-]+)["']/g)) {
      if (match[1] !== "theme") names.add(match[1]);
    }
  }
  return [...names].sort();
}

async function run(args: string[]) {
  const child = Bun.spawn(["bun", cli, ...args], {
    cwd: template,
    stdout: "inherit",
    stderr: "inherit",
  });
  if ((await child.exited) !== 0) throw new Error(`shadcn-nsh ${args.join(" ")} failed`);
}

const server = await startRegistryServer({ dir: path.join(repo, "public/r") });
try {
  const registry = `${server.url}/{name}.json`;
  const names = await items();
  for (const dir of ["components/ui", "lib/ui", "themes"]) {
    await rm(path.join(template, dir), { recursive: true, force: true });
  }
  console.log(`template: installing ${names.join(", ")}`);
  await run(["init", "--theme", "native", "--registry", registry, "--overwrite"]);
  await run(["add", ...names, "--registry", registry, "--overwrite"]);
} finally {
  await server.close();
}
