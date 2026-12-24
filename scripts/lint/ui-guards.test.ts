import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

import { fontLiteral } from "./ui-rules";

/**
 * The guards that are not a line rule: a finish is handed out as a copy, a font family is never
 * written out, and a class transition or looping animation always switches off under reduced
 * motion. Colours and class radii are `check:ui`'s (`scripts/lint/ui-rules.ts`), which reads the
 * components, the demos of both apps and the theme reader in one pass, with `// color: <why>` /
 * `// radius: <why>` on an exempt line.
 */

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

/** A source with its comments removed, so prose about a colour is not a colour (its lines kept, so a line number is the file's). */
const code = (path: string) =>
  read(path)
    .replaceAll(/\/\*[\s\S]*?\*\//g, (comment) => comment.replaceAll(/[^\n]/g, ""))
    .replaceAll(/(^|\s)\/\/[^\n]*/g, "$1");

const components = readdirSync(new URL("packages/ui/", root))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => `packages/ui/${file}`);
const lib = readdirSync(new URL("packages/ui/lib/", root))
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => `packages/ui/lib/${file}`);
/** The demo adapter is the demos' chrome; `stage.tsx` is where the official examples' parts live. */
const adapter = ["apps/website/demos/kit.tsx", "apps/website/demos/stage.tsx"];
const demos = readdirSync(new URL("apps/website/demos/", root))
  .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
  .map((file) => `apps/website/demos/${file}`);
