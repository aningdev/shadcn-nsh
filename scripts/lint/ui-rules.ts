/**
 * The rules `packages/ui` holds beyond what TypeScript and the theme check see
 * (`docs/ARCHITECTURE.md`): a component never picks a theme's geometry by name, never paints a colour that is
 * not a theme role, never writes a state's colour into a Tailwind class, and never writes a disabled
 * fade or a focus-visible ring as a fixed number instead of reading `feedback`; an import stays
 * inside the layer it is written in; and every export says with a doc comment what it is for. A font family
 * is `font.sans` / `font.mono` (or a `font-sans` / `font-mono` class), never a `fontFamily` string,
 * and a caller's `class` is appended with `joinClass`, never written over by hand. A width is the
 * container's to cap: a fixed one of 120 points or more carries a max width on its line. A class
 * radius names one of the theme's tiers (`rounded-(--radius-md)`), never a Tailwind step, so the
 * corner names its layer directly. The markers `// color: <why>`, `// state: <why>`, `// font: <why>`,
 * `// radius: <why>` and `// fixed: <why>` say why one line departs (on the line or the line above);
 * an import or an export that departs is on `allowlist` with its reason. A component's `*Look` /
 * `*Sizes` / `*Classes` stays private unless a whole style API an app or another component composes
 * is on `allowlist` (`private-look`), and a component file never re-exports `lib/` (`lib-reexport`).
 * Props stay an object: destructuring them reads each getter once and the binding stops following the
 * owner, so a component reads `props.x` where it draws, or splits with `split()` (`// props: <why>` excuses one).
 * The colour rule is also what `check:ui` runs over the demos and the theme reader, and the class
 * rules (a state's colour, look and motion, and the radius tiers) are what it runs over the demos of
 * both apps (`scripts/lint/ui.ts`).
 * What a component draws and says is held to `docs/component-authoring.md` too: JSX draws elements
 * with `<If>` / `<Each>` (`jsx-conditional`, `jsx-list`), an attribute takes a platform's own props
 * rather than a `platform.ios ? … : …` (`platform-branch`), a theme value is read where it draws and
 * not into a `const` (`theme-read`, `// theme: <why>`), a stroke is `stroke.hairline` /
 * `stroke.control` and a `*Sizes` table's height is a control slot (`stroke-width`,
 * `stroke-class`, `size-height`, `// fixed:` / `// density:` when the number is the look), and the English copy in
 * `packages/ui/locales/ui.yml` is a short label without a shout, a semicolon or a closing period,
 * and a notification without `Please` / `successfully` / `OK` / `Got it` (`copyViolations`).
 * The theme ids a component must not name are the directories of `packages/theme/themes`, handed in
 * by the caller (`scripts/theme/theme-ids.ts`), so a new theme is covered without editing a list.
 * Every exported `*Size` type is exactly the three size words `sm`, `md`, `lg`, and a `size`
 * prop is never `"icon"` (an icon is a shape, not a size; `docs/component-authoring.md`, API 形态).
 *
 * Pure: no `node:fs`, so the unit test reads it and the script walks the files.
 */
import { parseSync } from "oxc-parser";
import type { Comment, Declaration, Program } from "oxc-parser";

export interface Violation {
  /** The file, relative to the repository root. */
  file: string;
  /** 1-based line. */
  line: number;
  /** 1-based column. */
  column: number;
  /** Which rule failed. */
  rule:
    | "theme-name"
    | "colour"
    | "radius-class"
    | "state"
    | "state-look"
    | "font-literal"
    | "font-size"
    | "font-weight"
    | "class-merge"
    | "fixed-width"
    | "motion-class"
    | "props-destructure"
    | "layer"
    | "lib-layers-doc"
    | "jsdoc"
    | "private-look"
    | "lib-reexport"
    | "copy"
    | "jsx-conditional"
    | "jsx-list"
    | "platform-branch"
    | "theme-read"
    | "stroke-width"
    | "stroke-class"
    | "size-height"
    | "size-vocabulary"
    | "aria-state"
    | "surface-layer";
  /** The line's text, trimmed. */
  text: string;
  /** What an `Allowance` names to excuse this line: an import's specifier, or an export's name. */
  match?: string;
}

/** One line that departs from a rule, with why it stays; the check fails once an entry is not needed. */
interface Allowance {
  /** The file, relative to the repository root. */
  file: string;
  /** Which rule it departs from. */
  rule: "layer" | "jsdoc" | "private-look";
  /** What it excuses: an import's specifier, or an export's name. */
  match: string;
  /** One line: why the look, the layer or the doc is right here as it is. */
  reason: string;
}

/**
 * The lines in `packages/ui` that depart, each with the reason it does: a component's public look,
 * or an import or an export that cannot follow its layer. An entry belongs here only when the line
 * cannot follow the rule, never to get a check to pass.
 */
export const allowlist: Allowance[] = [
  {
    file: "packages/ui/button.tsx",
    rule: "private-look",
    match: "buttonLook",
    reason:
      "a `Button`'s whole style API (shadcn's `buttonVariants`): `Menu`, `Toast` and `ColorPicker` compose it; an app composes `Button` instead",
  },
  {
    file: "packages/ui/button.tsx",
    rule: "private-look",
    match: "iconButtonLook",
    reason:
      "the icon button's whole style API: `ColorPicker` composes its swatches with it; an app composes `IconButton` instead",
  },
  {
    file: "packages/ui/menu.tsx",
    rule: "private-look",
    match: "menuItemLook",
    reason:
      "a menu row's whole style API: `ColorPicker` draws its rows with it and an app composes a row of its own",
  },
  {
    file: "packages/ui/system-switch.tsx",
    rule: "layer",
    match: "nsh-system-controls",
    reason:
      "the whole point of the `system-*` components: they draw `nsh-system-controls` on the platforms that have those controls, and the item's `nshDependencies` installs the module",
  },
  {
    file: "packages/ui/system-segmented-control.tsx",
    rule: "layer",
    match: "nsh-system-controls",
    reason:
      "the whole point of the `system-*` components: they draw `nsh-system-controls` on the platforms that have those controls, and the item's `nshDependencies` installs the module",
  },
  {
    file: "packages/ui/system-date-time-picker.tsx",
    rule: "layer",
    match: "nsh-system-controls",
    reason:
      "the whole point of the `system-*` components: they draw `nsh-system-controls` on the platforms that have those controls, and the item's `nshDependencies` installs the module",
  },
  {
    file: "packages/ui/toggle.tsx",
    rule: "private-look",
    match: "toggleSizes",
    reason:
      "`Toolbar` budgets its folding by the default side, and a container that measures its own tools reads the size table (toggle docs)",
  },
];

/**
 * The specifiers a component may import from outside its own package: NSH and its base, by any of
 * its entry points. Theme values come through the theme entry (`../theme` from a component file,
 * `../../theme` from `lib/`), which reads `theme.ts`; never one of its JSON files or a
 * `themes/<name>/` directory directly. Icons are the built-in nodes in `lib/icons`.
 */
const allowedPackages = (specifier: string): boolean =>
  specifier === "nsh" || specifier.startsWith("nsh/");

/** The theme package entry, and only that file: `../theme/theme.json` is not it. */
const themeEntry = (file: string, specifier: string): boolean => {
  if (file.startsWith("packages/ui/lib/")) return specifier === "../../theme";
  return /^packages\/ui\/[^/]+\.(ts|tsx)$/.test(file) && specifier === "../theme";
};

