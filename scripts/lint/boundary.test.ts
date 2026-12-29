import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { LOCALE_TARGETS, translationsSource } from "../locales";
import { unreadExports, valueExports } from "./exports";
import { loneExports } from "./lib-readers";

/**
 * `packages/ui` is what users install; the website demos, the showcase and the gallery are apps that
 * use it. Nothing in it is there for one of them: no part named for a test (a part's test id comes
 * from the `testID` the app gives, `<testID>-<part>`), no module only an app reads, and no words of
 * an app's in the library's `locales/ui.yml`. An app reads that file as an installed `i18n` item —
 * `scripts/locales.ts` links it, or copies it where the system makes no link, and git ignores it —
 * and keeps its own words in a file of its own, under its own prefix.
 */

const root = fileURLToPath(new URL("../../", import.meta.url));
const ui = join(root, "packages/ui");
const library = join(ui, "locales/ui.yml");

/** The keys a locale file defines: its top-level names, `_version` aside. */
const keysOf = (path: string) =>
  [...readFileSync(path, "utf8").matchAll(/^([^\s#][^:]*):/gm)]
    .map((match) => match[1]!)
    .filter((key) => key !== "_version");

/** Every `locales` directory under the apps, `node_modules` and build output aside. */
function localeDirs(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || /^(node_modules|dist|\.nsh|\.astro)$/.test(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.name === "locales") found.push(path);
    else found.push(...localeDirs(path));
  }
  return found;
}

const camel = (id: string) => id.replaceAll(/-(\w)/g, (_, c: string) => c.toUpperCase());
const components = new Set(
  readdirSync(ui)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => camel(file.slice(0, -".tsx".length))),
);

describe("the library's words", () => {
  test("every key is ui.<word> or ui.<component>.<word>, for a component the library has", () => {
    const wrong = keysOf(library).filter((key) => {
      const parts = key.split(".");
      if (parts[0] !== "ui" || parts.length < 2 || parts.length > 3) return true;
      return parts.length === 3 && !components.has(parts[1]!);
    });
    expect(wrong).toEqual([]);
  });

  test("every key is one a component says: a word no code reads is dead or was never wired", () => {
    const code = [ui, join(ui, "lib")]
      .flatMap((dir) =>
        readdirSync(dir)
          .filter((f) => /\.tsx?$/.test(f))
          .map((f) => join(dir, f)),
      )
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(keysOf(library).filter((key) => !code.includes(`"${key}"`))).toEqual([]);
  });

  test("ui.generated.ts is ui.yml as addTranslations takes it, for an nshm consumer", () => {
    const source = readFileSync(join(ui, "locales/ui.generated.ts"), "utf8");
    expect(source).toBe(translationsSource(readFileSync(library, "utf8")));
  });
});

describe("an app's locales", () => {
  const dirs = localeDirs(join(root, "apps"));

  test("ui.yml is the library's file, linked or copied byte for byte", () => {
    const words = readFileSync(library, "utf8");
    const stale = dirs
      .map((dir) => join(dir, "ui.yml"))
      .filter((path) => existsSync(path) && readFileSync(path, "utf8") !== words)
      .map((path) => relative(root, path));
    expect(stale).toEqual([]);
  });

  test("every app's locales directory gets the library's ui.yml from scripts/locales.ts", () => {
    const listed = new Set(LOCALE_TARGETS.map((target) => dirname(target)));
    const missing = dirs.map((dir) => relative(root, dir)).filter((dir) => !listed.has(dir));
    expect(missing).toEqual([]);
  });

  test("git tracks no app's ui.yml, a symlink least of all (Windows checks it out as text)", () => {
    const tracked = execFileSync("git", ["ls-files", "--", ...LOCALE_TARGETS], {
      cwd: root,
      encoding: "utf8",
    }).trim();
    expect(tracked).toBe("");
  });

  test("an app's own words never take the library's ui. prefix", () => {
    const borrowed = dirs.flatMap((dir) =>
      readdirSync(dir)
        .filter((file) => file.endsWith(".yml") && file !== "ui.yml")
        .flatMap((file) =>
          keysOf(join(dir, file))
            .filter((key) => key.startsWith("ui."))
            .map((key) => `${relative(root, join(dir, file))}: ${key}`),
        ),
    );
    expect(borrowed).toEqual([]);
  });
});

describe("the library's parts", () => {
  const sources = [
    ...readdirSync(ui).filter((file) => file.endsWith(".tsx")),
    ...readdirSync(join(ui, "lib"))
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .map((file) => `lib/${file}`),
  ];

  test("a part's test id comes from the app's testID, never a name of the library's", () => {
    const named = sources.flatMap((file) =>
      [
        ...readFileSync(join(ui, file), "utf8").matchAll(/testID=(?:"[^"]*"|\{\s*`[^`]*`\s*\})/g),
      ].map((match) => `${file}: ${match[0]}`),
    );
    expect(named).toEqual([]);
  });

  test("nothing in the library reaches into an app", () => {
    const reaching = sources.filter((file) =>
      /from\s+["'][^"']*\bapps\//.test(readFileSync(join(ui, file), "utf8")),
    );
    expect(reaching).toEqual([]);
  });
});

describe("the library's exports", () => {
  const pages = (dir: string): string[] => {
    const found: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (/^(node_modules|dist|\.nsh|\.astro)$/.test(entry.name)) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) found.push(...pages(path));
      else if (entry.name.endsWith(".md")) found.push(path);
    }
    return found;
  };

  const product = [
    ...readdirSync(ui)
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => ({
        file: `packages/ui/${file}`,
        source: readFileSync(join(ui, file), "utf8"),
      })),
    ...readdirSync(join(ui, "lib"))
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .map((file) => ({
        file: `packages/ui/lib/${file}`,
        source: readFileSync(join(ui, "lib", file), "utf8"),
      })),
  ];

  test("a value a component file exports is read by the library, or named by a docs page", () => {
    const docs = pages(join(root, "apps/website/content/docs"))
      .map((page) => readFileSync(page, "utf8"))
      .join("\n");
    const productComponents = product.filter(({ file }) => /^packages\/ui\/[^/]+$/.test(file));
    expect(
      unreadExports(productComponents, product, docs).map(({ file, name }) => `${file}: ${name}`),
    ).toEqual([]);
  });

  test("a look lib/ exports is shared: one component's own look lives in that component", () => {
    const docs = pages(join(root, "apps/website/content/docs"))
      .map((page) => readFileSync(page, "utf8"))
      .join("\n");
    const entry = {
      file: "packages/ui/index.ts",
      source: readFileSync(join(ui, "index.ts"), "utf8"),
    };
    expect(
      loneExports([...product, entry], docs).map(
        ({ file, name, reader }) => `${file}: ${name} → ${reader ?? "nothing reads it"}`,
      ),
    ).toEqual([]);
  });

  test("a look with one reader or none is reported; a shared, documented or behaviour export is not", () => {
    const look = {
      file: "packages/ui/lib/chip-look.ts",
      source: [
        "export const chipFill = 1;",
        "export const chipEdge = 2;",
        "export const chipBase = 3;",
        "export const chipSize = chipBase;",
        "export const chipDocs = 4;",
        "/** Beside chipLeft. */",
        "export const chipLeft = 5;",
      ].join("\n"),
    };
    const files = [
      look,
      { file: "packages/ui/lib/state.ts", source: "export const one = 1;" },
      {
        file: "packages/ui/chip.tsx",
        source:
          'import { chipBase, chipEdge, chipFill as fill, chipSize } from "./lib/chip-look";\nimport { one } from "./lib/state";',
      },
      {
        file: "packages/ui/tag.tsx",
        source: 'import { chipEdge, chipSize } from "./lib/chip-look";',
      },
    ];
    expect(loneExports(files, "Use `chipDocs`.")).toEqual([
      { file: look.file, name: "chipFill", reader: "packages/ui/chip.tsx" },
      { file: look.file, name: "chipLeft", reader: null },
    ]);
  });

  test("reads a declared value, not a type, a re-export or a props type", () => {
    expect(
      valueExports(
        [
          "export function buttonGlyph(props: ButtonGlyphProps): string {",
          "export const TAB_ICON_ROOM = 20;",
          "export type ButtonGlyphProps = { size: string };",
          'export { Button, buttonLabel } from "./lib/button";',
          "export async function open(items: string[]) {",
        ].join("\n"),
      ),
    ).toEqual(["buttonGlyph", "TAB_ICON_ROOM", "open"]);
  });
});

describe("the layers", () => {
  const sourceFiles = (dir: string): string[] => {
    const found: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (/^(node_modules|dist|\.nsh|\.astro)$/.test(entry.name)) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "tests") found.push(...sourceFiles(path));
      } else if (/\.tsx?$/.test(entry.name) && !/\.(?:test|spec)\.tsx?$/.test(entry.name)) {
        found.push(path);
      }
    }
    return found;
  };

  const specifiers = (source: string): string[] =>
    [
      ...source.matchAll(
        /\bfrom\s+["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)|\bimport\s+["']([^"']+)["']/g,
      ),
    ].flatMap((match) => match.slice(1).filter((spec): spec is string => Boolean(spec)));

  const target = (file: string, spec: string): string | null => {
    if (spec.startsWith(".")) {
      return relative(root, resolve(join(root, dirname(file)), spec))
        .split(sep)
        .join("/");
    }
    if (spec === "@/lib/ui/theme" || spec.startsWith("@/lib/ui/theme/")) return null;
    if (spec === "@/components/ui" || spec.startsWith("@/components/ui/")) return "packages/ui";
    if (spec === "@/lib/ui" || spec.startsWith("@/lib/ui/")) return "packages/ui";
    if (spec.startsWith("@/")) return spec.slice(2);
    if (spec === "@shadcn-nsh/ui" || spec.startsWith("@shadcn-nsh/ui/")) return "packages/ui";
    if (spec === "shadcn-nsh/ui" || spec.startsWith("shadcn-nsh/ui/")) return "packages/ui";
    return null;
  };

  const violations = (files: { file: string; source: string }[]): string[] =>
    files.flatMap(({ file, source }) =>
      specifiers(source).flatMap((spec) => {
        const resolved = target(file, spec);
        return resolved && /^(?:packages\/ui|apps|scripts)(?:\/|$)/.test(resolved)
          ? [`${file}: ${spec}`]
          : [];
      }),
    );

  const reaching = (dir: string): string[] =>
    violations(
      sourceFiles(join(root, dir)).map((path) => ({
        file: relative(root, path).split(sep).join("/"),
        source: readFileSync(path, "utf8"),
      })),
    );

  test("theme and CLI reach the library, never an app, a script or the UI package", () => {
    expect([...reaching("packages/theme"), ...reaching("packages/cli")]).toEqual([]);
  });

  test("an upward import is reported", () => {
    expect(
      violations([
        {
          file: "packages/theme/runtime/colors.ts",
          source: [
            'import { Button } from "../../ui/button";',
            'import x from "@/scripts/x";',
            'import { Button as Installed } from "@/components/ui/button";',
            'import { Icon } from "@/lib/ui/icons";',
            'import { colors } from "@/lib/ui/theme";',
          ].join("\n"),
        },
      ]),
    ).toEqual([
      "packages/theme/runtime/colors.ts: ../../ui/button",
      "packages/theme/runtime/colors.ts: @/scripts/x",
      "packages/theme/runtime/colors.ts: @/components/ui/button",
      "packages/theme/runtime/colors.ts: @/lib/ui/icons",
    ]);
  });
});

