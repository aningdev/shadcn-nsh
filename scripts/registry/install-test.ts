/**
 * The copy-into-app gate, run from the app's side: build the registry, serve it, install it into
 * real NSH apps with this repository's CLI, and type check — and run — what landed there.
 *
 * Four passes, because they catch different things (CONTRIBUTING.md):
 *
 * - **all at once (static + pure TSX)**: one app runs `init`, `add --all` (every item), `All.tsx`
 *   importing all items, and `nsh check` (~1s); a second app installs only the items that declare no
 *   native `nshDependencies` and runs `nsh check` + `nsh test` using the built-in test host without
 *   compiling Rust;
 * - **native runtime (`--filter native`)**: runs `nsh test` on the `add --all` app that includes items
 *   declaring `nshDependencies` (such as `nsh-system-controls`), compiling its native test host;
 * - **the neutral theme**: `init --theme shadcn`, `add --all`, `nsh check`, then `add …
 *   --overwrite`: the theme the app installed must still be the theme it has, and must be the
 *   one in `packages/theme/themes/shadcn/theme.json`;
 * - **themes at run time**: `init`, `add theme-shadcn`, then a page that lists the themes, stores
 *   the one chosen and calls `selectTheme`: one more theme must not change the app's build-time
 *   one, and what it imports must type check;
 * - **the NSH Gallery theme as one more**: `init --theme shadcn`, `add theme-nsh-gallery`, then a page
 *   that lists both and switches between them: the library's own theme installs into
 *   `themes/nsh-gallery/` without touching the build-time one;
 * - **the platform's own theme**: `init --theme native` (themes/apple, themes/material,
 *   `themes/winui`, `themes/nsh-gallery` and `themes/native` installed, a page calling
 *   `selectTheme(nativeTheme())` type checks) and `init --theme apple` / `material` / `winui`
 *   (`theme.json` is that theme's, `add --all` type checks);
 * - **one at a time**: a fresh app per `registry:ui` item, `add <item>` and `nsh check`: an
 *   import no item delivers (a missing `registryDependencies` entry or lib file), or a file the
 *   transform points at the wrong place, shows up only when the item is installed alone;
 * - **tsx nshm**: `nsh add --path` this repository into an app with no `package.json`, no
 *   `node_modules` and no `theme.json`, then `nsh check` and `nsh test`. The components ship
 *   their own icons, so this pass installs no npm package.
 *
 * Copy-into-app still installs whatever an item declares in `dependencies`. The UI items declare
 * none. A missing `dependencies` entry for a package an item does import still fails `nsh check`.
 *
 * Before the passes, a fresh build of `registry.json` is compared with the committed `public/r`: the
 * artifact an app installs from must be the one the sources make today. The build is the one
 * `bun run registry:build` makes (`scripts/registry/build.ts`), not a copy of its steps.
 *
 * The set of items is the catalog's (`scripts/registry/catalog.ts`); the built `index.json` says where each
 * lands, and the two must name the same `registry:ui` items. A sample naming no catalog component
 * fails the run instead of dropping out of the page it renders.
 *
 * `--skip-native` keeps the full `add --all` + `nsh check` pass across all items while running `nsh test`
 * only on the pure-TSX subset, deferring the Cargo build of native `nshDependencies` to `--filter native`.
 *
 *   bun run test:install [--filter <name|all|native|nshm>] [--skip-native] [--jobs <n>] [--keep]
 *
 * The apps are temporary and removed at the end, failure or not (`--keep` leaves them for a
 * look). `NSH_BIN` picks the `nsh` to use, else the one on PATH.
 */
import { rmSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { startRegistryServer, type RegistryServer } from "../../packages/cli/src/commands/serve";
import type { RegistryItem } from "../../packages/cli/src/types";
import {
  isRecord,
  parseRegistryItem,
  RegistryShapeError,
} from "../../packages/cli/src/utils/registry-schema";
import { buildRegistry, compareRegistry, StepFailure } from "./build";
import { components } from "./catalog";

const repo = path.resolve(import.meta.dir, "../..");
const cli = path.join(repo, "packages/cli/src/index.ts");
const HELP = `The registry as an app receives it: install every item into a fresh NSH app, and type check it.

  bun run test:install [options]

  --filter <name>    only the registry:ui items whose name contains this (skips the other passes)
  --filter all       only the all-at-once passes (static 79-item check + pure TSX test [+ native])
  --filter native    only the runtime test for items with nshDependencies
  --filter nshm      only the zero-dependency TSX nshm pass
  --skip-native      skip \`nsh test\` on the app carrying nshDependencies (keeps \`add --all\` + \`nsh check\`)
  --jobs <n>         how many items to install at a time (default: 8)
  --keep             keep the temporary apps (they are removed even when the run fails)
  -h, --help         this
`;

type Options = {
  filter?: string;
  skipNative: boolean;
  jobs: number;
  keep: boolean;
  help: boolean;
};

type Run = { code: number; output: string };

export type Item = {
  name: string;
  /** Where the item's own file lands in the app, relative to it. */
  target: string;
  /** Native NSH modules (`nshm`) declared by this item, if any. */
  nshDependencies?: string[];
};

type Failure = { step: string; detail: string };

type Result<T> = { value: T; error: Failure | null; ms: number };

/** True when `item` installs a native NSH module (`nshDependencies`). */
export function isNativeItem(item: Item): boolean {
  return (item.nshDependencies?.length ?? 0) > 0;
}

/** Split registry items into pure TSX items (built-in host) and native items (`nshDependencies`). */
export function partitionNativeItems(items: Item[]): { pure: Item[]; native: Item[] } {
  const pure: Item[] = [];
  const native: Item[] = [];
  for (const item of items) {
    if (isNativeItem(item)) native.push(item);
    else pure.push(item);
  }
  return { pure, native };
}

export function parseArgs(argv: string[]): Options {
  const opts: Options = {
    skipNative: false,
    jobs: Math.max(2, Math.min(8, os.cpus().length)),
    keep: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--keep") opts.keep = true;
    else if (arg === "--skip-native") opts.skipNative = true;
    else if (arg === "-h" || arg === "--help") opts.help = true;
    else if (arg === "--filter" || arg === "--jobs") {
      const value = argv[++i];
      if (value == null) throw new Error(`${arg} needs a value\n\n${HELP}`);
      if (arg === "--filter") {
        if (value.trim() === "") throw new Error(`--filter needs a name\n\n${HELP}`);
        opts.filter = value;
      } else {
        opts.jobs = Number(value);
        if (!Number.isInteger(opts.jobs) || opts.jobs < 1) {
          throw new Error(`--jobs takes a positive whole number, not "${value}"`);
        }
      }
    } else throw new Error(`unknown argument: ${arg}\n\n${HELP}`);
  }
  if (opts.filter === "native" && opts.skipNative) {
    throw new Error(`--filter native and --skip-native contradict each other\n\n${HELP}`);
  }
  return opts;
}

/** Run a command with no terminal, collecting everything it prints. */
async function run(command: string, args: string[], cwd: string): Promise<Run> {
  let child;
  try {
    child = Bun.spawn({
      cmd: [command, ...args],
      cwd,
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
      env: process.env,
    });
  } catch (error) {
    return { code: 127, output: error instanceof Error ? error.message : String(error) };
  }
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { code, output: `${stdout}${stderr}` };
}

/**
 * The few lines that say why a command failed: its own errors, or the tail of what it printed
 * when it named none (`nsh check`'s summary line is the failure, not the reason).
 */
function reason(output: string, limit = 4): string {
  const lines = output
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "")
    .filter((line) => !line.startsWith("error type"));
  const errors = lines.filter((line) => /\berror\b/i.test(line));
  return (errors.length > 0 ? errors : lines.slice(-limit))
    .slice(0, limit)
    .map((line) => `      ${line}`)
    .join("\n");
}

