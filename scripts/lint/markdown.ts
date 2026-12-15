import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The docs' checkable facts: commands that exist, versions that agree with the manifests, READMEs
 * that say the same thing in both languages, relative links that resolve, docs the code cites that
 * exist, examples that stay out of the product, and the Apache-2.0 credit line every derived file keeps.
 */

export type NamedSource = { file: string; source: string };
export type LinkExists = (file: string) => boolean;
export type LinkReader = (file: string) => string | null;

export const CREDIT =
  "Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.";
const CREDIT_LINES = new Set([`// ${CREDIT}`, ` * ${CREDIT}`]);

/** The source with fenced code emptied, line numbers kept. */
export function withoutFences(source: string): string {
  let fence: string | null = null;
  return source
    .split("\n")
    .map((line) => {
      const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
      if (fence) {
        if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
        return "";
      }
      if (marker) {
        fence = marker;
        return "";
      }
      return line;
    })
    .join("\n");
}

type Link = { line: number; target: string };

/** The relative and absolute targets of the links outside fences and inline code. */
export function linksOf(source: string): Link[] {
  const links: Link[] = [];
  for (const [index, line] of withoutFences(source).split("\n").entries()) {
    const plain = line.replace(/`[^`\n]*`/g, "");
    for (const match of plain.matchAll(/\[[^\]]*\]\(([^)]*)\)/g)) {
      const target = match[1]!.trim().replace(/^<|>$/g, "").split(/\s+/)[0]!;
      if (target) links.push({ line: index + 1, target });
    }
  }
  return links;
}

/** A heading as GitHub anchors it: lower case, punctuation dropped, spaces to hyphens. */
export function headingSlug(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s+/g, "-");
}

/** Every heading anchor a document defines, duplicates numbered as GitHub numbers them. */
export function headingSlugs(source: string): Set<string> {
  const seen = new Map<string, number>();
  const slugs = new Set<string>();
  for (const line of withoutFences(source).split("\n")) {
    const text = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/)?.[1];
    if (!text) continue;
    const base = headingSlug(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    slugs.add(count === 0 ? base : `${base}-${count}`);
  }
  return slugs;
}

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** Relative links resolve to a tracked file, and their anchors to one of its headings. */
export function checkLinks(files: NamedSource[], exists: LinkExists, read: LinkReader): string[] {
  const problems: string[] = [];
  for (const doc of files) {
    for (const link of linksOf(doc.source)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(link.target) || link.target.startsWith("//")) continue;
      const [rawPath = "", rawAnchor = ""] = link.target.split("#", 2);
      const path = decode(rawPath).split("?")[0]!;
      if (path.includes("{")) continue;
      const file = path ? posix.normalize(posix.join(posix.dirname(doc.file), path)) : doc.file;
      if (file.startsWith("../") || file.startsWith("/")) {
        problems.push(`${doc.file}:${link.line}: ${link.target} leaves the repository`);
        continue;
      }
      if (!exists(file)) {
        problems.push(`${doc.file}:${link.line}: ${link.target} has no file`);
        continue;
      }
      if (rawAnchor && file.endsWith(".md")) {
        const target = read(file);
        if (target !== null && !headingSlugs(target).has(decode(rawAnchor))) {
          problems.push(`${doc.file}:${link.line}: ${link.target} has no heading`);
        }
      }
    }
  }
  return problems;
}

const COMMAND = /\bbun run\s+([a-zA-Z][\w:-]*)/g;

/** Every `bun run <script>` names a script of the root package.json. */
export function checkCommands(files: NamedSource[], scripts: Set<string>): string[] {
  const problems: string[] = [];
  for (const doc of files) {
    for (const [index, line] of doc.source.split("\n").entries()) {
      for (const match of line.matchAll(COMMAND)) {
        const name = match[1]!;
        if (!scripts.has(name)) {
          problems.push(`${doc.file}:${index + 1}: bun run ${name} is not a script`);
        }
      }
    }
  }
  return problems;
}

const COMPATIBILITY =
  /shadcn-nsh\s+(\d+)\.(\d+)\.x\s+(?:requires|需要)\s+NSH CLI\s+v(\d+(?:\.\d+)*)/g;

/** The READMEs' compatibility line agrees with the CLI version and `engines.nsh`. */
export function checkCompatibility(
  files: NamedSource[],
  cliVersion: string,
  nshVersion: string,
): string[] {
  const problems: string[] = [];
  const [major, minor] = cliVersion.split(".");
  const engine = nshVersion.replace(/^v/, "");
  for (const doc of files) {
    for (const [index, line] of withoutFences(doc.source).split("\n").entries()) {
      for (const match of line.matchAll(COMPATIBILITY)) {
        if (match[1] !== major || match[2] !== minor || match[3] !== engine) {
          problems.push(
            `${doc.file}:${index + 1}: shadcn-nsh ${match[1]}.${match[2]}.x / NSH CLI v${match[3]} disagrees with ${cliVersion} / ${nshVersion}`,
          );
        }
      }
    }
  }
  return problems;
}

export type ReadmeShape = {
  headings: number;
  themes: string[];
  sources: string[];
  fences: number;
};

const section = (lines: string[], heading: RegExp): string[] => {
  const start = lines.findIndex((line) => heading.test(line));
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s/.test(line));
  return end === -1 ? rest : rest.slice(0, end);
};

const sourceKey = (url: string): string => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "github.com") {
      const [owner, repo] = parsed.pathname.split("/").filter(Boolean);
      return `github.com/${owner}/${repo}`;
    }
    return `${parsed.hostname}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return url;
  }
};

