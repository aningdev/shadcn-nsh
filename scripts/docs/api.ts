/**
 * Generates the components' API props tables from their public Props types.
 *
 *   bun run docs:api             write `apps/website/content/docs/components/*.md`
 *   bun run docs:api --check     fail when a table is stale
 *
 * The parts table, prose and notes stay hand-written. A generated table lives between
 * `<!-- api:Part -->` and `<!-- /api -->` under `### Part`.
 */
import fs from "node:fs";
import path from "node:path";

import type {
  Node,
  PropertySignatureDeclaration,
  SourceFile,
  TypeAliasDeclaration,
  TypeNode,
} from "typescript/ast";
import {
  getTextOfJSDocComment,
  isIdentifier,
  isInterfaceDeclaration,
  isIntersectionTypeNode,
  isLiteralTypeNode,
  isParenthesizedTypeNode,
  isPropertySignatureDeclaration,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeReferenceNode,
  isUnionTypeNode,
  SyntaxKind,
} from "typescript/ast";
import { API } from "typescript/async";

const ROOT = path.resolve(import.meta.dir, "../..");
const TABLE_HEADER = "| Prop | Type | Default |";

interface ApiProp {
  name: string;
  /** Already escaped for a markdown cell. */
  type: string;
  /** Raw `@default` text; escaped when the cell is rendered. */
  default?: string;
  /** Raw `@note` text. */
  note?: string;
}

interface ApiFailure {
  file: string;
  part: string;
  message: string;
}

interface Alias {
  node: TypeAliasDeclaration;
  file: SourceFile;
}

interface ApiData {
  /** Component id → part → generated table. */
  tables: Map<string, Map<string, string>>;
  failures: ApiFailure[];
  propCount: number;
}

type Ast = {
  text?: string;
  name?: { text?: string };
  tagName?: { text?: string };
  comment?: unknown;
  modifiers?: readonly { kind: SyntaxKind }[];
};

const textOf = (node: Node, file: SourceFile): string =>
  node
    .getText(file)
    .replaceAll(/\s+/g, " ")
    .trim()
    // A signature the source wrapped reads as one line: the break prettier put after `(` and its
    // trailing comma would otherwise leave `( visible: … , ) => void` in the table.
    .replaceAll("( ", "(")
    .replaceAll(", )", ")");

const nameOf = (node: Node | undefined): string => {
  const value = node as Ast | undefined;
  return value?.text ?? value?.name?.text ?? "";
};

const commentOf = (value: unknown): string =>
  getTextOfJSDocComment(value as Parameters<typeof getTextOfJSDocComment>[0])?.trim() ?? "";

const escapeCell = (value: string): string => value.replaceAll("|", "\\|");

const code = (value: string): string =>
  value.startsWith("`") && value.endsWith("`") ? value : `\`${value}\``;

/** Renders a formatter-stable `| Prop | Type | Default |` table. */
export function renderTable(props: readonly ApiProp[]): string {
  const rows = props.map((prop) => {
    const type = `${code(prop.type)}${prop.note ? ` ${prop.note}` : ""}`;
    const fallback = prop.default ? code(escapeCell(prop.default)) : "";
    return [code(escapeCell(prop.name)), type, fallback];
  });
  const widths = [0, 1, 2].map((column) =>
    Math.max(
      TABLE_HEADER.split("|")[column + 1]!.trim().length,
      ...rows.map((row) => row[column]!.length),
    ),
  );
  const row = (cellTexts: readonly string[]) =>
    `| ${cellTexts.map((cell, i) => cell.padEnd(widths[i]!)).join(" | ")} |`;
  return [
    row(["Prop", "Type", "Default"]),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map(row),
  ].join("\n");
}

const beginMarker = (part: string) => `<!-- api:${part} -->`;
const endMarker = () => "<!-- /api -->";

function markerBlock(part: string, table: string): string {
  return `${beginMarker(part)}\n\n${table}\n\n${endMarker()}`;
}

function sectionText(part: string, table: string): string {
  return `### ${part}\n\n${markerBlock(part, table)}`;
}

