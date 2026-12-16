import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("CodeBlockContent and MessageScroller accept fadingEdgeLength and still render their content", async () => {
  const app = await openGallery("./fading-edge.fixture.tsx", { width: 420, height: 700 });
  expect(app.texts().some((line) => line.includes("line 1\nline 2"))).toBe(true);
  expect(app.count("text:Turn 20")).toBe(3);
  expect(app.shows("text:Dialog fading edge")).toBe(true);
});