/** A step of the run: `run` it, and turn a non-zero exit into a failure that names the step. */
async function step(label: string, command: string, args: string[], cwd: string): Promise<void> {
  const result = await run(command, args, cwd);
  if (result.code !== 0) throw new StepFailure(label, reason(result.output));
}

function failureOf(thrown: unknown): Failure {
  const detail = thrown instanceof Error ? thrown.message : String(thrown);
  return { step: thrown instanceof StepFailure ? thrown.step : "run", detail };
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

/** An item's file as an import path from the app's root, without the extension. */
function moduleOf(item: Item) {
  const target = item.target || `components/ui/${item.name}.tsx`;
  return target.replace(/\.(tsx?|jsx?)$/, "");
}

/** The `nsh` to drive: `NSH_BIN`, the one on PATH, or the installer's two usual homes. */
async function findNsh(): Promise<{ command: string; version: string } | null> {
  const candidates = [
    process.env.NSH_BIN,
    "nsh",
    path.join(os.homedir(), ".local/bin/nsh"),
    path.join(os.homedir(), ".nsh/bin/nsh"),
  ].filter((candidate): candidate is string => candidate != null && candidate !== "");
  for (const command of candidates) {
    const result = await run(command, ["--version"], repo);
    if (result.code === 0) return { command, version: result.output.trim() };
  }
  return null;
}

/**
 * Collect direct and transitive `nshDependencies` across `registryDependencies` so the pure-TSX
 * pass never installs a transitive dependency that drags a native `nshm` into `nsh.json`.
 */
export function resolveItemNshDependencies(
  name: string,
  byName: Map<string, RegistryItem>,
): string[] {
  const deps = new Set<string>();
  const visited = new Set<string>();
  const queue = [name];
  while (queue.length > 0) {
    const current = queue.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    const entry = byName.get(current);
    if (!entry) continue;
    for (const nshDep of entry.nshDependencies ?? []) deps.add(nshDep);
    for (const regDep of entry.registryDependencies ?? []) {
      if (!visited.has(regDep)) queue.push(regDep);
    }
  }
  return [...deps].sort();
}

/** The registry's `registry:ui` items, enriched with full per-item JSON (`nshDependencies`). */
async function uiItems(url: string): Promise<Item[]> {
  const res = await fetch(`${url}/index.json`);
  if (!res.ok) {
    throw new StepFailure(
      "registry index",
      `could not read ${url}/index.json: ${res.status} ${res.statusText}`,
    );
  }
  let index: unknown;
  try {
    index = await res.json();
  } catch (error) {
    throw new StepFailure("registry index", `${url}/index.json is not JSON`, { cause: error });
  }
  if (!isRecord(index) || !Array.isArray(index.items)) {
    throw new StepFailure("registry index", `${url}/index.json has no items array`);
  }
  const summaryItems = index.items
    .map((item, at) => ({ item, where: `${url}/index.json items[${at}]` }))
    .map(({ item, where }) => parseItemSummary(item, where));

  const fullEntries = await Promise.all(
    summaryItems.map(async (entry) => {
      const itemRes = await fetch(`${url}/${entry.name}.json`);
      if (!itemRes.ok) {
        throw new StepFailure(
          "registry item",
          `could not read ${url}/${entry.name}.json: ${itemRes.status} ${itemRes.statusText}`,
        );
      }
      return parseItemSummary(await itemRes.json(), `${url}/${entry.name}.json`);
    }),
  );
  const fullByName = new Map(fullEntries.map((entry) => [entry.name, entry]));

  return fullEntries
    .filter((entry) => entry.type === "registry:ui")
    .map((entry) => {
      const own = entry.files.find((file) => file.type === "registry:ui");
      const nshDependencies = resolveItemNshDependencies(entry.name, fullByName);
      return nshDependencies.length > 0
        ? { name: entry.name, target: own?.target ?? "", nshDependencies }
        : { name: entry.name, target: own?.target ?? "" };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function parseItemSummary(value: unknown, where: string): RegistryItem {
  try {
    return parseRegistryItem(value, where);
  } catch (error) {
    if (error instanceof RegistryShapeError) {
      throw new StepFailure("registry index", error.message, { cause: error });
    }
    throw error;
  }
}

/**
 * The components the generated page renders, with the props each needs. An item not listed is
 * only imported: enough to prove its module loads, without pinning every item's props here.
 */
const SAMPLES: { item: string; import: string; jsx: string }[] = [
  {
    item: "avatar",
    import: 'import { Avatar } from "@/components/ui/avatar";',
    jsx: '<Avatar name="Ada Lovelace" />',
  },
  {
    item: "badge",
    import: 'import { Badge } from "@/components/ui/badge";',
    jsx: "<Badge>Badge</Badge>",
  },
  {
    item: "button",
    import: 'import { Button } from "@/components/ui/button";',
    jsx: '<Button variant="default">Primary</Button>',
  },
  {
    item: "checkbox",
    import: 'import { Checkbox } from "@/components/ui/checkbox";',
    jsx: "<Checkbox checked={false} />",
  },
  {
    item: "input",
    import: 'import { Input } from "@/components/ui/input";',
    jsx: '<Input value="" />',
  },
  {
    item: "progress",
    import: 'import { Progress } from "@/components/ui/progress";',
    jsx: "<Progress value={0.5} />",
  },
  {
    item: "spinner",
    import: 'import { Spinner } from "@/components/ui/spinner";',
    jsx: '<Spinner size="default" tint="#000000" />',
  },
  {
    item: "switch",
    import: 'import { Switch } from "@/components/ui/switch";',
    jsx: "<Switch checked={false} />",
  },
  {
    item: "toggle",
    import: 'import { Toggle } from "@/components/ui/toggle";',
    jsx: "<Toggle>Toggle</Toggle>",
  },
];

/** A page that imports every installed item, at the path the registry gives it. */
export function allPage(items: Item[]): string {
  const sampled = new Map(SAMPLES.map((sample) => [sample.item, sample]));
  const imports = items
    .map((item) => sampled.get(item.name)?.import ?? `import "@/${moduleOf(item)}";`)
    .sort();
  const rendered = items
    .filter((item) => sampled.has(item.name))
    .map((item) => `      ${sampled.get(item.name)!.jsx}`);
  // A shard that holds no sample still renders the heading: the page mounts either way, and a
  // slice whose components load is proven by its imports alone.
  const body = rendered.length > 0 ? `\n${rendered.join("\n")}` : "";
  return `// Written by scripts/registry/install-test.ts; this app is temporary.
import { mount, Text, View } from "nsh";
import { colors } from "@/lib/ui/theme";

${imports.join("\n")}

// From the top: the page is taller than the screen, and \`texts()\` reports only what is on it.
function All() {
  return (
    <View class="items-center gap-4">
      <Text style={{ color: colors.foreground }}>all items mounted</Text>${body}
    </View>
  );
}

mount(All);
`;
}

const ALL_TEST = `// Written by scripts/registry/install-test.ts; this app is temporary.
import { expect, open, test } from "nsh/test";

test("every item loads and the page mounts", async () => {
  const app = await open("./All.tsx");
  expect(app.texts()).toContain("all items mounted");
});
`;

/** An NSH app with `nsh-ui.json` and the theme in it: what `init` leaves behind. */
async function scaffold(template: string, registry: string, nsh: string, theme?: string) {
  await fs.mkdir(template, { recursive: true });
  await step("nsh init", nsh, ["init", template, "--template", "ts"], path.dirname(template));
  const init = [cli, "init", "--registry", registry];
  if (theme) init.push("--theme", theme);
  await step("shadcn-nsh init", "bun", init, template);
}

/** Copy the scaffolded app to `dir`: each run starts from the state `init` left. */
async function copyApp(template: string, dir: string) {
  await fs.cp(template, dir, { recursive: true });
}

/** Everything `add` copies into the app's `lib/` sits in `lib/ui/`, apart from the app's own code (#192). */
async function onlyLibUi(dir: string) {
  const entries = await fs.readdir(path.join(dir, "lib"));
  if (entries.length !== 1 || entries[0] !== "ui") {
    throw new StepFailure(
      "add --all",
      `      expected only lib/ui in the app's lib/, found: ${entries.join(", ")}`,
    );
  }
}

/** Assert `<dir>/DESIGN.md` exists and matches `<repo>/<sourceSubdir>/DESIGN.md`. */
async function assertRootDesignMd(dir: string, sourceSubdir: string) {
  const installedDesign = await fs.readFile(path.join(dir, "DESIGN.md"), "utf8").catch(() => null);
  if (installedDesign == null) {
    throw new StepFailure("theme", "      missing DESIGN.md");
  }
  const sourceDesign = await fs.readFile(path.join(repo, sourceSubdir, "DESIGN.md"), "utf8");
  if (installedDesign !== sourceDesign) {
    throw new StepFailure("theme", `      DESIGN.md does not match ${sourceSubdir}/DESIGN.md`);
  }
}

/**
 * Pass A: `add --all` installs every item (checking for file conflicts and missing deps) and
 * `nsh check` type-checks all items together without triggering a native Rust test build.
 */
async function installAllStatic(template: string, dir: string, all: Item[], nsh: string) {
  await copyApp(template, dir);
  await step("add --all", "bun", [cli, "add", "--all"], dir);
  await onlyLibUi(dir);
  await assertRootDesignMd(dir, "packages/theme");
  await fs.writeFile(path.join(dir, "All.tsx"), allPage(all));
  await step("nsh check", nsh, ["check", "."], dir);
}

/**
 * Pass B: install all pure-TSX items (no `nshDependencies`) and run `nsh check` + `nsh test`
 * using NSH's prebuilt test host without Cargo compilation.
 */
async function installPureRuntime(template: string, dir: string, pure: Item[], nsh: string) {
  await copyApp(template, dir);
  await step("add pure items", "bun", [cli, "add", ...pure.map((item) => item.name)], dir);
  await onlyLibUi(dir);
  await fs.writeFile(path.join(dir, "All.tsx"), allPage(pure));
  await fs.writeFile(path.join(dir, "All.test.tsx"), ALL_TEST);
  await step("nsh check", nsh, ["check", "."], dir);
  await step("nsh test", nsh, ["test", "."], dir);
}

/** Pass C: run `nsh test` inside the Pass A `add --all` app to verify native `nshDependencies`. */
async function runNativeRuntime(allDir: string, nsh: string) {
  await fs.writeFile(path.join(allDir, "All.test.tsx"), ALL_TEST);
  await step("nsh test", nsh, ["test", "."], allDir);
}

const NSHM_APP = `import { mount, View } from "nsh";
import { Badge, Button, Dialog, DialogContent, DialogTitle } from "shadcn-nsh";
import { selectTheme } from "shadcn-nsh/theme";
import appleTheme from "shadcn-nsh/themes/apple";

selectTheme(appleTheme);

function App() {
  return (
    <View>
      <Button>Save</Button>
      <Badge>New</Badge>
      <Dialog open>
        <DialogContent>
          <DialogTitle>Saved</DialogTitle>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
`;

const NSHM_TEST = `import { expect, open, test } from "nsh/test";

test("nshm components mount under selectTheme", async () => {
  const app = await open("./App.tsx");
  expect(app.texts()).toContain("Save");
  expect(app.texts()).toContain("New");
});
`;

/**
 * TSX `nshm`: install this repo with `nsh add --path` into an app that has no npm packages and
 * no `theme.json`, then type check and run a page that switches to the apple theme.
 */
async function installNshm(dir: string, nsh: string) {
  await fs.mkdir(dir, { recursive: true });
  await step("nsh init", nsh, ["init", ".", "--template", "ts"], dir);
  await step("nsh add", nsh, ["add", "--path", repo], dir);
  for (const name of ["package.json", "node_modules", "theme.json"]) {
    const present = await fs.stat(path.join(dir, name)).then(
      () => true,
      () => false,
    );
    if (present) {
      throw new StepFailure("nsh add", `      ${name} exists; the nshm install must not create it`);
    }
  }
  await fs.writeFile(path.join(dir, "App.tsx"), NSHM_APP);
  await fs.writeFile(path.join(dir, "App.test.tsx"), NSHM_TEST);
  await step("nsh check", nsh, ["check", "."], dir);
  await step("nsh test", nsh, ["test", "."], dir);
}

/**
 * The neutral theme, from the app's side: `init --theme shadcn`, every item, and the theme the app
 * ends up with — `add`, even with `--overwrite`, must keep it rather than write the build-time theme back.
 */
async function installNeutralTheme(template: string, dir: string, items: Item[], nsh: string) {
  await copyApp(template, dir);
  await step("add --all", "bun", [cli, "add", "--all"], dir);
  await onlyLibUi(dir);
  await fs.writeFile(path.join(dir, "All.tsx"), allPage(items));
  await step("nsh check", nsh, ["check", "."], dir);
  await step("add --overwrite", "bun", [cli, "add", "button", "--overwrite"], dir);
  const installed = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  const source = await fs.readFile(
    path.join(repo, "packages/theme/themes/shadcn/theme.json"),
    "utf8",
  );
  if (installed !== source) {
    throw new StepFailure(
      "theme",
      "      theme.json is not packages/theme/themes/shadcn/theme.json after init --theme shadcn",
    );
  }
  await assertRootDesignMd(dir, "packages/theme/themes/shadcn");
  await fs.access(path.join(dir, "themes/shadcn.ts"));
}

/**
 * The page the docs describe: the app lists the themes it installed, stores the id of the one
 * chosen, and calls `selectTheme` with what it finds there at launch (`null`: the build-time one).
 */
const THEMES_PAGE = `// Written by scripts/registry/install-test.ts; this app is temporary.
import { mount, Storage, Text, View } from "nsh";

import { currentTheme, selectTheme } from "@/lib/ui/theme";
import { shadcn } from "./themes/shadcn";

const themes = [shadcn];

async function stored() {
  const id = await Storage.getItem("theme");
  selectTheme(themes.find((theme) => theme.id === id) ?? null);
}

function Page() {
  return (
    <View>
      <Text>{currentTheme() ?? "build-time"}</Text>
      <View onPress={() => selectTheme(shadcn)}>
        <Text>shadcn</Text>
      </View>
    </View>
  );
}

stored();
mount(Page);
`;

/**
 * The page an app built on another theme writes for the library's own: both are listed, each one
 * selects itself, and the id stored at launch brings the same one back (a `null` id: the
 * build-time theme).
 */
const TWO_THEMES_PAGE = `// Written by scripts/registry/install-test.ts; this app is temporary.
import { mount, Storage, Text, View } from "nsh";

import { currentTheme, selectTheme, type AppTheme } from "@/lib/ui/theme";
import { nshGallery } from "./themes/nsh-gallery";
import { shadcn } from "./themes/shadcn";

const themes: AppTheme[] = [nshGallery, shadcn];

async function stored() {
  const id = await Storage.getItem("theme");
  selectTheme(themes.find((theme) => theme.id === id) ?? null);
}

function Page() {
  return (
    <View>
      <Text>{currentTheme() ?? "build-time"}</Text>
      {themes.map((theme) => (
        <View onPress={() => selectTheme(theme)}>
          <Text>{theme.label}</Text>
        </View>
      ))}
    </View>
  );
}

stored();
mount(Page);
`;

/**
 * The library's own theme as one more, from the app's side: on an app built with shadcn's,
 * `add theme-nsh-gallery` must leave the build-time theme alone, write `themes/nsh-gallery/`, and a page
 * that lists both and switches between them must type check.
 */
async function installSecondTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const before = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  const beforeDesign = await fs.readFile(path.join(dir, "DESIGN.md"), "utf8");
  await step("add theme-nsh-gallery", "bun", [cli, "add", "theme-nsh-gallery"], dir);
  for (const [name, want] of [
    ["theme.json", before],
    ["DESIGN.md", beforeDesign],
  ] as const) {
    const after = await fs.readFile(path.join(dir, name), "utf8");
    if (after !== want) {
      throw new StepFailure("theme", `      add theme-nsh-gallery rewrote the build-time ${name}`);
    }
  }
  const installedTs = await fs
    .readFile(path.join(dir, "themes/nsh-gallery.ts"), "utf8")
    .catch(() => null);
  if (installedTs == null) {
    throw new StepFailure("theme", "      add theme-nsh-gallery wrote no themes/nsh-gallery.ts");
  }
  await fs.writeFile(path.join(dir, "Themes.tsx"), TWO_THEMES_PAGE);
  await step("nsh check", nsh, ["check", "."], dir);
}

/**
 * One more theme, from the app's side: `add theme-shadcn` must leave the build-time `theme.json`
 * and `DESIGN.md` as `init` wrote them, add `themes/shadcn.ts`, and type check.
 */
async function installAnotherTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const before = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  const beforeDesign = await fs.readFile(path.join(dir, "DESIGN.md"), "utf8");
  await step("add theme-shadcn", "bun", [cli, "add", "theme-shadcn"], dir);
  for (const [name, want] of [
    ["theme.json", before],
    ["DESIGN.md", beforeDesign],
  ] as const) {
    const now = await fs.readFile(path.join(dir, name), "utf8");
    if (now !== want) {
      throw new StepFailure("theme", `      add theme-shadcn rewrote the build-time ${name}`);
    }
  }
  const installedTs = await fs
    .readFile(path.join(dir, "themes/shadcn.ts"), "utf8")
    .catch(() => null);
  if (installedTs == null) {
    throw new StepFailure("theme", "      add theme-shadcn wrote no themes/shadcn.ts");
  }
  await fs.writeFile(path.join(dir, "Themes.tsx"), THEMES_PAGE);
  await step("nsh check", nsh, ["check", "."], dir);
}

const NATIVE_PAGE = `// Written by scripts/registry/install-test.ts; this app is temporary.
import { mount, Text, View } from "nsh";

import { selectTheme } from "@/lib/ui/theme";
import { nativeTheme } from "./themes/native";

selectTheme(nativeTheme());

function Page() {
  return (
    <View>
      <Text>{nativeTheme().id}</Text>
    </View>
  );
}

mount(Page);
`;

/**
 * The platform's own theme, from the app's side: `init --theme native` builds the app on the
 * NSH Gallery theme and installs `themes/apple`, `themes/material`, `themes/winui`, `themes/nsh-gallery`
 * and `themes/native`; a page that calls `selectTheme(nativeTheme())` must type check.
 * `init --theme apple` builds on Apple's; `material` on Material's; `winui` on WinUI 3's.
 */
async function installNativeTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  for (const name of [
    "themes/apple.ts",
    "themes/material.ts",
    "themes/winui.ts",
    "themes/nsh-gallery.ts",
    "themes/native/index.ts",
  ] as const) {
    const now = await fs.readFile(path.join(dir, name), "utf8").catch(() => null);
    if (now === null) {
      throw new StepFailure("theme", `      init --theme native wrote no ${name}`);
    }
  }
  await assertRootDesignMd(dir, "packages/theme");
  await fs.writeFile(path.join(dir, "Native.tsx"), NATIVE_PAGE);
  await step("nsh check", nsh, ["check", "."], dir);
}

/** `init --theme apple`: the app's own `theme.json` is Apple's, and the app type checks. */
async function installAppleTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const apple = await fs.readFile(
    path.join(repo, "packages/theme/themes/apple/theme.json"),
    "utf8",
  );
  const now = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  if (now !== apple) {
    throw new StepFailure(
      "theme",
      "      theme.json is not packages/theme/themes/apple/theme.json after init --theme apple",
    );
  }
  await assertRootDesignMd(dir, "packages/theme/themes/apple");
  await fs.access(path.join(dir, "themes/apple.ts"));
  await step("add --all", "bun", [cli, "add", "--all"], dir);
  await step("nsh check", nsh, ["check", "."], dir);
}

