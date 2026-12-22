import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a toggle without a variant is a ghost toggle, bare while off", async () => {
  const app = await openGallery("./toggle-ghost.fixture.tsx");
  const style = (id: string) => app.viewStyle(`id:${id}`);
  // The default toggle and the explicit ghost are the same control in both states.
  expect(style("implicit-off")).toEqual(style("ghost-off"));
  expect(style("implicit-on")).toEqual(style("ghost-on"));
  // Off, ghost has neither a fill nor an edge; outline carries its edge.
  expect(style("ghost-off")?.backgroundColor ?? null).toBeNull();
  expect(style("ghost-off")?.borderColors?.every((color) => color === "#00000000") ?? true).toBe(
    true,
  );
  expect(style("outline-off")?.borderColors?.some((color) => color !== "#00000000")).toBe(true);
});
