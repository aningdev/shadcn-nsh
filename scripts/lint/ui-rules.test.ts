import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";

import { themeIds } from "../theme/theme-ids";
import { demoSources } from "./ui";
import {
  classViolations,
  copyViolations,
  layerViolations,
  libLayersDocViolations,
  violations,
} from "./ui-rules";

const THEME_IDS = themeIds(fileURLToPath(new URL("../../packages/theme/themes", import.meta.url)));

const rules = (source: string, file = "packages/ui/example.tsx") =>
  violations(source, file, THEME_IDS).map((problem) => problem.rule);

describe("ui rules", () => {
  test("allows direct imports of control, surface, feedback, motion from theme", () => {
    expect(
      rules(`import { control, surface, feedback, motion } from "../theme";
const btn = control("button");`),
    ).toEqual([]);
  });

  test("flags a theme id compared by name", () => {
    expect(rules(`if (currentTheme()?.id === "material") return 32;`)).toEqual(["theme-name"]);
    expect(rules(`const winui = theme.id !== 'winui';`)).toEqual(["theme-name"]);
    expect(rules(`if (currentTheme()?.id === "nsh-gallery") return 32;`)).toEqual(["theme-name"]);
  });

  test("flags colour literals outside a theme role", () => {
    expect(rules(`style={{ color: "#fff" }}`)).toEqual(["colour"]);
    expect(rules(`style={{ color: oklch(0.5 0.1 20) }}`)).toEqual(["colour"]);
    expect(rules(`class="text-[#123456]"`)).toEqual(["colour"]);
    expect(rules(`class="border-white"`)).toEqual(["colour"]);
    expect(rules(`class="bg-black/15"`)).toEqual(["colour"]);
    expect(rules(`const ink = "black";`)).toEqual(["colour"]);
    expect(rules(`class="text-red-500 border-zinc-200"`)).toEqual(["colour"]);
    expect(rules(`const mix = "color-mix(in srgb, black 10%, red)";`)).toEqual(["colour"]);
  });

  test("flags a mask's bare black stop, and takes a marker for its coverage", () => {
    expect(rules(`const mask = "linear-gradient(to bottom, transparent 0%, black 50%)";`)).toEqual([
      "colour",
    ]);
    expect(
      rules(
        `// color: mask coverage, not a paint\nconst mask = "linear-gradient(to bottom, transparent 0%, black 50%)";`,
      ),
    ).toEqual([]);
  });

  test("leaves a converter that builds a colour string from its argument", () => {
    expect(rules("return `rgb(${channels.join(' ')})`;")).toEqual([]);
    expect(rules("return `oklch(${lightness} ${chroma} ${hue})`;")).toEqual([]);
  });

  test("flags an unmarked colour in any file, and takes the marker on the line or above", () => {
    expect(rules(`const close = "#FF5F57";`, "packages/ui/title-bar.tsx")).toEqual(["colour"]);
    expect(
      rules(`// color: the user's colour must read on any theme\nconst edge = "border-white";`),
    ).toEqual([]);
    expect(rules(`const edge = "border-white"; // color: the user's colour`)).toEqual([]);
  });

  test("flags a state colour written into a class", () => {
    expect(rules(`class="hover:bg-white"`)).toEqual(["state"]);
    expect(rules(`class="group-hover:text-black/15"`)).toEqual(["state"]);
  });

  test("flags a disabled fade or a focus-visible ring written as a fixed number", () => {
    expect(rules(`class="disabled:opacity-50"`)).toEqual(["state-look"]);
    expect(rules(`return feedback.focusRing({ offset: 2 });`)).toEqual(["state-look"]);
    expect(rules(`focusRingClass("focus-visible", { offset: 1 })`)).toEqual(["state-look"]);
    expect(rules(`return feedback.focusRing();`)).toEqual([]);
    expect(rules(`class="focus-visible:outline-3 focus-visible:outline-ring"`)).toEqual([
      "state-look",
    ]);
    expect(rules(`class="outline-ring/50"`)).toEqual(["state-look"]);
    expect(rules(`class="disabled:opacity-[0.38] focus-visible:outline-ring"`)).toEqual([]);
  });

  test("flags selection classes spelled with the raw aria attribute", () => {
    expect(rules(`class="group-aria-selected:bg-primary"`)).toEqual(["aria-state"]);
    expect(rules(`class="aria-selected:bg-primary"`, "apps/website/demos/x.tsx")).toEqual([
      "aria-state",
    ]);
    expect(rules(`class="group-selected:bg-primary"`)).toEqual([]);
  });

  test("flags a duration, transition-all, or a state's scale and fade written as a fixed class", () => {
    expect(rules(`class="duration-150"`)).toEqual(["motion-class"]);
    expect(rules(`class="transition-all"`)).toEqual(["motion-class"]);
    expect(rules(`motionClass("all")`)).toEqual(["motion-class"]);
    expect(rules(`motionClass('all', motion.fast)`)).toEqual(["motion-class"]);
    expect(rules(`class="animate-pulse"`)).toEqual(["motion-class"]);
    expect(rules(`class="animate-spin"`)).toEqual(["motion-class"]);
    expect(rules(`style={{ animationDuration: 800 }}`)).toEqual(["motion-class"]);
    expect(rules(`class="hover:scale-110"`)).toEqual(["motion-class"]);
    expect(rules(`class="active:scale-90"`)).toEqual(["motion-class"]);
    expect(rules(`class="group-active:opacity-70"`)).toEqual(["motion-class"]);
    expect(rules(`class="duration-[120ms] hover:scale-x-[1.2] active:opacity-[0.7]"`)).toEqual([
      "motion-class",
    ]);
    expect(rules(`motionClass("[opacity,transform,translate,scale,rotate]")`)).toEqual([]);
    expect(rules(`style={{ animationDuration: motion.spin.duration }}`)).toEqual([]);
    expect(
      rules(
        `// motion: the track clips and the fill translates over the theme's instant\nclass="transition-all"`,
      ),
    ).toEqual([]);
    expect(
      rules(`// motion: the cue is the design's own loop\nstyle={{ animationDuration: 800 }}`),
    ).toEqual(["motion-class"]);
    expect(rules(`style={{ transitionDuration: 200 }}`)).toEqual(["motion-class"]);
    expect(rules(`style={{ transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)" }}`)).toEqual([
      "motion-class",
    ]);
    expect(rules(`class="duration-[0.2s]"`)).toEqual(["motion-class"]);
    expect(rules(`const ms = "200ms";`)).toEqual(["motion-class"]);
    expect(rules(`style={{ transitionDuration: 200 }}`, "packages/ui/lib/motion.tsx")).toEqual([]);
    expect(
      rules(`const curve = "cubic-bezier(0.2, 0, 0, 1)";`, "packages/theme/themes/x.ts"),
    ).toEqual([]);
  });

  test("leaves a state that names a theme role, and takes the marker", () => {
    expect(rules(`class="hover:bg-hover group-hover:text-foreground"`)).toEqual([]);
    expect(
      rules(
        `// state: the rail hides until the pointer is over the row\nclass="group-hover:opacity-100"`,
      ),
    ).toEqual([]);
  });

  test("ignores prose in comments", () => {
    expect(rules(`/** WinUI draws "material" with "#fff" here. */`)).toEqual([]);
    expect(rules(`// the material theme's 32×4`)).toEqual([]);
    expect(rules(`/* across\n   lines "#fff"\n*/\nconst value = 1;`)).toEqual([]);
    expect(rules(`const label = "Don't"; // "#fff"`)).toEqual([]);
    expect(rules(`const url = "https://example.com"; // "#fff"`)).toEqual([]);
  });

  test("flags a fixed width the container cannot cap, and takes the marker", () => {
    expect(rules(`style={{ width: 342 }}`)).toEqual(["fixed-width"]);
    expect(rules(`class="h-[392px] w-[342px]"`)).toEqual(["fixed-width"]);
    expect(rules(`class="w-80"`)).toEqual(["fixed-width"]);
    expect(rules(`const fieldWidth = 260;`)).toEqual(["fixed-width"]);
    // A least width holds even under a cap.
    expect(rules(`style={{ minWidth: 200, maxWidth: "100%" }}`)).toEqual(["fixed-width"]);
    expect(rules(`class="min-w-[200px] max-w-full"`)).toEqual(["fixed-width"]);
  });

  test("leaves a capped width, a narrow one, a cap, and a marked one", () => {
    expect(rules(`style={{ width: 340, maxWidth: "100%" }}`)).toEqual([]);
    expect(rules(`class="h-[392px] w-[342px] max-w-full"`)).toEqual([]);
    expect(rules(`style={{ width: 100, minWidth: 0 }}`)).toEqual([]);
    expect(rules(`class="w-8 max-w-40 w-[42px]"`)).toEqual([]);
    expect(rules(`style={{ width: "100%" }}`)).toEqual([]);
    expect(
      rules(`// fixed: the sidebar's column, a phone gets the sheet\nconst size = { width: 256 };`),
    ).toEqual([]);
    expect(rules(`const size = { width: 256 }; // fixed: the column`)).toEqual([]);
  });

  test("flags a class radius on a fixed Tailwind step, and takes the marker", () => {
    expect(rules(`class="rounded-md border-line"`)).toEqual(["radius-class"]);
    expect(rules(`class="rounded-t-2xl bg-card"`)).toEqual(["radius-class"]);
    expect(rules(`class="rounded-(--radius-md) rounded-full rounded-[4px]"`)).toEqual([]);
    expect(rules(`class="rounded-md" // radius: the pill starts as a step`)).toEqual([]);
  });

  test("flags a font family written out, and takes the marker", () => {
    expect(rules(`style={{ fontFamily: "monospace" }}`)).toEqual(["font-literal"]);
    expect(rules(`style={{ fontFamily: 'ui-monospace' }}`)).toEqual(["font-literal"]);
    expect(rules(`style={{ fontFamily: font.mono }}`)).toEqual([]);
    expect(rules(`class="font-mono"`)).toEqual([]);
    expect(
      rules(
        `// font: the fixture names the family the engine already resolved\nstyle={{ fontFamily: "monospace" }}`,
      ),
    ).toEqual([]);
    expect(rules(`style={{ fontFamily: "monospace" }} // font: resolved already`)).toEqual([]);
  });

  test("flags a font size or weight written out, and takes the marker", () => {
    expect(rules(`style={{ fontSize: 12 }}`)).toEqual(["font-size"]);
    expect(rules(`style={{ fontSize: 10.5 }}`)).toEqual(["font-size"]);
    expect(rules(`class="text-sm"`)).toEqual(["font-size"]);
    expect(rules(`class={\`text-[13px] \${ink}\`}`)).toEqual(["font-size"]);
    expect(rules(`style={{ fontSize: font.size("body") }}`)).toEqual([]);
    expect(rules(`class={typeClass("body")}`)).toEqual([]);
    expect(rules(`style={{ fontWeight: 600 }}`)).toEqual(["font-weight"]);
    expect(rules(`style={{ fontWeight: "bold" }}`)).toEqual(["font-weight"]);
    expect(rules(`class="font-semibold rounded-full"`)).toEqual(["font-weight"]);
    expect(rules(`class="font-[600]"`)).toEqual(["font-weight"]);
    expect(rules(`style={{ fontWeight: font.weight("body") }}`)).toEqual([]);
    expect(rules(`class={weightClass(font.weight("body"))}`)).toEqual([]);
    expect(rules(`// font: the glyph keeps the face's weight\nclass="font-medium"`)).toEqual([]);
  });

  test("flags a caller's class joined by hand", () => {
    expect(rules("class={props.class ? `${look.class} ${props.class}` : look.class}")).toEqual([
      "class-merge",
    ]);
    expect(rules("class={props.class ?? look.class}")).toEqual(["class-merge"]);
    expect(rules("class={mine.class ?? look.titleClass}")).toEqual(["class-merge"]);
    expect(
      rules(
        "cellClass={props.cellClass ? `${look.cellClass} ${props.cellClass}` : look.cellClass}",
      ),
    ).toEqual(["class-merge"]);
    expect(rules("class={\n  props.class\n    ? `${own} ${props.class}`\n    : own\n}")).toEqual([
      "class-merge",
    ]);
  });

  test("leaves joinClass, a bare pass-through, and a different prop", () => {
    expect(rules("class={joinClass(look.class, props.class)}")).toEqual([]);
    expect(rules("class={props.class}")).toEqual([]);
    expect(rules("const name = props.class?.trim();")).toEqual([]);
    expect(rules("itemClass={props.itemClass ?? calendarLook.itemClass}")).toEqual([]);
    expect(rules("clearButtonClass={props.clearButtonClass ?? look.clear}")).toEqual([]);
    expect(rules("classList={props.classList}")).toEqual([]);
  });
});