function cells(line: string): string[] {
  const value = line.trim();
  if (!value.startsWith("|")) return [];
  return value
    .slice(1, value.endsWith("|") ? -1 : undefined)
    .split("|")
    .map((cell) => cell.trim());
}

function hasCells(line: string, expected: readonly string[]): boolean {
  const actual = cells(line);
  return actual.length === expected.length && actual.every((cell, i) => cell === expected[i]);
}

function isPartsHeader(line: string): boolean {
  return hasCells(line, ["Part", "Props", "Description"]);
}

function isPropHeader(line: string): boolean {
  return hasCells(line, ["Prop", "Type", "Default"]);
}

function isTableLine(line: string): boolean {
  return line.trimStart().startsWith("|");
}

function isBeginMarker(line: string): string | undefined {
  const match = /^<!-- api:(.+) -->$/.exec(line.trim());
  return match?.[1];
}

function tableEnd(lines: readonly string[], start: number): number {
  let end = start;
  while (end < lines.length && isTableLine(lines[end]!)) end++;
  return end;
}

/** Rewrites one API section: generated markers replace old handwritten prop tables. */
export function rewriteApi(api: string, tables: ReadonlyMap<string, string>): string {
  const lines = api.split("\n");
  const headings = new Set(
    lines.flatMap((line) => {
      const match = /^### (.+)$/.exec(line.trim());
      return match && tables.has(match[1]!) ? [match[1]!] : [];
    }),
  );
  const partsAt = lines.findIndex(isPartsHeader);
  const partsEnd = partsAt < 0 ? 0 : tableEnd(lines, partsAt);
  const inserted = [...tables]
    .filter(([part]) => !headings.has(part))
    .map(([part, table]) => sectionText(part, table))
    .join("\n\n");

  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (i === partsAt) {
      out.push(...lines.slice(partsAt, partsEnd));
      if (inserted) out.push("", inserted);
      i = partsEnd - 1;
      continue;
    }
    const marker = isBeginMarker(line);
    if (marker !== undefined) {
      while (i < lines.length && lines[i]!.trim() !== endMarker()) i++;
      continue;
    }
    if (isPropHeader(line)) {
      i = tableEnd(lines, i) - 1;
      continue;
    }
    const heading = /^### (.+)$/.exec(line.trim())?.[1];
    if (heading && tables.has(heading)) {
      out.push(line, "", markerBlock(heading, tables.get(heading)!));
      continue;
    }
    out.push(line);
  }

  // The generator owns blank lines around its sections; collapse what the rewrite removed.
  const canonical: string[] = [];
  for (const line of out) {
    if (line === "" && canonical.at(-1) === "") continue;
    canonical.push(line);
  }
  while (canonical.at(-1) === "") canonical.pop();
  return canonical.join("\n");
}

export function rewritePage(page: string, tables: ReadonlyMap<string, string>): string {
  const lines = page.split("\n");
  const at = lines.findIndex((line) => line.trim() === "## API");
  if (at < 0) throw new Error("page has no ## API section");
  const prefix = lines.slice(0, at + 1).join("\n");
  return `${prefix}\n${rewriteApi(lines.slice(at + 1).join("\n"), tables)}\n`;
}

/** The unexported object types of a file: the parts a public props type is put together from. */
type PrivateTypes = ReadonlyMap<string, TypeNode>;

function privateTypes(statements: Iterable<Node>): PrivateTypes {
  const types = new Map<string, TypeNode>();
  for (const statement of statements)
    if (isTypeAliasDeclaration(statement) && !isExported(statement))
      types.set(statement.name.text, statement.type);
  return types;
}

function isExported(statement: Node): boolean {
  return !!(statement as Ast).modifiers?.some(
    (modifier) => modifier.kind === SyntaxKind.ExportKeyword,
  );
}

function ownMembers(
  type: TypeNode | undefined,
  locals: PrivateTypes,
): PropertySignatureDeclaration[] {
  if (!type) return [];
  if (isTypeLiteralNode(type))
    return type.members.filter(
      (member): member is PropertySignatureDeclaration =>
        isPropertySignatureDeclaration(member) && !isForbidden(member),
    );
  if (isIntersectionTypeNode(type) || isUnionTypeNode(type))
    return type.types.flatMap((member) => ownMembers(member, locals));
  if (isParenthesizedTypeNode(type)) return ownMembers(type.type, locals);
  if (isTypeReferenceNode(type) && isIdentifier(type.typeName) && !type.typeArguments)
    return ownMembers(locals.get(type.typeName.text), locals);
  // References to base props or to another part's props contribute no new props here.
  return [];
}