/** `init --theme material`: the app's own `theme.json` is Material's, and the app type checks. */
async function installMaterialTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const material = await fs.readFile(
    path.join(repo, "packages/theme/themes/material/theme.json"),
    "utf8",
  );
  const now = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  if (now !== material) {
    throw new StepFailure(
      "theme",
      "      theme.json is not packages/theme/themes/material/theme.json after init --theme material",
    );
  }
  await assertRootDesignMd(dir, "packages/theme/themes/material");
  await fs.access(path.join(dir, "themes/material.ts"));
  await step("add --all", "bun", [cli, "add", "--all"], dir);
  await step("nsh check", nsh, ["check", "."], dir);
}

/** `init --theme winui`: the app's own `theme.json` is WinUI 3's, and the app type checks. */
async function installWinuiTheme(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const winui = await fs.readFile(
    path.join(repo, "packages/theme/themes/winui/theme.json"),
    "utf8",
  );
  const now = await fs.readFile(path.join(dir, "theme.json"), "utf8");
  if (now !== winui) {
    throw new StepFailure(
      "theme",
      "      theme.json is not packages/theme/themes/winui/theme.json after init --theme winui",
    );
  }
  await assertRootDesignMd(dir, "packages/theme/themes/winui");
  await fs.access(path.join(dir, "themes/winui.ts"));
  await step("add --all", "bun", [cli, "add", "--all"], dir);
  await step("nsh check", nsh, ["check", "."], dir);
}

