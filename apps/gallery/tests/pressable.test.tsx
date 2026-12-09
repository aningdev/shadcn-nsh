import { expect, open, test } from "nsh/test";

test("a pressable's string child is its name, and it takes the press", async () => {
  const app = await open("./pressable.fixture.tsx");
  await app.press("role:button[Retry]");
  await app.waitFor("text:pressed 1");
});

test("a surface with no lens does not take the press from the pressable around it", async () => {
  const app = await open("./pressable.fixture.tsx");
  // The frame under the press paints no optics and reads no pointer: no press handlers at all.
  await app.waitFor("text:well-lens none");
  await app.press("label:Well");
  await app.waitFor("text:pressed 1");
});

test("a pressable adds feedback and no appearance of its own", async () => {
  const app = await open("./pressable.fixture.tsx", { platform: "macos" });
  // No fill of its own: the page's surface shows through.
  expect(app.viewStyle("label:Retry")?.backgroundColor).toBeUndefined();
  // No padding and no height either: the region is exactly its content.
  const region = app.layout("label:Retry");
  const label = app.layout("text:Retry");
  expect(region?.width).toBe(label?.width);
  expect(region?.height).toBe(label?.height);
  // The pointer's hover is the feedback it adds.
  await app.hover("label:Retry");
  expect(app.viewStyle("label:Retry")?.backgroundColor).toBeDefined();
  await app.hover("text:after");
  expect(app.viewStyle("label:Retry")?.backgroundColor).toBeUndefined();
});
