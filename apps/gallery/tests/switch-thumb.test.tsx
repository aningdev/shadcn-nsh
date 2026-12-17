import { expect, open, test } from "nsh/test";

test("Switch draws text and element thumb content and keeps it across a toggle", async () => {
  const app = await open("./switch-thumb.fixture.tsx");
  expect(app.shows("text:✓")).toBe(true);
  expect(app.shows("id:dot")).toBe(true);
  await app.press("id:thumb");
  await app.waitUntil(() => app.texts().includes("checked=true"));
  expect(app.shows("text:✓")).toBe(true);
});

test("a switch's thumb content reads the switch's group state", async () => {
  const app = await open("./switch-thumb.fixture.tsx");
  const dot = () => app.viewStyle("id:dot")?.backgroundColor;
  const tone = app.viewStyle("id:destructive")?.backgroundColor;
  expect(tone).toBeDefined();
  expect(dot()).not.toBe(tone);
  await app.press("id:icon-thumb");
  await app.waitUntil(() => dot() === tone);
  expect(dot()).toBe(tone);
});
