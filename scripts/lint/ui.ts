/**
 * Unified UI static checks for `packages/ui` (`docs/ARCHITECTURE.md`):
 * - `rules`    (`scripts/lint/ui-rules.ts`): no theme name/preset, colour/state/font/radius discipline, capped widths, props never destructured, layered imports, documented exports, elements drawn with `If` / `Each` and a platform's own props, theme values read where they draw, strokes in a style and in a class and size-table heights from the theme, and the English copy in `packages/ui/locales/ui.yml`. The colour and class rules also cover the demos of both apps, which have no component rules of their own, and the colour rule the theme reader.
 * - `children` (`scripts/lint/children.ts`): each control reads `props.children` at most once in its body
 * - `rtl`      (`scripts/lint/rtl.ts`): asymmetric sides use logical `start`/`end` properties
 *
 *   bun scripts/lint/ui.ts
 *   bun scripts/lint/ui.ts --only rules|children|rtl
 */
import fs from "node:fs";
import path from "node:path";

import { themeIds } from "../theme/theme-ids";
import { files as childrenFiles, violations as childrenViolations } from "./children";
import { violations as rtlViolations } from "./rtl";
import {
  allowlist,
  classViolations,
  colourViolations,
  copyViolations,
  layerViolations,
  libLayersDocViolations,
  violations as uiRuleViolations,
} from "./ui-rules";

type CheckKind = "rules" | "children" | "rtl";
const ALL_CHECKS: readonly CheckKind[] = ["rules", "children", "rtl"];

const repo = path.resolve(import.meta.dir, "../..");
const uiDir = path.join(repo, "packages/ui");
const ids = themeIds(path.join(repo, "packages/theme/themes"));

/** The one file of English copy: what each component says, held to the copy rules (`copyViolations`). */
const copyFile = "packages/ui/locales/ui.yml";

/** The theme reader's files, which the colour rule reads and the class rules do not. */
function themeSources(): string[] {
  return [
    "packages/theme/theme.ts",
    "packages/theme/index.ts",
    ...fs
      .readdirSync(path.join(repo, "packages/theme/runtime"))
      .filter((file) => file.endsWith(".ts"))
      .sort()
      .map((file) => `packages/theme/runtime/${file}`),
  ];
}

/**
 * What `bun run template:prepare` installs into the app template: the library's own files, which
 * the library's checks already read at their source.
 */
const TEMPLATE_INSTALLED = [
  "templates/app/components/ui/",
  "templates/app/lib/ui/",
  "templates/app/themes/",
];

/**
 * The demos of both apps and the app template: the pages a user copies a snippet from, or starts
 * an app from, so the class rules hold there too — a demo that writes `duration-150` or
 * `active:scale-95` by hand teaches the look the library already states. `apps/showcase` is an
 * app like any other (`docs/ARCHITECTURE.md`). A demo's data
 * module (`.ts`) is held to the colour rule too: a `#ff8800` in it is a colour the app would draw.
 */
export function demoSources(): string[] {
  return ["apps/website/demos", "apps/showcase", "templates/app"].flatMap((dir) =>
    walkUiFiles(path.join(repo, dir), false)
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => path.relative(repo, file))
      .filter((file) => !TEMPLATE_INSTALLED.some((dir) => file.startsWith(dir))),
  );
}

/**
 * Demo files whose colour literals are their subject, not a look: the editor sample is the source
 * code the demo shows, so its `#ff8800` is content, as a photo's pixels are, and the marker cannot
 * sit inside the string it lives in. Each entry must still hold a colour literal to stay.
 */
const COLOUR_CONTENT = new Set(["apps/showcase/demos/editor-sample.ts"]);

/** Every source file under `apps/` a component or demo is written in, minus generated outputs and dependencies. */
export function appSources(): string[] {
  const appsDir = path.join(repo, "apps");
  return fs.readdirSync(appsDir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory() || entry.name.startsWith(".")) return [];
    return walkUiFiles(path.join(appsDir, entry.name), true)
      .filter((file) => /\.[jt]sx?$/.test(file))
      .map((file) => path.relative(repo, file))
      .filter((file) => !file.includes("/public/"));
  });
}

function parseOnly(argv: string[]): CheckKind[] {
  const at = argv.indexOf("--only");
  if (at === -1) return [...ALL_CHECKS];
  const raw = argv[at + 1];
  const selected = raw
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) as CheckKind[] | undefined;
  if (!selected || selected.length === 0) {
    throw new Error("--only requires one or more of: rules, children, rtl");
  }
  for (const item of selected) {
    if (!ALL_CHECKS.includes(item)) {
      throw new Error(`unknown --only target "${item}" (expected rules, children, or rtl)`);
    }
  }
  return selected;
}

function walkUiFiles(dir: string, includeTests: boolean): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || entry.name === "node_modules") return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkUiFiles(full, includeTests);
    if (!/\.(ts|tsx)$/.test(entry.name)) return [];
    if (!includeTests && /\.test\.tsx?$/.test(entry.name)) return [];
    return [full];
  });
}

