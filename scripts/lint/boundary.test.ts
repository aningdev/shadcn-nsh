import { describe, expect, test } from "bun:test";
import { lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join, relative } from "node:path";

import { unreadExports, valueExports } from "./exports";

/**
 * `packages/ui` is what users install; the website demos, the showcase and the gallery are apps that
 * use it. Nothing in it is there for one of them: no part named for a test (a part's test id comes
 * from the `testID` the app gives, `<testID>-<part>`), no module only an app reads, and no words of
 * an app's in the library's `locales/ui.yml`. An app reads that file as an installed `i18n` item —
 * a symlink, never a copy — and keeps its own words in a file of its own, under its own prefix.
 */

const root = new URL("../../", import.meta.url).pathname;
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

const camel = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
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
});

describe("an app's locales", () => {
  const dirs = localeDirs(join(root, "apps"));

  test("ui.yml is the library's file, linked rather than copied", () => {
    const copied = dirs
      .map((dir) => join(dir, "ui.yml"))
      .filter((path) => {
        try {
          return !lstatSync(path).isSymbolicLink() || realpathSync(path) !== realpathSync(library);
        } catch {
          return false;
        }
      })
      .map((path) => relative(root, path));
    expect(copied).toEqual([]);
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
    const components = product.filter(({ file }) => /^packages\/ui\/[^/]+$/.test(file));
    expect(
      unreadExports(components, product, docs).map(({ file, name }) => `${file}: ${name}`),
    ).toEqual([]);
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
