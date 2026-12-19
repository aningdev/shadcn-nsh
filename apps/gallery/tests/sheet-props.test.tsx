import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("SheetContent focuses its first control unless autoFocus={false}, and carries a grabberContent", async () => {
  const app = await openGallery("./sheet-props.fixture.tsx", { width: 520, height: 640 });
  await app.press("text:Open sheet no focus");
  await app.waitFor("text:Sheet no focus");
  expect(app.shows("text:No focus grip")).toBe(true);
  await app.keyboard.press("x");
  expect(app.value("id:sheet-no-focus-input")).toBe("");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Sheet no focus"));

  await app.press("text:Open sheet focus");
  await app.waitFor("text:Sheet focus");
  expect(app.shows("text:No focus grip")).toBe(false);
  await app.keyboard.press("x");
  await app.waitUntil(() => app.value("id:sheet-focus-input") === "x");
  expect(app.value("id:sheet-focus-input")).toBe("x");
});
