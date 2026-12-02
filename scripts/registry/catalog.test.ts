import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { parseRegistry } from "../../packages/cli/src/utils/registry-schema";
import {
  addComponent,
  catalog,
  CatalogError,
  checkCatalog,
  checkGalleryCoverage,
  checkNshManifest,
  components,
  isGeneratedCurrent,
  isNshManifestCurrent,
  nshRange,
  renderGenerated,
  renderNshManifest,
  themeIds,
  writeGenerated,
  writeNshManifest,
  type RegistryItem,
} from "./catalog";

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

const ui = (name: string): RegistryItem => ({
  name,
  type: "registry:ui",
  files: [{ path: `packages/ui/${name}.tsx`, type: "registry:ui", target: `ui/${name}.tsx` }],
});

/** A component the manifest never exports: its item installs an `nshm`. */
const system = (name: string): RegistryItem => ({
  ...ui(name),
  nshDependencies: ["nsh-system-controls@^0.2"],
});

const lib = (name: string): RegistryItem => ({
  name,
  type: "registry:lib",
  files: [{ path: `packages/ui/lib/${name}.ts`, type: "registry:lib" }],
});

type Fixture = {
  items: RegistryItem[];
  files?: Record<string, string>;
  index?: string;
};

/** A kebab-case id as the component file exports it (`alert-dialog` → `AlertDialog`). */
const pascal = (id: string): string =>
  id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

