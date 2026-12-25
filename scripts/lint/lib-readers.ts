/**
 * A look lives with the component it dresses; `packages/ui/lib/` holds the ones at least two files
 * share (`docs/ARCHITECTURE.md`). A value a look module exports is read by two files of the library,
 * or by one and by its own module. One only a single component reads belongs in that component's
 * file, and one nothing reads is left over. What `index.ts` exports or a docs page names is a public
 * primitive, for every app, and stays.
 *
 * Only values are read: a type goes with the value it describes.
 *
 * Pure: no `node:fs`, so the unit test hands the sources in.
 */
import { parseSync } from "oxc-parser";

import type { Source } from "./exports";
import { valueExports } from "./exports";

/** A value a `lib/` module exports that fewer than two places read. */
export interface LoneExport {
  /** The `lib/` file, relative to the repository root. */
  file: string;
  /** The exported value. */
  name: string;
  /** The one file that reads it; `null` when none does. */
  reader: string | null;
}

const LIB = "packages/ui/lib/";
/** The `lib/` modules that draw. The others (state, selection, formats, icons, motion) are whole
 * concepts, kept together whoever reads them. */
const LOOKS =
  /\/(?:[\w-]+-look|look|feedback|popup|list-popup|field-edge|rows|choice|disclosure|message|press-stretch)\.tsx?$/;

/** Exports that stay with one reader or none, and why. */
export const KEEP: Record<string, string> = {
  MaterialBacking: "reads the glass nesting context private to surface-look",
  surfaceHere: "reads the glass nesting context private to surface-look",
  registerItemInset: "writes the inset registry private to rows, which the separators read",
  classCornerStyle: "tested on its own: it parses the corner classes SurfaceFrame takes",
  dividerShown: "tested on its own: the rule RowDivider draws by",
};

const ENTRY = "packages/ui/index.ts";

/** A relative specifier as the module it names, without its extension. */
function moduleOf(file: string, specifier: string): string {
  const parts = file.split("/").slice(0, -1);
  for (const step of specifier.split("/")) {
    if (step === "..") parts.pop();
    else if (step !== ".") parts.push(step);
  }
  return parts.join("/").replace(/\.tsx?$/, "");
}

/** What a file reads from other modules, as `module#name`: its named imports and re-exports. */
function readsOf({ file, source }: Source): Set<string> {
  const reads = new Set<string>();
  const { staticImports, staticExports } = parseSync(file, source).module;
  for (const { moduleRequest, entries } of staticImports) {
    if (!moduleRequest.value.startsWith(".")) continue;
    const from = moduleOf(file, moduleRequest.value);
    for (const { importName } of entries) reads.add(`${from}#${importName.name ?? "*"}`);
  }
  for (const { entries } of staticExports) {
    for (const { moduleRequest, importName } of entries) {
      if (!moduleRequest?.value.startsWith(".")) continue;
      reads.add(`${moduleOf(file, moduleRequest.value)}#${importName.name ?? "*"}`);
    }
  }
  return reads;
}

/** Whether a module uses its own export, beyond declaring it. */
function usesOwn(file: string, source: string, name: string): boolean {
  const { comments } = parseSync(file, source);
  let code = source;
  for (const { start, end } of comments) {
    code = code.slice(0, start) + " ".repeat(end - start) + code.slice(end);
  }
  return [...code.matchAll(new RegExp(`(?<![\\w$.])${name}(?![\\w$])`, "g"))].length > 1;
}

/** The look values fewer than two places read. `product` is every source file of `packages/ui` but
 * its tests, `docs` every page an app reads, joined. */
export function loneExports(product: Source[], docs = ""): LoneExport[] {
  const readers = new Map<string, string[]>();
  for (const source of product) {
    for (const read of readsOf(source)) {
      readers.set(read, [...(readers.get(read) ?? []), source.file]);
    }
  }
  return product
    .filter(({ file }) => file.startsWith(LIB) && LOOKS.test(file))
    .flatMap(({ file, source }) => {
      const module = file.replace(/\.tsx?$/, "");
      return valueExports(source).flatMap((name) => {
        const by = [
          ...(readers.get(`${module}#${name}`) ?? []),
          ...(readers.get(`${module}#*`) ?? []),
        ];
        const shared = by.length > 1 || by.includes(ENTRY);
        if (shared || (by.length === 1 && usesOwn(file, source, name))) return [];
        if (name in KEEP || new RegExp(`\\b${name}\\b`).test(docs)) return [];
        return [{ file, name, reader: by[0] ?? null }];
      });
    });
}
