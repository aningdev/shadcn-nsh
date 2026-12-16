import { test } from "nsh/test";

import { openGallery } from "./kit";

test("an open overlay's overFocused shortcut wins while the app shortcut returns after it closes", async () => {
  const app = await openGallery("./keymap-overfocused.fixture.tsx", {
    platform: "macos",
    width: 500,
    height: 600,
  });
  await app.keyboard.press("mod+k");
  await app.waitUntil(() => app.texts().includes("outer=1 inner=0"));

  await app.press("id:open-dialog");
  await app.waitFor("text:Overlay shortcut ready");
  await app.keyboard.press("mod+k");
  await app.waitUntil(() => app.texts().includes("outer=1 inner=1"));

  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Dialog body"));
  await app.keyboard.press("mod+k");
  await app.waitUntil(() => app.texts().includes("outer=2 inner=1"));
});
