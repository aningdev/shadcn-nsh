import { expect, open, test } from "nsh/test";

const drawnEdges = (colors?: string[] | null) =>
  (colors ?? []).filter((color) => !color.endsWith("00"));

test("a SelectTrigger's soft variant rests on the soft field face with no edge, and still opens its list", async () => {
  const app = await open("./select-soft.fixture.tsx", {
    platform: "macos",
    width: 520,
    height: 560,
  });
  const style = (id: string) => app.viewStyle(`id:${id}`);
  // The soft face alone: no resting edge, and different from the default field.
  expect(style("soft")?.backgroundColor).toBeTruthy();
  expect(style("soft")?.backgroundColor).not.toBe(style("default")?.backgroundColor);
  expect(drawnEdges(style("soft")?.borderColors)).toEqual([]);
  expect(drawnEdges(style("default")?.borderColors)).toHaveLength(4);
  await app.press("id:soft");
  await app.waitFor("text:Banana");
  await app.press("text:Banana");
  expect(app.texts()).toContain("pick=banana");
  // A press on a row is a choice; the clear button is its own reason.
  expect(app.texts()).toContain("pick banana itemPress pointer");
  await app.press("role:button[Clear the fruit]");
  await app.waitUntil(() => app.texts().includes("pick none clearPress pointer"));
  expect(app.texts()).toContain("pick=null");
});
