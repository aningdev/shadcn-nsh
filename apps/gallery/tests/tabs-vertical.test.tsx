import { expect, open, test } from "nsh/test";

// A vertical list lays its tabs in a column, and its arrow keys are the column's: Down and Up move
// between the tabs, while Left and Right are left to the page.
test("a vertical list takes Down and Up, and leaves Left and Right to the page", async () => {
  const app = await open("./tabs-vertical.fixture.tsx", { platform: "macos" });
  await app.waitUntil(() => {
    const list = app.layout("id:vertical-list");
    return list !== null && list.height > list.width;
  });

  const list = app.layout("id:vertical-list")!;
  expect(list.hidden).toBe(false);
  expect(list.height).toBeGreaterThan(list.width);

  // The underlined strip stacks too, with its line at the start.
  const line = app.layout("id:vertical-line")!;
  expect(line.height).toBeGreaterThan(line.width);

  // The list is the page's one focus stop; it opens on the selected tab.
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts().includes("value:activity"));
  expect(app.texts()).toContain("value:activity");

  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts().includes("value:activity"));
  expect(app.texts()).toContain("value:activity");

  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts().includes("value:overview"));
  expect(app.texts()).toContain("value:overview");
});
