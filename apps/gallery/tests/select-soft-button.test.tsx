import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a soft trigger ignores a theme's button picker look and draws as the input's soft field", async () => {
  const app = await openGallery("./select-soft-button.fixture.tsx", {
    platform: "windows",
  });
  const style = (id: string) => app.viewStyle(`id:${id}`);
  const drawnEdges = (colors?: string[] | null) =>
    (colors ?? []).filter((color) => !color.endsWith("00"));
  // The theme rests a `default` trigger as its standard button; `soft` keeps the input's soft
  // face and no edge instead.
  expect(style("button")?.backgroundColor).toBe("#ffffffff");
  expect(drawnEdges(style("button")?.borderColors)).toHaveLength(4);
  expect(style("soft")?.backgroundColor).toBe(style("input-soft")?.backgroundColor);
  expect(drawnEdges(style("soft")?.borderColors)).toEqual([]);
  // It still opens its list.
  await app.press("id:soft");
  await app.waitFor("text:Apple");
});
