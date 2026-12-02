import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((t) => t.startsWith(prefix))?.slice(prefix.length);

/**
 * A surface's `material` reaches the view on the next frame: its recipe's `glassEffect` rides in
 * `surface(role).style` over the layer's own fill, the platform props come from
 * `surface(role).platformProps`, and a surface that asks for nothing (`material: null`, every
 * shipped layer of the build-time theme) keeps exactly the keys it had.
 */
test("a theme's material shows in the style and the platform props, and goes with the theme", async () => {
  const app = await open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
  });

  // The built-in theme asks for no material: no glass keys, no platform props, no elevation.
  expect(find(app.texts(), "glass=")).toBe("");
  expect(find(app.texts(), "glassEffect=")).toBe("none");
  expect(find(app.texts(), "menu=")).toBe("");
  expect(find(app.texts(), "glassProps=")).toBe("{}");
  expect(find(app.texts(), "menuProps=")).toBe("{}");
  expect(find(app.texts(), "raisedProps=")).toBe("{}");

  await app.press("text:Glassy");
  // Light: glass is the system glass over the layer's own fill (resolved, no literal written), the
  // menu is glass at 6 points of elevation, and the raised layer is acrylic.
  expect(find(app.texts(), "glass=")).toBe("glassEffect");
  expect(find(app.texts(), "glassEffect=")).toBe("regular");
  expect(find(app.texts(), "tint=")).toBe("none");
  expect(find(app.texts(), "menu=")).toBe("glassEffect");
  expect(find(app.texts(), "menuEffect=")).toBe("regular");
  expect(JSON.parse(find(app.texts(), "glassProps=")!)).toEqual({});
  expect(JSON.parse(find(app.texts(), "menuProps=")!)).toEqual({ android: { elevation: 6 } });
  expect(JSON.parse(find(app.texts(), "raisedProps=")!)).toEqual({
    windows: { backdrop: { material: "blur" } },
  });
  // A finish the theme leaves at none stays as it was.
  expect(find(app.texts(), "card=")).toBe("|{}");

  await app.press("text:Build-time");
  expect(find(app.texts(), "glass=")).toBe("");
  expect(find(app.texts(), "glassEffect=")).toBe("none");
  expect(find(app.texts(), "menu=")).toBe("");
  expect(find(app.texts(), "glassProps=")).toBe("{}");
  expect(find(app.texts(), "menuProps=")).toBe("{}");
  expect(find(app.texts(), "raisedProps=")).toBe("{}");
});

/**
 * A `MaterialSpec` states only what the platform that draws it reads, and each kind reaches the
 * view with exactly that: `glass` its style and AppKit backdrop, `blur` its iOS material and AppKit
 * backdrop, `acrylic` the window's own backdrop. An acrylic that carries a glass style anyway (only
 * expressible behind `@ts-expect-error`) reads none of it.
 */
test("each spec kind reaches the view with what its platform reads", async () => {
  const app = await open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
  });

  expect(find(app.texts(), "kGlass=")).toBe("none|blur(20px)|{}");

  await app.press("text:Specs");
  expect(find(app.texts(), "kGlass=")).toBe(
    'clear|blur(22px) saturate(160%)|{"macos":{"backdrop":{"material":"sidebar","blending":"withinWindow","state":"followsWindowActiveState"}}}',
  );
  expect(find(app.texts(), "kOverlay=")).toBe(
    'none|blur(18px) saturate(120%)|{"ios":{"backdropMaterial":"thin"},"macos":{"backdrop":{"blending":"behindWindow","state":"followsWindowActiveState"}}}',
  );
  expect(find(app.texts(), "kRaised=")).toBe(
    'none|blur(26px) saturate(140%)|{"windows":{"backdrop":{"material":"blur"}}}',
  );
  // Acrylic states the window's backdrop only: the glass style written on it anyway is not read,
  // and its own blur and saturation fall back to the recipe (30 points, no saturate()).
  expect(find(app.texts(), "kInset=")).toBe(
    'none|blur(30px)|{"windows":{"backdrop":{"material":"blur"}}}',
  );

  await app.press("text:Build-time");
  expect(find(app.texts(), "kInset=")).toBe("none|none|{}");
});

test("the material follows the appearance", async () => {
  const app = await open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "dark",
  });
  await app.press("text:Glassy");
  // Dark: the glass becomes acrylic — no glass keys, the window's blur instead — and the menu asks
  // for nothing at all.
  expect(find(app.texts(), "glass=")).toBe("");
  expect(find(app.texts(), "glassEffect=")).toBe("none");
  expect(JSON.parse(find(app.texts(), "glassProps=")!)).toEqual({
    windows: { backdrop: { material: "blur" } },
  });
  expect(find(app.texts(), "menu=")).toBe("");
  expect(find(app.texts(), "menuProps=")).toBe("{}");
  expect(find(app.texts(), "raisedProps=")).toBe("{}");
});

test("built-in themes expose their surface effect and theme-switch shader", async () => {
  const app = await open("./theme-material.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
  });

  expect(find(app.texts(), "fx=")).toBe("none");
  expect(find(app.texts(), "sw=")).toBe("fade:none");
  expect(app.texts()).toContain("live");

  await app.press("text:Apple");
  expect(find(app.texts(), "fx=")).toBe("i=0.5;off=6;shade=true;bd=true;ct=false");
  expect(find(app.texts(), "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  await app.press("text:WinUI");
  expect(find(app.texts(), "fx=")).toBe("i=0.045;off=0;shade=true;bd=false;ct=false");
  expect(find(app.texts(), "glassBlur=")).toBe("blur(32px) saturate(130%)");
  expect(find(app.texts(), "menuBlur=")).toBe("blur(30px) saturate(125%)");
  expect(find(app.texts(), "glassAlpha=")).toBe("0.8");
  expect(find(app.texts(), "menuAlpha=")).toBe("0.85");
  expect(find(app.texts(), "sw=")).toBe("fade:none");
  expect(app.texts()).toContain("live");

  await app.press("text:Solid Glass");
  expect(find(app.texts(), "fx=")).toBe("i=0.4;off=0;shade=true;bd=false;ct=false");
  expect(find(app.texts(), "sw=")).toBe("dissolve:shader");
  expect(app.texts()).toContain("live");

  await app.press("text:Material");
  expect(find(app.texts(), "fx=")).toBe("none");
  expect(find(app.texts(), "sw=")).toBe("radial-wipe:shader");
  expect(app.texts()).toContain("live");

  await app.press("text:Build-time");
  expect(find(app.texts(), "fx=")).toBe("none");
  expect(find(app.texts(), "sw=")).toBe("fade:none");
  expect(app.texts()).toContain("live");
});