describe("the apps", () => {
  /** Source files under an app, build output and installed packages aside. */
  const sources = (dir: string): string[] => {
    const found: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (/^(node_modules|dist|public|\.nsh|\.astro)$/.test(entry.name)) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) found.push(...sources(path));
      else if (/\.tsx?$/.test(entry.name)) found.push(path);
    }
    return found;
  };

  test("an app reaches the library through its public parts, never an internal lib module", () => {
    // `rows` is a public `registry:lib` primitive: apps lay out their own lists with it.
    const publicLib = /(?:^|\/)packages\/ui\/lib\/rows$/;
    const apps = ["apps/website/demos", "apps/showcase", "apps/gallery"].map((dir) =>
      join(root, dir),
    );
    const reaching = apps.flatMap(sources).flatMap((path) => {
      const file = relative(root, path).split(sep).join("/");
      // Gallery tests exercise `SurfaceFrame` itself (nesting, a stable outer node); the app's
      // client code still reaches it only through the public components.
      const surfaceFrameTest = file.startsWith("apps/gallery/tests/");
      const surfaceFrame = /(?:^|\/)packages\/ui\/lib\/surface-look$/;
      return [...readFileSync(path, "utf8").matchAll(/from\s+["']([^"']*\bui\/lib\/[^"']*)["']/g)]
        .map((match) => match[1])
        .filter((spec) => !publicLib.test(spec) && !(surfaceFrameTest && surfaceFrame.test(spec)))
        .map((spec) => `${file}: ${spec}`);
    });
    expect(reaching).toEqual([]);
  });

  test("an internal lib import is caught under the source path and the install path of a public module is not", () => {
    const publicLib = /(?:^|\/)packages\/ui\/lib\/rows$/;
    const hit = (spec: string) =>
      [...`import { x } from "${spec}";`.matchAll(/from\s+["']([^"']*\bui\/lib\/[^"']*)["']/g)]
        .map((match) => match[1])
        .filter((found) => !publicLib.test(found));
    expect(hit("packages/ui/lib/icons")).toEqual(["packages/ui/lib/icons"]);
    expect(hit("@/packages/ui/lib/icons")).toEqual(["@/packages/ui/lib/icons"]);
    expect(hit("@shadcn-nsh/ui/lib/icons")).toEqual(["@shadcn-nsh/ui/lib/icons"]);
    expect(hit("@/lib/ui/icons")).toEqual([]);
    expect(hit("packages/ui/lib/rows")).toEqual([]);
  });
});
