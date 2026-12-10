import { expect, open, test } from "nsh/test";

// A button's join read with no orientation follows the group it stands in: a column's buttons
// join top to bottom, not as a row's would.
test("a join with no orientation follows its group", async () => {
  const app = await open("./button-group-join.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("same");
  expect(app.texts()).not.toContain("different");
});

// A separator is the seam: it lies over the edge the button before it keeps, so a seam is one
// line, not that edge and the separator side by side.
test("a separator lies over the edge before it", async () => {
  const app = await open("./button-group-join.fixture.tsx", { platform: "macos" });
  const first = app.layout("id:row-first");
  const sep = app.layout("id:row-sep");
  expect(first && sep && sep.x < first.x + first.width).toBe(true);
  const top = app.layout("id:col-first");
  const line = app.layout("id:col-sep");
  expect(top && line && line.y < top.y + top.height).toBe(true);
});