/** What the two READMEs must agree on, read without their prose. */
export function readmeShape(source: string): ReadmeShape {
  const lines = withoutFences(source).split("\n");
  const themeLines = section(lines, /^##\s+(?:Built-in themes|内置主题)\s*$/);
  const creditLines = section(lines, /^##\s+(?:Acknowledgments and license|致谢与开源协议)\s*$/);
  return {
    headings: lines.filter((line) => /^##\s/.test(line)).length,
    themes: themeLines.flatMap((line) => line.match(/^\|\s*`([^`]+)`/)?.[1] ?? []),
    sources: creditLines.flatMap((line) =>
      [...line.matchAll(/https?:\/\/[^\s)>\]]+/g)].map((match) =>
        sourceKey(match[0]!.replace(/[.,;]+$/, "")),
      ),
    ),
    fences: source.split("\n").filter((line) => /^\s*(?:`{3,}|~{3,})/.test(line)).length,
  };
}

const sameItems = (left: string[], right: string[]) => {
  if (left.length !== right.length) return false;
  const sorted = (items: string[]) => [...items].sort();
  return sorted(left).every((item, index) => item === sorted(right)[index]);
};

/** README.md and README.zh.md have the same shape, themes and sources. */
export function checkReadmes(english: NamedSource, chinese: NamedSource): string[] {
  const en = readmeShape(english.source);
  const zh = readmeShape(chinese.source);
  const problems: string[] = [];
  if (en.headings !== zh.headings) {
    problems.push(
      `${chinese.file}: ${zh.headings} ## headings, ${english.file} has ${en.headings}`,
    );
  }
  if (!sameItems(en.themes, zh.themes)) {
    problems.push(
      `${chinese.file}: built-in themes ${zh.themes.join(", ") || "none"}, ${english.file} has ${en.themes.join(", ") || "none"}`,
    );
  }
  if (!sameItems(en.sources, zh.sources)) {
    problems.push(
      `${chinese.file}: sources ${zh.sources.join(", ") || "none"}, ${english.file} has ${en.sources.join(", ") || "none"}`,
    );
  }
  if (en.fences !== zh.fences) {
    problems.push(`${chinese.file}: ${zh.fences} fence lines, ${english.file} has ${en.fences}`);
  }
  return problems;
}

const EXPORT =
  /\bexport\s+(?:declare\s+)?(?:async\s+)?(?:function|const|let|var|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)|\bexport\s*\{([^}]*)\}/g;