const UI_ADVICE: Record<ReturnType<typeof uiRuleViolations>[number]["rule"], string> = {
  "theme-name":
    "read what the theme states (a dimension, a surface, a control slot), not which theme it is",
  colour: "read a theme role (`colors.*`, `surface()`), or mark the line `// color: <why>`",
  state:
    "use `feedback.hoverStyle` / `feedback.press` / `feedback.hovered()`, or mark the line `// state: <why>`",
  "state-look":
    "read `feedback.focus` / `feedback.disabled` through `feedback.focusRing()` and `lib/feedback` (`focusRingClass`, `disabledClass` / `disabledFadeClass` / `disabledFaceClass`; a ring keeps the theme's offset)",
  "aria-state":
    "write a selection state with `selected:` / `group-selected:`, not the raw `aria-selected:` / `group-aria-selected:` attribute",
  "motion-class":
    'read `motion.*` through `motionClass(...)` / `loopMotionStyle(...)` and the press through `feedback.press` / `pressSink` / `pressedClass`; never write `transition-all`, `motionClass("all")`, a fixed duration, a `ms` or `cubic-bezier(...)` literal, or `animate-pulse` / `animate-spin`; mark a look that needs a transition exception `// motion: <why>` (see docs/theme.md, motion)',
  "font-literal":
    "read `font.mono` / `font.sans` from the theme entry, or a `font-mono` / `font-sans` class, or mark the line `// font: <why>`",
  "font-size":
    "read a type role (`font.size(role)` / `typeClass(role)`), or mark the line `// font: <why>`",
  "font-weight":
    "read a role's weight (`font.weight(role)` / `weightClass(...)`), or mark the line `// font: <why>`",
  "class-merge": "append with `joinClass(own, props.class)` so the caller's class comes last",
  "radius-class":
    "name the theme's tier (`rounded-(--radius-md)`), keep `rounded-full` / `rounded-[Npx]`, or mark the line `// radius: <why>`",
  "fixed-width":
    'let the container cap it (`maxWidth: "100%"` / `max-w-full` on the line), or mark the line `// fixed: <why>`',
  "props-destructure":
    "read `props.x` where it draws, or split with `split()`; destructuring copies each getter once — or mark the line `// props: <why>`",
  layer:
    "import downward: a relative path in `packages/ui` (never a component from `lib/`), `nsh` / " +
    "`nsh/base`, or the theme entry (`../theme` from a component, `../../theme` from `lib/`); a " +
    "`lib/` module imports its own layer or a lower one (0 `utils` / `look` / `state` / `measure` / " +
    "`haptics`; 1 `feedback` / `motion` / `sizes` / `surface` / `popup` / `icons`; 2 family looks " +
    "and parts), and every `lib/` module names its layer",
  "lib-layers-doc":
    "list every `packages/ui/lib/` module under its layer in the docs/ARCHITECTURE.md bullet, matching `LAYERS` in scripts/lint/ui-rules.ts",
  jsdoc: "say with a `/** … */` above it what the export is for",
  "private-look":
    "keep it private: a shared style or geometry goes to `lib/`, and only a whole public look an app or another component composes is on `allowlist` with its reason",
  "lib-reexport":
    "import the `lib/` module where it is used; a component file does not re-export it",
  "jsx-conditional":
    "draw it with `<If when={…} else={…}>`; when the element is a prop's value, pass a ternary",
  "jsx-list":
    "render with `<Each of={…} key={…}>`; a `.map` renders a module-level constant array or converts a value",
  "platform-branch":
    "send the platform's own props (`ios={{…}}`, `android={{…}}`, `desktop={{…}}`, `web={{…}}`), or mark `// platform: <why>` where the structure really differs",
  "theme-read":
    "read the theme where it draws (a `*Look` getter, or the JSX / `style` itself), or mark `// theme: <why>` where a copy is right",
  "stroke-width": "read `stroke.hairline` / `stroke.control`, or mark the line `// fixed: <why>`",
  "stroke-class":
    "draw the stroke with `strokeWidthClass(...)` / `hairlineSize()` (the theme's width as a class), or mark the line `// fixed: <why>`",
  "size-height": "read `controlHeight.sm` / `md` / `lg`, or mark the table `// density: <source>`",
  "size-vocabulary":
    'keep every `*Size` and `size` prop to `"sm" | "md" | "lg"`; an icon is a shape, not a size (docs/component-authoring.md, API 形态)',
  copy: "say it the way `docs/component-authoring.md` (§ 文案) asks: a short label without `!`, a semicolon or a closing period, and a notification without `Please` / `successfully` / `OK` / `Got it`",
  "surface-layer":
    'read a stacking layer by its layer (`layerSurface` / `layerMaterial`, `<ThemedSurface layer="popover">`), not by a role that resolves into one',
};