describe("the class rules the demos are held to", () => {
  const demo = (source: string, file = "apps/showcase/demos/example.tsx") =>
    classViolations(source, file).map((problem) => problem.rule);

  test("a demo's fixed state look, motion and colour are the library's to state", () => {
    expect(demo(`class="transition-colors duration-150 motion-reduce:transition-none"`)).toEqual([
      "motion-class",
    ]);
    expect(demo(`class="active:scale-95 active:opacity-80"`)).toEqual(["motion-class"]);
    expect(demo(`class="disabled:opacity-50"`)).toEqual(["state-look"]);
    expect(demo(`class="hover:bg-white"`)).toEqual(["state"]);
    expect(demo(`const edge = "border-white";`)).toEqual(["colour"]);
  });

  test("a demo keeps its own radius steps, which the class rules do not read", () => {
    expect(demo(`class="rounded-md rounded-2xl"`)).toEqual([]);
  });

  test("the theme's press, motion and feedback exports pass", () => {
    expect(
      demo(
        `class={\`bg-primary \${motionClass("colors")} \${pressedClass()} \${disabledClass()}\`}`,
      ),
    ).toEqual([]);
  });

  test("a demo's own subject may name a colour, and a character entity is not one", () => {
    expect(demo(`const BUILD = "Build #4182"; // color: a build number, not a colour`)).toEqual([]);
    expect(demo(`<td align="center">&#10003;</td>`)).toEqual([]);
  });

  test("a marked line passes in a demo too", () => {
    expect(
      demo(`const GLASS = "border-white/10 bg-black/40"; // color: the photo's light`),
    ).toEqual([]);
  });
});

