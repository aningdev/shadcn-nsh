import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("DialogContent forwards autoFocus false and leaves the first control unfocused", async () => {
  const app = await openGallery("./dialog-autofocus.fixture.tsx", { width: 520, height: 420 });
  await app.press("text:Open no focus");
  await app.waitFor("text:No focus");
  await app.keyboard.press("x");
  expect(app.value("id:no-focus-input")).toBe("");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:No focus"));

  await app.press("text:Open default focus");
  await app.waitFor("text:Default focus");
  await app.keyboard.press("x");
  await app.waitUntil(() => app.value("id:default-input") === "x");
  expect(app.value("id:default-input")).toBe("x");
});