/** The names a module exports, including re-exports. */
export function exportedNames(source: string): Set<string> {
  const names = new Set<string>();
  for (const match of source.matchAll(EXPORT)) {
    if (match[1]) {
      names.add(match[1]);
      continue;
    }
    for (const part of match[2]!.split(",")) {
      const name = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)
        .pop()
        ?.trim();
      if (name) names.add(name);
    }
  }
  return names;
}

/** Demo adapters' names are the demo's, never the product's or a registry item's. */
export function checkAdapterNames(
  adapters: NamedSource[],
  product: NamedSource[],
  items: string[],
): string[] {
  const adapterNames = new Set(adapters.flatMap((adapter) => [...exportedNames(adapter.source)]));
  if (adapterNames.size === 0) return [];
  const problems: string[] = [];
  for (const source of product) {
    for (const name of exportedNames(source.source)) {
      if (adapterNames.has(name)) {
        problems.push(`${source.file}: exports "${name}", a demo adapter's name`);
      }
    }
  }
  for (const item of items) {
    if (adapterNames.has(item))
      problems.push(`registry.json: item "${item}" is a demo adapter's name`);
  }
  return problems;
}

/** The opening comment block: blank lines and comment lines until the first code. */
export function header(source: string): string[] {
  const lines = source.split("\n");
  const end = lines.findIndex((line) => {
    const text = line.trim();
    return (
      text !== "" &&
      !text.startsWith("//") &&
      !text.startsWith("/*") &&
      !text.startsWith("*") &&
      !text.startsWith("*/")
    );
  });
  return lines.slice(0, end === -1 ? lines.length : end);
}

/** Every derived file carries the credit verbatim in its header, and NOTICE keeps Apache-2.0. */
export function checkCredits(files: NamedSource[], notice: string | null): string[] {
  const problems: string[] = [];
  for (const file of files) {
    for (const [index, line] of header(file.source).entries()) {
      if (!line.includes("Derived from NSH")) continue;
      if (!CREDIT_LINES.has(line.replace(/\r$/, ""))) {
        problems.push(`${file.file}:${index + 1}: credit must be "${CREDIT}" on a line of its own`);
      }
    }
  }
  if (
    !notice ||
    !/Apache License,?\s*Version 2\.0/.test(notice) ||
    !notice.includes("Apache-2.0")
  ) {
    problems.push("NOTICE: must name the Apache License, Version 2.0 and Apache-2.0");
  }
  return problems;
}

/** A diff may move a credit line but never net-remove one. */
export function deletedCreditLines(diff: string): string[] {
  let removed = 0;
  let added = 0;
  const details: string[] = [];
  for (const line of diff.split("\n")) {
    if (line.startsWith("---") || line.startsWith("+++")) continue;
    if (line.startsWith("-") && CREDIT_LINES.has(line.slice(1).replace(/\r$/, ""))) {
      removed += 1;
      details.push(line.slice(1).trim());
    } else if (line.startsWith("+") && CREDIT_LINES.has(line.slice(1).replace(/\r$/, ""))) {
      added += 1;
    }
  }
  if (removed <= added) return [];
  return [`git diff: removed ${removed} credit line(s), added ${added}: ${details.join("; ")}`];
}

const CITED_DOC = /(?<![\w/.-])docs\/[\w.-]+\.md\b/g;

/** A doc a source file names in a comment or message: deleting the doc leaves the code pointing nowhere. */
export function checkCitations(files: NamedSource[], exists: LinkExists): string[] {
  const problems: string[] = [];
  for (const { file, source } of files) {
    for (const [index, line] of source.split("\n").entries()) {
      for (const [doc] of line.matchAll(CITED_DOC)) {
        if (!exists(doc)) problems.push(`${file}:${index + 1}: cites ${doc}, which has no file`);
      }
    }
  }
  return problems;
}