describe("import direction", () => {
  const imports = (source: string, file = "packages/ui/button.tsx") =>
    violations(source, file, THEME_IDS).map((problem) => [problem.rule, problem.match]);

  test("a lib module never imports a component", () => {
    expect(
      imports(`import { Button } from "../button";`, "packages/ui/lib/press-stretch.tsx"),
    ).toEqual([["layer", "../button"]]);
    expect(imports(`export { Button } from "../button";`, "packages/ui/lib/table-look.ts")).toEqual(
      [["layer", "../button"]],
    );
  });

  test("a lib module imports its siblings and its package's own layers", () => {
    expect(
      imports(
        `import { mergeClasses } from "./look";\nimport { Icon } from "./icons";`,
        "packages/ui/lib/press-stretch.tsx",
      ),
    ).toEqual([]);
  });

  test("a lib module imports its own layer or a lower one, never a higher one", () => {
    expect(imports(`import { signaled } from "./state";`, "packages/ui/lib/look.ts")).toEqual([]);
    expect(imports(`import { controlSize } from "./sizes";`, "packages/ui/lib/look.ts")).toEqual([
      ["layer", "./sizes"],
    ]);
    expect(imports(`import { listRow } from "./rows";`, "packages/ui/lib/look.ts")).toEqual([
      ["layer", "./rows"],
    ]);
  });

  test("every lib module names its layer", () => {
    expect(imports("const x = 1;", "packages/ui/lib/new-part.ts")).toEqual([["layer", "new-part"]]);
    expect(imports(`import { read } from "./utils";`, "packages/ui/lib/new-part.ts")).toEqual([
      ["layer", "new-part"],
      ["layer", "./utils"],
    ]);
  });

  test("a component imports a lib module and another component", () => {
    expect(
      imports(`import { read } from "./lib/utils";\nimport { Button } from "./button";`),
    ).toEqual([]);
  });

  test("nothing in packages/ui reaches into apps, scripts or another package", () => {
    expect(imports(`import { PALETTES } from "../../apps/website/demos/palettes";`)).toEqual([
      ["layer", "../../apps/website/demos/palettes"],
    ]);
    expect(
      imports(
        `import { catalog } from "../../../scripts/registry/catalog";`,
        "packages/ui/lib/table-look.ts",
      ),
    ).toEqual([["layer", "../../../scripts/registry/catalog"]]);
    expect(imports(`import { z } from "zod";`)).toEqual([["layer", "zod"]]);
    expect(imports(`import { Button } from "@shadcn-nsh/ui";`)).toEqual([
      ["layer", "@shadcn-nsh/ui"],
    ]);
  });

  test("theme values come through the theme entry, never a theme file", () => {
    expect(imports(`import { colors, token } from "../theme";`)).toEqual([]);
    expect(imports(`import { colors } from "../../theme";`, "packages/ui/lib/icons.tsx")).toEqual(
      [],
    );
    expect(imports(`import { colors } from "@shadcn-nsh/theme";`)).toEqual([
      ["layer", "@shadcn-nsh/theme"],
    ]);
    expect(imports(`import theme from "../theme/theme.json";`)).toEqual([
      ["layer", "../theme/theme.json"],
    ]);
    expect(imports(`import { colors } from "../../theme";`)).toEqual([["layer", "../../theme"]]);
    expect(imports(`import { colors } from "../theme";`, "packages/ui/lib/icons.tsx")).toEqual([
      ["layer", "../theme"],
    ]);
  });

  test("nsh and its base are the layers below", () => {
    expect(
      imports(`import { View, split } from "nsh";\nimport { Button } from "nsh/base";`),
    ).toEqual([]);
    expect(imports(`import type { IconNode } from "lucide";`)).toEqual([["layer", "lucide"]]);
  });

  test("reports the import's own line, not the statement's first", () => {
    const found = violations(
      `import {\n  z,\n} from "zod";\n`,
      "packages/ui/button.tsx",
      THEME_IDS,
    );
    expect(found.map((problem) => problem.line)).toEqual([3]);
    expect(found[0]?.column).toBe(8);
    expect(found[0]?.text).toBe(`} from "zod";`);
  });

  test("an allowlist entry excuses one specifier, and names why", () => {
    const source = `import { Button } from "../button";`;
    expect(
      violations(source, "packages/ui/lib/press-stretch.tsx", THEME_IDS, [
        {
          file: "packages/ui/lib/press-stretch.tsx",
          rule: "layer",
          match: "../button",
          reason: "probe",
        },
      ]),
    ).toEqual([]);
    expect(
      violations(source, "packages/ui/lib/press-stretch.tsx", THEME_IDS, [
        { file: "packages/ui/lib/rows.tsx", rule: "layer", match: "../button", reason: "probe" },
      ]),
    ).toHaveLength(1);
    expect(
      violations(source, "packages/ui/lib/press-stretch.tsx", THEME_IDS, [
        {
          file: "packages/ui/lib/press-stretch.tsx",
          rule: "layer",
          match: "../input",
          reason: "probe",
        },
      ]),
    ).toHaveLength(1);
  });
});