const MERGE_PAGE = `// Written by scripts/registry/install-test.ts; this app is temporary.
import { mount, Text, View } from "nsh";

import { Button } from "@/components/ui/button";
import { press, surface } from "@/lib/ui/theme";

function Page() {
  return (
    <View style={{ ...surface("modal").style }}>
      <Text>{String(press.scale)}</Text>
      <Button>OK</Button>
    </View>
  );
}

mount(Page);
`;

/**
 * Upgrading an older app whose `theme.json` lacks keys: `add` restores the missing keys while
 * keeping values the app customized, and `nsh check` passes.
 */
async function mergeThemeOnAdd(template: string, dir: string, nsh: string) {
  await copyApp(template, dir);
  const themePath = path.join(dir, "theme.json");
  const themeJson = JSON.parse(await fs.readFile(themePath, "utf8")) as {
    cssVars: { light: Record<string, string>; dark: Record<string, string> };
  };
  themeJson.cssVars.light.primary = "oklch(0.5 0.2 250)";
  delete themeJson.cssVars.light.brand;
  delete themeJson.cssVars.dark.surface;
  await fs.writeFile(themePath, `${JSON.stringify(themeJson, null, 2)}\n`);

  await step("add button", "bun", [cli, "add", "button"], dir);

  const merged = JSON.parse(await fs.readFile(themePath, "utf8")) as typeof themeJson;
  if (merged.cssVars.light.primary !== "oklch(0.5 0.2 250)") {
    throw new StepFailure("theme merge", "      add overwrote customized light.primary");
  }
  if (!merged.cssVars.light.brand || !merged.cssVars.dark.surface) {
    throw new StepFailure("theme merge", "      add did not restore missing keys in theme.json");
  }
  await fs.writeFile(path.join(dir, "MergeCheck.tsx"), MERGE_PAGE);
  await step("nsh check", nsh, ["check", "."], dir);
}

