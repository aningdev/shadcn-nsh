import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("an image opens the viewer, and its alt text is the caption", async () => {
  const app = await openGallery("./image-viewer.fixture.tsx");
  expect(app.shows("text:A sunrise over the pad")).toBe(false);
  await app.press("text:Open photo");
  await app.waitFor("text:A sunrise over the pad");
  expect(app.count("label:Close")).toBe(1);
});

test("the close button closes it", async () => {
  const app = await openGallery("./image-viewer.fixture.tsx");
  await app.press("text:Open photo");
  await app.waitFor("text:A sunrise over the pad");
  await app.press("label:Close");
  await app.waitUntil(() => !app.shows("text:A sunrise over the pad"));
  expect(app.shows("text:A sunrise over the pad")).toBe(false);
  expect(app.texts()).toContain("closes 1");
});

test("Escape closes it", async () => {
  const app = await openGallery("./image-viewer.fixture.tsx");
  await app.press("text:Open photo");
  await app.waitFor("text:A sunrise over the pad");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:A sunrise over the pad"));
  expect(app.shows("text:A sunrise over the pad")).toBe(false);
  expect(app.texts()).toContain("closes 1");
});

test("the ground is the media role: the same near-black in either appearance", async () => {
  for (const colorScheme of ["light", "dark"] as const) {
    const app = await openGallery("./image-viewer.fixture.tsx", { colorScheme });
    await app.press("text:Open photo");
    await app.waitFor("text:A sunrise over the pad");
    expect(app.viewStyle("id:viewer-ground")?.backgroundColor).toBe("#10131aff");
  }
});

test("the keyboard focuses the viewer and zooms, pans and resets it", async () => {
  const app = await openGallery("./image-viewer.fixture.tsx");
  await app.press("text:Open photo");
  await app.waitFor("text:A sunrise over the pad");
  const state = () => app.accessibility("id:viewer-ground")?.value ?? "";
  expect(state()).toBe("1× (0, 0)");

  await app.keyboard.press("shift+=");
  expect(state()).toBe("1.5× (0, 0)");
  await app.keyboard.press("=");
  expect(state()).toBe("2× (0, 0)");

  await app.keyboard.press("right");
  expect(state()).toBe("2× (40, 0)");
  await app.keyboard.press("down");
  expect(state()).toBe("2× (40, 40)");
  await app.keyboard.press("left");
  await app.keyboard.press("up");
  expect(state()).toBe("2× (0, 0)");

  await app.keyboard.press("-");
  expect(state()).toBe("1.5× (0, 0)");
  await app.keyboard.press("-");
  expect(state()).toBe("1× (0, 0)");
  await app.keyboard.press("-");
  expect(state()).toBe("1× (0, 0)");

  await app.keyboard.press("shift+=");
  await app.keyboard.press("right");
  expect(state()).toBe("1.5× (40, 0)");
  await app.keyboard.press("0");
  expect(state()).toBe("1× (0, 0)");
  await app.keyboard.press("right");
  expect(state()).toBe("1× (0, 0)");
});

test("keyboard zoom and pan stop at their limits", async () => {
  const app = await openGallery("./image-viewer.fixture.tsx");
  await app.press("text:Open photo");
  await app.waitFor("text:A sunrise over the pad");
  const state = () => app.accessibility("id:viewer-ground")?.value ?? "";

  for (let i = 0; i < 10; i++) await app.keyboard.press("shift+=");
  expect(state()).toBe("4× (0, 0)");

  for (let i = 0; i < 100; i++) await app.keyboard.press("right");
  const atEdge = state();
  expect(atEdge.startsWith("4× (")).toBe(true);
  expect(atEdge.endsWith(", 0)")).toBe(true);
  await app.keyboard.press("right");
  expect(state()).toBe(atEdge);
});
