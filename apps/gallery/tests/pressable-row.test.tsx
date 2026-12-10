import { expect, open, test } from "nsh/test";

// A bare pressable takes its content's width: the press stretch's wrapper does not make it grow
// across the row it stands in.
test("a pressable beside a flex: 1 field keeps its content's width", async () => {
  const app = await open("./pressable-row.fixture.tsx", { platform: "macos" });
  expect(app.layout("label:Lower")?.width).toBe(44);
  expect(app.layout("label:Raise")?.width).toBe(44);
});

// A row pressable with a size of its own still spreads its content across its whole width.
test("a sized pressable's content still fills it", async () => {
  const app = await open("./pressable-row.fixture.tsx", { platform: "macos" });
  const box = app.layout("label:Spread");
  const end = app.layout("id:spread-end");
  expect(box && end && Math.round(end.x + end.width)).toBe(box && Math.round(box.x + box.width));
});
