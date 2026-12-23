import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const HEIGHT = 844;
const KEYBOARD = 300;
const HOME_INDICATOR = 34;

test("the raised keyboard covers the home indicator, so a toast does not clear both", async () => {
  const app = await openGallery("./overlay-keyboard.fixture.tsx", {
    platform: "ios",
    width: 390,
    height: HEIGHT,
    safeArea: { top: 47, bottom: HOME_INDICATOR, left: 0, right: 0 },
  });
  await app.press("id:show-toast");
  await app.waitFor("text:Saved");
  const bottom = () => {
    const box = app.layout("id:toast");
    return box ? box.y + box.height : 0;
  };
  await app.waitUntil(() => Math.abs(bottom() - (HEIGHT - HOME_INDICATOR - 16)) < 1);
  await app.setKeyboardHeight(KEYBOARD);
  await app.waitUntil(() => Math.abs(bottom() - (HEIGHT - KEYBOARD - 16)) < 1);
  await app.setKeyboardHeight(0);
  await app.waitUntil(() => Math.abs(bottom() - (HEIGHT - HOME_INDICATOR - 16)) < 1);
});

test("a toast on its way out leaves Escape to the dialog under it", async () => {
  const app = await openGallery("./overlay-keyboard.fixture.tsx", {
    clock: {},
    reducedMotion: false,
  });
  await app.press("id:open-dialog");
  await app.clock!.runFor(600);
  await app.press("id:dialog-toast");
  await app.clock!.runFor(600);
  expect(app.shows("text:Sent")).toBe(true);

  await app.keyboard.press("escape");
  await app.clock!.runFor(16);
  // Still drawn: it is leaving, and no longer the one Escape is for.
  expect(app.shows("text:Sent")).toBe(true);
  expect(app.shows("text:Reply")).toBe(true);

  await app.keyboard.press("escape");
  await app.clock!.runFor(1000);
  expect(app.shows("text:Reply")).toBe(false);
});
