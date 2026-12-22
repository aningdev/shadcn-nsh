import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { captured, makeFixture, type Fixture } from "../testing/fixture";
import { runAdd } from "./add";
import { mergeManifest, runCreate, schemeFromDirectory } from "./create";

const repo = path.resolve(import.meta.dir, "../../../..");

/** `template-app` and every item it pulls in, read from the built registry. */
function templateItems(): string[] {
  const seen: string[] = [];
  const walk = (name: string) => {
    if (seen.includes(name)) return;
    seen.push(name);
    const item = JSON.parse(
      fs.readFileSync(path.join(repo, "public/r", `${name}.json`), "utf8"),
    ) as { registryDependencies?: string[] };
    for (const dep of item.registryDependencies ?? []) walk(dep);
  };
  walk("template-app");
  return seen;
}

/** What `nsh init <dir> --template ts` writes, without the editor declarations. */
async function scaffold(dir: string, name: string) {
  fs.mkdirSync(dir, { recursive: true });
  const manifest = { name, id: "com.example.app", version: "1.0.0", build: 1 };
  fs.writeFileSync(path.join(dir, "nsh.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  fs.writeFileSync(path.join(dir, "App.tsx"), 'import { mount } from "nsh";\n');
  fs.writeFileSync(path.join(dir, "App.test.tsx"), 'import { test } from "nsh/test";\n');
  fs.writeFileSync(path.join(dir, ".gitignore"), ".nsh/\ntarget/\n");
}

/** The message `run` fails with ("" when it does not fail). */
async function failure(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (caught) {
    return caught instanceof Error ? caught.message : String(caught);
  }
  return "";
}

let current: Fixture | null = null;

afterEach(() => {
  current?.remove();
  current = null;
});

describe("create", () => {
  test("makes an app from the template, components and themes included", async () => {
    current = makeFixture({ items: templateItems() });
    const dir = path.join(current.root, "my-app");
    const out = await captured(() =>
      runCreate({ dir: "my-app", cwd: current!.root, registry: current!.url, scaffold }),
    );

    expect(out.result).toBe(0);
    const at = (file: string) => path.join(dir, file);
    const read = (file: string) => fs.readFileSync(at(file), "utf8");
    expect(read("App.tsx")).toBe(fs.readFileSync(path.join(repo, "templates/app/App.tsx"), "utf8"));
    expect(fs.existsSync(at("App.test.tsx"))).toBe(false);
    for (const file of [
      "routes/index.ts",
      "tests/app.test.tsx",
      "locales/app.yml",
      "README.md",
      "components/layout/app-shell.tsx",
      "components/ui/nav-stack.tsx",
      "components/ui/select.tsx",
      "lib/ui/theme.ts",
      "themes/apple.ts",
      "themes/native/index.ts",
      "locales/ui.yml",
      "theme.json",
    ]) {
      expect(fs.existsSync(at(file))).toBe(true);
    }
    const config = JSON.parse(read("nsh-ui.json"));
    expect(config.theme).toBe("theme-native");
    // The template's own files are the app's; what it installed is recorded for `update`.
    expect(config.files["App.tsx"]).toBeUndefined();
    expect(config.files["components/ui/select.tsx"]).toBeString();

    const manifest = JSON.parse(read("nsh.json"));
    expect(manifest.name).toBe("my-app");
    expect(manifest.id).toBe("com.example.app");
    expect(manifest.version).toBe("1.0.0");
    expect(manifest.theme).toBe("./theme.json");
    expect(manifest.resolve).toEqual({ alias: { "@": "./" } });
    expect(manifest.window).toEqual({
      title: "my-app",
      titleBar: { style: "hidden", height: 44 },
      backdrop: "sidebar",
    });
    expect(out.lines).toContain("  cd my-app");
  });

  test("names the app with --name", async () => {
    current = makeFixture({ items: templateItems() });
    await captured(() =>
      runCreate({
        dir: "mail",
        cwd: current!.root,
        name: "Mail",
        registry: current!.url,
        scaffold,
      }),
    );
    const manifest = JSON.parse(fs.readFileSync(path.join(current.root, "mail/nsh.json"), "utf8"));
    expect(manifest.name).toBe("Mail");
    expect(manifest.window.title).toBe("Mail");
  });

  test("refuses a directory that holds anything, before making the app", async () => {
    // The fixture's `app` holds an `nsh.json`.
    current = makeFixture({ items: templateItems() });
    let scaffolded = false;
    expect(
      await failure(() =>
        runCreate({
          dir: "app",
          cwd: current!.root,
          registry: current!.url,
          scaffold: async () => {
            scaffolded = true;
          },
        }),
      ),
    ).toContain("is not empty");
    expect(scaffolded).toBe(false);
  });

  test("refuses an unknown template and lists the ones the registry has", async () => {
    current = makeFixture({ items: ["button"] });
    expect(
      await failure(() =>
        runCreate({
          dir: "a",
          cwd: current!.root,
          registry: current!.url,
          template: "mail",
          scaffold,
        }),
      ),
    ).toBe('Unknown template "mail". Available: none.');
    expect(fs.existsSync(path.join(current.root, "a"))).toBe(false);
  });

  test("refuses an item the index calls a template when the item is not one", async () => {
    current = makeFixture({ items: ["button"] });
    fs.writeFileSync(
      path.join(current.registry, "template-button.json"),
      fs
        .readFileSync(path.join(current.registry, "button.json"), "utf8")
        .replace('"name": "button"', '"name": "template-button"'),
    );
    const indexPath = path.join(current.registry, "index.json");
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as { items: unknown[] };
    index.items.push({
      name: "template-button",
      type: "registry:template",
      description: "Not really.",
      files: [{ path: "button.tsx", type: "registry:ui", target: "components/ui/button.tsx" }],
    });
    fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);
    expect(
      await failure(() =>
        runCreate({
          dir: "a",
          cwd: current!.root,
          registry: current!.url,
          template: "button",
          scaffold,
        }),
      ),
    ).toContain("is a registry:ui item, not a template");
    expect(fs.existsSync(path.join(current.root, "a"))).toBe(false);
  });

  test("uses the template the prompt returns, and app when it is not asked", async () => {
    current = makeFixture({ items: templateItems() });
    const plain = "export const plain = true;\n";
    fs.writeFileSync(
      path.join(current.registry, "template-plain.json"),
      `${JSON.stringify(
        {
          name: "template-plain",
          type: "registry:template",
          description: "A blank page.",
          files: [{ path: "App.tsx", type: "registry:file", target: "App.tsx", content: plain }],
        },
        null,
        2,
      )}\n`,
    );
    const indexPath = path.join(current.registry, "index.json");
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8")) as {
      items: Record<string, unknown>[];
    };
    index.items.push({
      name: "template-plain",
      type: "registry:template",
      description: "A blank page.",
      files: [{ path: "App.tsx", type: "registry:file", target: "App.tsx" }],
    });
    fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);

    let offered: string[] = [];
    await captured(() =>
      runCreate({
        dir: "picked",
        cwd: current!.root,
        registry: current!.url,
        scaffold,
        choose: async (choices) => {
          offered = choices.map((choice) => choice.name);
          return "plain";
        },
      }),
    );
    expect(offered).toEqual(["app", "plain"]);
    expect(fs.readFileSync(path.join(current.root, "picked/App.tsx"), "utf8")).toBe(plain);

    await captured(() =>
      runCreate({ dir: "defaulted", cwd: current!.root, registry: current!.url, scaffold }),
    );
    expect(fs.readFileSync(path.join(current.root, "defaulted/App.tsx"), "utf8")).toBe(
      fs.readFileSync(path.join(repo, "templates/app/App.tsx"), "utf8"),
    );
  });

  test("add refuses a template and points at create", async () => {
    current = makeFixture({ items: templateItems(), installed: true });
    expect(
      await failure(() =>
        captured(() => runAdd(["template-app"], { cwd: current!.app, registry: current!.url })),
      ),
    ).toContain("shadcn-nsh create <dir> --template app");
    expect(current.exists("App.tsx")).toBe(false);
  });
});