describe("private looks", () => {
  const looks = (source: string, file = "packages/ui/example.tsx") =>
    violations(source, file, THEME_IDS)
      .filter((problem) => problem.rule === "private-look")
      .map((problem) => problem.match);

  test("flags an exported look, sizes or class map", () => {
    expect(
      looks(
        `/** a size table */\nexport const buttonSizes = {};\n` +
          `/** a look */\nexport function menuItemLook() {}\n` +
          `/** a class map */\nexport const dataTableClasses = {};`,
      ),
    ).toEqual(["buttonSizes", "menuItemLook", "dataTableClasses"]);
    expect(looks(`/** a part */\nexport function Button() {}`)).toEqual([]);
    expect(looks(`/** options */\nexport interface ButtonLookOptions {}`)).toEqual([]);
    expect(looks(`/** a value */\nexport const size = 1;`)).toEqual([]);
  });

  test("an allowlist entry excuses one look by name, and names why", () => {
    const source = `/** a look */\nexport function buttonLook() {}`;
    expect(
      violations(source, "packages/ui/button.tsx", THEME_IDS, [
        {
          file: "packages/ui/button.tsx",
          rule: "private-look",
          match: "buttonLook",
          reason: "probe",
        },
      ]),
    ).toEqual([]);
    expect(looks(source.replace("buttonLook", "iconButtonLook"))).toEqual(["iconButtonLook"]);
  });

  test("a shared module may export its look", () => {
    expect(
      looks(`/** a look */\nexport function fieldLook() {}`, "packages/ui/lib/field-look.ts"),
    ).toEqual([]);
  });
});