function trackedFiles(root: string): string[] {
  try {
    return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
      .split("\0")
      .filter(Boolean);
  } catch {
    return [];
  }
}

function walk(root: string, dir: string, accept: (file: string) => boolean): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(posix.join(root, dir), { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const path = posix.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "tests") found.push(...walk(root, path, accept));
    } else if (accept(path)) {
      found.push(path);
    }
  }
  return found;
}

function read(root: string, file: string): string | null {
  try {
    return readFileSync(posix.join(root, file), "utf8");
  } catch {
    return null;
  }
}

function diffFromBase(root: string): string {
  try {
    const base = execFileSync("git", ["merge-base", "origin/main", "HEAD"], {
      cwd: root,
      encoding: "utf8",
    }).trim();
    return execFileSync("git", ["diff", "--unified=0", base, "--", "*.ts", "*.tsx"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch {
    return "";
  }
}

function main(): void {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const tracked = new Set(trackedFiles(root));
  const text = (file: string) => ({ file, source: read(root, file) ?? "" });
  const present = (file: string) => tracked.has(file);

  const docs = [
    ...readdirSync(root).filter((file) => file.endsWith(".md")),
    ...readdirSync(posix.join(root, "docs"))
      .filter((file) => file.endsWith(".md"))
      .map((file) => `docs/${file}`),
    ...["packages/theme", "packages/cli", "packages/ui"].map((dir) => `${dir}/README.md`),
    ...["gallery", "showcase", "website"].map((app) => `apps/${app}/README.md`),
    ".agents/skills/theme-designer/SKILL.md",
  ]
    .filter(present)
    .map(text);

  const packageJson = JSON.parse(read(root, "package.json") ?? "{}") as {
    scripts?: Record<string, string>;
    engines?: { nsh?: string };
  };
  const cli = JSON.parse(read(root, "packages/cli/package.json") ?? "{}") as {
    version?: string;
  };
  const registry = JSON.parse(read(root, "registry.json") ?? "{}") as {
    items?: { name?: string }[];
  };

  const product = walk(
    root,
    "packages/ui",
    (file) => /\.(?:ts|tsx)$/.test(file) && !/\.(?:test|spec)\./.test(file),
  ).map(text);
  const adapters = ["apps/website/demos/stage.tsx"].filter(present).map(text);
  const code = [...tracked].filter((file) => /\.(?:ts|tsx)$/.test(file)).map(text);
  const derived = code.filter((file) => file.source.includes("Derived from NSH"));
  const citing = code.filter((file) => !file.file.startsWith("scripts/lint/markdown"));

  const problems = [
    ...checkCommands(docs, new Set(Object.keys(packageJson.scripts ?? {}))),
    ...checkCompatibility(
      docs.filter((doc) => doc.file === "README.md" || doc.file === "README.zh.md"),
      cli.version ?? "",
      packageJson.engines?.nsh ?? "",
    ),
    ...(present("README.md") && present("README.zh.md")
      ? checkReadmes(text("README.md"), text("README.zh.md"))
      : []),
    ...checkLinks(
      docs,
      (file) => present(file) || existsSync(posix.join(root, file)),
      (file) => read(root, file),
    ),
    ...checkAdapterNames(
      adapters,
      product,
      (registry.items ?? []).flatMap((item) => (item.name ? [item.name] : [])),
    ),
    ...checkCitations(citing, present),
    ...checkCredits(derived, read(root, "NOTICE")),
    ...deletedCreditLines(diffFromBase(root)),
  ];

  if (problems.length > 0) {
    for (const problem of problems) console.error(problem);
    process.exit(1);
  }
  console.log(`check:markdown: ${docs.length} pages agree with the code`);
}

if (import.meta.main) main();