/** A branch on one of `ids`: a component reads what the theme states, never which theme it is. */
const themeName = (ids: readonly string[]): RegExp | null =>
  ids.length === 0
    ? null
    : new RegExp(
        `["'](${ids.map((id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})["']`,
      );

/** A Tailwind state variant whose value is a raw colour, or one built at run time. */
const stateColour =
  /\b(?:hover|group-hover|active|group-active|focus|focus-within|focus-visible|disabled|checked|data-[a-z-]+):(?:bg|text|border|ring|fill|stroke|shadow)-(?:white|black|\[#|\[rgb|\[hsl|\[oklch)/;

/** A state variant whose utility name is interpolated, so Tailwind never sees it. */
const stateComposed = /\b(?:hover|group-hover|active|group-active|focus|focus-within):\$\{/;

/**
 * A state's look written as a number instead of read from `feedback`: a disabled fade, a
 * focus-visible ring width, or the halo's alpha. The theme states all three.
 */
const fixedStateLook = /\bdisabled:opacity-\d|\bfocus-visible:outline-\d|outline-ring\//;

/** A selection class spelled with the raw accessibility attribute instead of `selected:`. */
const rawAriaState = /\b(?:group-)?aria-selected:/;

/**
 * A component's focus ring with its own offset: the theme states it (`feedback.focus.offset`).
 * A component rule only: a demo's own focusable drawing may pick its gap.
 */
const fixedRingOffset = /\bfocusRing(?:Class)?\([^)]*\boffset\s*:\s*\d/;

/**
 * A motion written as a fixed class instead of read from `motion.*` / `feedback`: a duration, an all
 * transition, a looping animation, or a state's scale or fade. An arbitrary value
 * (`hover:scale-x-[1.2]`) is how a look carries a theme value into a class, so it is not a literal.
 */
const fixedMotionClass =
  /\btransition-all\b|\bmotionClass\(\s*["']all["']|\bduration-\d|\banimate-(?:pulse|spin)\b|\b(?:hover|active|group-hover|group-active):scale-(?:x-|y-)?\d|\b(?:active|group-active):opacity-\d/;

/**
 * A literal duration or easing in a component: a numeric or `ms` duration, a Tailwind arbitrary
 * duration, a seconds duration or a `cubic-bezier(...)` curve. Timing comes from the theme
 * (`motion.*`, `loopMotionStyle`, `cssMotion`); `packages/ui/lib/motion.tsx` and the theme are the
 * only places a curve is spelled. `// motion: <why>` does not excuse a literal.
 */
const literalMotion =
  /\b\d+(?:\.\d+)?ms\b|\b(?:animation|transition)(?:Duration|Delay)\s*:\s*["']?\d|\bduration-\[[^\]]*\d+(?:ms|s)\b|\bcubic-bezier\s*\(/;

/** Whether a file may spell a literal easing or duration (the theme and the shared motion lib). */
const motionLiteralExempt = (file: string): boolean =>
  file === "packages/ui/lib/motion.tsx" || file.startsWith("packages/theme/");

/** A font family written out (`fontFamily: "monospace"`). Read `font.mono` / `font.sans` instead. */
export const fontLiteral = /fontFamily\s*:\s*["']/;

/**
 * A font size written as a number (`fontSize: 12`), a Tailwind step (`text-sm`) or a pixel value
 * (`text-[13px]`). Read `font.size(role)` / `typeClass(role)`, or mark the line `// font: <why>`.
 */
const fontSizeLiteral =
  /\bfontSize\s*:\s*\d|\btext-(?:xs|sm|base|lg|xl|2xl|3xl)\b|\btext-\[\d+(?:\.\d+)?px\]/;

/**
 * A font weight written as a number or a word (`fontWeight: 600`, `font-medium`, `font-[600]`).
 * Read `font.weight(role)` / `weightClass(...)`, or mark the line `// font: <why>`.
 */
const fontWeightLiteral =
  /\bfontWeight\s*:\s*["']?(?:\d|bold\b|normal\b)|\bfont-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b|\bfont-\[\d+\]/;

/**
 * A caller's `class` joined by hand: `props.class ? \`${own} ${props.class}\`` or `props.class ?? own`
 * (and the same for `mine.class`, or a `*Class` prop spliced into a template). `joinClass(own, props.class)`
 * is the one spelling. `props.class?.` is a read, and `props.itemClass ??` replaces a different prop.
 */
const classMerge = /(?:props|mine)\.class\s*\?(?:\?(?!\.)|\s*`)|(?:props|mine)\.\w*Class\s*\?\s*`/g;

/** The narrowest width the rule looks at: under it a box fits any container a 320-point window leaves. */
const FIXED_WIDTH_FLOOR = 120;

/**
 * A width or a least width written as a number: `width: 342`, `minWidth: 200`, `w-[342px]`,
 * `min-w-[200px]`, `w-80` (Tailwind's four points a step), or a constant named `…Width = 260`.
 * `max-w-40` is a cap, not a width, and is left alone.
 */
const fixedWidth =
  /(?<![\w-])(min-)?w-\[(\d+)px\]|(?<![\w-])(min-)?w-(\d+)\b|\b(minWidth|width)\s*:\s*(\d+)\b|\b\w*Width\s*=\s*(\d+)\b/g;

/** A cap on the line: what lets a fixed width give way to a narrower container. */
const widthCap = /maxWidth|(?<![\w-])max-w-/;

/** The points a `fixedWidth` hit pins, and whether it is a least width (which no cap undoes). */
const pinned = (hit: RegExpMatchArray): { points: number; least: boolean } => {
  if (hit[2]) return { points: Number(hit[2]), least: !!hit[1] };
  if (hit[4]) return { points: Number(hit[4]) * 4, least: !!hit[3] };
  if (hit[6]) return { points: Number(hit[6]), least: hit[5] === "minWidth" };
  return { points: Number(hit[7]), least: false };
};

const colourLiteral = [
  // Not after a word character or an `&`: `nsh#810` is an issue reference and `&#10003;` a
  // character entity, neither a colour.
  /(?<![\w#&])#[0-9a-fA-F]{3,8}\b/,
  // A notation followed by a channel value; `oklch(${…})` names a format, and `function oklch(` is
  // a converter, not a colour.
  /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[\d.]/,
  /["'](?:white|black|red|green|blue|gray|grey|yellow|orange|purple|pink)["']/,
  /color-mix\([^)]*\b(?:black|white)\b/,
  // A gradient's stop, which a mask writes as bare `black` (its coverage, not a paint): the colour
  // names a mask's edge rather than a theme role. `linear-gradient(90deg, ${colors.line}, …)` and
  // `transparent` stay allowed.
  /(?:linear|radial|conic)-gradient\(.*?\b(?:black|white)\b/,
  /text-\[#/,
  // A class names a theme token (`bg-raised`), not a palette entry (`border-white`, `text-red-500`).
  /\b(?:bg|text|border|ring|from|via|to|fill|stroke|outline|shadow|divide|placeholder|accent|caret|decoration)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/,
  /(?<![\w-])black\/\d/,
];

/**
 * A class radius on a Tailwind step instead of a theme tier: the control/container/modal layer is
 * what a component's corner names (#53). `rounded-full`, `rounded-[Npx]` and the theme's tiers
 * are the radius a class may name.
 */
const fixedScaleRadius =
  /\brounded-(?:t-|b-|l-|r-|s-|e-|tl-|tr-|bl-|br-)?(?:sm|md|lg|xl|2xl|3xl)\b/;

/**
 * The source with its comments blanked, newlines kept, so a line rule reads code only and a line
 * number is still the file's. The parser's comment ranges know a `//` inside a string
 * (`https://…`), a template, or a URL in a regex from a real comment, and a `/* … *\/` that
 * spans lines.
 */
const codeOf = (source: string, comments: readonly Comment[]): string => {
  let out = "";
  let at = 0;
  for (const comment of [...comments].sort((a, b) => a.start - b.start)) {
    out += source.slice(at, comment.start);
    out += source.slice(comment.start, comment.end).replace(/[^\n]/g, "");
    at = comment.end;
  }
  return out + source.slice(at);
};

/** Whether the line or the one above it carries `marker`. */
const marked = (lines: string[], index: number, marker: string): boolean =>
  (lines[index] ?? "").includes(marker) || (index > 0 && (lines[index - 1] ?? "").includes(marker));

/** Where `index` (a 0-based offset in `source`) sits: its 1-based line and column, and that line's text. */
const at = (source: string, index: number) => {
  const before = source.slice(0, index);
  const line = before.split("\n").length;
  const column = index - before.lastIndexOf("\n");
  return { line, column, text: source.split("\n")[line - 1]?.trim() ?? "" };
};

/**
 * An import's specifier as a path from the repository root. `file` is the importing file's own
 * path, so `../x` is read against the file's directory, not the one the check runs from.
 */
const resolve = (file: string, specifier: string): { path: string; escapes: boolean } => {
  const parts = `${file.slice(0, file.lastIndexOf("/"))}/${specifier}`.split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (out.length === 0) return { path: parts.join("/"), escapes: true };
      out.pop();
      continue;
    }
    out.push(part);
  }
  return { path: out.join("/"), escapes: false };
};

/** Whether `file` is a `packages/ui/lib` module (the layer a component may import, never the reverse). */
const inLib = (file: string): boolean => file.startsWith("packages/ui/lib/");

/**
 * The layer of every `lib/` module, and the order its imports follow: a module imports its own
 * layer or a lower one, never a higher one. Layer 0 reads no theme, layer 1 reads it, layer 2
 * builds a family's looks and shared parts from layer 1, and a component (3) may import any of
 * them. A lib module that is not named here fails the check: a new module states its layer.
 */
const LAYERS: Record<string, number> = {
  utils: 0,
  look: 0,
  numerals: 0,
  state: 0,
  "date-format": 0,
  collection: 0,
  selection: 0,
  measure: 0,
  haptics: 0,
  feedback: 1,
  motion: 1,
  sizes: 1,
  layer: 1,
  surface: 1,
  popup: 1,
  icons: 1,
  typography: 1,
  reorder: 1,
  "outline-look": 1,
  preferences: 1,
  choice: 2,
  "field-edge": 2,
  "field-look": 2,
  "field-state": 2,
  "list-popup": 2,
  rows: 2,
  disclosure: 2,
  "calendar-look": 2,
  "table-look": 2,
  "progress-look": 2,
  "press-stretch": 2,
  message: 2,
};

/** The layer labels `docs/ARCHITECTURE.md` uses in its `packages/ui/lib/` bullet. */
const LIB_LAYER_LABELS = ["零层", "一层", "二层"] as const;

/**
 * The `packages/ui/lib/` bullet of `docs/ARCHITECTURE.md` lists every `lib/` module under its
 * layer (`零层` / `一层` / `二层`). It must name the same modules `LAYERS` places, in the same
 * layers: a missing, extra or misplaced name fails `check:ui`.
 */
export function libLayersDocViolations(source: string, file = "docs/ARCHITECTURE.md"): Violation[] {
  const lines = source.split("\n");
  const index = lines.findIndex((line) => /^\s*-\s+`packages\/ui\/lib\/`/.test(line));
  const found: Violation[] = [];
  const report = (text: string, match?: string) => {
    found.push({ file, line: index + 1 || 1, column: 1, rule: "lib-layers-doc", text, match });
  };
  if (index === -1) {
    report("docs/ARCHITECTURE.md has no `packages/ui/lib/` bullet naming the lib modules by layer");
    return found;
  }
  const listed = new Map<string, number[]>();
  for (const [layer, label] of LIB_LAYER_LABELS.entries()) {
    const at = lines[index].indexOf(label);
    if (at === -1) continue;
    const rest = lines[index].slice(at + label.length);
    const end = rest.search(/[；）]/);
    const segment = end === -1 ? rest : rest.slice(0, end);
    for (const hit of segment.matchAll(/`([^`]+)`/g)) {
      const name = hit[1];
      listed.set(name, [...(listed.get(name) ?? []), layer]);
    }
  }
  const label = (layer: number): string => LIB_LAYER_LABELS[layer] ?? `layer ${layer}`;
  for (const [name, layer] of Object.entries(LAYERS)) {
    const places = listed.get(name);
    if (!places) {
      report(
        `LAYERS places \`${name}\` in ${label(layer)}; the docs bullet does not list it`,
        name,
      );
    } else if (!places.includes(layer)) {
      report(
        `LAYERS places \`${name}\` in ${label(layer)}; the docs bullet lists it under ${places.map(label).join("、")}`,
        name,
      );
    } else {
      for (const place of places) {
        if (place !== layer) {
          report(
            `LAYERS places \`${name}\` in ${label(layer)}; the docs bullet also lists it under ${label(place)}`,
            name,
          );
        }
      }
    }
  }
  for (const [name, places] of listed) {
    if (name in LAYERS) continue;
    for (const place of places) {
      report(
        `the docs bullet lists \`${name}\` under ${label(place)}; LAYERS has no such lib module`,
        name,
      );
    }
  }
  return found;
}

/** A module's name without its directory or extension: `packages/ui/lib/field-look.ts` → `field-look`. */
const moduleOf = (path: string): string =>
  path.slice(path.lastIndexOf("/") + 1).replace(/\.tsx?$/, "");

/** Whether `path` is a component file of `packages/ui` (not the shared `lib/` modules, not `index.ts`). */
const isComponent = (path: string): boolean =>
  path.startsWith("packages/ui/") &&
  !path.startsWith("packages/ui/lib/") &&
  path !== "packages/ui/index.ts";

/**
 * The import direction: a `packages/ui/lib` module never imports a component (`../button`: an
 * import list would have to be cut to `lib/`, since a component cannot be seen from there), and no
 * `packages/ui` file imports `apps/*`, `scripts/*`, another package, or one of the theme's JSON
 * files. Relative paths inside `packages/ui`, the theme entry, and `nsh` / `nsh/base` are it. A
 * lib module also imports its own layer or a lower one (`LAYERS`).
 */
const imports = (source: string, file: string, program: Program): Violation[] => {
  const found: Violation[] = [];
  if (inLib(file) && LAYERS[moduleOf(file)] === undefined) {
    found.push({
      file,
      line: 1,
      column: 1,
      rule: "layer",
      text: file.split("/").pop() ?? file,
      match: moduleOf(file),
    });
  }
  for (const statement of program.body) {
    if (
      statement.type !== "ImportDeclaration" &&
      statement.type !== "ExportNamedDeclaration" &&
      statement.type !== "ExportAllDeclaration"
    ) {
      continue;
    }
    const specifier = "source" in statement ? statement.source : undefined;
    if (!specifier || specifier.type !== "Literal" || typeof specifier.value !== "string") continue;
    const report = () =>
      found.push({
        file,
        ...at(source, specifier.start),
        rule: "layer",
        match: specifier.value,
      });

    if (themeEntry(file, specifier.value)) continue;
    if (specifier.value.startsWith(".")) {
      const target = resolve(file, specifier.value);
      if (target.escapes || !target.path.startsWith("packages/ui")) report();
      else if (inLib(file) && isComponent(target.path)) report();
      else if (inLib(file) && target.path.startsWith("packages/ui/lib/")) {
        const from = LAYERS[moduleOf(file)];
        const to = LAYERS[moduleOf(target.path)];
        if (from === undefined || to === undefined || to > from) report();
      }
    } else if (!allowedPackages(specifier.value)) {
      report();
    }
  }
  return found;
};

/** A doc comment (`/** … *\/`) with words in it, nothing but whitespace between it and `start`. */
const documented = (comments: Comment[], start: number, source: string): boolean => {
  const last = comments.filter((comment) => comment.end <= start).pop();
  if (!last || last.type !== "Block" || !last.value.startsWith("*")) return false;
  if (/\S/.test(source.slice(last.end, start))) return false;
  return /\w/.test(last.value.replace(/\*/g, ""));
};

/** An identifier's name: a declaration's `id` is one, a destructuring pattern or a literal otherwise. */
const identifier = (id: { type: string; name?: string } | null | undefined): string | null =>
  id !== null && id !== undefined && (id.type === "Identifier" || id.type === "IdentifierName")
    ? (id.name ?? null)
    : null;

/** The name an exported declaration goes by, for the report: its own, or its declarators' names. */
const nameOf = (declaration: Declaration): string => {
  if ("declarations" in declaration) {
    return declaration.declarations
      .map((entry) => identifier(entry.id) ?? "(destructured)")
      .join(", ");
  }
  return "id" in declaration ? (identifier(declaration.id) ?? "(anonymous)") : "(anonymous)";
};

/** A function declaration's name, when the declaration is one (the only shape an overload takes). */
const signature = (declaration: Declaration | null): string | null =>
  declaration?.type === "FunctionDeclaration" || declaration?.type === "TSDeclareFunction"
    ? identifier(declaration.id)
    : null;

/**
 * Every export says what it is for: a function, a component, a type or a constant, with a `/** … *\/`
 * above it saying what it is, in a sentence. A re-export (`export * from`, `export { … }`) is the
 * other file's doc, and the second and later signatures of one overloaded function take the first's.
 */
const docs = (source: string, file: string, program: Program, comments: Comment[]): Violation[] => {
  const found: Violation[] = [];
  let previous: Declaration | null = null;
  for (const statement of program.body) {
    if (statement.type === "ExportNamedDeclaration" && statement.declaration) {
      const declaration = statement.declaration;
      const group = signature(declaration);
      const documentedBefore =
        documented(comments, statement.start, source) ||
        (group !== null && group === signature(previous));
      if (!documentedBefore) {
        found.push({
          file,
          ...at(source, statement.start),
          rule: "jsdoc",
          match: nameOf(declaration),
        });
      }
      previous = declaration;
      continue;
    }
    previous = null;
  }
  return found;
};

/** A name that reads as a look, a size table or a class map: the family a component keeps private. */
const privateLookName = /.+(?:Look|Sizes|Classes)$/;

/**
 * A component's `*Look` / `*Sizes` / `*Classes` is private unless it is a whole style API an app or
 * another component composes, which `allowlist` names with its reason. A variable or a function is
 * the shape such a value takes; `lib/` is where shared geometry goes instead, and it may export.
 */
const privateLooks = (source: string, file: string, program: Program): Violation[] => {
  if (!isComponent(file)) return [];
  const found: Violation[] = [];
  for (const statement of program.body) {
    if (statement.type !== "ExportNamedDeclaration" || !statement.declaration) continue;
    const declaration = statement.declaration;
    const entries: { name: string | null; start: number }[] = [];
    if (declaration.type === "VariableDeclaration") {
      for (const entry of declaration.declarations) {
        entries.push({ name: identifier(entry.id), start: entry.id.start });
      }
    } else if (declaration.type === "FunctionDeclaration") {
      entries.push({
        name: identifier(declaration.id),
        start: declaration.id?.start ?? statement.start,
      });
    }
    for (const entry of entries) {
      if (entry.name === null || !privateLookName.test(entry.name)) continue;
      found.push({
        file,
        ...at(source, entry.start),
        rule: "private-look",
        match: entry.name,
      });
    }
  }
  return found;
};

/**
 * A component file does not re-export `lib/`: the shared module is imported where it is used, so a
 * copied component's public surface stays its own parts. `index.ts` (the barrel) may re-export.
 */
const libReexports = (source: string, file: string, program: Program): Violation[] => {
  if (!isComponent(file)) return [];
  const found: Violation[] = [];
  for (const statement of program.body) {
    if (statement.type !== "ExportNamedDeclaration" && statement.type !== "ExportAllDeclaration") {
      continue;
    }
    const specifier = "source" in statement ? statement.source : undefined;
    if (!specifier || specifier.type !== "Literal" || typeof specifier.value !== "string") continue;
    if (!specifier.value.startsWith(".")) continue;
    const target = resolve(file, specifier.value);
    if (!target.path.startsWith("packages/ui/lib/")) continue;
    found.push({
      file,
      ...at(source, specifier.start),
      rule: "lib-reexport",
      match: specifier.value,
    });
  }
  return found;
};

/** The stacking layers' surface roles: an app or component names the layer (`layerSurface`), not the role. */
const layerRoles = new Set(["chrome", "glass", "modal", "overlay", "hint"]);

/**
 * A stacking layer's surface is read by its layer (`layerSurface("toast")`, `layerMaterial("modal")`,
 * `<ThemedSurface layer="popover">`), never by a role that resolves into a layer: `surface("overlay")`,
 * `surfaceBody("hint")`, `<ThemedSurface role="glass">`. The role a surface plays in a layer is the
 * theme's business, not the app's or the component's.
 */
export function layerViolations(source: string, file: string): Violation[] {
  const { program } = parseSync(file, source);
  const lines = source.split("\n");
  const found: Violation[] = [];
  const text = (start: number) => lines[at(source, start).line - 1]?.trim() ?? "";
  const isLayerRole = (node: unknown): boolean => {
    const value = shape(node);
    return (
      value?.type === "Literal" && typeof value.value === "string" && layerRoles.has(value.value)
    );
  };
  for (const node of nodes(program)) {
    if (node.type === "CallExpression") {
      const callee = shape(node.callee);
      const name = callee?.type === "Identifier" ? callee.name : undefined;
      if (name !== "surface" && name !== "surfaceBody") continue;
      const args = node.arguments as unknown[] | undefined;
      if (!args || args.length === 0 || !isLayerRole(args[0])) continue;
      found.push({
        file,
        ...at(source, node.start),
        rule: "surface-layer",
        text: text(node.start),
      });
    } else if (node.type === "JSXOpeningElement") {
      const name = shape(node.name);
      if (name?.type !== "JSXIdentifier" || name.name !== "ThemedSurface") continue;
      const attributes = node.attributes as unknown[] | undefined;
      for (const raw of attributes ?? []) {
        const attribute = shape(raw);
        if (attribute?.type !== "JSXAttribute") continue;
        const attrName = shape(attribute.name);
        if (attrName?.type !== "JSXIdentifier" || attrName.name !== "role") continue;
        const value = shape(attribute.value);
        const literal =
          value?.type === "JSXExpressionContainer" ? shape(value.expression) : attribute.value;
        if (!isLayerRole(literal)) continue;
        found.push({
          file,
          ...at(source, attribute.start ?? 0),
          rule: "surface-layer",
          text: text(attribute.start ?? 0),
        });
      }
    }
  }
  return found;
}

/** Every node under `node`, depth first: anything with a string `type`. */
function* nodes(node: unknown): Generator<{ type: string; start: number; [key: string]: unknown }> {
  if (Array.isArray(node)) {
    for (const child of node) yield* nodes(child);
    return;
  }
  if (node === null || typeof node !== "object") return;
  const record = node as { type?: unknown; start?: unknown };
  if (typeof record.type === "string" && typeof record.start === "number") {
    yield record as { type: string; start: number };
  }
  for (const [key, value] of Object.entries(node)) {
    if (key !== "parent" && value !== null && typeof value === "object") yield* nodes(value);
  }
}

const pascal = (name: string | null): boolean => name !== null && /^[A-Z]/.test(name);

/**
 * Props destructured where they are bound: `const { a } = props`, or an object pattern as the first
 * parameter of a component (a PascalCase function, or an arrow bound to a PascalCase name). Each read
 * copies the getter's value once, so the binding no longer follows the owner.
 */
const propsDestructure = (source: string, file: string, program: Program): Violation[] => {
  const lines = source.split("\n");
  const found: Violation[] = [];
  const report = (start: number) => {
    const where = at(source, start);
    if (marked(lines, where.line - 1, "// props:")) return;
    found.push({
      file,
      ...where,
      rule: "props-destructure",
      text: lines[where.line - 1]?.trim() ?? "",
    });
  };
  const firstParam = (fn: unknown): { type: string; start: number; name?: string } | undefined =>
    (fn as { params?: { type: string; start: number; name?: string }[] }).params?.[0];
  const all = [...nodes(program)];
  // The names a component gives its props: its first parameter, whatever it is called (`props`,
  // `p`). A later `const { … } = p` copies the same getters.
  const propNames = new Set<string>();
  for (const node of all) {
    let fn: unknown = null;
    if (node.type === "FunctionDeclaration" && pascal(identifier(node.id as never))) {
      fn = node;
    } else if (node.type === "VariableDeclarator" && pascal(identifier(node.id as never))) {
      const init = node.init as { type?: string } | null;
      if (init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression")
        fn = init;
    }
    const param = fn ? firstParam(fn) : undefined;
    if (param?.type === "Identifier" && param.name) propNames.add(param.name);
  }
  const isProps = (node: { type: string; name?: string } | null | undefined) =>
    node?.type === "Identifier" &&
    node.name !== undefined &&
    (node.name === "props" || propNames.has(node.name));
  for (const node of all) {
    if (node.type === "VariableDeclarator") {
      const id = node.id as { type: string; start: number };
      const init = node.init as { type: string; name?: string; params?: unknown } | null;
      if (id.type === "ObjectPattern" && isProps(init)) {
        report(id.start);
      } else if (
        pascal(identifier(id as { type: string; name?: string })) &&
        (init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression")
      ) {
        const param = firstParam(init);
        if (param?.type === "ObjectPattern") report(param.start);
      }
    } else if (node.type === "FunctionDeclaration") {
      const param = firstParam(node);
      if (
        pascal(identifier(node.id as { type: string; name?: string })) &&
        param?.type === "ObjectPattern"
      ) {
        report(param.start);
      }
    }
  }
  return found;
};

/**
 * The colour literals in one file: the rule `check:ui` runs over the components, the demos and the
 * theme reader. A line with a colour from the theme's roles or a sketch of the user's own (a
 * swatch, an identity ring) is marked `// color: <why>` on the line or the one above.
 */
export function colourViolations(source: string, file: string): Violation[] {
  const { comments } = parseSync(file, source);
  return colourFindings(source, codeOf(source, comments).split("\n"), file);
}

/** The colour rule over a file whose `codeLines` already have their comments blanked. */
function colourFindings(source: string, codeLines: string[], file: string): Violation[] {
  const lines = source.split("\n");
  const found: Violation[] = [];
  lines.forEach((raw, index) => {
    const code = codeLines[index] ?? "";
    if (code.trim() === "" || marked(lines, index, "// color:")) return;
    for (const pattern of colourLiteral) {
      const hit = pattern.exec(code);
      if (hit) {
        found.push({
          file,
          line: index + 1,
          column: hit.index + 1,
          rule: "colour",
          text: raw.trim(),
        });
        return;
      }
    }
  });
  return found;
}

/** A node's fields, without the parser's types in the way: a read of `x.y` or of `x`. */
interface Shape {
  type?: string;
  start?: number;
  end?: number;
  name?: string;
  computed?: boolean;
  object?: Shape;
  property?: Shape;
  value?: unknown;
  key?: Shape;
  argument?: Shape | null;
  body?: unknown;
  init?: unknown;
  id?: Shape;
  declarations?: { id?: Shape; init?: unknown }[];
  literal?: unknown;
  expression?: unknown;
  types?: unknown[];
  typeAnnotation?: unknown;
}

const shape = (node: unknown): Shape | null =>
  node !== null && typeof node === "object" ? (node as Shape) : null;

/** Whether `node` is a JSX element or fragment. */
const jsx = (node: unknown): boolean => {
  const type = shape(node)?.type;
  return type === "JSXElement" || type === "JSXFragment";
};

/** Whether a function's own `return` draws an element (the body of a component, not of a helper). */
const draws = (node: unknown): boolean => {
  const fn = shape(node);
  const component =
    fn?.type === "ArrowFunctionExpression" ||
    fn?.type === "FunctionExpression" ||
    fn?.type === "FunctionDeclaration";
  if (!fn || !component) return false;
  if (jsx(fn.body)) return true;
  const block = shape(fn.body);
  if (block?.type !== "BlockStatement") return false;
  const statements = block.body as unknown[] | undefined;
  return (
    statements?.some((statement) => {
      const entry = shape(statement);
      return entry?.type === "ReturnStatement" && jsx(entry.argument);
    }) ?? false
  );
};

/**
 * The theme entry's values: colour, geometry, type, stroke and the controls and surfaces built from
 * them. `motion.*` is not one — a timing handed to `follow()` / `animate()` is read where it is used.
 */
const themeValues = new Set([
  "chart",
  "colors",
  "control",
  "controlHeight",
  "font",
  "header",
  "hitTarget",
  "iconSize",
  "metrics",
  "rounded",
  "stroke",
  "surface",
  "tints",
]);

/** Whether `node` reads a theme value: `controlHeight.md`, or the whole `controlHeight`. */
const themeRead = (node: unknown): boolean => {
  const read = shape(node);
  if (!read) return false;
  if (read.type === "Identifier") return read.name !== undefined && themeValues.has(read.name);
  if (read.type !== "MemberExpression" || read.computed) return false;
  const object = read.object;
  return object?.type === "Identifier" && object.name !== undefined && themeValues.has(object.name);
};

/**
 * The theme is read where it draws, never into a constant: `const h = controlHeight.md` in a
 * component body or a module-level `const` copies the value once and keeps it after the theme
 * switches. `docs/component-authoring.md` (§ 外壳写法), marked `// theme: <why>` where a copy is right.
 */
const cachedThemeReads = (source: string, file: string, program: Program): Violation[] => {
  const lines = source.split("\n");
  const found: Violation[] = [];
  const report = (start: number) => {
    const where = at(source, start);
    if (marked(lines, where.line - 1, "// theme:")) return;
    found.push({ file, ...where, rule: "theme-read", text: lines[where.line - 1]?.trim() ?? "" });
  };
  const declarators = (declaration: unknown): { id?: Shape; init?: unknown; start: number }[] => {
    const record = shape(declaration);
    if (record?.type !== "VariableDeclaration") return [];
    return (record.declarations ?? []).map((entry) => ({
      id: entry.id,
      init: entry.init,
      start: entry.id?.start ?? 0,
    }));
  };
  const all = [...nodes(program)];
  // Module level: nothing is drawn yet, so the value cannot follow a theme switch.
  for (const statement of program.body) {
    const declaration =
      statement.type === "VariableDeclaration"
        ? statement
        : statement.type === "ExportNamedDeclaration"
          ? statement.declaration
          : null;
    for (const entry of declarators(declaration)) if (themeRead(entry.init)) report(entry.start);
  }
  // A component's own body: its direct statements, not the ones inside a function it draws with.
  for (const node of all) {
    if (!draws(node)) continue;
    const block = shape(shape(node)?.body);
    if (block?.type !== "BlockStatement") continue;
    const inner = (block.body as unknown[]).flatMap(declarators);
    const nested = all
      .filter(
        (child) =>
          child !== node &&
          child.start > node.start &&
          ((child.end as number | undefined) ?? 0) <= ((node.end as number | undefined) ?? 0) &&
          (child.type === "ArrowFunctionExpression" ||
            child.type === "FunctionExpression" ||
            child.type === "FunctionDeclaration"),
      )
      .map((child) => [child.start, (child.end as number | undefined) ?? 0] as const);
    for (const entry of inner) {
      if (nested.some(([start, end]) => entry.start > start && entry.start < end)) continue;
      if (themeRead(entry.init)) report(entry.start);
    }
  }
  return found;
};

/** The words a component's English copy does not use, with the reason it does not. */
const copyProblems: { pattern: RegExp; why: string }[] = [
  { pattern: /[!！]/, why: "an exclamation mark shouts" },
  { pattern: /;/, why: "a semicolon runs two clauses into one line" },
  { pattern: /\.\s*$/, why: "a label, a placeholder or a title ends without a period" },
  {
    pattern: /\b(?:successfully|please|okay|ok)\b/i,
    why: "a notification says what happened, not `Please` / `successfully` / `OK`",
  },
  { pattern: /\bgot it\b/i, why: "an action names what it does, never `Got it`" },
];

/**
 * The English copy of one `ui.yml`: each `en` value is what a component says — a label, a
 * placeholder, a title, a short hint — so it is a sentence fragment that does not shout, does not
 * run two clauses into one line, and ends without a period; a notification says what happened and
 * offers one action. `docs/component-authoring.md` (§ 文案).
 *
 * Read line by line (`ui.<a>.<b>:`, then `  en: …`), so the line a failure names is the line to
 * edit, no YAML parser is needed, and the file's other locales are left to their own reviewers.
 */
export function copyViolations(source: string, file: string): Violation[] {
  const found: Violation[] = [];
  source.split("\n").forEach((raw, index) => {
    const entry = /^\s*en:\s?(.*)$/.exec(raw);
    if (!entry) return;
    const inline = entry[1] ?? "";
    const quoted = /^["']/.test(inline);
    const value = inline.replace(/^(["'])(.*)\1$/, "$2");
    const offset = raw.length - inline.length + (quoted ? 1 : 0);
    for (const { pattern, why } of copyProblems) {
      const hit = pattern.exec(value);
      if (!hit) continue;
      found.push({
        file,
        line: index + 1,
        column: offset + hit.index + 1,
        rule: "copy",
        text: `${value} — ${why}`,
      });
      break;
    }
  });
  return found;
}

/** The fields of the callbacks `.map` hands an item to, and the operator that renders conditionally. */
const listCall = (node: unknown): { of: Shape | null; element: Shape | null } | null => {
  const call = shape(node);
  if (call?.type !== "CallExpression") return null;
  const callee = shape((call as { callee?: unknown }).callee);
  if (callee?.type !== "MemberExpression" || callee.computed) return null;
  const name = callee.property?.name;
  if (name !== "map") return null;
  const args = (call as { arguments?: unknown[] }).arguments ?? [];
  return { of: callee.object ?? null, element: (args[0] as Shape | undefined) ?? null };
};

/** The arrays a module declares as a constant, the ones a `.map` may render. */
const constantArrays = (program: Program): Set<string> => {
  const names = new Set<string>();
  for (const statement of program.body) {
    const declaration =
      statement.type === "VariableDeclaration"
        ? statement
        : statement.type === "ExportNamedDeclaration"
          ? statement.declaration
          : null;
    if (declaration?.type !== "VariableDeclaration") continue;
    for (const entry of declaration.declarations) {
      const name = identifier(entry.id);
      if (name && entry.init?.type === "ArrayExpression") names.add(name);
    }
  }
  return names;
};

/**
 * Which elements are drawn, and which list is drawn element by element: JSX says `<If when={…}>` /
 * `<Each of={…} key={…}>`, not `{cond && <View />}`, and a `.map` renders a module-level constant
 * array or converts a value — not the items of a prop, which is `<Each>`'s. A prop's value is a
 * ternary (`leading={on ? <A /> : <B />}`). `docs/component-authoring.md` (§ 条件与列表).
 */
const jsxShapes = (source: string, file: string, program: Program): Violation[] => {
  const found: Violation[] = [];
  const report = (rule: Violation["rule"], start: number) =>
    found.push({ file, ...at(source, start), rule });
  const arrays = constantArrays(program);
  for (const node of nodes(program)) {
    if (node.type === "JSXExpressionContainer") {
      const expression = shape((node as { expression?: unknown }).expression);
      const drawsOnCondition =
        expression?.type === "LogicalExpression" &&
        (expression as { operator?: string }).operator === "&&" &&
        jsx((expression as { right?: unknown }).right);
      if (drawsOnCondition) report("jsx-conditional", node.start);
    }
    const call = listCall(node);
    if (!call?.element || !draws(call.element)) continue;
    const of = shape(call.of);
    const constant =
      of?.type === "ArrayExpression" ||
      (of?.type === "Identifier" && of.name !== undefined && arrays.has(of.name));
    if (!constant) report("jsx-list", of?.start ?? node.start);
  }
  return found;
};

/** The platform flags an attribute may branch on: `platform.ios` is one platform, `platform.desktop` a family. */
const platformFlag = (node: unknown): string | null => {
  const test = shape(node);
  if (test?.type !== "MemberExpression" || test.computed) return null;
  const object = test.object;
  if (object?.type !== "Identifier" || object.name !== "platform") return null;
  return test.property?.type === "Identifier" ? (test.property.name ?? null) : null;
};

/** Whether a branch leaves the prop out (`undefined` / `null`) instead of stating this platform's value. */
const absent = (node: unknown): boolean => {
  const branch = shape(node);
  if (branch?.type === "Identifier") return branch.name === "undefined";
  return branch?.type === "Literal" && (branch as { value?: unknown }).value === null;
};

/**
 * An element's attributes take the platform objects (`ios={{…}}`, `android={{…}}`,
 * `desktop={{…}}`, `web={{…}}`), not a `platform.ios ? … : …`: only the current platform's value is
 * sent, and a platform that has none is not sent an `undefined`. `platform.*` is for structure,
 * colour, corner and density that really differ, marked `// platform: <why>`.
 * `docs/component-authoring.md` (§ 外壳写法, 平台差异).
 */
const platformBranches = (source: string, file: string, program: Program): Violation[] => {
  const lines = source.split("\n");
  const found: Violation[] = [];
  for (const node of nodes(program)) {
    if (node.type !== "JSXAttribute") continue;
    const value = shape((node as { value?: unknown }).value);
    if (value?.type !== "JSXExpressionContainer") continue;
    const expression = (value as { expression?: unknown }).expression;
    const where = at(source, node.start);
    if (marked(lines, where.line - 1, "// platform:")) continue;
    for (const child of nodes(expression)) {
      if (child.type !== "ConditionalExpression") continue;
      const conditional = child as {
        test?: unknown;
        consequent?: unknown;
        alternate?: unknown;
        start: number;
      };
      const flag = platformFlag(conditional.test);
      if (flag === null) continue;
      if (flag !== "desktop" || absent(conditional.consequent) || absent(conditional.alternate)) {
        found.push({ file, ...at(source, conditional.start), rule: "platform-branch" });
        break;
      }
    }
  }
  return found;
};

/** The style keys that draw a line around an element. */
const strokeWidth = /^border[A-Za-z]*Width$/;

/** A number written where the style takes one, when it is not `0` (no line is not a hairline). */
const widthNumber = (node: unknown): number | null => {
  const literal = shape(node);
  if (literal?.type === "JSXExpressionContainer")
    return widthNumber((literal as { expression?: unknown }).expression);
  if (literal?.type !== "Literal" || typeof (literal as { value?: unknown }).value !== "number") {
    return null;
  }
  const value = (literal as { value?: number }).value ?? 0;
  return value > 0 ? value : null;
};

/**
 * A stroke is the theme's: `stroke.hairline` for a line, `stroke.control` for a control's own, and
 * neither `0.5` nor `1` written where it draws (a hairline is 0.5 pt on one theme and 1 on
 * another). A fixed number is marked `// fixed: <why>`. `docs/component-authoring.md` (§ 设备与环境).
 */
const strokeWidths = (source: string, file: string, program: Program): Violation[] => {
  const lines = source.split("\n");
  const found: Violation[] = [];
  const report = (start: number) => {
    const where = at(source, start);
    if (marked(lines, where.line - 1, "// fixed:")) return;
    found.push({ file, ...where, rule: "stroke-width" });
  };
  for (const node of nodes(program)) {
    if (node.type === "Property") {
      const property = node as { key?: Shape; value?: unknown; computed?: boolean };
      if (property.computed) continue;
      const name = property.key?.name ?? null;
      if (name === null || !strokeWidth.test(name)) continue;
      if (widthNumber(property.value) !== null) report(shape(property.value)?.start ?? node.start);
    } else if (node.type === "JSXAttribute") {
      const attribute = node as { name?: Shape; value?: unknown };
      const name = attribute.name?.name ?? null;
      if (name === null || !strokeWidth.test(name)) continue;
      if (widthNumber(attribute.value) !== null)
        report(shape(attribute.value)?.start ?? node.start);
    }
  }
  return found;
};

/** A class string's body, one line at a time: a literal's or a template's (a substitution ends it). */
const classStrings = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;

/**
 * The class tokens that pin a stroke to points: a bare `border` or `border-b` (one point), a number
 * (`border-2`, `border-e-2`, `border-[3px]`), and a rule drawn as a one-point box (`h-px`, `w-px`).
 * `border-0` states no line, so it is not one.
 */
const bareStroke = [
  /^border$/,
  /^border-(?:t|r|b|l|s|e|x|y)$/,
  /^border-(?:t|r|b|l|s|e|x|y-)?[1-9]\d*$/,
  /^border-(?:t|r|b|l|s|e|x|y)?-?\[\d+(?:\.\d+)?px\]$/,
  /^[hw]-px$/,
];

/**
 * A stroke's width is the theme's in a class too: `strokeWidthClass(...)` or `hairlineSize()`, never
 * Tailwind's bare `border` / `border-b` (one point on every theme, half on one) or a point written as
 * a class (`border-2`, `h-px`). A line that must pin one is marked `// fixed: <why>`. One finding per
 * line. `docs/component-authoring.md` (§ 外壳写法, 几何走刻度).
 */
const strokeClasses = (codeLines: string[], lines: string[], file: string): Violation[] => {
  const found: Violation[] = [];
  codeLines.forEach((code, index) => {
    if (marked(lines, index - 1, "// fixed:")) return;
    const raw = lines[index] ?? "";
    for (const body of code.matchAll(classStrings)) {
      const content = body[2] ?? "";
      const tokens = [...content.matchAll(/\S+/g)];
      // A lone word is a name (`"border"` as a variant, a map's utility), not a class string.
      if (tokens.length < 2) continue;
      const offset = (body.index ?? 0) + 1;
      for (const token of tokens) {
        const value = token[0];
        if (!bareStroke.some((pattern) => pattern.test(value))) continue;
        found.push({
          file,
          line: index + 1,
          column: offset + (token.index ?? 0) + 1,
          rule: "stroke-class",
          text: raw.trim(),
        });
        return;
      }
    }
  });
  return found;
};

/** A table of sizes: `badgeSizes`, `buttonSizes`, `toggleSizes`. */
const sizeTable = /(?:Sizes)$/;
/** The style keys a table states a size in. */
const sizeKey = new Set(["height", "side"]);

/**
 * A size table's heights are the control slots' (`controlHeight.sm` / `md` / `lg`), so a control keeps
 * its tier when a theme changes its density; a table with its own row states why on the line
 * (`// density: <source>`) or above the table. `docs/component-authoring.md` (§ 外壳写法, 几何走刻度).
 */
const sizeHeights = (
  source: string,
  file: string,
  program: Program,
  comments: Comment[],
): Violation[] => {
  const lines = source.split("\n");
  const found: Violation[] = [];
  for (const node of nodes(program)) {
    if (node.type !== "VariableDeclaration") continue;
    const declarations =
      (node as { declarations?: { id?: { type: string; name?: string }; init?: unknown }[] })
        .declarations ?? [];
    // A doc comment on the table says where its own row comes from, in words.
    const explained = documented(comments, node.start, source);
    for (const entry of declarations) {
      const name = identifier(entry.id);
      if (name === null || !sizeTable.test(name)) continue;
      const init = entry.init;
      const initial = shape(init);
      if (initial?.type !== "ObjectExpression" && initial?.type !== "ConditionalExpression") {
        continue;
      }
      if (explained) continue;
      for (const child of nodes(init)) {
        if (child.type !== "Property") continue;
        const property = child as { key?: Shape; value?: unknown; computed?: boolean };
        if (property.computed) continue;
        const key = property.key?.name ?? null;
        if (key === null || !sizeKey.has(key)) continue;
        if (widthNumber(property.value) === null) continue;
        const where = at(source, child.start);
        if (marked(lines, where.line - 1, "// density:")) continue;
        found.push({ file, ...where, rule: "size-height" });
      }
    }
  }
  return found;
};

/**
 * The class discipline in one file: a state's colour, look or motion written as a fixed class
 * instead of read from `feedback` / `motion.*`, and a colour literal. This is what `check:ui` runs
 * over the demos of both apps (`scripts/lint/ui.ts`), which have no component rules of their own.
 * The radius tiers stay a component rule: a demo's subject may be Tailwind's own steps.
 */
export function classViolations(source: string, file: string): Violation[] {
  const { comments } = parseSync(file, source);
  const codeLines = codeOf(source, comments).split("\n");
  return classFindings(source, codeLines, source.split("\n"), file, false);
}

/** The class findings of one file, given its lines with and without comments. */
function classFindings(
  source: string,
  codeLines: string[],
  lines: string[],
  file: string,
  radius: boolean,
): Violation[] {
  const found: Violation[] = [];
  lines.forEach((raw, index) => {
    const line = index + 1;
    const code = codeLines[index] ?? "";
    if (code.trim() === "") return;
    const report = (rule: Violation["rule"], column: number) =>
      found.push({ file, line, column, rule, text: raw.trim() });
    const stateHit = marked(lines, index, "// state:")
      ? null
      : (stateColour.exec(code) ?? stateComposed.exec(code));
    if (stateHit) report("state", stateHit.index + 1);
    const lookHit = fixedStateLook.exec(code);
    if (lookHit) report("state-look", lookHit.index + 1);
    const ariaHit = rawAriaState.exec(code);
    if (ariaHit) report("aria-state", ariaHit.index + 1);
    const motionHit = marked(lines, index, "// motion:") ? null : fixedMotionClass.exec(code);
    if (motionHit) report("motion-class", motionHit.index + 1);
    if (radius && !motionLiteralExempt(file)) {
      const literalHit = literalMotion.exec(code);
      if (literalHit) report("motion-class", literalHit.index + 1);
    }
    const ringHit = radius ? fixedRingOffset.exec(code) : null;
    if (ringHit) report("state-look", ringHit.index + 1);
    if (radius && !marked(lines, index, "// radius:")) {
      const radiusHit = fixedScaleRadius.exec(code);
      if (radiusHit) report("radius-class", radiusHit.index + 1);
    }
  });
  // A state colour is `state`'s finding, not a second colour one on the same line.
  const stateLines = new Set(found.filter((v) => v.rule === "state").map((v) => v.line));
  found.push(...colourFindings(source, codeLines, file).filter((v) => !stateLines.has(v.line)));
  return found;
}

/** The three size words every `*Size` type and `size` prop uses. */
const SIZE_WORDS = ["sm", "md", "lg"] as const;

/** A type node's literal string, when it is one (`"sm"`), else null. */
const literalString = (node: unknown): string | null => {
  const value = shape(node);
  if (value?.type !== "TSLiteralType") return null;
  const literal = shape(value.literal);
  return typeof literal?.value === "string" ? literal.value : null;
};

/** Whether a type node is, or contains in a union, the literal `word`. */
const typeHasWord = (node: unknown, word: string): boolean => {
  const value = shape(node);
  if (value === null) return false;
  if (literalString(node) === word) return true;
  if (value.type !== "TSUnionType") return false;
  const types = (value.types as unknown[] | undefined) ?? [];
  return types.some((type) => typeHasWord(type, word));
};

/**
 * A `*Size` type's vocabulary, and a `size` prop's: every exported `*Size` alias in `packages/ui`
 * is exactly `"sm" | "md" | "lg"` (any order, though the library writes this one), and a
 * `size` property never has `"icon"` in its type. An icon is a shape, not a size; a square button
 * is the `icon` prop with no children (`docs/component-authoring.md`, API 形态).
 */
const sizeVocabulary = (source: string, file: string, program: Program): Violation[] => {
  const found: Violation[] = [];
  for (const statement of program.body) {
    if (statement.type !== "ExportNamedDeclaration") continue;
    const declaration = statement.declaration;
    if (declaration?.type !== "TSTypeAliasDeclaration") continue;
    const name = identifier(declaration.id);
    if (name === null || !/^\w*Size$/.test(name)) continue;
    const type = shape(declaration.typeAnnotation);
    const members = type?.type === "TSUnionType" ? ((type.types as unknown[]) ?? []) : [];
    const words = members.map((member) => literalString(member));
    const valid =
      members.length === SIZE_WORDS.length &&
      words.every((word): word is string => word !== null) &&
      new Set(words).size === SIZE_WORDS.length &&
      SIZE_WORDS.every((word) => words.includes(word));
    if (!valid) {
      found.push({
        file,
        ...at(source, declaration.start),
        rule: "size-vocabulary",
        text: `"${name}" must be exactly "sm" | "md" | "lg" (docs/component-authoring.md, API 形态)`,
      });
    }
  }
  for (const node of nodes(program)) {
    if (node.type !== "TSPropertySignature") continue;
    const property = shape(node);
    if (property?.key?.name !== "size") continue;
    const annotation = shape(property.typeAnnotation);
    if (!typeHasWord(annotation?.typeAnnotation, "icon")) continue;
    found.push({
      file,
      ...at(source, property.start ?? 0),
      rule: "size-vocabulary",
      text: `a size prop is "sm" | "md" | "lg"; an icon is a shape, not a size (docs/component-authoring.md, API 形态)`,
    });
  }
  return found;
};

/** The violations of one file's source, in line order. `ids` are the theme ids a component cannot name. */
export function violations(
  source: string,
  file: string,
  ids: readonly string[],
  allowed: Allowance[] = allowlist,
): Violation[] {
  const { program, comments } = parseSync(file, source);
  const lines = source.split("\n");
  const codeLines = codeOf(source, comments).split("\n");
  const found: Violation[] = [];
  const themeIds = themeName(ids);
  lines.forEach((raw, index) => {
    const line = index + 1;
    const code = codeLines[index] ?? "";
    if (code.trim() === "") return;
    const report = (rule: Violation["rule"], column: number) =>
      found.push({ file, line, column, rule, text: raw.trim() });

    const name = themeIds?.exec(code);
    if (name) report("theme-name", name.index + 1);
    if (!marked(lines, index, "// fixed:")) {
      for (const hit of code.matchAll(fixedWidth)) {
        const { points, least } = pinned(hit);
        if (points < FIXED_WIDTH_FLOOR) continue;
        if (!least && widthCap.test(code)) continue;
        report("fixed-width", (hit.index ?? 0) + 1);
        break;
      }
    }
    if (!marked(lines, index, "// font:")) {
      const fontHit = fontLiteral.exec(code);
      if (fontHit) report("font-literal", fontHit.index + 1);
      const sizeHit = fontSizeLiteral.exec(code);
      if (sizeHit) report("font-size", sizeHit.index + 1);
      const weightHit = fontWeightLiteral.exec(code);
      if (weightHit) report("font-weight", weightHit.index + 1);
    }
  });
  found.push(...classFindings(source, codeLines, lines, file, true));
  // Across lines: `props.class` and the `? \`` that follows it may not share a line.
  const stripped = codeLines.join("\n");
  classMerge.lastIndex = 0;
  for (const hit of stripped.matchAll(classMerge)) {
    const where = at(stripped, hit.index ?? 0);
    found.push({ file, ...where, rule: "class-merge" });
  }
  const excused = (violation: Violation): boolean =>
    allowed.some(
      (entry) =>
        entry.file === violation.file &&
        entry.rule === violation.rule &&
        entry.match === (violation.match ?? violation.text),
    );
  found.push(
    ...imports(source, file, program),
    ...docs(source, file, program, comments),
    ...propsDestructure(source, file, program),
    ...privateLooks(source, file, program),
    ...libReexports(source, file, program),
    ...jsxShapes(source, file, program),
    ...platformBranches(source, file, program),
    ...cachedThemeReads(source, file, program),
    ...strokeWidths(source, file, program),
    ...strokeClasses(codeLines, lines, file),
    ...sizeHeights(source, file, program, comments),
    ...sizeVocabulary(source, file, program),
    ...layerViolations(source, file),
  );
  return found
    .filter((violation) => !excused(violation))
    .sort((a, b) => a.line - b.line || a.column - b.column);
}