describe("lib re-exports", () => {
  const reexports = (source: string, file = "packages/ui/example.tsx") =>
    violations(source, file, THEME_IDS)
      .filter((problem) => problem.rule === "lib-reexport")
      .map((problem) => problem.match);

  test("a component file does not re-export a shared module", () => {
    expect(reexports(`export * from "./lib/icons";`)).toEqual(["./lib/icons"]);
    expect(reexports(`export { Icon } from "./lib/icons";`)).toEqual(["./lib/icons"]);
    expect(reexports(`import { Icon } from "./lib/icons";`)).toEqual([]);
    expect(reexports(`export * from "./lib/icons";`, "packages/ui/index.ts")).toEqual([]);
  });
});

describe("exported docs", () => {
  const docs = (source: string, file = "packages/ui/example.tsx") =>
    violations(source, file, THEME_IDS)
      .filter((problem) => problem.rule === "jsdoc")
      .map((problem) => [problem.line, problem.match]);

  test("an export with no doc comment is reported with its name", () => {
    expect(docs(`export const SIZE = 4;`)).toEqual([[1, "SIZE"]]);
    expect(docs(`export function Button() { return <View />; }`)).toEqual([[1, "Button"]]);
    expect(docs(`export type Variant = "a" | "b";`)).toEqual([[1, "Variant"]]);
    expect(docs(`export interface Look {\n  root(): ViewStyle;\n}`)).toEqual([[1, "Look"]]);
  });

  test("a doc comment above the export passes", () => {
    expect(docs(`/** The control's resting height. */\nexport const SIZE = 4;`)).toEqual([]);
    expect(docs(`/**\n * A button.\n */\nexport function Button() { return <View />; }`)).toEqual(
      [],
    );
  });

  test("a line comment is not a doc, and neither is a doc cut off by another comment", () => {
    expect(docs(`// a button\nexport function Button() { return <View />; }`)).toEqual([
      [2, "Button"],
    ]);
    expect(
      docs(`/** A caret. */\n// its corner is fixed geometry\nexport const CARET = "bg-primary";`),
    ).toEqual([[3, "CARET"]]);
  });

  test("an empty doc comment does not count", () => {
    expect(docs(`/** */\nexport const SIZE = 4;`)).toEqual([[2, "SIZE"]]);
  });

  test("one doc covers an overloaded function's later signatures", () => {
    expect(
      docs(
        `/** base with extra. */\nexport function joinClass(base: string): string;\n` +
          `export function joinClass(base: string, extra?: string): string;\n` +
          `export function joinClass(base: string, extra?: string) {\n  return base;\n}`,
      ),
    ).toEqual([]);
    expect(
      docs(
        `export function joinClass(base: string): string;\n` +
          `export function joinClass(base: string, extra?: string): string;`,
      ),
    ).toEqual([[1, "joinClass"]]);
  });

  test("a re-export is the other file's doc", () => {
    expect(docs(`export * from "./button";\nexport { Icon } from "./lib/icons";`)).toEqual([]);
  });

  test("reports the export's line and the line's text", () => {
    const found = violations(
      `/** a button */\nconst x = 1;\n\nexport const BUTTON_SIZE = 32;`,
      "packages/ui/example.tsx",
      THEME_IDS,
    );
    expect(found.map((problem) => [problem.line, problem.text])).toEqual([
      [4, "export const BUTTON_SIZE = 32;"],
    ]);
  });

  test("an allowlist entry excuses one export by name", () => {
    const source = `export const LEGACY = 1;`;
    expect(
      violations(source, "packages/ui/example.tsx", THEME_IDS, [
        { file: "packages/ui/example.tsx", rule: "jsdoc", match: "LEGACY", reason: "probe" },
      ]),
    ).toEqual([]);
    expect(
      violations(source, "packages/ui/example.tsx", THEME_IDS, [
        { file: "packages/ui/example.tsx", rule: "jsdoc", match: "OTHER", reason: "probe" },
      ]),
    ).toHaveLength(1);
  });

  test("flags props destructured where they are bound", () => {
    expect(rules(`function Card(props: P) {\n  const { title, size } = props;\n}`)).toEqual([
      "props-destructure",
    ]);
    expect(rules(`const { class: _, ...rest } = props;`)).toEqual(["props-destructure"]);
    expect(rules(`export function Card({ title }: P) { return title; }`)).toEqual([
      "jsdoc",
      "props-destructure",
    ]);
    expect(rules(`const Card = ({ title }: P) => title;`)).toEqual(["props-destructure"]);
    expect(rules(`function Card(p: P) {\n  const { title } = p;\n}`)).toEqual([
      "props-destructure",
    ]);
  });

  test("leaves split props, non-component callbacks and marked lines", () => {
    expect(rules(`const [local, rest] = split(props, ["title"]);`)).toEqual([]);
    expect(rules(`items.map(({ id }) => id);`)).toEqual([]);
    expect(rules(`function toLabel({ id }: Item) { return id; }`)).toEqual([]);
    expect(rules(`const { a } = options;`)).toEqual([]);
    expect(
      rules(`// props: read once on purpose, the value is static\nconst { a } = props;`),
    ).toEqual([]);
    expect(rules(`const { a } = props; // props: static`)).toEqual([]);
  });
});