async function installOneItem(template: string, dir: string, item: Item, nsh: string) {
  await copyApp(template, dir);
  // `nsh check` below fails when the item imports a package `add` did not install.
  await step("add", "bun", [cli, "add", item.name], dir);
  // `nsh check` only notices a file that did not land when something imports it: assert it is there.
  if (item.target) {
    try {
      await fs.access(path.join(dir, item.target));
    } catch {
      throw new StepFailure("add", `      add wrote no ${item.target}`);
    }
  }
  await step("nsh check", nsh, ["check", "."], dir);
}

/** Run `work` over `values`, `size` at a time, handing each result over as it finishes. */
async function pool<T>(
  values: T[],
  size: number,
  work: (value: T) => Promise<void>,
  done: (result: Result<T>) => void,
): Promise<Result<T>[]> {
  const results: Result<T>[] = [];
  let next = 0;
  const worker = async () => {
    for (;;) {
      const value = values[next++];
      if (value == null) return;
      const started = performance.now();
      let error: Failure | null = null;
      try {
        await work(value);
      } catch (thrown) {
        error = failureOf(thrown);
      }
      const result: Result<T> = { value, error, ms: performance.now() - started };
      results.push(result);
      done(result);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, values.length) }, worker));
  return results;
}

/** A fresh build of `registry.json`, in `dir`, written the way `registry:build` writes it. */
async function buildFresh(dir: string) {
  try {
    await buildRegistry(dir);
  } catch (error) {
    if (error instanceof StepFailure) throw error;
    throw new StepFailure(
      "registry build",
      error instanceof Error ? error.message : String(error),
      { cause: error },
    );
  }
}

