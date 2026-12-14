import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, width: 390, height: 844 };

test("an uncontrolled pager starts on defaultPage and moves itself", async () => {
  const app = await open("./pagination-default.fixture.tsx", desktop);
  const first = app.viewStyle("role:button[2]")?.backgroundColor;
  const second = app.viewStyle("role:button[3]")?.backgroundColor;
  // The page it started on is the lit one.
  expect(first).not.toBe(second);
  await app.press("label:Next");
  await app.waitUntil(() => app.viewStyle("role:button[3]")?.backgroundColor === first);
  expect(app.viewStyle("role:button[2]")?.backgroundColor).not.toBe(first);
});