describe("mergeManifest", () => {
  const app = `{\n  "name": "Mail",\n  "id": "dev.mail",\n  "theme": "./theme.json"\n}\n`;

  test("takes the template's settings, keeps who the app is, titles the window after it", () => {
    const template = JSON.stringify({
      name: "My App",
      id: "dev.example.my-app",
      version: "0.1.0",
      appearance: "system",
      window: { title: "My App", titleBar: { style: "hidden" } },
      theme: "./other.json",
      resolve: { alias: { "@": "./src" } },
    });
    expect(JSON.parse(mergeManifest(app, template, "Mail"))).toEqual({
      name: "Mail",
      id: "dev.mail",
      theme: "./theme.json",
      appearance: "system",
      window: { title: "Mail", titleBar: { style: "hidden" } },
    });
  });

  test("leaves the app's file as it was when the template adds nothing", () => {
    expect(mergeManifest(app, `{"name": "x", "id": "y"}`, "Mail")).toBe(app);
  });

  test("does not copy dependencies or release settings", () => {
    const template = JSON.stringify({
      name: "My App",
      dependencies: { "nsh-system-controls": "^0.3" },
      updater: { github: "acme/app" },
      store: { ios: {} },
      extensions: { api: "1" },
      minRuntime: "0.4.0",
      appearance: "system",
    });
    const merged = JSON.parse(
      mergeManifest(
        `{\n  "name": "Mail",\n  "dependencies": { "kept": "1" }\n}\n`,
        template,
        "Mail",
      ),
    );
    expect(merged.dependencies).toEqual({ kept: "1" });
    expect(merged.updater).toBeUndefined();
    expect(merged.store).toBeUndefined();
    expect(merged.extensions).toBeUndefined();
    expect(merged.minRuntime).toBeUndefined();
    expect(merged.appearance).toBe("system");
  });

  test("gives the app a scheme from its directory, and rewrites the template's", () => {
    const template = JSON.stringify({
      schemes: ["shadcn-nsh"],
      capabilities: { openUrl: { schemes: ["https", "shadcn-nsh"] }, clipboard: true },
    });
    const merged = JSON.parse(
      mergeManifest(`{\n  "name": "Notes"\n}\n`, template, "Notes", "My Notes"),
    );
    expect(merged.schemes).toEqual(["my-notes"]);
    expect(merged.capabilities.openUrl.schemes).toEqual(["https", "my-notes"]);
    expect(merged.capabilities.clipboard).toBe(true);
    expect(schemeFromDirectory("2do")).toBe("a2do");
    expect(schemeFromDirectory("---")).toBe("app");
  });
});