/** `x?: never`: the arm of a union that rules the prop out, not a prop. */
function isForbidden(member: PropertySignatureDeclaration): boolean {
  return member.type?.kind === SyntaxKind.NeverKeyword;
}

function exportedProps(
  statement: Node,
  locals: PrivateTypes,
): { name: string; members: PropertySignatureDeclaration[] } | undefined {
  if (isTypeAliasDeclaration(statement)) {
    if (!statement.name?.text.endsWith("Props")) return undefined;
    if (!isExported(statement)) return undefined;
    return { name: statement.name.text, members: ownMembers(statement.type, locals) };
  }
  if (isInterfaceDeclaration(statement)) {
    if (!statement.name?.text.endsWith("Props")) return undefined;
    if (!isExported(statement)) return undefined;
    return {
      name: statement.name.text,
      members: statement.members.filter((member): member is PropertySignatureDeclaration =>
        isPropertySignatureDeclaration(member),
      ),
    };
  }
  return undefined;
}

/** Expands only aliases that are unions of literal types; other names stay as written. */
function literalUnion(
  type: TypeNode,
  file: SourceFile,
  aliases: ReadonlyMap<string, Alias>,
  seen: ReadonlySet<string>,
): string | undefined {
  if (isParenthesizedTypeNode(type)) return literalUnion(type.type, file, aliases, seen);
  if (isLiteralTypeNode(type)) return textOf(type, file);
  if (isUnionTypeNode(type)) {
    const parts = type.types.map((part) => literalUnion(part, file, aliases, seen));
    return parts.every((part) => part !== undefined) ? parts.join(" \\| ") : undefined;
  }
  if (isTypeReferenceNode(type)) {
    const name = nameOf(type.typeName as Node | undefined);
    const alias = aliases.get(name);
    if (alias && !seen.has(name))
      return literalUnion(alias.node.type, alias.file, aliases, new Set([...seen, name]));
  }
  return undefined;
}

function renderType(
  type: TypeNode | undefined,
  file: SourceFile,
  aliases: ReadonlyMap<string, Alias>,
) {
  if (!type) return "";
  return literalUnion(type, file, aliases, new Set()) ?? escapeCell(textOf(type, file));
}

function propInfo(
  member: PropertySignatureDeclaration,
  file: SourceFile,
  aliases: ReadonlyMap<string, Alias>,
): ApiProp {
  let defaultValue: string | undefined;
  let note: string | undefined;
  for (const doc of member.jsDoc ?? []) {
    for (const tag of (doc as unknown as { tags?: readonly Node[] }).tags ?? []) {
      const info = tag as Ast;
      const value = commentOf(info.comment);
      if (info.tagName?.text === "default") defaultValue = value;
      if (info.tagName?.text === "note") note = value;
    }
  }
  return {
    name: nameOf(member.name as Node | undefined),
    type: renderType(member.type, file, aliases),
    default: defaultValue || undefined,
    note,
  };
}