/** The catalog's component ids: the only source of the set the test installs one at a time. */
function catalogIds(): string[] {
  return components(repo)
    .map((component) => component.id)
    .sort();
}

async function main(): Promise<number> {
  let opts: Options;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`install test: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }
  if (opts.help) {
    console.log(HELP);
    return 0;
  }

  // The samples render a component each; one that names no catalog component would silently drop
  // out of the all-at-once page, so it fails instead.
  const ids = catalogIds();
  const unknown = SAMPLES.filter((sample) => !ids.includes(sample.item));
  if (unknown.length > 0) {
    console.error(
      `install test: SAMPLES names no catalog component: ${unknown.map((s) => s.item).join(", ")}`,
    );
    console.error("      add the item to registry.json, or drop the sample");
    return 1;
  }

  const started = performance.now();
  const installed = await findNsh();
  if (!installed) {
    console.error("install test: no nsh to run");
    console.error(
      "      install it with `curl -fsSL https://nsh.dev/install.sh | sh` (see CONTRIBUTING.md)",
    );
    return 1;
  }
  const nsh = installed.command;
  console.log(`install test: ${installed.version}`);

  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "shadcn-nsh-install-"));
  let server: RegistryServer | null = null;
  const clean = () => {
    server?.close().catch((error: unknown) => {
      const detail = error instanceof Error ? error.message : String(error);
      console.error(`install test: could not stop the registry server: ${detail}`);
    });
    if (!opts.keep) rmSync(tmp, { recursive: true, force: true });
  };
  const onSignal = () => {
    clean();
    process.exit(130);
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);

  try {
    const fresh = path.join(tmp, "registry");
    await buildFresh(fresh);
    const drift = await compareRegistry(fresh);
    if (drift.length > 0) {
      console.error("install test: public/r is not what registry.json builds today");
      console.error("      run `bun run registry:build` and commit public/r");
      for (const problem of drift) console.error(`      ${problem}`);
      return 1;
    }
    const files = (await fs.readdir(fresh)).filter((name) => name.endsWith(".json"));
    console.log(`install test: public/r matches a fresh build (${files.length - 1} items)`);

    if (opts.filter === "nshm") {
      console.log(`install test: temporary apps in ${tmp}\n`);
      console.log("tsx nshm, no package.json and no theme.json");
      const startedNshm = performance.now();
      try {
        await installNshm(path.join(tmp, "nshm"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedNshm)}`);
        console.error(failure.detail);
        console.error("\ninstall test: the nshm install does not type check or run");
        return 1;
      }
      console.log(
        `  ✓ nsh init, nsh add --path, nsh check, nsh test ${seconds(performance.now() - startedNshm)}`,
      );
      console.log(`\ninstall test: nshm pass (${seconds(performance.now() - started)})`);
      return 0;
    }

    server = await startRegistryServer({ dir: fresh });
    const registry = `${server.url}/{name}.json`;
    console.log(`install test: serving it at ${server.url}`);

    const indexed = await uiItems(server.url);
    // The set is the catalog's; the index is the seam an app reads. Disagreement is a failure:
    // the catalog drives every other script, and an item only one of them knows installs alone.
    const built = new Set(indexed.map((item) => item.name));
    const catalog = new Set(ids);
    const absent = ids.filter((id) => !built.has(id));
    const extra = [...built].filter((name) => !catalog.has(name)).sort();
    if (absent.length > 0 || extra.length > 0) {
      console.error("install test: registry.json and the built index.json disagree");
      if (absent.length > 0) {
        console.error(`      in registry.json but not in index.json: ${absent.join(", ")}`);
      }
      if (extra.length > 0) {
        console.error(`      in index.json but not in registry.json: ${extra.join(", ")}`);
      }
      return 1;
    }
    const byName = new Map(indexed.map((item) => [item.name, item]));
    const all = ids.map((name) => byName.get(name)!);
    const { pure, native } = partitionNativeItems(all);
    const allOnly = opts.filter === "all";
    const nativeOnly = opts.filter === "native";
    const unfiltered = opts.filter == null;
    const wholeSet = unfiltered;
    const items =
      unfiltered || allOnly || nativeOnly
        ? all
        : all.filter((item) => item.name.includes(opts.filter!));
    if (items.length === 0) {
      console.error(`install test: no registry:ui item matches "${opts.filter ?? ""}"`);
      return 1;
    }
    console.log(`install test: temporary apps in ${tmp}\n`);

    const template = path.join(tmp, "template");
    const scaffoldStart = performance.now();
    try {
      await scaffold(template, registry, nsh);
    } catch (thrown) {
      const failure = failureOf(thrown);
      console.error(`  ✗ ${failure.step} ${seconds(performance.now() - scaffoldStart)}`);
      console.error(failure.detail);
      return 1;
    }
    console.log(`  ✓ init, one template app ${seconds(performance.now() - scaffoldStart)}\n`);

    if (nativeOnly && native.length === 0) {
      console.log("native nshDependencies runtime test skipped (no item declares nshDependencies)");
      return 0;
    }

    const allDir = path.join(tmp, "all");
    if (unfiltered || allOnly || nativeOnly) {
      console.log("all items in one app (static add --all + nsh check)");
      const startedStatic = performance.now();
      try {
        await installAllStatic(template, allDir, all, nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedStatic)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: an app with every item in it does not install or type check",
        );
        return 1;
      }
      console.log(
        `  ✓ add --all (${all.length} items), nsh check ${seconds(performance.now() - startedStatic)}\n`,
      );
    }

    if (unfiltered || allOnly) {
      console.log("pure TSX items in one app (runtime test without native nshDependencies)");
      const startedPure = performance.now();
      try {
        await installPureRuntime(template, path.join(tmp, "pure"), pure, nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedPure)}`);
        console.error(failure.detail);
        console.error("\ninstall test: pure TSX items do not type check or run");
        return 1;
      }
      console.log(
        `  ✓ add ${pure.length} pure items, nsh check, nsh test ${seconds(performance.now() - startedPure)}\n`,
      );
    }

    const shouldRunNative =
      native.length > 0 && (nativeOnly || ((unfiltered || allOnly) && !opts.skipNative));
    if (shouldRunNative) {
      console.log(`native nshDependencies runtime test (${native.map((i) => i.name).join(", ")})`);
      const startedNativeTest = performance.now();
      try {
        await runNativeRuntime(allDir, nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedNativeTest)}`);
        console.error(failure.detail);
        console.error("\ninstall test: the app with native nshDependencies does not run");
        return 1;
      }
      console.log(
        `  ✓ nsh test (all ${all.length} items including native) ${seconds(performance.now() - startedNativeTest)}\n`,
      );
    } else if ((unfiltered || allOnly) && native.length > 0 && opts.skipNative) {
      console.log(
        `  ↷ native nshDependencies nsh test skipped (--skip-native; ${native.length} items checked statically)\n`,
      );
    }

    if (nativeOnly) {
      console.log(`install test: native pass (${seconds(performance.now() - started)})`);
      return 0;
    }

    if (allOnly) {
      console.log(`install test: all-at-once pass (${seconds(performance.now() - started)})`);
      return 0;
    }

    if (wholeSet) {
      console.log("the neutral theme, in one app");
      const startedNeutral = performance.now();
      const neutralTemplate = path.join(tmp, "template-shadcn");
      try {
        await scaffold(neutralTemplate, registry, nsh, "shadcn");
        await installNeutralTheme(neutralTemplate, path.join(tmp, "shadcn"), all, nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedNeutral)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: an app on the neutral theme does not keep it, or does not type check",
        );
        return 1;
      }
      const label = "init --theme shadcn, add --all, nsh check, add --overwrite keeps it";
      console.log(`  ✓ ${label} ${seconds(performance.now() - startedNeutral)}\n`);
    }

    if (wholeSet) {
      console.log("one more theme, at run time");
      const startedTheme = performance.now();
      try {
        const themeTemplate = path.join(tmp, "template-nsh-gallery");
        await scaffold(themeTemplate, registry, nsh);
        await installAnotherTheme(themeTemplate, path.join(tmp, "themes"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedTheme)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: a second theme is not installed beside the build-time one, or the page that switches does not type check",
        );
        return 1;
      }
      const label = "init, add theme-shadcn, nsh check";
      console.log(`  ✓ ${label} ${seconds(performance.now() - startedTheme)}\n`);
    }

    if (wholeSet) {
      console.log("the NSH Gallery theme, on top of another build-time theme");
      const startedSecond = performance.now();
      try {
        const secondTemplate = path.join(tmp, "template-shadcn-nsh-gallery");
        await scaffold(secondTemplate, registry, nsh, "shadcn");
        await installSecondTheme(secondTemplate, path.join(tmp, "second"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedSecond)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: the library's own theme does not install beside shadcn's, or the page that switches does not type check",
        );
        return 1;
      }
      const label = "init --theme shadcn, add theme-nsh-gallery, nsh check";
      console.log(`  ✓ ${label} ${seconds(performance.now() - startedSecond)}\n`);
    }

    if (wholeSet) {
      console.log("the platform's own theme: apple, material, winui, and native choosing them");
      const startedNative = performance.now();
      try {
        const nativeTemplate = path.join(tmp, "template-native");
        await scaffold(nativeTemplate, registry, nsh, "native");
        await installNativeTheme(nativeTemplate, path.join(tmp, "native"), nsh);
        const appleTemplate = path.join(tmp, "template-apple");
        await scaffold(appleTemplate, registry, nsh, "apple");
        await installAppleTheme(appleTemplate, path.join(tmp, "apple"), nsh);
        const materialTemplate = path.join(tmp, "template-material");
        await scaffold(materialTemplate, registry, nsh, "material");
        await installMaterialTheme(materialTemplate, path.join(tmp, "material"), nsh);
        const winuiTemplate = path.join(tmp, "template-winui");
        await scaffold(winuiTemplate, registry, nsh, "winui");
        await installWinuiTheme(winuiTemplate, path.join(tmp, "winui"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedNative)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: --theme apple, --theme material, --theme winui, or --theme native does not install, or what it leaves does not type check",
        );
        return 1;
      }
      const label =
        "init --theme native, init --theme apple, init --theme material, init --theme winui, add --all, nsh check";
      console.log(`  ✓ ${label} ${seconds(performance.now() - startedNative)}\n`);
    }

    if (wholeSet) {
      console.log("theme merge, on add");
      const startedMerge = performance.now();
      try {
        await mergeThemeOnAdd(template, path.join(tmp, "theme-merge"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedMerge)}`);
        console.error(failure.detail);
        console.error(
          "\ninstall test: add does not restore missing keys in theme.json, or the app does not type check",
        );
        return 1;
      }
      const label = "add button restores missing theme.json keys, keeps app values, nsh check";
      console.log(`  ✓ ${label} ${seconds(performance.now() - startedMerge)}\n`);
    }

    if (wholeSet) {
      console.log("tsx nshm, no package.json and no theme.json");
      const startedNshm = performance.now();
      try {
        await installNshm(path.join(tmp, "nshm"), nsh);
      } catch (thrown) {
        const failure = failureOf(thrown);
        console.error(`  ✗ ${failure.step} ${seconds(performance.now() - startedNshm)}`);
        console.error(failure.detail);
        console.error("\ninstall test: the nshm install does not type check or run");
        return 1;
      }
      console.log(
        `  ✓ nsh init, nsh add --path, nsh check, nsh test ${seconds(performance.now() - startedNshm)}\n`,
      );
    }

    const each = `each item in its own app (${items.length} item${items.length === 1 ? "" : "s"}`;
    console.log(`${each}, ${opts.jobs} at a time)`);
    const width = Math.max(...items.map((item) => item.name.length));
    const eachStart = performance.now();
    const results = await pool(
      items,
      opts.jobs,
      (item) => installOneItem(template, path.join(tmp, "each", item.name), item, nsh),
      (result) => {
        const name = result.value.name.padEnd(width);
        if (result.error) {
          console.error(`  ✗ ${name} ${result.error.step} ${seconds(result.ms)}`);
          console.error(result.error.detail);
        } else {
          console.log(`  ✓ ${name} ${seconds(result.ms)}`);
        }
      },
    );

    const failed = results.filter((result) => result.error);
    if (failed.length > 0) {
      console.error(
        `\ninstall test: ${failed.length} of ${items.length} items failed — ` +
          failed.map((result) => result.value.name).join(", "),
      );
      return 1;
    }

    const runs = wholeSet ? ", one app with all of them runs, and the nshm install runs" : "";
    console.log(
      `\ninstall test: ${items.length} of ${items.length} items install and type check${runs} ` +
        `(${seconds(performance.now() - eachStart)} for the items, ` +
        `${seconds(performance.now() - started)} in all)`,
    );
    return 0;
  } catch (thrown) {
    const failure = failureOf(thrown);
    console.error(`install test: ${failure.step} failed`);
    console.error(failure.detail);
    return 1;
  } finally {
    clean();
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
    if (opts.keep) console.log(`install test: kept ${tmp}`);
  }
}

// The tests import `parseArgs`, `isNativeItem`, `partitionNativeItems`,
// `resolveItemNshDependencies` and `allPage`; running the CLI only from the entry point keeps
// importing this file from installing anything.
if (import.meta.main) process.exit(await main());
