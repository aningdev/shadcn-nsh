import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { captured, makeFixture, type Fixture } from "../testing/fixture";
import { DEFAULT_REGISTRY } from "../types";
import { contentHash } from "../utils/installed";
import { runAdd } from "./add";
import { runUpdate } from "./update";

const fixture = (): Fixture =>
  makeFixture({
    items: [
      "theme",
      "sizes",
      "surface-look",
      "feedback",
      "motion",
      "press-stretch",
      "spinner",
      "utils",
      "look",
      "measure",
      "icons",
      "outline-look",
      "button",
    ],
    installed: true,
  });

const BUTTON = "components/ui/button.tsx";

let current: Fixture | null = null;

afterEach(() => {
  current?.remove();
  current = null;
});

/** An app with `button` installed, and the install record `add` wrote. */
async function installed(): Promise<Fixture> {
  const app = fixture();
  await captured(() => runAdd(["button"], { cwd: app.app, registry: app.url }));
  return app;
}

type RegistryItemFile = { target?: string; content?: string; registryDependencies?: string[] };

/** Append a comment to the fixture registry's button, the way a later release would. */
function bumpButton(app: Fixture) {
  const file = path.join(app.registry, "button.json");
  const item = JSON.parse(fs.readFileSync(file, "utf8")) as { files: RegistryItemFile[] };
  const own = item.files.find((entry) => entry.target === BUTTON);
  if (own?.content == null) throw new Error("fixture button has no content");
  own.content = `${own.content}\n// registry-changed\n`;
  fs.writeFileSync(file, `${JSON.stringify(item, null, 2)}\n`);
}

/** The moves since v0.27.0, on the fixture catalog. `surface-look` is already a target. */
function withMoves(app: Fixture) {
  const file = path.join(app.registry, "index.json");
  const index = JSON.parse(fs.readFileSync(file, "utf8")) as {
    moved?: { from: string; to?: string }[];
  };
  index.moved = [
    { from: "lib/ui/material-resolve.ts" },
    { from: "lib/ui/surface.tsx", to: "lib/ui/surface-look.tsx" },
  ];
  fs.writeFileSync(file, `${JSON.stringify(index, null, 2)}\n`);
}

function configOf(app: Fixture): {
  registry: string;
  files?: Record<string, string>;
  note?: string;
  theme?: string;
} {
  return JSON.parse(app.read("nsh-ui.json"));
}