describe("the rules a component's look and copy are held to", () => {
  const copy = (source: string) => copyViolations(source, "packages/ui/locales/ui.yml");

  test("flags a line of English copy that shouts, runs on or closes a label", () => {
    expect(copy("ui.toast.saved:\n  en: Saved!\n")).toHaveLength(1);
    expect(copy("ui.dialog.body:\n  en: Save your changes; then close\n")).toHaveLength(1);
    expect(copy("ui.button.done:\n  en: Done.\n")).toHaveLength(1);
    expect(copy("ui.toast.deleted:\n  en: File deleted successfully\n")).toHaveLength(1);
    expect(copy("ui.toast.closed:\n  en: Got it\n")).toHaveLength(1);
    expect(copy('ui.toast.polite:\n  en: "Please try again"\n')).toHaveLength(1);
  });

  test("leaves a label, a placeholder, a title and a hint without a period", () => {
    expect(copy("ui.common.copy:\n  en: Copy code\n")).toEqual([]);
    expect(copy("ui.input.placeholder:\n  en: Search %{name}\n")).toEqual([]);
    expect(copy("ui.empty.title:\n  en: No results\n")).toEqual([]);
    expect(copy("ui.editor.position:\n  en: Line %{line}, column %{column}\n")).toEqual([]);
  });

  test("names the line and the column of the copy it flags", () => {
    const [problem] = copy("ui.common.copy:\n  en: Copy code!\n");
    expect(problem).toMatchObject({ file: "packages/ui/locales/ui.yml", line: 2 });
    expect(problem?.column).toBe("  en: ".length + "Copy code".length + 1);
  });

  test("flags an element drawn with `&&`, not with `If`", () => {
    expect(rules(`const a = <View>{props.busy && <Spinner />}</View>;`)).toEqual([
      "jsx-conditional",
    ]);
    expect(rules(`const a = <View leading={props.busy && <Spinner />} />;`)).toEqual([
      "jsx-conditional",
    ]);
  });

  test("leaves a ternary, a value branch and an `If`", () => {
    expect(rules(`const a = <View>{props.busy ? <Spinner /> : null}</View>;`)).toEqual([]);
    expect(rules(`const a = <View>{props.on ? "On" : "Off"}</View>;`)).toEqual([]);
    expect(rules(`const a = <If when={props.busy}>\n  <Spinner />\n</If>;`)).toEqual([]);
    expect(rules(`const a = props.busy && props.on;`)).toEqual([]);
  });

  test("flags a `.map` over a prop's items, leaves a constant array and a conversion", () => {
    expect(rules(`const a = <View>{props.items.map((item) => <Row />)}</View>;`)).toEqual([
      "jsx-list",
    ]);
    expect(
      rules(
        `const tones = [1, 2];\nconst a = <View>{tones.map((tone) => <Row key={tone} />)}</View>;`,
      ),
    ).toEqual([]);
    expect(rules(`const a = <View>{props.items.map((item) => item.id)}</View>;`)).toEqual([]);
    expect(rules(`const a = <Each of={props.items} key={(item) => item.id} />;`)).toEqual([]);
  });

  test("flags a platform ternary on an element's attribute", () => {
    expect(rules(`const a = <View borderWidth={platform.ios ? 1 : 0} />;`)).toEqual([
      "platform-branch",
    ]);
    expect(rules(`const a = <View width={platform.desktop ? 120 : undefined} />;`)).toEqual([
      "platform-branch",
    ]);
  });

  test("leaves the platform props, a density branch and a marked branch", () => {
    expect(rules(`const a = <View ios={{ scrollEdgeElement: "statusBar" }} />;`)).toEqual([]);
    expect(rules(`const a = <View width={platform.desktop ? 120 : 96} />;`)).toEqual([]);
    expect(
      rules(
        `const a = <View\n  // platform: iOS layers the scroll edge itself\n  x={platform.ios ? 1 : 0} />;`,
      ),
    ).toEqual([]);
  });

  test("flags a theme value copied into a constant", () => {
    expect(rules(`const h = controlHeight.md;`)).toEqual(["theme-read"]);
    expect(
      rules(
        `function Card(props) {\n  const h = controlHeight.md;\n  return <View style={{ height: h }} />;\n}`,
      ),
    ).toEqual(["theme-read"]);
    expect(rules(`const { md } = controlHeight;`)).toEqual(["theme-read"]);
  });

  test("leaves a getter, a timing, a JSX value and a helper's copy", () => {
    expect(
      rules(`const cardLook = {\n  get height() {\n    return controlHeight.md;\n  },\n};`),
    ).toEqual([]);
    expect(rules(`const t = motion.base;`)).toEqual([]);
    expect(rules(`const a = <Text style={{ color: colors.foreground }} />;`)).toEqual([]);
    expect(
      rules(
        `function Card(props) {\n  const f = () => {\n    const h = controlHeight.md;\n    return h;\n  };\n  return <View>{f()}</View>;\n}`,
      ),
    ).toEqual([]);
    expect(
      rules(`// theme: the terminal grid is fixed at load\nconst row = metrics.height;`),
    ).toEqual([]);
  });

  test("flags a stroke written as a number", () => {
    expect(rules(`const s = { borderWidth: 2 };`)).toEqual(["stroke-width"]);
    expect(rules(`const a = <View style={{ borderTopWidth: 1 }} />;`)).toEqual(["stroke-width"]);
    expect(rules(`const a = <View borderWidth={2} />;`)).toEqual(["stroke-width"]);
  });

  test("leaves the theme's strokes, no line, and a marked one", () => {
    expect(rules(`const s = { borderWidth: stroke.hairline };`)).toEqual([]);
    expect(rules(`const s = { borderWidth: stroke.control };`)).toEqual([]);
    expect(rules(`const s = { borderWidth: 0 };`)).toEqual([]);
    expect(rules(`const s = { borderWidth: e.width };`)).toEqual([]);
    expect(
      rules(`// fixed: a 2 pt notch is the look of the dot\nconst s = { borderWidth: 2 };`),
    ).toEqual([]);
  });

  test("flags a stroke written as a class", () => {
    expect(rules(`class="border border-border"`)).toEqual(["stroke-class"]);
    expect(rules(`class="border-b border-line"`)).toEqual(["stroke-class"]);
    expect(rules(`class="border-e-[3px] border-line"`)).toEqual(["stroke-class"]);
    expect(rules(`class="rounded-full border-2"`)).toEqual(["stroke-class"]);
    expect(rules(`class="my-1 h-px bg-line"`)).toEqual(["stroke-class"]);
    expect(rules(`class={\`w-px h-full \${inkClass(colors.foreground)}\`}`)).toEqual([
      "stroke-class",
    ]);
  });

  test("leaves the theme's stroke classes, no line, a name and a marked one", () => {
    expect(rules(`class={\`\${strokeWidthClass("all", stroke.control)} border-border\`}`)).toEqual(
      [],
    );
    expect(rules(`class="border-0 border-line"`)).toEqual([]);
    expect(rules(`class="border-transparent border-line"`)).toEqual([]);
    expect(rules(`class="rounded-full bg-primary"`)).toEqual([]);
    expect(rules(`const variant = "border";`)).toEqual([]);
    expect(
      rules(
        `// fixed: the terminal's box is one point whatever the theme says\nclass="border border-line"`,
      ),
    ).toEqual([]);
  });

  test("flags a size table's own height", () => {
    expect(rules(`const badgeSizes = { sm: { height: 18 } };`)).toEqual(["size-height"]);
    expect(rules(`const toggleSizes = { sm: { side: 28 } };`)).toEqual(["size-height"]);
    expect(
      rules(`const carouselSizes = pointer\n  ? { arrow: 30 }\n  : { arrow: 38, side: 38 };`),
    ).toEqual(["size-height"]);
  });

  test("leaves a size table on the theme's tiers, a documented one and a marked one", () => {
    expect(
      rules(
        `const buttonSizes = {\n  sm: { height: controlHeight.sm },\n  md: { height: controlHeight.md },\n};`,
      ),
    ).toEqual([]);
    expect(
      rules(
        `/** The 18 pt bar sits between the font roles. */\nconst badgeSizes = { sm: { height: 18 } };`,
      ),
    ).toEqual([]);
    expect(
      rules(`// density: the pointer row is taller\nconst carouselSizes = { side: 38 };`),
    ).toEqual([]);
    expect(rules(`const cardHeights = { height: 40 };`)).toEqual([]);
  });

  test("flags a size type that is not exactly sm, md and lg", () => {
    expect(rules(`/** A size. */\nexport type BadgeSize = "sm" | "md";`)).toEqual([
      "size-vocabulary",
    ]);
    expect(rules(`/** A size. */\nexport type BadgeSize = "xs" | "sm" | "md" | "lg";`)).toEqual([
      "size-vocabulary",
    ]);
    expect(
      rules(`/** A size. */\nexport type BadgeSize = "sm" | "md" | "lg" | "icon-sm";`),
    ).toEqual(["size-vocabulary"]);
    expect(rules(`/** A size. */\nexport type BadgeSize = string;`)).toEqual(["size-vocabulary"]);
  });

  test("leaves a size type with the three words in any order", () => {
    expect(rules(`/** A size. */\nexport type BadgeSize = "sm" | "md" | "lg";`)).toEqual([]);
    expect(rules(`/** A size. */\nexport type BadgeSize = "lg" | "sm" | "md";`)).toEqual([]);
    expect(rules(`type BadgeSize = "sm" | "md";`)).toEqual([]);
  });

  test("flags a size prop that carries icon", () => {
    expect(rules(`interface TriggerProps {\n  size?: ButtonSize | "icon";\n}`)).toEqual([
      "size-vocabulary",
    ]);
    expect(rules(`type Props = { size?: "icon" | "lg" };`)).toEqual(["size-vocabulary"]);
  });
});

