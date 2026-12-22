import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { captured, makeFixture, type Fixture } from "../testing/fixture";
import { runAdd } from "./add";
import { DIFF_SKIPPED, runDiff } from "./diff";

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

/** An app with `button` installed. */
async function installed(): Promise<Fixture> {
  const app = fixture();
  await captured(() => runAdd(["button"], { cwd: app.app, registry: app.url }));
  return app;
}

/** Append a comment to the fixture registry's button, the way a later release would. */
function bumpButton(app: Fixture) {
  const file = path.join(app.registry, "button.json");
  const item = JSON.parse(fs.readFileSync(file, "utf8")) as {
    files: { target?: string; content?: string }[];
  };
  const own = item.files.find((entry) => entry.target === "components/ui/button.tsx");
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

let current: Fixture | null = null;

afterEach(() => {
  current?.remove();
  current = null;
});

describe("diff", () => {
  test("reports no differences right after add", async () => {
    current = await installed();
    const out = await captured(() => runDiff([], { cwd: current!.app, registry: current!.url }));

    expect(out.result).toBe(0);
    expect(out.text).toBe("No differences.");
  });

  test("lists the items that differ, and exits 1", async () => {
    current = await installed();
    current.write(
      "components/ui/button.tsx",
      `${current.read("components/ui/button.tsx")}// mine\n`,
    );

    const out = await captured(() => runDiff([], { cwd: current!.app, registry: current!.url }));

    expect(out.result).toBe(1);
    expect(out.text).toContain("button (+0 -1)");
    expect(out.text).toContain("  components/ui/button.tsx changed");
    expect(out.text).toContain("Run shadcn-nsh diff <item> to see the changes.");
    expect(out.text).toContain("Run shadcn-nsh update to bring outdated files up to date.");
  });

  test("prints the changed lines for an item", async () => {
    current = await installed();
    const file = "components/ui/button.tsx";
    current.write(file, `${current.read(file)}// mine\n`);

    const out = await captured(() =>
      runDiff(["button"], { cwd: current!.app, registry: current!.url }),
    );

    expect(out.result).toBe(1);
    expect(out.text).toContain("components/ui/button.tsx (+0 -1)");
    expect(out.text).toContain("- // mine");
  });

  test("compares theme.json by key: a recolored theme is the app's own", async () => {
    current = await installed();
    const theme = JSON.parse(current.read("theme.json")) as {
      cssVars: { light: Record<string, string> };
    };
    theme.cssVars.light.primary = "#123456";
    current.write("theme.json", `${JSON.stringify(theme, null, 2)}\n`);

    const same = await captured(() => runDiff([], { cwd: current!.app, registry: current!.url }));
    expect(same.result).toBe(0);

    delete theme.cssVars.light.primary;
    current.write("theme.json", `${JSON.stringify(theme, null, 2)}\n`);
    const missing = await captured(() =>
      runDiff([], { cwd: current!.app, registry: current!.url }),
    );
    expect(missing.result).toBe(1);
    expect(missing.text).toContain("theme (+");
    expect(missing.text).toContain("  theme.json changed");
  });

  test("compares DESIGN.md by content like any other registry:file", async () => {
    current = await installed();
    current.write("DESIGN.md", `${current.read("DESIGN.md")}// edited\n`);

    const out = await captured(() => runDiff([], { cwd: current!.app, registry: current!.url }));
    expect(out.result).toBe(1);
    expect(out.text).toContain("theme (+");
    expect(out.text).toContain("  DESIGN.md");
  });

  test("asks for init when the app has no nsh-ui.json", async () => {
    current = fixture();
    const out = await captured(() => runDiff([], { cwd: current!.app, registry: current!.url }));

    expect(out.result).toBe(1);
    expect(out.text).toBe("No nsh-ui.json — run init first.");
  });

  test("marks a file the app has not edited as outdated", async () => {
    current = await installed();
    bumpButton(current);

    const out = await captured(() => runDiff([], { cwd: current!.app }));

    expect(out.result).toBe(1);
    expect(out.text).toContain("  components/ui/button.tsx outdated");
    expect(out.text).toContain("Run shadcn-nsh update to bring outdated files up to date.");
  });

  test("marks a file with no install record as changed", async () => {
    current = await installed();
    const config = JSON.parse(current.read("nsh-ui.json")) as { files?: unknown };
    delete config.files;
    current.write("nsh-ui.json", `${JSON.stringify(config, null, 2)}\n`);
    bumpButton(current);

    const out = await captured(() => runDiff([], { cwd: current!.app }));

    expect(out.result).toBe(1);
    expect(out.text).toContain("  components/ui/button.tsx changed");
    expect(out.text).not.toContain("  components/ui/button.tsx outdated");
  });

  test("lists a file the registry moved, through the app's aliases, and leaves it", async () => {
    current = fixture();
    current.write(
      "nsh-ui.json",
      `${JSON.stringify(
        {
          registry: current.url,
          aliases: {
            components: "./src/components",
            ui: "./src/components/ui",
            lib: "./src/lib/ui",
            theme: "./src/lib/ui/theme",
          },
        },
        null,
        2,
      )}\n`,
    );
    current.write("src/lib/ui/surface.tsx", "export const surface = 1;\n");
    current.write("src/lib/ui/material-resolve.ts", "export const gone = 1;\n");
    withMoves(current);

    const out = await captured(() => runDiff([], { cwd: current!.app }));

    expect(out.result).toBe(1);
    expect(out.text).toContain("  src/lib/ui/surface.tsx → src/lib/ui/surface-look.tsx");
    expect(out.text).toContain("  src/lib/ui/material-resolve.ts → deleted");
    expect(out.text).toContain("These files moved. Update your imports, then delete the old file:");
    expect(current.exists("src/lib/ui/surface.tsx")).toBe(true);
    expect(current.exists("src/lib/ui/material-resolve.ts")).toBe(true);
  });
});

describe("diff offline", () => {
  let cacheDir: string;
  let previous: string | undefined;

  /** The fixture's registry over HTTP — only those URLs are cached — and the way to take it down. */
  function serve(app: Fixture) {
    const server = Bun.serve({
      port: 0,
      fetch: (req) => new Response(Bun.file(path.join(app.registry, new URL(req.url).pathname))),
    });
    return { url: `http://localhost:${server.port}/{name}.json`, stop: () => server.stop(true) };
  }

  const useCache = () => {
    previous = process.env.SHADCN_NSH_CACHE_DIR;
    cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-nsh-cache-"));
    process.env.SHADCN_NSH_CACHE_DIR = cacheDir;
  };

  afterEach(() => {
    if (previous === undefined) delete process.env.SHADCN_NSH_CACHE_DIR;
    else process.env.SHADCN_NSH_CACHE_DIR = previous;
    fs.rmSync(cacheDir, { recursive: true, force: true });
  });

  test("compares with what the last add cached, and says so", async () => {
    useCache();
    current = fixture();
    const registry = serve(current);
    await captured(() => runAdd(["button"], { cwd: current!.app, registry: registry.url }));
    await registry.stop();

    current.write(
      "components/ui/button.tsx",
      `${current.read("components/ui/button.tsx")}// mine\n`,
    );
    const offline = await captured(() =>
      runDiff([], { cwd: current!.app, registry: registry.url }),
    );

    expect(offline.result).toBe(1);
    expect(offline.text).toContain("button (+0 -1)");
    expect(offline.errors.join("\n")).toMatch(
      /cannot reach localhost:\d+ — using the registry cached /,
    );
  });

  test("a named item needs only its own copies, not the catalog", async () => {
    useCache();
    current = fixture();
    const registry = serve(current);
    await captured(() => runAdd(["button"], { cwd: current!.app, registry: registry.url }));
    await registry.stop();
    for (const file of fs.readdirSync(cacheDir)) {
      const { url } = JSON.parse(fs.readFileSync(path.join(cacheDir, file), "utf8")) as {
        url: string;
      };
      if (url.endsWith("/index.json")) fs.rmSync(path.join(cacheDir, file));
    }

    const out = await captured(() =>
      runDiff(["button"], { cwd: current!.app, registry: registry.url }),
    );

    expect(out.result).toBe(0);
    expect(out.text).toBe("No differences.");
  });

  test("with nothing cached, skips and exits with its own code", async () => {
    useCache();
    current = await installed();
    const registry = serve(current);
    await registry.stop();

    const out = await captured(() => runDiff([], { cwd: current!.app, registry: registry.url }));

    expect(out.result).toBe(DIFF_SKIPPED);
    expect(out.text).toBe("");
    expect(out.errors.join("\n")).toContain("no cached copy of it. diff skipped.");
  });
});
