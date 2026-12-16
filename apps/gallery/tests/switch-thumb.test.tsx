import { expect, open, test } from "nsh/test";

test("Switch draws text and element thumb content and keeps it across a toggle", async () => {
  const app = await open("./switch-thumb.fixture.tsx");
  expect(app.shows("text:✓")).toBe(true);
  expect(app.shows("id:dot")).toBe(true);
  await app.press("id:thumb");
  await app.waitUntil(() => app.texts().includes("checked=true"));
  expect(app.shows("text:✓")).toBe(true);
});