describe("the lib layer list in docs/ARCHITECTURE.md", () => {
  const bullet = (zero: string[], one: string[], two: string[]) =>
    `- \`packages/ui/lib/\`：原语（零层 ${zero.map((name) => `\`${name}\``).join("、")}；` +
    `一层 ${one.map((name) => `\`${name}\``).join("、")}；` +
    `二层 ${two.map((name) => `\`${name}\``).join("、")}），作为 \`registry:lib\` 分发。`;
  const zero = [
    "utils",
    "look",
    "numerals",
    "state",
    "date-format",
    "collection",
    "selection",
    "measure",
    "haptics",
  ];
  const one = [
    "feedback",
    "motion",
    "sizes",
    "layer",
    "surface",
    "popup",
    "icons",
    "typography",
    "reorder",
    "outline-look",
    "preferences",
  ];
  const two = [
    "choice",
    "field-edge",
    "field-look",
    "field-state",
    "list-popup",
    "rows",
    "disclosure",
    "calendar-look",
    "table-look",
    "progress-look",
    "press-stretch",
    "message",
  ];
  const drift = (source: string) => libLayersDocViolations(source).map((problem) => problem.match);

  test("passes when the bullet names every module under its LAYERS layer", () => {
    const paragraph = "  一层 `stale`；二层 `ghost`";
    expect(libLayersDocViolations(`${paragraph}\n${bullet(zero, one, two)}\n`)).toEqual([]);
  });

  test("flags a missing, an extra or a misplaced module", () => {
    expect(
      drift(
        bullet(
          zero.filter((name) => name !== "look"),
          one,
          two,
        ),
      ),
    ).toEqual(["look"]);
    expect(drift(bullet(zero, [...one, "ghost"], two))).toEqual(["ghost"]);
    expect(
      drift(
        bullet(
          zero,
          one.filter((name) => name !== "motion"),
          [...two, "motion"],
        ),
      ),
    ).toEqual(["motion"]);
  });
});

