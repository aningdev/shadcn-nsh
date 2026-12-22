import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

/**
 * The API's words (`docs/ARCHITECTURE.md`, 词汇). Every axis hands the same vocabulary to every
 * control: `variant` takes shadcn's values, `size` takes the scale's. A control exports its own
 * union (`ButtonVariant`, `FieldVariant`, `ToggleSize`) so its type says which of them it takes;
 * this test holds every such union to the vocabulary, so a new value cannot slip in unnoticed —
 * adding one means adding it here, with the page that names it.
 *
 * Only the values shadcn has are allowed, plus the ones written down below: this library's own,
 * documented on their component's page. A pixel size is not a `size` — a control's exact geometry
 * is a `side` / `width` / `height`.
 */

const root = new URL("../../", import.meta.url);

/** Every `variant` value (the shadcn registry's `buttonVariants`). */
const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive"];

/**
 * The variant values outside shadcn's button set, each with the component page that names it:
 * `tile` is a radio drawn as a card (`Radio`), `line` an underlined tab track; `legend` and
 * `label` are a field's legend (`FieldLegend`), and `muted`, `icon` and `image` an item's surface
 * and its media (`Item`, `ItemMedia`), as shadcn names them; `soft` is a field's faint fill with
 * no resting edge (`Input`); `tinted` is a bubble's or a toggle's wash of the accent (`Bubble`,
 * `Toggle`); `border` and `separator` a marker's hairline, under it or either side of it
 * (`Marker`); `highlighted`, `added` and `removed` are a code line's state (`CodeBlockLine`), as
 * shadcn's code block names them; `traffic-lights` and `caption` are the window's own buttons, at
 * the leading end or the trailing one (`WindowControls`).
 */
const OWN_VARIANTS: Record<string, string> = {
  tile: "radio-group",
  line: "tabs",
  legend: "field",
  label: "field",
  muted: "item",
  icon: "item",
  image: "item",
  soft: "input",
  tinted: "bubble",
  border: "marker",
  separator: "marker",
  highlighted: "code-block",
  added: "code-block",
  removed: "code-block",
  "traffic-lights": "title-bar",
  caption: "title-bar",
};

/** Every `size` value: the three steps of a scale. */
const SIZES = ["sm", "md", "lg"];

/** The exported type aliases of one module, by name, with their declared text. */
function unionsOf(source: string): Map<string, string> {
  const unions = new Map<string, string>();
  for (const match of source.matchAll(/^export type (\w+) =([^;]*);/gm)) {
    unions.set(match[1]!, match[2]!);
  }
  return unions;
}

/** The string literals of a union's text (`null` and other members have none). */
const valuesOf = (text: string) => [...text.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);

/** The root `.tsx` modules: one per component. */
const componentFiles = readdirSync(new URL("packages/ui/", root))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => `packages/ui/${file}`);

/** Every `.ts` / `.tsx` module under `lib/`. */
function libFiles(dir = "packages/ui/lib/"): string[] {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}${entry.name}`;
    if (entry.isDirectory()) return libFiles(`${path}/`);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const files = [...componentFiles, ...libFiles()];

/**
 * Unions that end in `Variant` / `Size` but are not a control's vocabulary: `LookVariant`
 * (`lib/look.ts`) is a state prefix for class names (`aria-pressed`, `group-hover`,
 * `enabled:hover`), not a variant a component takes.
 */
const NOT_A_CONTROL_VARIANT = new Set(["LookVariant"]);

/** The exported `*Variant` and `*Size` unions of `packages/ui`, with their declared values. */
const unions = new Map<string, { file: string; values: string[] }>();
for (const file of files) {
  const source = readFileSync(new URL(file, root), "utf8");
  for (const [name, text] of unionsOf(source)) {
    if (!/Variant$|Size$/.test(name) || NOT_A_CONTROL_VARIANT.has(name)) continue;
    unions.set(name, { file, values: valuesOf(text) });
  }
}

/** The values of a union that are not in `allowed`. */
const stray = (name: string, allowed: string[]) => {
  const legal = new Set(allowed);
  return (unions.get(name)?.values ?? []).filter((value) => !legal.has(value));
};

const glossary = () => readFileSync(new URL("docs/ARCHITECTURE.md", root), "utf8");

/**
 * The components that take the theme's `Tone` (`docs/ARCHITECTURE.md`): one type, one
 * writing on a prop, a value or a function read where the control draws (`Live<Tone>`, which
 * `lib/utils` defines as `Tone | (() => Tone)`). `otp-input` reads a verdict that may be absent,
 * so a tone a look or a prop may not have is `Live<Tone | undefined>` (§4.4).
 */
const TONE_WRITERS = ["badge", "stat", "status", "progress"];

/** The two ways a `tone` is written: one that is always there, and one that may be absent. */
const TONE_WRITINGS = ["tone?: Live<Tone>;", "tone?: Live<Tone | undefined>;"];

/** The `tone` members a module declares, trimmed. */
const tonePropsOf = (file: string) =>
  readFileSync(new URL(file, root), "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("tone?:"));

describe("the API's vocabulary", () => {
  const checked = (suffix: string) => [...unions.keys()].filter((name) => name.endsWith(suffix));

  test("a component declares the axis it takes", () => {
    expect(unions.size).toBeGreaterThan(0);
    expect(checked("Variant").length).toBeGreaterThan(0);
    expect(checked("Size").length).toBeGreaterThan(0);
  });

  test("every variant is one of shadcn's, or one this library names", () => {
    const allowed = [...VARIANTS, ...Object.keys(OWN_VARIANTS)];
    expect(
      checked("Variant").flatMap((name) => stray(name, allowed).map((v) => `${name}: ${v}`)),
    ).toEqual([]);
  });

  test("every size is one of the scale's", () => {
    expect(
      checked("Size").flatMap((name) => stray(name, SIZES).map((v) => `${name}: ${v}`)),
    ).toEqual([]);
  });

  test("every size has a value, and the middle of the scale is `md`", () => {
    for (const name of checked("Size")) {
      expect(unions.get(name)!.values, name).toContain("md");
    }
  });

  test("an own variant is a word the glossary names", () => {
    for (const [value, page] of Object.entries(OWN_VARIANTS)) {
      expect(glossary(), `${value}, on ${page}`).toContain(value);
    }
  });

  test("every word in the vocabulary has a component using it", () => {
    const used = (suffix: string) =>
      new Set(checked(suffix).flatMap((name) => unions.get(name)!.values));
    const variants = used("Variant");
    const sizes = used("Size");
    expect(VARIANTS.filter((value) => !variants.has(value))).toEqual([]);
    expect(Object.keys(OWN_VARIANTS).filter((value) => !variants.has(value))).toEqual([]);
    expect(SIZES.filter((value) => !sizes.has(value))).toEqual([]);
  });

  test("every component's `tone` is `Live<Tone>`, read where the control draws", () => {
    for (const id of TONE_WRITERS) {
      expect(tonePropsOf(`packages/ui/${id}.tsx`), id).toContain("tone?: Live<Tone>;");
    }
  });

  test("no `tone` is written any other way", () => {
    const lines = componentFiles.flatMap((file) =>
      tonePropsOf(file).map((line) => `${file}: ${line}`),
    );
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(
        TONE_WRITINGS.some((writing) => line.endsWith(writing)),
        line,
      ).toBe(true);
    }
  });
});
