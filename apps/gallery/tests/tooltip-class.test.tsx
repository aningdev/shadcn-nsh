import { expect, open, test } from "nsh/test";

test("an app's class restyles a tooltip's bubble", async () => {
  const app = await open("./tooltip-class.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Hover A");
  await app.waitFor("text:Tip A");
  const ground = app.viewStyle("id:restyled")?.backgroundColor;
  expect(ground).toBeDefined();
  expect(ground).toBe(app.viewStyle("id:reference")?.backgroundColor);
});

test("a theme switch recolours a tooltip that is shown", async () => {
  const app = await open("./tooltip-class.fixture.tsx", { platform: "macos", clock: {} });
  await app.waitFor("text:Tip B");
  const ground = app.viewStyle("id:shown")?.backgroundColor;
  const ink = app.spanStyle("text:Tip B").color;
  await app.press("text:Gallery palette");
  await app.clock!.runFor(50);
  expect(app.shows("text:Tip B")).toBe(true);
  expect(app.viewStyle("id:shown")?.backgroundColor).not.toBe(ground);
  expect(app.spanStyle("text:Tip B").color).not.toBe(ink);
});