describe("the surface layer rule", () => {
  const layerRules = (source: string, file = "packages/ui/example.tsx") =>
    layerViolations(source, file).map((problem) => problem.rule);

  test("flags a layer surface read by its role", () => {
    expect(layerRules(`const look = surface("overlay");`)).toEqual(["surface-layer"]);
    expect(layerRules(`const look = surface("chrome");`)).toEqual(["surface-layer"]);
    expect(layerRules(`const look = surfaceBody("hint");`)).toEqual(["surface-layer"]);
    expect(layerRules(`const look = surface("glass", { nested: true });`)).toEqual([
      "surface-layer",
    ]);
    expect(layerRules(`const look = <ThemedSurface role="modal" style={{ flex: 1 }} />;`)).toEqual([
      "surface-layer",
    ]);
    expect(layerRules(`const look = <ThemedSurface role={"overlay"} />;`)).toEqual([
      "surface-layer",
    ]);
  });

  test("allows a layer layer read, an in-flow role and another role name", () => {
    expect(layerRules(`const look = layerSurface("toast");`)).toEqual([]);
    expect(layerRules(`const look = layerMaterial("popover");`)).toEqual([]);
    expect(layerRules(`const look = surface("card");`)).toEqual([]);
    expect(layerRules(`const look = controlFace("raised", { nested: true });`)).toEqual([]);
    expect(layerRules(`const look = <ThemedSurface role="primary" />;`)).toEqual([]);
    expect(layerRules(`const look = <ThemedSurface layer="popover" />;`)).toEqual([]);
    expect(layerRules(`const look = surface(role);`)).toEqual([]);
    expect(layerRules(`const look = <Other role="overlay" />;`)).toEqual([]);
  });
});

describe("the demo sources the colour rule reads", () => {
  test("a demo's data module is read too, not only its `.tsx` pages", () => {
    const files = demoSources();
    expect(files).toContain("apps/showcase/demos/tailwind.tsx");
    expect(files).toContain("apps/showcase/demos/editor-sample.ts");
  });

  test("the app template's own files are read, and not the components installed into it", () => {
    const files = demoSources();
    expect(files).toContain("templates/app/components/layout/app-shell.tsx");
    expect(files).toContain("templates/app/lib/preferences.ts");
    expect(files.some((file) => file.startsWith("templates/app/components/ui/"))).toBe(false);
    expect(files.some((file) => file.startsWith("templates/app/lib/ui/"))).toBe(false);
  });
});
