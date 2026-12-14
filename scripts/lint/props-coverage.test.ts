/**
 * Every component that imports `nsh/base` keeps the base props it claims to pass through, and
 * `apps/website/demos/props.test-d.ts` says so: a `KeepsBase<Base, Shell, Dropped>` assertion names
 * the shell's props type, and the demo app's `nsh check` reads it. A component whose base import is
 * not a props pass-through is listed below with why, so a new shell cannot go unasserted.
 */
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { parseSync } from "oxc-parser";

const root = join(import.meta.dir, "../..");
const propsTest = readFileSync(join(root, "apps/website/demos/props.test-d.ts"), "utf8");

/**
 * A component that imports `nsh/base` without a props type to keep: the base parts are internal to
 * the composition, not a surface it passes props through. An entry belongs here only when there is
 * no type to assert, never to get the check to pass.
 */
const NOT_APPLICABLE: Record<string, string> = {
  "date-input":
    "it composes `nsh/base`'s Input as a hidden per-segment editor; the field takes its own value, bounds and segment props, not the Input's",
  "code-block":
    "`CodeBlockContent` takes `nsh`'s `Scroll` props and draws `nsh/base`'s read-only Editor with its own fixed props; no part claims the Editor's props",
  "color-picker":
    "the parts are fixed compositions of `nsh/base` ColorPicker parts, with their own value, format and label props; none claims a base props pass-through",
  "emoji-picker":
    "the parts compose `nsh/base`'s EmojiPicker with their own selection and preview props; none claims a base props pass-through",
  meter:
    "`Meter` draws `nsh/base`'s Progress with its own range, thresholds and parts; it takes a reading, not the base props",
};

/** A source with its comments removed, so prose about a type is not an assertion. */
const code = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ""));

/** The component's own exported type aliases and interfaces, from its module. */
function exportedTypes(source: string, file: string): string[] {
  const { program } = parseSync(file, source);
  return program.body.flatMap((statement) => {
    if (statement.type !== "ExportNamedDeclaration" || !statement.declaration) return [];
    const declaration = statement.declaration;
    if (
      declaration.type !== "TSTypeAliasDeclaration" &&
      declaration.type !== "TSInterfaceDeclaration"
    ) {
      return [];
    }
    return [(declaration.id as { name: string }).name];
  });
}

/** The second argument of every `KeepsBase<…>` assertion in the props test. */
function keepsBaseShells(source: string): string[] {
  const shells: string[] = [];
  for (
    let at = source.indexOf("KeepsBase<");
    at !== -1;
    at = source.indexOf("KeepsBase<", at + 1)
  ) {
    let depth = 0;
    let end = at + "KeepsBase<".length;
    for (; end < source.length; end++) {
      const char = source[end];
      if (char === "<") depth++;
      else if (char === ">") {
        if (depth === 0) break;
        depth--;
      }
    }
    const inner = source.slice(at + "KeepsBase<".length, end);
    // Split the arguments at the top level only: a generic in one of them has commas of its own.
    const args: string[] = [];
    let current = "";
    let nested = 0;
    for (const char of inner) {
      if (char === "<" || char === "(" || char === "[" || char === "{") nested++;
      if (char === ">" || char === ")" || char === "]" || char === "}") nested--;
      if (char === "," && nested === 0) {
        args.push(current.trim());
        current = "";
        continue;
      }
      current += char;
    }
    args.push(current.trim());
    if (args.length > 1) shells.push(args[1]!);
  }
  return shells;
}

const shells = keepsBaseShells(code(propsTest));
const components = readdirSync(join(root, "packages/ui"))
  .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
  .map((file) => file.slice(0, -".tsx".length));

const importsBase = (id: string) =>
  readFileSync(join(root, `packages/ui/${id}.tsx`), "utf8").includes('from "nsh/base"');

/** The props type a shell argument names: one written as `Omit<Props, …> & …` names its first
 * member, which is how a part that requires a prop the base leaves optional is asserted. */
const shellName = (shell: string) =>
  shell
    .replace(/^Omit</, "")
    .split(/<|,|>/)[0]!
    .trim();

/** Whether one of `names` is the shell argument of a `KeepsBase` assertion. */
const asserted = (names: string[]) =>
  names.some((name) => shells.some((shell) => shellName(shell) === name));

describe("every nsh/base shell is asserted in props.test-d.ts", () => {
  test("a component that keeps base props names its props type there", () => {
    const missing = components
      .filter(importsBase)
      .filter((id) => !(id in NOT_APPLICABLE))
      .filter(
        (id) =>
          !asserted(
            exportedTypes(
              readFileSync(join(root, `packages/ui/${id}.tsx`), "utf8"),
              `packages/ui/${id}.tsx`,
            ),
          ),
      )
      .map(
        (id) =>
          `packages/ui/${id}.tsx imports \`nsh/base\` but no exported props type of it is a \`KeepsBase\` assertion in apps/website/demos/props.test-d.ts (or list it under NOT_APPLICABLE with why it has no base props)`,
      );
    expect(missing, missing.join("\n")).toEqual([]);
  });

  test("an exemption names a component that imports nsh/base and is not asserted", () => {
    for (const [id, why] of Object.entries(NOT_APPLICABLE)) {
      expect(importsBase(id), id).toBe(true);
      expect(why.length, id).toBeGreaterThan(40);
      const names = exportedTypes(
        readFileSync(join(root, `packages/ui/${id}.tsx`), "utf8"),
        `packages/ui/${id}.tsx`,
      );
      expect(asserted(names), `${id} is asserted now; drop its NOT_APPLICABLE entry`).toBe(false);
    }
  });

  test("the check reads a KeepsBase's second argument, not the first or a generic's commas", () => {
    expect(
      keepsBaseShells(
        "KeepsBase<BaseButtonProps, Omit<ButtonProps, 'a' | 'b'>, never>; " +
          "KeepsBase<BaseDataTableProps<unknown>, DataTableProps<unknown>, never>;",
      ),
    ).toEqual(["Omit<ButtonProps, 'a' | 'b'>", "DataTableProps<unknown>"]);
  });

  test("a shell written as an `Omit<…> & …` names the props type it starts from", () => {
    expect(shellName(`Omit<BubbleButtonProps, "accessibilityLabel"> & Pick<Base, "a">`)).toBe(
      "BubbleButtonProps",
    );
    expect(shellName("DataTableProps<unknown>")).toBe("DataTableProps");
  });
});
