import { expect, open, test } from "nsh/test";

test("a mounted arrow takes the diameter and the glass the app sets, without a new arrow", async () => {
  const app = await open("./carousel-arrow.fixture.tsx", { platform: "macos" });
  const raised = app.viewStyle("id:prev")?.backgroundColor;
  expect(app.layout("id:prev")?.width).toBe(38);
  await app.press("text:Small");
  await app.waitFor("glass off diameter 28");
  expect(app.layout("id:prev")?.width).toBe(28);
  await app.press("text:Glass");
  await app.waitFor("glass on diameter 28");
  expect(app.viewStyle("id:prev")?.backgroundColor).not.toBe(raised);
});
