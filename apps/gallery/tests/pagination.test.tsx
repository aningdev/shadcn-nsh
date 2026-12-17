import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

/** A desktop, where an item is the field's height at its step (`default` 28 points here) and at
 * least as wide; a phone's item is at least 44 points each way whichever size it takes. */
const desktop = { platform: "macos" as const, width: 390, height: 844 };

test("a desktop item is the field's height and at least as wide", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  // A page number is square; the chevrons are as tall and a little wider for their padding.
  for (const nth of [1, 8]) {
    const item = app.layout(`role:button >> nth=${nth}`);
    expect(item?.width).toBe(item?.height);
  }
  const arrow = app.layout("role:button >> nth=0");
  expect(arrow?.width).toBeGreaterThanOrEqual(arrow?.height ?? Infinity);
});

test("size=sm draws narrower items than the default", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  const wide = app.layout("role:button[3] >> nth=0")?.width ?? 0;
  const tight = app.layout("role:button[3] >> nth=1")?.width ?? 0;
  // Square on the field's height at each step: 28 and 24 points here.
  expect(wide).toBe(28);
  expect(tight).toBe(24);
  expect(tight).toBeLessThan(wide);
});

test("an app's itemClass joins the item's own, not replacing it", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  const item = app.layout("role:button[3] >> nth=2");
  // The app's wider minimum wins (the later class), and the item keeps the field's height at its step
  // and its padding.
  expect(item?.width).toBe(64);
  expect(item?.height).toBe(28);
});

test("a phone keeps the 44-point item in either size", async () => {
  const app = await open("./pagination.fixture.tsx", { platform: "ios", width: 390, height: 844 });
  for (const nth of [0, 1, 7]) {
    expect(app.layout(`role:button >> nth=${nth}`)?.width).toBe(44);
    expect(app.layout(`role:button >> nth=${nth}`)?.height).toBe(44);
  }
});

test("the current page is lit, a pointer lights the others, and reduced motion keeps both", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  const current = app.viewStyle("role:button[3] >> nth=0")?.backgroundColor;
  const rest = app.viewStyle("role:button[4] >> nth=0")?.backgroundColor;
  expect(current).not.toBe(rest);
  await app.hover("role:button[4] >> nth=0");
  expect(app.viewStyle("role:button[4] >> nth=0")?.backgroundColor).not.toBe(rest);

  const still = await openGallery("./pagination.fixture.tsx", { width: 390, height: 844 });
  expect(still.viewStyle("role:button[3] >> nth=0")?.backgroundColor).toBe(current);
});