/** A repo-shaped directory: the registry, every component's files, and the index export. */
function fixture({ items, files = {}, index }: Fixture): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-catalog-"));
  roots.push(root);
  fs.writeFileSync(
    path.join(root, "registry.json"),
    `${JSON.stringify({ name: "fixture", homepage: "", items }, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(root, "package.json"),
    `${JSON.stringify({ engines: { nsh: "v0.7.2" } })}\n`,
  );

  const defaults: Record<string, string> = {};
  for (const item of items) {
    if (item.type !== "registry:ui") continue;
    defaults[`packages/ui/${item.name}.tsx`] = `export function ${pascal(item.name)}() {}\n`;
    defaults[`apps/website/demos/${item.name}.tsx`] = "// demo\n";
    defaults[`apps/website/content/docs/components/${item.name}.md`] = "## Installation\n";
    defaults[`apps/gallery/tests/${item.name}.fixture.tsx`] =
      `import { ${pascal(item.name)} } from "../../../packages/ui";\n`;
  }
  for (const [rel, text] of Object.entries({ ...defaults, ...files })) {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }

  const exporter =
    index ??
    `${items
      .filter((item) => item.type === "registry:ui")
      .map((item) => `export * from "./${item.name}";`)
      .join("\n")}\n`;
  fs.writeFileSync(path.join(root, "packages/ui/index.ts"), exporter);
  return root;
}

const remove = (root: string, rel: string) => fs.rmSync(path.join(root, rel), { force: true });

describe("catalog", () => {
  test("lists registry:ui items in registry order, with their files", () => {
    const root = fixture({ items: [lib("press"), ui("beta"), ui("alpha")] });
    const set = components(root);

    expect(set.map((component) => component.id)).toEqual(["beta", "alpha"]);
    expect(set[0]!.item.name).toBe("beta");
    expect(set[0]!.uiFile).toBe(path.join(root, "packages/ui/beta.tsx"));
    expect(set[0]!.demo).toBe(path.join(root, "apps/website/demos/beta.tsx"));
    expect(set[0]!.page).toBe(path.join(root, "apps/website/content/docs/components/beta.md"));
  });

  test("exposes the paths the scripts share", () => {
    const root = fixture({ items: [ui("alpha")] });
    const paths = catalog(root).paths;

    expect(paths.registry).toBe(path.join(root, "registry.json"));
    expect(paths.generated).toBe(path.join(root, "apps/website/demos/catalog.generated.ts"));
    expect(paths.index).toBe(path.join(root, "packages/ui/index.ts"));
  });
});

describe("checkCatalog", () => {
  test("a complete component has no problems", () => {
    const root = fixture({ items: [ui("alpha")] });
    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("reports a component no gallery fixture or test imports", () => {
    const root = fixture({ items: [ui("alpha"), ui("beta")] });
    remove(root, "apps/gallery/tests/beta.fixture.tsx");

    expect(checkCatalog(catalog(root))).toContain("beta: no gallery fixture or test imports it");
  });

  test("an exemption needs a reason, and its id must be a component", () => {
    const root = fixture({ items: [ui("alpha")] });
    remove(root, "apps/gallery/tests/alpha.fixture.tsx");
    const cat = catalog(root);

    expect(checkGalleryCoverage(cat, { alpha: "drawn by another library" })).toEqual([]);
    expect(checkGalleryCoverage(cat, { alpha: "  " })).toContain(
      'gallery exempts "alpha" without a reason',
    );
    expect(checkGalleryCoverage(cat, { ghost: "not a component" })).toContain(
      'gallery exempts "ghost", which is not a registry:ui item',
    );
  });

  test("counts a component imported by its own module path", () => {
    const root = fixture({ items: [ui("alpha")] });
    remove(root, "apps/gallery/tests/alpha.fixture.tsx");
    fs.writeFileSync(
      path.join(root, "apps/gallery/tests/smoke.fixture.tsx"),
      'import { pressed } from "../../../packages/ui/alpha";\n',
    );

    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("a namespace import of one module does not cover every component", () => {
    const root = fixture({ items: [ui("alpha"), ui("beta")] });
    remove(root, "apps/gallery/tests/beta.fixture.tsx");
    fs.mkdirSync(path.join(root, "packages/ui/lib"), { recursive: true });
    fs.writeFileSync(path.join(root, "packages/ui/lib/icons.ts"), "export const Icon = 1;\n");
    fs.writeFileSync(
      path.join(root, "apps/gallery/tests/icons.fixture.tsx"),
      'import * as Icons from "../../../packages/ui/lib/icons";\n',
    );

    expect(checkCatalog(catalog(root))).toContain("beta: no gallery fixture or test imports it");
  });

  test("a namespace import of the barrel covers every component", () => {
    const root = fixture({ items: [ui("alpha"), ui("beta")] });
    remove(root, "apps/gallery/tests/beta.fixture.tsx");
    fs.writeFileSync(
      path.join(root, "apps/gallery/tests/smoke.fixture.tsx"),
      'import * as UI from "../../../packages/ui";\n',
    );

    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("a commented-out import is not coverage", () => {
    const root = fixture({ items: [ui("alpha"), ui("beta")] });
    remove(root, "apps/gallery/tests/beta.fixture.tsx");
    fs.writeFileSync(
      path.join(root, "apps/gallery/tests/smoke.fixture.tsx"),
      '// import { Beta } from "../../../packages/ui/beta";\n',
    );

    expect(checkCatalog(catalog(root))).toContain("beta: no gallery fixture or test imports it");
  });

  test("a gallery directory is required", () => {
    const root = fixture({ items: [ui("alpha")] });
    fs.rmSync(path.join(root, "apps/gallery/tests"), { recursive: true, force: true });

    expect(checkCatalog(catalog(root))).toContain("apps/gallery/tests: missing");
  });

  test("reports a missing file, docs page and export", () => {
    const root = fixture({ items: [ui("alpha")], index: 'export * from "./other";\n' });
    remove(root, "apps/website/demos/alpha.tsx");
    remove(root, "apps/website/content/docs/components/alpha.md");
    remove(root, "packages/ui/alpha.tsx");

    const problems = checkCatalog(catalog(root));
    expect(problems).toContain("alpha: no packages/ui/alpha.tsx");
    expect(problems).toContain("alpha: no demo apps/website/demos/alpha.tsx");
    expect(problems).toContain("alpha: no docs page apps/website/content/docs/components/alpha.md");
    expect(problems).toContain('alpha: packages/ui/index.ts does not export "./alpha"');
  });

  test("reports a component whose registry file is not packages/ui/<id>.tsx", () => {
    const root = fixture({
      items: [
        {
          ...ui("alpha"),
          files: [{ path: "packages/ui/other.tsx", type: "registry:ui" }],
        },
      ],
      files: { "packages/ui/other.tsx": "export const value = 1;\n" },
    });

    expect(checkCatalog(catalog(root))).toContain(
      'registry:ui "alpha" points at packages/ui/other.tsx, not packages/ui/alpha.tsx',
    );
  });

  test("accepts a named export and ignores demo / page files that are not components", () => {
    const root = fixture({
      items: [ui("alpha")],
      index: 'export {\n  value,\n  type AlphaProps,\n} from "./alpha";\n',
      files: {
        "apps/website/demos/App.tsx": "",
        "apps/website/demos/kit.tsx": "",
        "apps/website/demos/stage.tsx": "",
        "apps/website/demos/photos.ts": "",
        "apps/website/demos/palettes.ts": "",
        "apps/website/demos/apply-palette.ts": "",
        "apps/website/demos/avatar-data.ts": "",
        "apps/website/demos/editor-sample.ts": "",
        "apps/website/demos/editor-server.ts": "",
        "apps/website/demos/props.test-d.ts": "",
        "apps/website/demos/narrow.test.tsx": "",
        "apps/website/demos/catalog.generated.ts": "",
        "apps/website/content/docs/components/index.astro": "",
      },
    });

    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("accepts a namespace re-export", () => {
    const root = fixture({ items: [ui("alpha")], index: 'export * as alpha from "./alpha";\n' });
    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("reports demos and docs pages for no component", () => {
    const root = fixture({
      items: [ui("alpha")],
      files: {
        "apps/website/demos/orphan.tsx": "",
        "apps/website/content/docs/components/orphan.md": "",
      },
    });

    expect(checkCatalog(catalog(root)).sort()).toEqual([
      "apps/website/content/docs/components/orphan.md: docs page for no component",
      "apps/website/demos/orphan.tsx: demo for no component",
    ]);
  });
});

describe("items that declare an nshm", () => {
  test("are components the catalog requires files for, but not module exports", () => {
    const root = fixture({ items: [ui("alpha"), system("system-switch")] });
    // Its files, demo, page and gallery coverage are all required…
    expect(checkCatalog(catalog(root))).toContain(
      'system-switch: packages/ui/index.ts exports "./system-switch", but its item declares nshDependencies: an app installs it with `shadcn-nsh add`, never by importing it',
    );

    // …and with the index export gone the set is complete.
    fs.writeFileSync(path.join(catalog(root).paths.index), 'export * from "./alpha";\n');
    expect(checkCatalog(catalog(root))).toEqual([]);
  });

  test("are left out of nsh.json, by the field and not a list of ids", () => {
    const root = fixture({ items: [ui("alpha"), system("system-switch")] });
    cliPackage(root);
    const cat = catalog(root);
    const manifest = JSON.parse(renderNshManifest(cat, "0.11.0")) as {
      exports: Record<string, string>;
    };
    expect(manifest.exports["shadcn-nsh/alpha"]).toBe("packages/ui/alpha.tsx");
    expect(manifest.exports["shadcn-nsh/system-switch"]).toBeUndefined();

    writeNshManifest(cat);
    expect(checkNshManifest(cat)).toEqual([]);
  });

  test("gain an export the moment the field goes away", () => {
    const root = fixture({ items: [ui("alpha"), system("system-switch")] });
    cliPackage(root);
    const registryFile = path.join(root, "registry.json");
    const registry = parseRegistry(JSON.parse(fs.readFileSync(registryFile, "utf8")), registryFile);
    delete registry.items[1]!.nshDependencies;
    fs.writeFileSync(registryFile, `${JSON.stringify(registry, null, 2)}\n`);

    const manifest = JSON.parse(renderNshManifest(catalog(root), "0.11.0")) as {
      exports: Record<string, string>;
    };
    expect(manifest.exports["shadcn-nsh/system-switch"]).toBe("packages/ui/system-switch.tsx");
  });
});

describe("addComponent", () => {
  test("appends the item and regenerates the list", () => {
    const root = fixture({ items: [ui("alpha")] });
    addComponent(catalog(root), ui("beta"));

    const cat = catalog(root);
    expect(cat.components.map((component) => component.id)).toEqual(["alpha", "beta"]);
    expect(fs.readFileSync(cat.paths.generated, "utf8")).toContain('"beta"');
    const written = parseRegistry(
      JSON.parse(fs.readFileSync(cat.paths.registry, "utf8")),
      cat.paths.registry,
    );
    expect(written.items.map((item) => item.name)).toEqual(["alpha", "beta"]);
  });

  test("refuses a duplicate id", () => {
    const root = fixture({ items: [ui("alpha")] });
    expect(() => addComponent(catalog(root), ui("alpha"))).toThrow('already lists "alpha"');
  });

  test("refuses an item that is not a component or lacks the item shape", () => {
    const root = fixture({ items: [ui("alpha")] });
    expect(() => addComponent(catalog(root), lib("press"))).toThrow("registry:ui");
    expect(() => addComponent(catalog(root), { ...ui("beta"), files: [] })).toThrow(CatalogError);
  });
});

describe("catalog.generated.ts", () => {
  test("renders registry order and is current once written", () => {
    const root = fixture({ items: [ui("beta"), ui("alpha")] });
    const cat = catalog(root);

    expect(isGeneratedCurrent(cat)).toBe(false);
    expect(renderGenerated(cat)).toContain(
      'export const componentIds = ["beta", "alpha"] as const;',
    );

    writeGenerated(cat);
    expect(isGeneratedCurrent(cat)).toBe(true);
    expect(fs.readFileSync(cat.paths.generated, "utf8")).toContain(
      "// Generated by `bun run catalog`",
    );
  });

  test("is stale when the registry gains a component", () => {
    const root = fixture({ items: [ui("alpha")] });
    writeGenerated(catalog(root));
    expect(isGeneratedCurrent(catalog(root))).toBe(true);

    const registryFile = path.join(root, "registry.json");
    const registry = parseRegistry(JSON.parse(fs.readFileSync(registryFile, "utf8")), registryFile);
    registry.items.push(ui("gamma"));
    fs.writeFileSync(registryFile, `${JSON.stringify(registry, null, 2)}\n`);

    const cat = catalog(root);
    expect(isGeneratedCurrent(cat)).toBe(false);
    expect(renderGenerated(cat)).toContain(
      'export const componentIds = ["alpha", "gamma"] as const;',
    );
  });
});

const cliPackage = (root: string, version = "0.11.0") => {
  fs.mkdirSync(path.join(root, "packages/cli"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "packages/cli/package.json"),
    `${JSON.stringify({ name: "shadcn-nsh", version })}\n`,
  );
};

describe("nsh.json", () => {
  test("a fixture without the CLI package skips the manifest", () => {
    const root = fixture({ items: [ui("alpha")] });
    expect(checkNshManifest(catalog(root))).toEqual([]);
    expect(isNshManifestCurrent(catalog(root))).toBe(true);
  });

  test("reports a missing manifest", () => {
    const root = fixture({ items: [ui("alpha")] });
    cliPackage(root);
    expect(checkNshManifest(catalog(root))).toEqual(["nsh.json: missing (run bun run catalog)"]);
  });

  test("reports a version that disagrees with the CLI package", () => {
    const root = fixture({ items: [ui("alpha")] });
    cliPackage(root, "0.11.0");
    const cat = catalog(root);
    fs.writeFileSync(path.join(root, "nsh.json"), renderNshManifest(cat, "0.10.0"));
    expect(checkNshManifest(cat)).toContain(
      'nsh.json: version "0.10.0" does not match packages/cli/package.json "0.11.0"',
    );
  });

  test("reports a component export that is missing or extra", () => {
    const root = fixture({ items: [ui("alpha"), ui("beta")] });
    cliPackage(root);
    const cat = catalog(root);
    const parsed = JSON.parse(renderNshManifest(cat, "0.11.0")) as {
      exports: Record<string, string>;
    };
    delete parsed.exports["shadcn-nsh/beta"];
    parsed.exports["shadcn-nsh/gamma"] = "packages/ui/gamma.tsx";
    fs.writeFileSync(path.join(root, "nsh.json"), `${JSON.stringify(parsed, null, 2)}\n`);
    expect(checkNshManifest(cat)).toEqual([
      'nsh.json: exports missing "beta"',
      'nsh.json: exports include "gamma", which is not a registry:ui item',
    ]);
  });

  test("is current once written, and stale when a non-component export changes", () => {
    const root = fixture({ items: [ui("beta"), ui("alpha")] });
    cliPackage(root);
    const cat = catalog(root);
    expect(isNshManifestCurrent(cat)).toBe(false);

    writeNshManifest(cat);
    expect(checkNshManifest(cat)).toEqual([]);
    expect(isNshManifestCurrent(cat)).toBe(true);

    const text = fs.readFileSync(path.join(root, "nsh.json"), "utf8");
    const parsed = JSON.parse(text) as { exports: Record<string, string> };
    expect(Object.keys(parsed.exports).slice(0, 3)).toEqual([
      "shadcn-nsh",
      "shadcn-nsh/theme",
      "shadcn-nsh/themes",
    ]);
    expect(parsed.exports["shadcn-nsh/alpha"]).toBe("packages/ui/alpha.tsx");
    expect(parsed.exports["shadcn-nsh/beta"]).toBe("packages/ui/beta.tsx");
    const alphaAt = text.indexOf('"shadcn-nsh/alpha"');
    const betaAt = text.indexOf('"shadcn-nsh/beta"');
    expect(alphaAt).toBeGreaterThan(0);
    expect(alphaAt).toBeLessThan(betaAt);

    delete parsed.exports["shadcn-nsh/theme"];
    fs.writeFileSync(path.join(root, "nsh.json"), `${JSON.stringify(parsed, null, 2)}\n`);
    expect(checkNshManifest(cat)).toEqual([]);
    expect(isNshManifestCurrent(cat)).toBe(false);
  });
});

/** A theme tree: one `index.ts` per directory, and `themes/index.ts` listing `listed`. */
function themeTree(root: string, ids: string[], listed: string[]): void {
  const themes = path.join(root, "packages/theme/themes");
  for (const id of ids) {
    fs.mkdirSync(path.join(themes, id), { recursive: true });
    fs.writeFileSync(path.join(themes, id, "index.ts"), "export const theme = {};\n");
  }
  const bindings = listed
    .map((id) => {
      const variable = pascal(id).replace(/^./, (first) => first.toLowerCase());
      return `import ${variable} from "./${id}";`;
    })
    .join("\n");
  const variables = listed.map((id) => pascal(id).replace(/^./, (first) => first.toLowerCase()));
  fs.writeFileSync(
    path.join(themes, "index.ts"),
    `${bindings}\nexport const ALL_THEMES = [${variables.join(", ")}] as const;\n`,
  );
}

describe("theme exports", () => {
  test("reads the theme directories, in ALL_THEMES order then the rest by name", () => {
    const root = fixture({ items: [ui("alpha")] });
    themeTree(root, ["nsh-gallery", "shadcn", "native", "extra"], ["nsh-gallery", "shadcn"]);

    expect(themeIds(catalog(root).paths.theme)).toEqual([
      "nsh-gallery",
      "shadcn",
      "extra",
      "native",
    ]);
  });

  test("a new theme directory is exported without editing catalog.ts", () => {
    const root = fixture({ items: [ui("alpha")] });
    themeTree(root, ["nsh-gallery"], ["nsh-gallery"]);
    const before = JSON.parse(renderNshManifest(catalog(root), "0.11.0")) as {
      exports: Record<string, string>;
    };
    expect(before.exports["shadcn-nsh/themes/later"]).toBeUndefined();

    themeTree(root, ["nsh-gallery", "later"], ["nsh-gallery"]);
    const after = JSON.parse(renderNshManifest(catalog(root), "0.11.0")) as {
      exports: Record<string, string>;
    };
    expect(after.exports["shadcn-nsh/themes/later"]).toBe("packages/theme/themes/later/index.ts");
  });
});

describe("nsh range", () => {
  test("derives the range from the root engines.nsh", () => {
    const root = fixture({ items: [ui("alpha")] });
    fs.writeFileSync(
      path.join(root, "package.json"),
      `${JSON.stringify({ engines: { nsh: "v0.9.3" } })}\n`,
    );

    expect(nshRange(root)).toBe(">=0.9");
    const manifest = JSON.parse(renderNshManifest(catalog(root), "0.11.0")) as { nsh: string };
    expect(manifest.nsh).toBe(">=0.9");
  });

  test("reports a manifest whose range drifted from engines.nsh", () => {
    const root = fixture({ items: [ui("alpha")] });
    cliPackage(root, "0.11.0");
    fs.writeFileSync(
      path.join(root, "package.json"),
      `${JSON.stringify({ engines: { nsh: "v0.9.3" } })}\n`,
    );
    const cat = catalog(root);
    fs.writeFileSync(path.join(root, "nsh.json"), renderNshManifest(cat, "0.11.0", ">=0.7"));

    expect(checkNshManifest(cat)).toContain(
      'nsh.json: nsh ">=0.7" does not match package.json engines.nsh ">=0.9"',
    );
  });

  test("a root without engines.nsh has no range", () => {
    const root = fixture({ items: [ui("alpha")] });
    fs.writeFileSync(path.join(root, "package.json"), "{}\n");

    expect(nshRange(root)).toBeNull();
    expect(() => renderNshManifest(catalog(root), "0.11.0")).toThrow("engines.nsh");
  });
});