async function readApi(repoRoot: string): Promise<ApiData> {
  const uiDir = path.join(repoRoot, "packages/ui");
  const files = fs
    .readdirSync(uiDir)
    .filter((file) => file.endsWith(".tsx"))
    .toSorted();
  const tables = new Map<string, Map<string, string>>();
  const failures: ApiFailure[] = [];
  let propCount = 0;

  const api = new API();
  try {
    const snapshot = await api.createSnapshot({
      openProjects: [path.join(uiDir, "tsconfig.json")],
    });
    const project = snapshot.getProjects()[0];
    if (!project) throw new Error("docs:api: TypeScript found no packages/ui project");
    const sources = new Map<string, SourceFile>();
    const aliases = new Map<string, Alias>();
    for (const file of files) {
      const full = path.join(uiDir, file);
      const source = await project.program.getSourceFile(full);
      if (!source) {
        failures.push({ file: `packages/ui/${file}`, part: "source", message: "could not parse" });
        continue;
      }
      sources.set(file, source);
      for (const statement of source.statements) {
        if (isTypeAliasDeclaration(statement) && statement.name?.text) {
          aliases.set(statement.name.text, { node: statement, file: source });
        }
      }
    }

    for (const file of files) {
      const source = sources.get(file);
      if (!source) continue;
      const parts = new Map<string, string>();
      const locals = privateTypes(source.statements);
      for (const statement of source.statements) {
        const props = exportedProps(statement, locals);
        if (!props || props.members.length === 0) continue;
        const part = props.name.slice(0, -"Props".length);
        const values = props.members.map((member) => propInfo(member, source, aliases));
        parts.set(part, renderTable(values));
        propCount += values.length;
      }
      if (parts.size > 0) tables.set(file.replace(/\.tsx$/, ""), parts);
    }
    await snapshot.dispose();
  } finally {
    await api.close();
  }

  return { tables, failures, propCount };
}

/** Checks a page's markers against the generated tables and names every stale part. */
export function staleParts(
  file: string,
  page: string,
  tables: ReadonlyMap<string, string>,
): ApiFailure[] {
  const at = page.split("\n").findIndex((line) => line.trim() === "## API");
  const api =
    at < 0
      ? ""
      : page
          .split("\n")
          .slice(at + 1)
          .join("\n");
  const failures: ApiFailure[] = [];
  for (const [part, table] of tables) {
    const expected = markerBlock(part, table);
    const lines = api.split("\n");
    const start = lines.findIndex((line) => line.trim() === beginMarker(part));
    const end =
      start < 0
        ? -1
        : lines.findIndex((line, index) => index > start && line.trim() === endMarker());
    const actual = end < 0 ? "" : lines.slice(start, end + 1).join("\n");
    if (actual !== expected) {
      failures.push({ file, part, message: "API props table is stale" });
    }
  }
  if (failures.length === 0 && rewritePage(page, tables) !== page) {
    failures.push({ file, part: "API", message: "API layout is stale" });
  }
  return failures;
}

async function checkApi(repoRoot = ROOT): Promise<{ failures: ApiFailure[]; count: number }> {
  const data = await readApi(repoRoot);
  const docsDir = path.join(repoRoot, "apps/website/content/docs/components");
  for (const file of fs
    .readdirSync(docsDir)
    .filter((name) => name.endsWith(".md"))
    .toSorted()) {
    const id = file.replace(/\.md$/, "");
    const tables = data.tables.get(id);
    if (!tables) continue;
    const page = fs.readFileSync(path.join(docsDir, file), "utf8");
    data.failures.push(...staleParts(`components/${file}`, page, tables));
  }
  return { failures: data.failures, count: data.propCount };
}

async function writeApi(repoRoot = ROOT): Promise<{ written: number; count: number }> {
  const data = await readApi(repoRoot);
  const docsDir = path.join(repoRoot, "apps/website/content/docs/components");
  let written = 0;
  for (const file of fs
    .readdirSync(docsDir)
    .filter((name) => name.endsWith(".md"))
    .toSorted()) {
    const tables = data.tables.get(file.replace(/\.md$/, ""));
    if (!tables) continue;
    const full = path.join(docsDir, file);
    const before = fs.readFileSync(full, "utf8");
    const after = rewritePage(before, tables);
    if (after !== before) {
      fs.writeFileSync(full, after);
      written++;
    }
  }
  return { written, count: data.propCount };
}

if (import.meta.main) {
  const checking = process.argv.includes("--check");
  if (checking) {
    const { failures, count } = await checkApi(ROOT);
    for (const failure of failures) {
      console.error(
        `docs:api: ${failure.file} ${failure.part}: ${failure.message}; run \`bun run docs:api\``,
      );
    }
    if (failures.length > 0) process.exit(1);
    console.log(`docs:api: component API tables are current (${count} props).`);
  } else {
    const { written, count } = await writeApi(ROOT);
    console.log(`docs:api: wrote ${written} pages (${count} props).`);
  }
}
