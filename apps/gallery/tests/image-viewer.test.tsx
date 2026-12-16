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