/** Serve this fixture's registry for any fetch of the public GitHub registry. */
function stubPublic(app: Fixture): () => void {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!url.includes("raw.githubusercontent.com/aningdev/shadcn-nsh/"))
      return original(input, init);
    const name = new URL(url).pathname.split("/").pop() ?? "";
    const file = path.join(app.registry, name);
    if (!fs.existsSync(file)) return new Response("missing", { status: 404 });
    return new Response(fs.readFileSync(file), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

const publicRegistry = (ref: string) =>
  `https://raw.githubusercontent.com/aningdev/shadcn-nsh/${ref}/public/r/{name}.json`;

describe("update", () => {
  test("records what add wrote, and replaces a file the app has not edited", async () => {
    current = await installed();
    const files = configOf(current).files ?? {};
    expect(files[BUTTON]).toBe(contentHash(current.read(BUTTON)));
    expect(files["theme.json"]).toBeUndefined();
    expect(files["DESIGN.md"]).toMatch(/^[0-9a-f]{16}$/);
    expect(Object.keys(files)).toEqual([...Object.keys(files)].sort());

    bumpButton(current);
    const out = await captured(() => runUpdate([], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(out.text).toContain(`update ${BUTTON}`);
    expect(current.read(BUTTON)).toContain("// registry-changed");
    expect(configOf(current).files?.[BUTTON]).toBe(contentHash(current.read(BUTTON)));
    expect(configOf(current).registry).toBe(current.url);
  });

  test("keeps a file the app edited, and says how to replace it", async () => {
    current = await installed();
    const edited = `${current.read(BUTTON)}// mine\n`;
    current.write(BUTTON, edited);
    const recorded = configOf(current).files?.[BUTTON];
    bumpButton(current);

    const out = await captured(() => runUpdate(["button"], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(out.text).toContain(`kept ${BUTTON}`);
    expect(out.text).toContain("Kept (you edited these):");
    expect(out.text).toContain("Run shadcn-nsh diff <item>");
    expect(out.text).toContain("shadcn-nsh update --overwrite");
    expect(current.read(BUTTON)).toBe(edited);
    expect(configOf(current).files?.[BUTTON]).toBe(recorded);
  });

  test("--overwrite replaces the component and leaves the app's colors", async () => {
    current = await installed();
    const theme = JSON.parse(current.read("theme.json")) as {
      cssVars: { light: Record<string, string> };
    };
    theme.cssVars.light.primary = "#123456";
    current.write("theme.json", `${JSON.stringify(theme, null, 2)}\n`);
    current.write(BUTTON, `${current.read(BUTTON)}// mine\n`);
    bumpButton(current);

    const out = await captured(() => runUpdate([], { cwd: current!.app, overwrite: true }));

    expect(out.result).toBe(0);
    expect(out.lines.some((line) => line.startsWith(`update ${BUTTON}`))).toBe(true);
    expect(out.text).toContain("kept theme.json (the app's colors stay)");
    expect(out.text).not.toContain("theme.json —");
    expect(current.read(BUTTON)).toContain("// registry-changed");
    expect(current.read(BUTTON)).not.toContain("// mine");
    const kept = JSON.parse(current.read("theme.json")) as {
      cssVars: { light: Record<string, string> };
    };
    expect(kept.cssVars.light.primary).toBe("#123456");
  });

  test("--dry-run prints the update and writes nothing", async () => {
    current = await installed();
    bumpButton(current);
    const config = current.read("nsh-ui.json");
    const button = current.read(BUTTON);

    const out = await captured(() => runUpdate([], { cwd: current!.app, dryRun: true }));

    expect(out.result).toBe(0);
    expect(out.text).toContain(`would update ${BUTTON}`);
    expect(current.read("nsh-ui.json")).toBe(config);
    expect(current.read(BUTTON)).toBe(button);
  });

  test("an app with no record keeps every difference", async () => {
    current = await installed();
    const config = configOf(current);
    delete config.files;
    current.write("nsh-ui.json", `${JSON.stringify(config, null, 2)}\n`);
    const button = current.read(BUTTON);
    bumpButton(current);

    const out = await captured(() => runUpdate(["button"], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(out.text).toContain(`kept ${BUTTON}`);
    expect(current.read(BUTTON)).toBe(button);
    expect(configOf(current).files?.[BUTTON]).toBeUndefined();
  });

  test("installs a dependency the item gained", async () => {
    current = await installed();
    fs.writeFileSync(
      path.join(current.registry, "marker.json"),
      `${JSON.stringify(
        {
          name: "marker",
          type: "registry:lib",
          title: "Marker",
          files: [
            {
              path: "marker.ts",
              type: "registry:lib",
              target: "lib/ui/marker.ts",
              content: "export const marker = 1;\n",
            },
          ],
        },
        null,
        2,
      )}\n`,
    );
    const button = JSON.parse(
      fs.readFileSync(path.join(current.registry, "button.json"), "utf8"),
    ) as {
      registryDependencies: string[];
    };
    button.registryDependencies.push("marker");
    fs.writeFileSync(
      path.join(current.registry, "button.json"),
      `${JSON.stringify(button, null, 2)}\n`,
    );

    const out = await captured(() => runUpdate(["button"], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(out.text).toContain("write lib/ui/marker.ts");
    expect(out.text).toContain("added 1");
    expect(current.read("lib/ui/marker.ts")).toBe("export const marker = 1;\n");
    expect(configOf(current).files?.["lib/ui/marker.ts"]).toBe(
      contentHash("export const marker = 1;\n"),
    );
  });

  test("installs and updates where the app's aliases say", async () => {
    current = fixture();
    current.write(
      "nsh-ui.json",
      `${JSON.stringify(
        {
          registry: current.url,
          theme: "theme",
          aliases: {
            ui: "./src/components/ui",
            lib: "./src/lib/ui",
            theme: "./src/lib/ui/theme",
          },
          note: "keep",
        },
        null,
        2,
      )}\n`,
    );
    await captured(() => runAdd(["button"], { cwd: current!.app }));

    const moved = "src/components/ui/button.tsx";
    expect(current.exists(BUTTON)).toBe(false);
    expect(current.exists("src/lib/ui/theme.ts")).toBe(true);
    expect(current.exists("lib")).toBe(false);
    expect(current.read(moved)).toContain('from "../../lib/ui/theme"');
    expect(configOf(current).files?.[moved]).toBe(contentHash(current.read(moved)));
    expect(configOf(current).note).toBe("keep");

    bumpButton(current);
    const out = await captured(() => runUpdate(["button"], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(current.read(moved)).toContain("// registry-changed");
    expect(configOf(current).note).toBe("keep");
  });

  test("names a moved file and a dropped record, and does not delete them", async () => {
    current = await installed();
    current.write("lib/ui/surface.tsx", "export const surface = 1;\n");
    current.write("lib/ui/material-resolve.ts", "export const gone = 1;\n");
    current.write("lib/ui/gone.tsx", "export const orphan = 1;\n");
    const config = configOf(current);
    config.files = {
      ...(config.files ?? {}),
      "lib/ui/surface.tsx": "abcdef0123456789",
      "lib/ui/gone.tsx": "0123456789abcdef",
    };
    current.write("nsh-ui.json", `${JSON.stringify(config, null, 2)}\n`);
    withMoves(current);

    const named = await captured(() => runUpdate(["button"], { cwd: current!.app }));
    expect(named.text).not.toContain("These files moved");

    const out = await captured(() => runUpdate([], { cwd: current!.app }));

    expect(out.result).toBe(0);
    expect(out.text).toContain("lib/ui/surface.tsx → lib/ui/surface-look.tsx");
    expect(out.text).toContain("lib/ui/material-resolve.ts → deleted");
    const orphans = out.text.split("Recorded, and no longer in the registry:")[1] ?? "";
    expect(orphans).toContain("lib/ui/gone.tsx");
    expect(orphans).not.toContain("surface.tsx");
    expect(current.exists("lib/ui/surface.tsx")).toBe(true);
    expect(current.exists("lib/ui/material-resolve.ts")).toBe(true);
    expect(current.exists("lib/ui/gone.tsx")).toBe(true);
  });

  test("installs into a monorepo's packages/ui", async () => {
    current = fixture();
    const pkg = JSON.parse(current.read("package.json")) as {
      dependencies: Record<string, string>;
    };
    const ui = path.join(current.root, "packages", "ui");
    fs.mkdirSync(ui, { recursive: true });
    // projectOf stops at the first package.json it finds, which is packages/ui.
    fs.writeFileSync(
      path.join(ui, "package.json"),
      `${JSON.stringify({ name: "@workspace/ui", private: true, dependencies: pkg.dependencies }, null, 2)}\n`,
    );
    fs.writeFileSync(
      path.join(current.root, "package.json"),
      `${JSON.stringify({ name: "workspace", private: true, dependencies: pkg.dependencies }, null, 2)}\n`,
    );
    const web = path.join(current.root, "apps", "web");
    fs.mkdirSync(web, { recursive: true });
    fs.writeFileSync(
      path.join(web, "nsh.json"),
      `${JSON.stringify({ name: "web", id: "dev.web", version: "0.0.0", build: 1 }, null, 2)}\n`,
    );

    const added = await captured(() => runAdd(["button"], { cwd: web, registry: current!.url }));
    expect(added.result).toBe(0);

    const button = path.join(ui, BUTTON);
    expect(fs.existsSync(button)).toBe(true);
    const record = JSON.parse(fs.readFileSync(path.join(ui, "nsh-ui.json"), "utf8")) as {
      files: Record<string, string>;
    };
    expect(record.files[BUTTON]).toBe(contentHash(fs.readFileSync(button, "utf8")));

    bumpButton(current);
    const out = await captured(() => runUpdate([], { cwd: web }));
    expect(out.result).toBe(0);
    expect(out.text).toContain(`update ${BUTTON}`);
    expect(fs.readFileSync(button, "utf8")).toContain("// registry-changed");
  });

  test("rewrites a stale public registry to this CLI's, and leaves a chosen URL", async () => {
    current = await installed();
    const restore = stubPublic(current);
    try {
      const config = configOf(current);
      config.registry = publicRegistry("main");
      current.write("nsh-ui.json", `${JSON.stringify(config, null, 2)}\n`);

      const fromMain = await captured(() => runUpdate([], { cwd: current!.app }));
      expect(fromMain.text).toContain("update nsh-ui.json registry");
      expect(configOf(current).registry).toBe(DEFAULT_REGISTRY);

      const again = configOf(current);
      again.registry = publicRegistry("v0.26.0");
      current.write("nsh-ui.json", `${JSON.stringify(again, null, 2)}\n`);
      const fromTag = await captured(() => runUpdate([], { cwd: current!.app }));
      expect(fromTag.text).toContain("update nsh-ui.json registry");
      expect(configOf(current).registry).toBe(DEFAULT_REGISTRY);

      const branch = publicRegistry("feature");
      const stored = configOf(current);
      stored.registry = branch;
      current.write("nsh-ui.json", `${JSON.stringify(stored, null, 2)}\n`);
      const kept = await captured(() => runUpdate([], { cwd: current!.app }));
      expect(kept.text).not.toContain("nsh-ui.json registry");
      expect(configOf(current).registry).toBe(branch);

      const overridden = configOf(current);
      overridden.registry = publicRegistry("main");
      current.write("nsh-ui.json", `${JSON.stringify(overridden, null, 2)}\n`);
      const explicit = await captured(() =>
        runUpdate(["button"], { cwd: current!.app, registry: current!.url }),
      );
      expect(explicit.text).not.toContain("nsh-ui.json registry");
      expect(configOf(current).registry).toBe(current!.url);
    } finally {
      restore();
    }
  });

  test("a dry run does not rewrite a stale public registry", async () => {
    current = fixture();
    const before = `${JSON.stringify({ registry: publicRegistry("main"), note: "keep" }, null, 2)}\n`;
    current.write("nsh-ui.json", before);
    const restore = stubPublic(current);
    try {
      const out = await captured(() => runUpdate([], { cwd: current!.app, dryRun: true }));
      expect(out.result).toBe(0);
      expect(out.text).toContain("Nothing installed.");
      expect(out.text).toContain("would update nsh-ui.json registry");
      expect(current.read("nsh-ui.json")).toBe(before);
    } finally {
      restore();
    }
  });

  test("rewrites a stale public registry when nothing is installed, and adds no default keys", async () => {
    current = fixture();
    current.write(
      "nsh-ui.json",
      `${JSON.stringify({ registry: publicRegistry("v0.26.0"), note: "keep" }, null, 2)}\n`,
    );
    const restore = stubPublic(current);
    try {
      const out = await captured(() => runUpdate([], { cwd: current!.app }));
      expect(out.result).toBe(0);
      expect(out.text).toContain("Nothing installed.");
      expect(out.text).toContain("update nsh-ui.json registry");
      expect(configOf(current)).toEqual({ registry: DEFAULT_REGISTRY, note: "keep" });
    } finally {
      restore();
    }
  });

  test("refuses a template, a missing item, and an app with no config", async () => {
    current = fixture();
    const indexPath = path.join(current.registry, "index.json");
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as { items: unknown[] };
    index.items.push({
      name: "template-app",
      type: "registry:template",
      files: [{ path: "templates/app/App.tsx", type: "registry:file", target: "App.tsx" }],
    });
    fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);
    current.write("App.tsx", "export {}\n");
    current.write("nsh-ui.json", `${JSON.stringify({ registry: current.url }, null, 2)}\n`);

    let templateError: unknown;
    try {
      await runUpdate(["template-app"], { cwd: current.app });
    } catch (caught) {
      templateError = caught;
    }
    expect(String(templateError)).toContain("shadcn-nsh create <dir> --template app");
    const empty = await captured(() => runUpdate([], { cwd: current!.app }));
    expect(empty.result).toBe(0);
    expect(empty.text).toContain("Nothing installed.");

    let missing: unknown;
    try {
      await runUpdate(["surface-look"], { cwd: current.app });
    } catch (caught) {
      missing = caught;
    }
    expect(String(missing)).toContain(
      "surface-look is not installed — run shadcn-nsh add surface-look.",
    );

    current.remove();
    current = fixture();
    let noConfig: unknown;
    try {
      await runUpdate([], { cwd: current.app });
    } catch (caught) {
      noConfig = caught;
    }
    expect(String(noConfig)).toContain("No nsh-ui.json — run init first.");
  });
});
