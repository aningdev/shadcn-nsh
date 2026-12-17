import { expect, open, test } from "nsh/test";

test("a long word in a narrow item stays inside the row and leaves the action visible", async () => {
  const app = await open("./item-narrow.fixture.tsx", {
    platform: "macos",
    width: 320,
    height: 400,
  });
  const item = app.layout("id:narrow-item")!;
  const action = app.layout("text:Open")!;
  const title = app.layout("id:narrow-title")!;
  const description = app.layout("id:narrow-description")!;
  for (const box of [title, description]) {
    expect(box.x).toBeGreaterThanOrEqual(item.x - 0.5);
    expect(box.x + box.width).toBeLessThanOrEqual(item.x + item.width + 0.5);
  }
  expect(action.x).toBeGreaterThanOrEqual(item.x);
  expect(action.x + action.width).toBeLessThanOrEqual(item.x + item.width + 0.5);
});
