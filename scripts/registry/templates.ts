/**
 * The app templates the registry publishes. `bun run catalog` writes each item's `files` and
 * `registryDependencies` from this list; the title and description stay as they are written in
 * `registry.json`.
 *
 * A template is a directory plus, optionally, files from outside it (`extra`). `omit` is committed with the
 * template and not copied: what `nsh init` writes (`tsconfig.json`, `.gitignore`), and what only
 * this repository runs on. `files` are `git ls-files` of the directory, each target the
 * path relative to it. `registryDependencies` are the items those sources import through
 * `@/components/ui/`, `@/lib/ui/` and `@/themes/`, static and dynamic, read with oxc, and the one
 * that ships the library's words when they call `t("ui.…")`.
 * `dependencies` are the packages the directory's `package.json` names, but for the workspace's.
 */
import fs from "node:fs";
import path from "node:path";

import { parseSync } from "oxc-parser";

import type { Registry, RegistryFile, RegistryItem } from "../../packages/cli/src/types";
import { T_CALL_RE } from "../../packages/cli/src/utils/registry";
import { formatFiles } from "../format";

/** One published template. `name` is what `create -t` takes; the item is `template-<name>`. */
export type TemplateSpec = {
  name: string;
  /** Directory of the template, relative to the repository. */
  source: string;
  /** Committed paths, relative to `source`, that `create` does not copy. */
  omit: readonly string[];
  /** Files from outside `source`. `path` is repository-relative; `target` is where it lands. */
  extra: readonly { path: string; target: string }[];
};

export const TEMPLATES: readonly TemplateSpec[] = [
  {
    name: "app",
    source: "templates/app",
    omit: ["tsconfig.json", ".gitignore"],
    extra: [],
  },
  {
    name: "showcase",
    source: "apps/showcase",
    omit: [
      "tsconfig.json",
      // `create` installs the packages it names into the app's own.
      "package.json",
      // The release build of the showcase itself: its updater, icons and store id.
      "release.json",
      "nsh.lock",
      // The tests' aliases to `packages/`; in an app they run on its own `nsh.json`.
      "tests/nsh.json",
      // Checks that both of this repository's names for the theme module are one module.
      "tests/theme-singleton.test.tsx",
    ],
    extra: [],
  },
];

export const templateItemName = (spec: TemplateSpec) => `template-${spec.name}`;

/** The suffixes an `@/` import may leave off, the same ones the registry's import check tries. */
const RESOLVE_SUFFIXES = ["", ".ts", ".tsx", ".json", "/index.ts", "/index.tsx"];

const REGISTRY_PREFIXES = ["components/ui/", "lib/ui/", "themes/"];

/** Where the item that ships the library's words puts them. */
const WORDS_TARGET = "locales/ui.yml";

const IMPORT_NODES = new Set([
  "ImportDeclaration",
  "ExportNamedDeclaration",
  "ExportAllDeclaration",
  "ImportExpression",
]);

type AstNode = {
  type?: string;
  source?: { type?: string; value?: unknown };
};

/** True when `spec` is an import of a registry file (`@/components/ui/…`, `@/lib/ui/…`, `@/themes/…`). */
export function isRegistryImport(spec: string): boolean {
  if (!spec.startsWith("@/")) return false;
  const relative = spec.slice(2);
  return REGISTRY_PREFIXES.some((prefix) => relative.startsWith(prefix));
}

/** Who ships each target path. A target with several items is ambiguous until one name wins. */
export function targetOwners(
  items: readonly Pick<RegistryItem, "name" | "files">[],
): Map<string, string[]> {
  const owners = new Map<string, string[]>();
  for (const item of items) {
    for (const file of item.files) {
      if (!file.target) continue;
      const list = owners.get(file.target) ?? [];
      if (!list.includes(item.name)) list.push(item.name);
      owners.set(file.target, list);
    }
  }
  return owners;
}

/**
 * The item `spec` imports, or a problem when the specifier is a registry import and no single
 * item ships it. Anything else (the template's own `@/features/…`) is neither.
 */
export function itemForSpecifier(
  spec: string,
  owners: Map<string, string[]>,
): { item?: string; problem?: string } {
  if (!isRegistryImport(spec)) return {};
  const relative = spec.slice(2);
  const names = new Set<string>();
  for (const suffix of RESOLVE_SUFFIXES) {
    for (const name of owners.get(`${relative}${suffix}`) ?? []) names.add(name);
  }
  if (names.size === 1) return { item: [...names][0] };
  const segment = relative.slice(relative.lastIndexOf("/") + 1);
  if (names.has(segment)) return { item: segment };
  const themed = `theme-${segment}`;
  if (relative.startsWith("themes/") && names.has(themed)) return { item: themed };
  if (names.size === 0) return { problem: `imports "${spec}", which no registry item ships` };
  return {
    problem: `imports "${spec}", which several items ship: ${[...names].toSorted().join(", ")}`,
  };
}

function literalSource(node: AstNode): string | null {
  const source = node.source;
  if (source?.type !== "Literal" || typeof source.value !== "string") return null;
  return source.value;
}

/** The module specifiers `source` imports or re-exports, including `import("…")`. */
export function specifiersIn(file: string, source: string): string[] {
  const parsed = parseSync(file, source);
  const error = parsed.errors[0];
  if (error) throw new Error(`${file}: ${error.message}`);
  const specs: string[] = [];
  const seen = new Set<object>();
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (seen.has(node)) return;
    seen.add(node);
    const record = node as AstNode;
    if (record.type && IMPORT_NODES.has(record.type)) {
      const spec = literalSource(record);
      if (spec) specs.push(spec);
    }
    for (const value of Object.values(node as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        for (const entry of value) walk(entry);
      } else {
        walk(value);
      }
    }
  };
  walk(parsed.program);
  return specs;
}

