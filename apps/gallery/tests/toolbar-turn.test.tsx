import { expect, open, test } from "nsh/test";

test("a bar turned vertical lays its tools in a column and stops folding", async () => {
  const app = await open("./toolbar-turn.fixture.tsx", { platform: "macos" });
  // A 200-point row holds two of the three tools; the last folds into ⋯.
  expect(app.shows("label:Underline")).toBe(false);
  const row = app.layout("id:italic");
  expect(row?.y).toBe(app.layout("id:bold")?.y);

  await app.keyboard.press("mod+t");
  await app.waitFor("axis vertical");
  // A column stacks them, and nothing folds in it: the tools are all on the bar.
  const column = app.layout("id:italic");
  expect(column!.y).toBeGreaterThan(app.layout("id:bold")!.y);
  expect(app.shows("label:Underline")).toBe(true);
});