/** The showcase's own pages: an app like any other, and the same look is read in them (`docs/component-authoring.md`). */
function showcasePages(dir: string): string[] {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}${entry.name}`;
    if (entry.isDirectory()) return showcasePages(`${path}/`);
    return entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx") ? [path] : [];
  });
}
const showcase = [
  ...showcasePages("apps/showcase/routes/"),
  ...showcasePages("apps/showcase/features/"),
  ...readdirSync(new URL("apps/showcase/components/", root), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
    .map((entry) => `apps/showcase/components/${entry.name}`),
];

/**
 * A finish (`finish.raised`, `finish.inset`, …) is one shared object whose properties are getters.
 * Passed as it is, a style reaches the engine converted once and keeps the appearance of the render
 * that converted it: otp-input's cells kept the light appearance's highlight in dark. A look hands a
 * finish out as a copy (`{ ...finish.x }`, or inside a spread `...(on ? finish.on : {})`), which
 * reads the getters where the look is applied. Reading one property (`finish.raised.boxShadow`)
 * is a value, not the object.
 */
function sharedFinishes(source: string): string[] {
  const found: string[] = [];
  for (const match of source.matchAll(/(?<![\w.$])finish(?:\.\w+|\[[^\]]+\])(?![\w.[$])/g)) {
    const at = match.index;
    let spread = /\.\.\.\s*$/.test(source.slice(0, at));
    // Walk out of the enclosing expression: a `(` opened by a spread makes the finish a spread too.
    for (let i = at - 1, depth = 0; !spread && i >= 0; i--) {
      const c = source[i];
      if (c === ")" || c === "]" || c === "}") depth++;
      else if (c === "(" || c === "[" || c === "{") {
        if (depth > 0) depth--;
        else if (c !== "(") break;
        else spread = /\.\.\.\s*$/.test(source.slice(0, i));
      } else if (depth === 0 && (c === ";" || c === ",")) break;
    }
    if (!spread) found.push(`line ${source.slice(0, at).split("\n").length}: ${match[0]}`);
  }
  return found;
}

/**
 * A string of classes, told from prose. Every word of a class list is lowercase utilities — hyphens,
 * brackets, colons, a slash — and at least one carries a hyphen or a variant (`text-muted-foreground`,
 * `group-active:`); a sentence that happens to say "transition" ("no transition yet", "Both
 * listeners hear every transition once, …") has a capital, a comma or a full stop in it.
 */
const isClassList = (text: string): boolean =>
  /[-:]/.test(text) && text.split(/\s+/).every((word) => /^[a-z0-9:[\]_/%-]+$/.test(word));

/**
 * A class that declares a transition (`transition`, `transition-colors`, …) must switch it off
 * under `motion-reduce:transition-none`: a class look leaves reduced motion to that utility, and a
 * gallery test reading the class string is not what keeps it there. `transition-none` is already
 * off. Style transitions (`transitionDuration`) read `reduceMotion()` themselves.
 */
function transitionsWithoutReducedMotion(source: string): string[] {
  const found: string[] = [];
  for (const match of source.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const classes = match[2];
    if (!isClassList(classes)) continue;
    if (!/(?<![\w-])transition(?:-[a-z0-9-]+)?(?![\w-])/.test(classes)) continue;
    if (/(?<![\w-])transition-none(?![\w-])/.test(classes)) continue;
    if (classes.includes("motion-reduce:transition-none")) continue;
    found.push(`line ${source.slice(0, match.index).split("\n").length}: ${classes}`);
  }
  return found;
}

/**
 * A class that loops an animation (`animate-pulse`, `animate-spin`, …) must stop it under
 * `motion-reduce:animate-none`: the same rule as a transition, for a motion that repeats until the
 * state changes. `animate-none` is already off; an entrance that plays once is a transition or a
 * keyframe a look switches off itself.
 */
function animationsWithoutReducedMotion(source: string): string[] {
  const found: string[] = [];
  for (const match of source.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    const classes = match[2];
    if (!isClassList(classes)) continue;
    if (!/(?<![\w-])animate-(?!none(?![\w-]))(?:[a-z0-9-]+|\[[^\]]+\])(?![\w-])/.test(classes))
      continue;
    if (classes.includes("motion-reduce:animate-none")) continue;
    found.push(`line ${source.slice(0, match.index).split("\n").length}: ${classes}`);
  }
  return found;
}

describe("component sources (a finish is handed out as a copy)", () => {
  test("no look passes a shared finish object as a style", () => {
    const offenders = [...components, ...lib, ...adapter, ...demos, ...showcase].flatMap((path) =>
      sharedFinishes(code(path)).map((hit) => `${path}: ${hit}`),
    );
    expect(offenders, `shared finish objects:\n${offenders.join("\n")}`).toEqual([]);
  });

  test("the guard tells a shared finish from a copy", () => {
    expect(sharedFinishes("return tone ? { ...finish.inset } : finish.inset;")).toHaveLength(1);
    expect(sharedFinishes("hoverStyle: finish.hover,")).toHaveLength(1);
    expect(sharedFinishes("<View style={finish.raised} />")).toHaveLength(1);
    expect(sharedFinishes("return { ...finish.inset };")).toEqual([]);
    expect(sharedFinishes("...(flat || ghost ? {} : finish.inset),")).toEqual([]);
    expect(sharedFinishes("...(on() ? finish.accent : finish.thumb),")).toEqual([]);
    expect(sharedFinishes("boxShadow: finish.raised.boxShadow,")).toEqual([]);
  });
});

describe("class looks (a transition honors reduced motion)", () => {
  const paths = [...components, ...lib, ...demos, ...showcase];

  test("every class transition switches off with motion-reduce", () => {
    const offenders = paths.flatMap((path) =>
      transitionsWithoutReducedMotion(code(path)).map((hit) => `${path}: ${hit}`),
    );
    expect(offenders, `bare transitions:\n${offenders.join("\n")}`).toEqual([]);
  });

  test("the guard tells a reduced transition from a bare one", () => {
    expect(transitionsWithoutReducedMotion('class="transition-colors duration-150"')).toHaveLength(
      1,
    );
    expect(transitionsWithoutReducedMotion("<Text>no transition yet</Text>")).toEqual([]);
    expect(
      transitionsWithoutReducedMotion('"transition duration-150 motion-reduce:transition-none"'),
    ).toEqual([]);
    expect(transitionsWithoutReducedMotion('class="transition-none"')).toEqual([]);
    expect(transitionsWithoutReducedMotion("style={{ transitionDuration: 150 }}")).toEqual([]);
  });
});

describe("class looks (a looping animation honors reduced motion)", () => {
  const paths = [...components, ...lib, ...demos, ...showcase];

  test("every looping class animation stops with motion-reduce", () => {
    const offenders = paths.flatMap((path) =>
      animationsWithoutReducedMotion(code(path)).map((hit) => `${path}: ${hit}`),
    );
    expect(offenders, `bare animations:\n${offenders.join("\n")}`).toEqual([]);
  });

  test("the guard tells a stopped animation from a looping one", () => {
    expect(animationsWithoutReducedMotion('class="h-4 w-2 animate-pulse bg-primary"')).toHaveLength(
      1,
    );
    expect(
      animationsWithoutReducedMotion('class="animate-[spin_1s_linear_infinite]"'),
    ).toHaveLength(1);
    expect(animationsWithoutReducedMotion('"animate-spin motion-reduce:animate-none"')).toEqual([]);
    expect(animationsWithoutReducedMotion('class="animate-none"')).toEqual([]);
    expect(animationsWithoutReducedMotion("style={{ animationDuration: 800 }}")).toEqual([]);
  });
});

describe("component sources (fonts and radius tokens)", () => {
  const legacyRadius = /\bradius-(?:control|container|modal)\b/;
  const paths = [...components, ...lib, ...demos, ...showcase];

  test("no source writes a font family or a retired radius token", () => {
    const offenders = paths.flatMap((path) => {
      const text = code(path);
      const hits: string[] = [];
      if (fontLiteral.test(text)) hits.push(`${path}: font literal`);
      if (legacyRadius.test(text)) hits.push(`${path}: legacy radius`);
      return hits;
    });
    expect(offenders, offenders.join("\n")).toEqual([]);
  });

  test("the guard catches a font literal and a retired radius token", () => {
    expect(fontLiteral.test('fontFamily: "monospace"')).toBe(true);
    expect(fontLiteral.test("fontFamily: 'ui-monospace'")).toBe(true);
    expect(fontLiteral.test("fontFamily: font.mono")).toBe(false);
    expect(legacyRadius.test("radius-control")).toBe(true);
    expect(legacyRadius.test("radius-container")).toBe(true);
    expect(legacyRadius.test("radius-modal")).toBe(true);
    expect(legacyRadius.test('class="rounded-(--radius-md)"')).toBe(false);
  });
});
