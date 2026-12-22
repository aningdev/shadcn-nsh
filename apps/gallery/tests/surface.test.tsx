import { expect, open, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { CAPSULE_RADIUS } from "../../../packages/theme/index";

const FIXTURE = "./surface.fixture.tsx";

// The native material itself is not in `viewStyle`: `packages/theme/tests/runtime.test.ts` holds
// which system material each request resolves to.

test("a surface with nothing said is the library's card", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  expect(app.viewStyle("id:card")).toEqual(app.viewStyle("id:library-card"));
});

test("each layer wears its own corners, and the window's frame none", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  const corner = (id: string) => app.viewStyle(`id:${id}`)!.cornerRadii?.[0] ?? 0;
  expect(corner("chrome")).toBe(0);
  for (const id of ["modal", "popover", "dock"]) {
    expect(corner(id)).toBeGreaterThan(0);
    expect(corner(id)).toBeLessThan(CAPSULE_RADIUS);
  }
  expect(corner("modal")).toBeGreaterThan(corner("inset"));
});

test("a layer over the page casts a shadow, unless told not to", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  expect(app.viewStyle("id:popover")!.boxShadow).toBeDefined();
  expect(app.viewStyle("id:flat-popover")!.boxShadow).toBeUndefined();
});

test("glass inside glass draws its opaque fill, and its content stays", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  expect(parseCssColorToRgba(app.viewStyle("id:inner")!.backgroundColor!)[3]).toBe(1);
  expect(app.viewStyle("id:outer")!.backgroundColor).not.toBe(
    app.viewStyle("id:inner")!.backgroundColor,
  );
  expect(app.texts()).toContain("In the inner glass");
  // The app's own style still goes over the opaque fill.
  expect(app.viewStyle("id:inner-restyled")!.backgroundColor).toBe(
    app.viewStyle("id:primary")!.backgroundColor,
  );
});

test("the surface's role is its look; accessibilityRole is what a reader hears", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  expect(app.accessibility("id:inset")?.role).toBe("group");
  expect(app.accessibility("id:inset")?.label).toBe("Well");
});

test("an app's class and style go over the surface's", async () => {
  const app = await open(FIXTURE, { platform: "ios", colorScheme: "light" });
  const restyled = app.viewStyle("id:restyled")!;
  expect(restyled.backgroundColor).not.toBe(app.viewStyle("id:card")!.backgroundColor);
  expect(restyled.cornerRadii).toEqual([3, 3, 3, 3]);
});