function runUiRules(): string[] {
  const demos = demoSources();
  const problems = [
    ...walkUiFiles(uiDir, false).flatMap((file) =>
      uiRuleViolations(fs.readFileSync(file, "utf8"), path.relative(repo, file), ids),
    ),
    ...demos.flatMap((file) =>
      classViolations(fs.readFileSync(path.join(repo, file), "utf8"), file).filter(
        (problem) => problem.rule !== "colour" || !COLOUR_CONTENT.has(file),
      ),
    ),
    ...appSources().flatMap((file) =>
      layerViolations(fs.readFileSync(path.join(repo, file), "utf8"), file),
    ),
    ...themeSources().flatMap((file) =>
      colourViolations(fs.readFileSync(path.join(repo, file), "utf8"), file),
    ),
    ...copyViolations(fs.readFileSync(path.join(repo, copyFile), "utf8"), copyFile),
    ...libLayersDocViolations(fs.readFileSync(path.join(repo, "docs/ARCHITECTURE.md"), "utf8")),
  ];
  const stale = allowlist.filter((entry) => {
    const file = path.join(repo, entry.file);
    if (!fs.existsSync(file)) return true;
    return !uiRuleViolations(fs.readFileSync(file, "utf8"), entry.file, ids, []).some(
      (v) => v.rule === entry.rule && entry.match === (v.match ?? v.text),
    );
  });
  const staleContent = [...COLOUR_CONTENT].filter(
    (file) =>
      !classViolations(fs.readFileSync(path.join(repo, file), "utf8"), file).some(
        (problem) => problem.rule === "colour",
      ),
  );
  const errors = [
    ...problems.map(
      (p) => `${p.file}:${p.line}:${p.column}: ${p.rule}: \`${p.text}\` — ${UI_ADVICE[p.rule]}`,
    ),
    ...staleContent.map(
      (file) =>
        `${file}: is listed in COLOUR_CONTENT and holds no colour literal any more — drop it`,
    ),
    ...stale.map(
      (entry) =>
        `${entry.file}: allowlist entry \`${entry.match}\` (${entry.rule}) excuses nothing any more ` +
        `— it was for ${entry.reason}; drop it`,
    ),
  ];
  if (errors.length === 0) {
    console.log(
      "ui rules: OK — no theme preset or name in a component, colours in components, demos and " +
        "the theme reader from theme roles or marked `// color:`, no state colour, disabled fade, " +
        "focus ring or motion written as a fixed class in a component or a demo, fonts from " +
        "`font.sans` / `font.mono`, text sizes and weights from a type role, class radii from the " +
        "theme's tiers, classes joined with " +
        "`joinClass`, fixed widths capped by their container or marked `// fixed:`, props read in " +
        "place, imports inside their layer, every export documented, every look private or on the " +
        "allowlist, elements drawn with `If` / `Each` and a platform's own props, theme values read " +
        "where they draw, strokes and size-table heights from the theme, and the English copy in " +
        `${copyFile} a short label and nothing a notification should not say`,
    );
  }
  return errors;
}

function runChildrenCheck(): string[] {
  const files = childrenFiles(repo);
  const errors = files.flatMap((file) => {
    return childrenViolations(fs.readFileSync(path.join(repo, file), "utf8"), file).map(
      (problem) => {
        const place = `${problem.file}:${problem.line}:${problem.column}`;
        if (problem.kind === "nested") {
          return (
            `${place}: \`${problem.where}\` reads its children inside a function, so each call reads ` +
            `them again; read them once in the component's own body (a \`children-lint:\` comment ` +
            `sanctions the one place a read must sit there)`
          );
        }
        return (
          `${place}: \`${problem.where}\` reads its children ${problem.reads} times; read them once ` +
          `where they are drawn (docs/ARCHITECTURE.md)`
        );
      },
    );
  });
  if (errors.length === 0) {
    console.log(`children: OK — ${files.length} controls read their children once`);
  }
  return errors;
}

function runRtlCheck(): string[] {
  const errors = walkUiFiles(uiDir, true).flatMap((file) =>
    rtlViolations(fs.readFileSync(file, "utf8"), path.relative(repo, file)).map((problem) => {
      const place = `${problem.file}:${problem.line}:${problem.column}`;
      return (
        `${place}: \`${problem.property}\` keeps its physical side; write \`${problem.suggestion}\` ` +
        `so it mirrors, or mark the object \`// physical: <why>\` (line ${problem.objectLine})`
      );
    }),
  );
  if (errors.length === 0) {
    console.log("rtl: OK — asymmetric sides use start/end, or say why they are physical");
  }
  return errors;
}

if (import.meta.main) {
  let checks: CheckKind[];
  try {
    checks = parseOnly(process.argv.slice(2));
  } catch (error) {
    console.error(`check:ui: ${(error as Error).message}`);
    process.exit(1);
  }

  const runners: Record<CheckKind, () => string[]> = {
    rules: runUiRules,
    children: runChildrenCheck,
    rtl: runRtlCheck,
  };

  const errors = checks.flatMap((check) => runners[check]());
  if (errors.length > 0) {
    for (const err of errors) console.error(err);
    console.error(`\ncheck:ui: ${errors.length} problem(s) (docs/ARCHITECTURE.md)`);
    process.exit(1);
  }
}
