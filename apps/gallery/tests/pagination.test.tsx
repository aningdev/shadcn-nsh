import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

/** A desktop, where an item is 32 points at least; a phone's is 44 whichever size it takes. */
const desktop = { platform: "macos" as const, width: 390, height: 844 };

test("size=sm draws narrower items than the default", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  const wide = app.layout("role:button[3] >> nth=0")?.width ?? 0;
  const tight = app.layout("role:button[3] >> nth=1")?.width ?? 0;
  expect(wide).toBe(32);
  expect(tight).toBe(28);
});

test("an app's itemClass joins the item's own, not replacing it", async () => {
  const app = await open("./pagination.fixture.tsx", desktop);
  const item = app.layout("role:button[3] >> nth=2");
  // The app's wider minimum wins (the later class), and the item keeps the look's height and padding.
  expect(item?.width).toBe(64);
  expect(item?.height).toBe(32);
});

test("a phone keeps the 44-point item in either size", async () => {
  const app = await open("./pagination.fixture.tsx", { platform: "ios", width: 390, height: 844 });
  expect(app.layout("role:button[3] >> nth=0")?.width).toBe(44);
  expect(app.layout("role:button[3] >> nth=1")?.width).toBe(44);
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
