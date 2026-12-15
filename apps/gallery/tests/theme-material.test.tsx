import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

type Line = {
  material: string | null;
  background: string | null;
  filter: string | null;
  glass: string | null;
  props: Record<string, unknown>;
};

const find = (app: App, prefix: string) =>
  app
    .texts()
    .find((text) => text.startsWith(prefix))!
    .slice(prefix.length);

const role = (app: App, name: string) => JSON.parse(find(app, `${name}=`)) as Line;

const launch = (options: { colorScheme?: "light" | "dark"; reducedMotion?: boolean } = {}) =>
  // Tall enough for every line the fixture prints to be on screen.
  open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 1200,
    height: 3000,
    ...options,
  });

test("themes draw only CSS backdrop filters and platform materials, never a shader", async () => {
  const app = await launch();
  expect(role(app, "overlay").material).toBe(null);

  // Apple's roles wear the system presets; on macOS 26+ the system draws regular Liquid Glass.
  await app.press("text:Apple");
  expect(role(app, "glass")).toMatchObject({
    material: "system",
    glass: "regular",
  });
  expect(role(app, "overlay").material).toBe("system");
  expect(role(app, "overlay").filter).toContain("blur(");
  expect(role(app, "chrome").material).toBe("system");
  expect(find(app, "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  // WinUI 3 wears the system presets with Windows backdrop opted out.
  await app.press("text:WinUI");
  expect(role(app, "glass").material).toBe("system");
  expect(role(app, "overlay").props).toEqual({});
  expect(find(app, "sw=")).toBe("fade:none");

  // Material 3 wears the system presets at Android elevation with no blur anywhere.
  await app.press("text:Material");
  expect(role(app, "glass")).toMatchObject({ material: "system", filter: null });
  expect(role(app, "overlay").props).toEqual({ android: { elevation: 3 } });
  expect(find(app, "sw=")).toBe("radial-wipe:shader");
  expect(app.texts()).toContain("live");
});

test("system presets keep their CSS blur fallback without reading the backdrop", async () => {
  const app = await launch();
  await app.press("text:Apple");
  for (const name of ["overlay", "modal", "hint"]) {
    const line = role(app, name);
    expect(line.material).toBe("system");
    expect(line.filter?.includes("blur(")).toBe(true);
  }
});
