import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

type Line = {
  glass: string | null;
  mode: "native" | "css" | "opaque";
  background: string | null;
  filter: string | null;
  effect: string | null;
  props: Record<string, unknown>;
};

const find = (app: App, prefix: string) =>
  app
    .texts()
    .find((text) => text.startsWith(prefix))!
    .slice(prefix.length);

const role = (app: App, name: string) => JSON.parse(find(app, `${name}=`)) as Line;

const launch = (
  options: {
    colorScheme?: "light" | "dark";
    platform?: "macos" | "web";
  } = {},
) =>
  // Tall enough for every line the fixture prints to be on screen.
  open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 1200,
    height: 3000,
    ...options,
  });

test("themes paint glass on the platform's terms and never a shader", async () => {
  const app = await launch();
  expect(role(app, "overlay")).toMatchObject({ glass: null, mode: "opaque", filter: null });
  expect(role(app, "glass").effect).toBe("regular");

  // Apple's glass roles reach macOS as native backdrop materials; `glass` on macOS 26+ is Liquid Glass.
  await app.press("text:Apple");
  expect(role(app, "glass")).toMatchObject({
    glass: "regular",
    mode: "native",
    effect: "regular",
  });
  expect(role(app, "overlay")).toMatchObject({
    glass: "regular",
    mode: "native",
    filter: null,
    props: { macos: { backdrop: { material: "popover", blending: "withinWindow" } } },
  });
  expect(role(app, "chrome").props).toEqual({
    macos: { backdrop: { material: "sidebar", blending: "withinWindow" } },
  });
  expect(role(app, "raised")).toMatchObject({ glass: null, mode: "opaque" });
  expect(find(app, "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  // WinUI 3 also draws glass on macOS, while its opaque roles stay flat.
  await app.press("text:WinUI");
  expect(role(app, "glass")).toMatchObject({ glass: "regular", mode: "native" });
  expect(role(app, "overlay").props).toEqual({
    macos: { backdrop: { material: "popover", blending: "withinWindow" } },
  });
  expect(find(app, "sw=")).toBe("fade:none");

  // Material 3 keeps opaque surfaces; its elevation rides in the Android platform props.
  await app.press("text:Material");
  expect(role(app, "glass")).toMatchObject({ glass: null, mode: "opaque", filter: null });
  expect(role(app, "overlay").props).toEqual({ android: { elevation: 3 } });
  expect(find(app, "sw=")).toBe("radial-wipe:shader");
  expect(app.texts()).toContain("live");
});

test("glass on the web is a CSS blur that blends the role's fill", async () => {
  const app = await launch({ platform: "web" });
  await app.press("text:Apple");
  expect(role(app, "overlay")).toMatchObject({
    glass: "regular",
    mode: "css",
    props: {},
  });
  expect(role(app, "overlay").filter).toContain("blur(");
  expect(role(app, "overlay").effect).toBeNull();
  expect(role(app, "overlay").background).toBeDefined();
  for (const name of ["overlay", "modal", "hint"]) {
    expect(role(app, name).mode).toBe("css");
    expect(role(app, name).filter?.includes("blur(")).toBe(true);
  }

  // Material has no glass: its surfaces are opaque with no blur anywhere.
  await app.press("text:Material");
  expect(role(app, "glass")).toMatchObject({ glass: null, mode: "opaque", filter: null });
  expect(role(app, "overlay").filter).toBeNull();
});
