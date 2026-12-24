/**
 * `sidebar-*` is not part of the theme contract (`docs/theme.md`): NSH's shadcn default tokens win
 * for it in every theme, so a `bg-sidebar`, `text-sidebar-foreground` or `--sidebar-ring` in this
 * repo would be a colour that follows neither the selected theme nor the appearance. Every theme
 * emits its own paired inks instead (`card-foreground`, `secondary-foreground`, …), and the chrome
 * layer draws with the ordinary roles.
 *
 * Reads the source of `packages/` and `apps/` — the product and the apps that use it — and skips
 * tests (their removal lists name the keys), declarations (the `.nsh/types` host files generated
 * by `prepare:types`) and build output.
 *
 *   bun scripts/lint/sidebar.ts
 */
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dir, "../..");

const ROOTS = ["packages", "apps"];
const CODE = /\.(ts|tsx|css)$/;
const SKIP_FILES = /\.test\.tsx?$|\.d\.ts$/;
const SKIP_DIRS = new Set([".git", ".nsh", "node_modules", "dist", "build", "coverage", ".turbo"]);

/** One `sidebar-*` mention: the file, its line, and the line as written. */
export interface Violation {
  file: string;
  line: number;
  text: string;
}

/** Every `sidebar-*` class, variable or key in one source; `file` is only for the message. */
export function sidebarViolations(source: string, file: string): Violation[] {
  return source
    .split("\n")
    .flatMap((text, index) =>
      text.includes("sidebar-") ? [{ file, line: index + 1, text: text.trim() }] : [],
    );
}

/** The files the rule reads, relative to the repository root. */
export function files(root: string): string[] {
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const skipped = entry.name.startsWith(".") || SKIP_DIRS.has(entry.name);
        return skipped ? [] : walk(full);
      }
      if (!CODE.test(entry.name) || SKIP_FILES.test(entry.name)) return [];
      return [path.relative(root, full)];
    });
  return ROOTS.flatMap((dir) => walk(path.join(root, dir))).toSorted();
}

/** Every `sidebar-*` mention under `root`'s `packages/` and `apps/`. */
export function check(root: string): Violation[] {
  const scanned = files(root);
  return scanned.flatMap((file) =>
    sidebarViolations(fs.readFileSync(path.join(root, file), "utf8"), file),
  );
}

if (import.meta.main) {
  const scanned = files(repo);
  const problems = check(repo);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(
        `${problem.file}:${problem.line}: \`${problem.text}\` — \`sidebar-*\` is NSH's shadcn ` +
          `default, not this repo's theme; use the layer a theme emits (\`resolveSurface({ layer: "chrome" })\` for ` +
          `the window frame, \`card-foreground\` / \`secondary-foreground\` for paired ink)`,
      );
    }
    console.error(`\ncheck:sidebar: ${problems.length} problem(s) (docs/theme.md)`);
    process.exit(1);
  }
  console.log(`sidebar: OK — ${scanned.length} files carry no \`sidebar-*\` class or variable`);
}
