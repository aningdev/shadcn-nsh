import { afterEach, describe, expect, test } from "bun:test";

import { captured, makeFixture, type Fixture } from "../testing/fixture";
import { runList } from "./list";

const fixture = (files?: Record<string, string>): Fixture =>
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
    files,
  });

let current: Fixture | null = null;

afterEach(() => {
  current?.remove();
  current = null;
});

describe("list", () => {
  test("groups components and themes, and leaves internal libraries out", async () => {
    current = fixture();
    const out = await captured(() => runList({ cwd: current!.app, registry: current!.url }));

    expect(out.result).toBe(0);
    expect(out.lines[0]).toBe("Components");
    expect(out.text).toContain("Themes");
    expect(out.text).toContain("A button, an icon button");
    expect(out.text).not.toContain("motion");
    expect(out.text).not.toContain("registry:lib");
    expect(out.text).toContain("3 items, 0 installed");
    expect(out.lines.some((line) => line.startsWith("✓"))).toBe(false);
  });

  test("--type lib lists the libraries, and marks one the app has a file of", async () => {
    current = fixture({ "lib/ui/motion.tsx": "// the app's motion\n" });
    const out = await captured(() =>
      runList({ cwd: current!.app, registry: current!.url, type: "lib" }),
    );

    expect(out.lines[0]).toBe("Libraries");
    const motion = out.lines.find((line) => line.includes("motion"));
    expect(motion?.startsWith("✓ motion")).toBe(true);
    expect(out.text).toContain("10 items, 1 installed");
    expect(out.text).not.toContain("button");
  });

  test("an unknown --type names the kinds", async () => {
    current = fixture();
    let caught: unknown;
    try {
      await runList({ cwd: current.app, registry: current.url, type: "file" });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe(
      'Unknown type "file". Choose one of: ui, lib, theme, template.',
    );
  });

  test("--json carries the same rows", async () => {
    current = fixture({ "components/ui/button.tsx": "// the app's button\n" });
    const out = await captured(() =>
      runList({ cwd: current!.app, registry: current!.url, json: true }),
    );
    const catalog = JSON.parse(out.text) as {
      items: { name: string; type: string; installed: boolean }[];
    };

    expect(catalog.items.map((item) => item.name)).toEqual([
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
    ]);
    expect(catalog.items.find((item) => item.name === "button")?.installed).toBe(true);
    expect(catalog.items.find((item) => item.name === "spinner")?.installed).toBe(false);
  });

  test("marks an extra runtime theme without mismarking uninstalled themes", async () => {
    current = makeFixture({
      items: ["theme", "theme-shadcn", "theme-apple"],
      files: {
        "theme.json": "{}\n",
        "themes/shadcn.ts": "// installed runtime theme\n",
      },
    });
    const out = await captured(() =>
      runList({ cwd: current!.app, registry: current!.url, json: true }),
    );
    const catalog = JSON.parse(out.text) as {
      items: { name: string; installed: boolean }[];
    };

    expect(catalog.items.find((item) => item.name === "theme")?.installed).toBe(true);
    expect(catalog.items.find((item) => item.name === "theme-shadcn")?.installed).toBe(true);
    expect(catalog.items.find((item) => item.name === "theme-apple")?.installed).toBe(false);
  });

  test("handles an empty catalog cleanly", async () => {
    current = makeFixture({ items: [] });
    const out = await captured(() => runList({ cwd: current!.app, registry: current!.url }));

    expect(out.result).toBe(0);
    expect(out.text).toBe("0 items, 0 installed");
  });
});
