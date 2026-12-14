import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

type Line = {
  material: string | null;
  background: string | null;
  filter: string | null;
  glass: string | null;
  props: Record<string, unknown>;
  effect: {
    kind: string;
    sample: string;
    shade: boolean;
    uniforms: Record<string, number | number[]>;
  } | null;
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

test("the four foundation materials resolve to their own style and shader", async () => {
  const app = await launch();
  expect(role(app, "overlay").material).toBe(null);

  await app.press("text:Lab");

  const glass = role(app, "glass");
  expect(glass.material).toBe("liquid-glass");
  // The host keeps its CSS channels under the refraction.
  expect(glass.filter).toContain("blur(");
  expect(glass.effect).toMatchObject({ kind: "optics", sample: "backdrop", shade: true });
  // The shader tints with the layer's semantic RGB and clamps opaque tokens to `tintAlpha` (0.06).
  const primary = JSON.parse(find(app, "primary=")) as [number, number, number, number];
  expect(glass.effect!.uniforms.tint).toEqual([primary[0], primary[1], primary[2], 0.06]);

  const vibrancy = role(app, "overlay");
  expect(vibrancy.material).toBe("vibrancy");
  expect(vibrancy.props).toEqual({ ios: { backdropMaterial: "regular" } });
  expect(vibrancy.effect).toMatchObject({ kind: "grain", sample: "none", shade: true });

  const acrylic = role(app, "raised");
  expect(acrylic.material).toBe("fluent-acrylic");
  expect(acrylic.effect).toMatchObject({ kind: "grain", sample: "none", shade: true });
  expect(Object.keys(acrylic.effect!.uniforms)).toContain("amount");

  const mica = role(app, "chrome");
  expect(mica.material).toBe("fluent-mica");
  expect(mica.filter).toBe(null);
  // Mica is the plain role fill: no wash gradient, so no grain to dither it.
  expect(mica.effect).toBe(null);
});

test("reduced motion keeps every shader and stills the liquid glass", async () => {
  const moving = await launch();
  await moving.press("text:Lab");
  const still = await launch({ reducedMotion: true });
  await still.press("text:Lab");

  const lens = role(moving, "glass").effect!.uniforms;
  expect(lens.bend).toBeGreaterThan(0);
  expect(lens.dispersion).toBeGreaterThan(0);
  expect(lens.zoom).toBeGreaterThan(1);

  const calm = role(still, "glass").effect!;
  expect(calm.shade).toBe(true);
  expect(calm.uniforms).toMatchObject({ bend: 0, dispersion: 0, zoom: 1 });

  // The materials without refraction draw the same shader either way.
  for (const name of ["overlay", "raised", "chrome"])
    expect(role(still, name).effect).toEqual(role(moving, name).effect);
});

test("fluent-mica never writes a backdrop filter, in either appearance", async () => {
  for (const colorScheme of ["light", "dark"] as const) {
    const app = await launch({ colorScheme });
    for (const theme of ["Lab", "Acrylic", "Mica"]) {
      await app.press(`text:${theme}`);
      const mica = ["chrome", "overlay", "modal", "raised", "glass", "indicator"]
        .map((name) => role(app, name))
        .filter((line) => line.material === "fluent-mica");
      expect(mica.length).toBeGreaterThan(0);
      for (const line of mica) expect(line.filter).toBe(null);
    }
  }
});

test("the material axis spreads each foundation material over the roles", async () => {
  const app = await launch();
  const spread = () =>
    ["chrome", "overlay", "modal", "glass", "indicator"].map((name) => role(app, name).material);

  await app.press("text:Vibrancy");
  expect(spread()).toEqual(["vibrancy", "vibrancy", "vibrancy", "vibrancy", "vibrancy"]);
  await app.press("text:Liquid");
  expect(spread()).toEqual([
    "vibrancy",
    "liquid-glass",
    "liquid-glass",
    "liquid-glass",
    "liquid-glass",
  ]);
  await app.press("text:Acrylic");
  expect(spread()).toEqual([
    "fluent-mica",
    "fluent-acrylic",
    "fluent-acrylic",
    "fluent-acrylic",
    "fluent-acrylic",
  ]);
  await app.press("text:Mica");
  expect(spread()).toEqual([
    "fluent-mica",
    "fluent-acrylic",
    "fluent-acrylic",
    "fluent-acrylic",
    "fluent-mica",
  ]);
  await app.press("text:Build-time");
  expect(spread()).toEqual([null, null, null, null, null]);
});

test("built-in themes expose their materials, textures and theme-switch shader", async () => {
  const app = await launch();
  expect(role(app, "glass").effect).toBe(null);
  expect(find(app, "sw=")).toBe("fade:none");
  expect(app.texts()).toContain("live");

  // Apple's roles wear the system presets; on macOS 26+ the system draws regular Liquid Glass.
  await app.press("text:Apple");
  expect(role(app, "glass")).toMatchObject({
    material: "system",
    glass: "regular",
    effect: null,
  });
  expect(role(app, "overlay").material).toBe("system");
  expect(role(app, "chrome").material).toBe("system");
  expect(find(app, "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  // WinUI 3 wears the system presets with its own noise and sheen, Windows backdrop opted out.
  await app.press("text:WinUI");
  expect(role(app, "glass").material).toBe("system");
  expect(role(app, "glass").effect!.uniforms.amount).toBe(0.045);
  expect(role(app, "overlay").props).toEqual({});
  expect(find(app, "sw=")).toBe("fade:none");

  // Solid Glass drives `glass` directly with the cross-platform `liquid-glass` shader.
  await app.press("text:Solid Glass");
  expect(role(app, "glass")).toMatchObject({
    material: "liquid-glass",
    effect: { kind: "optics", sample: "backdrop", shade: true },
  });
  expect(find(app, "sw=")).toBe("dissolve:shader");

  // Material 3 wears the system presets at Android elevation with no blur anywhere.
  await app.press("text:Material");
  expect(role(app, "glass")).toMatchObject({ material: "system", effect: null, filter: null });
  expect(role(app, "overlay").props).toEqual({ android: { elevation: 3 } });
  expect(find(app, "sw=")).toBe("radial-wipe:shader");
  expect(app.texts()).toContain("live");
});

test("ThemedSurface material lays a decorative preset over the role", async () => {
  const app = await launch();
  const line = (name: string) =>
    JSON.parse(find(app, `${name}=`)) as {
      background: string | null;
      image: string | null;
      filter: string | null;
      border: string | null;
      ink: string;
    };

  // A translucent preset: its fill, its exact blur, its edge and its fixed ink.
  const smoked = line("smoked");
  expect(smoked.background).toMatch(/^rgba\(20, 20, 20, 0\.4/);
  expect(smoked.filter).toBe("blur(16px) saturate(120%)");
  expect(smoked.border).toBe("#FFFFFF24");
  expect(smoked.ink).toBe("#F5F5F5");

  // An opaque metal: gradient layers, no blur.
  const chrome = line("chrome-metal");
  expect(chrome.image).toContain("linear-gradient(180deg, #F7F7F5");
  expect(chrome.filter).toBe(null);

  // A gradient fill with a tint of zero is the gradient alone.
  expect(line("pearl").image).toContain("linear-gradient(140deg");

  // The views themselves are in the tree.
  await app.waitFor("id:material-smoked");
  await app.waitFor("id:material-chrome-metal");
});
