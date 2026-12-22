/**
 * `bun run template:prepare`: install this repository's components into `templates/app`, the way
 * an app receives them, so the template runs and type checks here. The template commits only its
 * own files; what `shadcn-nsh init` and `add` write (`components/ui/`, `lib/ui/`, `themes/`,
 * `theme.json`, `locales/ui.yml`, `nsh-ui.json`, `DESIGN.md`) is ignored at the repository's root
 * and rebuilt from the committed registry (`public/r`) every time: the installed directories are
 * removed first, so an item the template no longer imports (or the registry no longer has) does not
 * linger and break the type check.
 *
 * The items are the ones the template imports (`scripts/registry/templates.ts`). `init` installs
 * the build-time theme, so `theme` itself is not added again.
 *
 *   bun run template:prepare
 */
import { rm } from "node:fs/promises";
import path from "node:path";

import { startRegistryServer } from "../../packages/cli/src/commands/serve";
import { readRegistry } from "../registry/catalog";
import { TEMPLATES, analyzeTemplate } from "../registry/templates";

const repo = path.resolve(import.meta.dir, "../..");
const template = path.join(repo, "templates/app");
const cli = path.join(repo, "packages/cli/src/index.ts");

/** The registry items the app template imports, apart from the theme `init` writes. */
function items(): string[] {
  const spec = TEMPLATES.find((entry) => entry.name === "app");
  if (!spec) throw new Error("templates: no app template");
  const analyzed = analyzeTemplate(
    repo,
    spec,
    readRegistry(path.join(repo, "registry.json")).items,
  );
  if (analyzed.problems.length > 0) {
    throw new Error(analyzed.problems.join("\n"));
  }
  return analyzed.dependencies.filter((name) => name !== "theme");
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
  const names = items();
  for (const dir of ["components/ui", "lib/ui", "themes"]) {
    await rm(path.join(template, dir), { recursive: true, force: true });
  }
  console.log(`template: installing ${names.join(", ")}`);
  await run(["init", "--theme", "native", "--registry", registry, "--overwrite"]);
  await run(["add", ...names, "--registry", registry, "--overwrite"]);
} finally {
  await server.close();
}