/** The registry items `sources` import or take their words from, and one problem per specifier that does not resolve. */
export function dependenciesOf(
  sources: readonly { file: string; source: string }[],
  owners: Map<string, string[]>,
): { dependencies: string[]; problems: string[] } {
  const dependencies = new Set<string>();
  const problems: string[] = [];
  for (const entry of sources) {
    if (!/\.tsx?$/.test(entry.file)) continue;
    if (T_CALL_RE.test(entry.source)) {
      for (const name of owners.get(WORDS_TARGET) ?? []) dependencies.add(name);
    }
    for (const spec of specifiersIn(entry.file, entry.source)) {
      const resolved = itemForSpecifier(spec, owners);
      if (resolved.item) dependencies.add(resolved.item);
      else if (resolved.problem) problems.push(`${entry.file}: ${resolved.problem}`);
    }
  }
  return { dependencies: [...dependencies].toSorted(), problems };
}

/** The files a template ships, from the paths `git ls-files` returned for its directory. */
export function filesFromList(spec: TemplateSpec, committed: readonly string[]): RegistryFile[] {
  const omit = new Set(spec.omit);
  const files: RegistryFile[] = [];
  for (const listed of committed) {
    const prefix = `${spec.source}/`;
    if (!listed.startsWith(prefix)) continue;
    const target = listed.slice(prefix.length);
    if (omit.has(target)) continue;
    files.push({ path: listed, type: "registry:file", target });
  }
  for (const extra of spec.extra) {
    files.push({ path: extra.path, type: "registry:file", target: extra.target });
  }
  return files;
}

/** The packages a `package.json` depends on (`lucide@^1.92.0`), without the workspace's own. */
export function packagesOf(manifest: string): string[] {
  const { dependencies = {} } = JSON.parse(manifest) as { dependencies?: Record<string, string> };
  return Object.entries(dependencies)
    .filter(([, version]) => !version.startsWith("workspace:"))
    .map(([name, version]) => `${name}@${version}`)
    .toSorted();
}

function gitList(root: string, dir: string): string[] {
  const listed = Bun.spawnSync(["git", "ls-files", "-z", "--", dir], { cwd: root });
  if (listed.exitCode !== 0) {
    throw new Error(listed.stderr.toString() || `git ls-files ${dir} failed`);
  }
  return listed.stdout.toString().split("\0").filter(Boolean);
}

export type TemplateRecord = {
  files: RegistryFile[];
  /** The registry items its sources import. */
  dependencies: string[];
  /** The npm packages it needs. */
  packages: string[];
  problems: string[];
};

/** One template's files and dependencies, read from `root`. Problems name imports that do not resolve. */
export function analyzeTemplate(
  root: string,
  spec: TemplateSpec,
  items: readonly RegistryItem[],
): TemplateRecord {
  const name = templateItemName(spec);
  const problems: string[] = [];
  for (const extra of spec.extra) {
    if (!gitList(root, extra.path).includes(extra.path)) {
      problems.push(`${name}: extra file ${extra.path} is not committed`);
    }
  }
  const files = filesFromList(spec, gitList(root, spec.source));
  const owners = targetOwners(items.filter((item) => item.name !== name));
  const sources = files
    .filter((file) => /\.tsx?$/.test(file.path))
    .map((file) => ({
      file: file.path,
      source: fs.readFileSync(path.join(root, file.path), "utf8"),
    }));
  const analyzed = dependenciesOf(sources, owners);
  const manifest = path.join(root, spec.source, "package.json");
  return {
    files,
    dependencies: analyzed.dependencies,
    packages: fs.existsSync(manifest) ? packagesOf(fs.readFileSync(manifest, "utf8")) : [],
    problems: [...problems, ...analyzed.problems.map((problem) => `${name}: ${problem}`)],
  };
}

/**
 * `registry.json`'s text with each template's `files`, `registryDependencies` and `dependencies`
 * filled in, in the repository's formatting; titles and descriptions stay as written. With a problem (an import no
 * item ships, a template with no item) the text comes back unchanged.
 */
export async function syncRegistryTemplates(
  root: string,
  text: string,
): Promise<{ text: string; problems: string[] }> {
  const registry = JSON.parse(text) as Registry;
  const problems: string[] = [];
  for (const spec of TEMPLATES) {
    const name = templateItemName(spec);
    const item = registry.items.find((entry) => entry.name === name);
    if (!item) {
      problems.push(
        `${name}: registry.json has no item; add one by hand with its title, description and any one file`,
      );
      continue;
    }
    const analyzed = analyzeTemplate(root, spec, registry.items);
    problems.push(...analyzed.problems);
    item.files = analyzed.files;
    item.registryDependencies = analyzed.dependencies;
    if (analyzed.packages.length > 0) item.dependencies = analyzed.packages;
    else delete item.dependencies;
  }
  if (problems.length > 0) return { text, problems };
  const formatted = await formatFiles(
    new Map([["registry.json", JSON.stringify(registry, null, 2)]]),
  );
  const output = formatted.get("registry.json");
  if (output === undefined) throw new Error("registry.json was not formatted");
  return { text: output, problems };
}
