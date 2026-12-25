import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { findRequired } from "./kit";

type Line = {
  material: string | null;
  mode: "glass" | "native" | "css" | "opaque";
  background: string | null;
  filter: string | null;
  effect: string | null;
  props: Record<string, unknown>;
};

const role = (app: App, name: string) => JSON.parse(findRequired(app, `${name}=`)) as Line;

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

test("themes paint material on the platform's terms and never a shader", async () => {
  const app = await launch();
  expect(role(app, "overlay")).toMatchObject({ material: null, mode: "opaque", filter: null });
  expect(role(app, "dock").effect).toBe("regular");

  // Apple's material roles reach macOS as native backdrop materials; `glass` on macOS 26+ is Liquid Glass.
  await app.press("text:Apple");
  expect(role(app, "dock")).toMatchObject({
    material: "glass-regular",
    mode: "glass",
    effect: "regular",
  });
  expect(role(app, "overlay")).toMatchObject({
    material: "acrylic",
    mode: "native",
    background: null,
    filter: null,
    props: { macos: { backdrop: { material: "popover", blending: "withinWindow" } } },
  });
  expect(role(app, "chrome")).toMatchObject({
    background: null,
    props: { macos: { backdrop: { material: "sidebar", blending: "behindWindow" } } },
  });
  const menuPart = JSON.parse(findRequired(app, "menu-part=")) as {
    props: Record<string, unknown>;
  };
  const popoverPart = JSON.parse(findRequired(app, "popover-part=")) as {
    props: Record<string, unknown>;
  };
  expect(menuPart.props).toEqual({
    macos: { backdrop: { material: "menu", blending: "behindWindow", state: "active" } },
  });
  expect(popoverPart.props).toEqual({
    macos: { backdrop: { material: "popover", blending: "behindWindow", state: "active" } },
  });
  const titlebarPart = JSON.parse(findRequired(app, "titlebar-part=")) as {
    props: Record<string, unknown>;
  };
  expect(titlebarPart.props).toEqual({
    macos: { backdrop: { material: "titlebar", blending: "behindWindow" } },
  });
  const headerPart = JSON.parse(findRequired(app, "header-part=")) as {
    props: Record<string, unknown>;
  };
  expect(headerPart.props).toEqual({
    macos: { backdrop: { material: "headerView", blending: "withinWindow" } },
  });
  const fullscreenPart = JSON.parse(findRequired(app, "fullscreen-part=")) as {
    props: Record<string, unknown>;
  };
  expect(fullscreenPart.props).toEqual({
    macos: { backdrop: { material: "fullScreenUI", blending: "withinWindow" } },
  });
  expect(role(app, "raised")).toMatchObject({ material: null, mode: "opaque" });
  expect(findRequired(app, "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  // WinUI 3 also draws material on macOS, while its opaque roles stay flat.
  await app.press("text:WinUI");
  expect(role(app, "dock")).toMatchObject({
    material: "acrylic",
    mode: "native",
    effect: null,
  });
  expect(role(app, "overlay")).toMatchObject({
    background: null,
    props: { macos: { backdrop: { material: "popover", blending: "withinWindow" } } },
  });
  expect(findRequired(app, "sw=")).toBe("fade:none");

  // Material 3 keeps opaque surfaces; its elevation rides in the Android platform props.
  await app.press("text:Material");
  expect(role(app, "dock")).toMatchObject({ material: null, mode: "opaque", filter: null });
  expect(role(app, "overlay").props).toEqual({ android: { elevation: 3 } });
  expect(findRequired(app, "sw=")).toBe("radial-wipe:shader");
  expect(app.texts()).toContain("live");
});

test("on the web materials draw the CSS rung, and a theme without materials stays Solid", async () => {
  const app = await launch({ platform: "web" });
  await app.press("text:Apple");
  for (const name of ["chrome", "dock", "overlay", "modal", "hint"]) {
    const line = role(app, name);
    expect(line).toMatchObject({
      mode: "css",
      effect: null,
      props: {},
    });
    expect(line.filter).toMatch(/^blur\(\d+px\) saturate\(/);
    expect(parseCssColorToRgba(line.background!)[3]).toBeLessThan(1);
  }

  // Material has no material: its surfaces are Solid with no blur anywhere.
  await app.press("text:Material");
  expect(role(app, "dock")).toMatchObject({ material: null, mode: "opaque", filter: null });
  expect(role(app, "overlay").filter).toBeNull();
});

test("dock blur follows material intensity and returns to 0.5", async () => {
  const app = await launch({ platform: "web" });
  await app.press("text:Apple");
  const dock = () =>
    JSON.parse(findRequired(app, "dock-intensity=")) as {
      intensity: number;
      filter: string | null;
    };
  try {
    expect(dock()).toMatchObject({ intensity: 0.5, filter: "blur(12px) saturate(1.33)" });
    await app.press("text:Intensity 0");
    expect(dock()).toMatchObject({ intensity: 0, filter: "blur(4.444px) saturate(1.33)" });
    await app.press("text:Intensity 1");
    expect(dock()).toMatchObject({ intensity: 1, filter: "blur(32.4px) saturate(1.33)" });
  } finally {
    await app.press("text:Intensity 0.5");
  }
  expect(dock()).toMatchObject({ intensity: 0.5, filter: "blur(12px) saturate(1.33)" });
});
