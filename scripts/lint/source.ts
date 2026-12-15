/**
 * Shared source reading for the lint rules: oxc's AST with its syntax errors surfaced, and the
 * 1-based line and column of an offset.
 */
import { parseSync } from "oxc-parser";

/** A node of oxc's AST: the fields the rules read, without the full type surface. */
export type Node = {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
};

/** Parses `source` as `file`, throwing its first syntax error with the file name. */
export function parseSource(file: string, source: string) {
  const parsed = parseSync(file, source);
  const error = parsed.errors[0];
  if (error) throw new Error(`${file}: ${error.message}`);
  return parsed;
}

/** The 1-based line of `offset` in `source`. */
export const lineAt = (source: string, offset: number) => {
  let line = 1;
  for (let i = 0; i < offset && i < source.length; i += 1) if (source[i] === "\n") line += 1;
  return line;
};

/** The 1-based column of `offset` in `source`. */
export const columnAt = (source: string, offset: number) => {
  const start = source.lastIndexOf("\n", offset - 1) + 1;
  return offset - start + 1;
};
