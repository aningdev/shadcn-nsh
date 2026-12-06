/**
 * An export of a component file is for every app, never for one (`docs/ARCHITECTURE.md`): a value a
 * component file exports is either read by another file of the library or named by a docs page an
 * app can find it in. A value left over — one app reads it, nothing else does, and no page says it
 * exists — is something a demo needed, kept in the product: the shape `docs/ARCHITECTURE.md` calls
 * out, and what `#753`, `#760` and `#764` cleared from the modules and the props.
 *
 * Only declared values are read. A type is compile-time surface, and a re-export
 * (`export { X } from "nsh/base"`) is the layer below's surface, named by the docs page of the
 * component that re-exports it; neither is a runtime dependency an app takes on the library's insides.
 *
 * Pure: no `node:fs`, so the unit test walks the files.
 */

/** A source file, its path relative to the repository root. */
export interface Source {
  file: string;
  source: string;
}

/** A value a component file exports that only an app reads, and no docs page names. */
export interface Unread {
  /** The file, relative to the repository root. */
  file: string;
  /** The exported value. */
  name: string;
}

const DECLARED = /^export\s+(?:async\s+)?(?:const|let|function|class|enum)\s+([A-Za-z_$][\w$]*)/gm;

const names = (name: string) => new RegExp(`\\b${name}\\b`);

/** The values a source declares: `export const …`, `export function …` and so on. Its types, its
 * re-exports, its `Props` types and what a comment mentions are not values. */
export function valueExports(source: string): string[] {
  return [...source.matchAll(DECLARED)]
    .map((match) => match[1]!)
    .filter((name) => !name.endsWith("Props"));
}

/** The values a component file exports that another file of the library does not read, and that no
 * docs page names. `components` are the component files, `product` every file of `packages/ui` a
 * value could be read from, `docs` every page an app reads, joined. */
export function unreadExports(components: Source[], product: Source[], docs: string): Unread[] {
  return components.flatMap(({ file, source }) =>
    valueExports(source)
      .filter((name) => !names(name).test(docs))
      .filter(
        (name) => !product.some((other) => other.file !== file && names(name).test(other.source)),
      )
      .map((name) => ({ file, name })),
  );
}
