import { expect, open, test } from "nsh/test";

// What a headless run can read of a plot is what the component reports: the cross line and the
// hover dot are views `nsh/base/plot` draws, with no `testID` to name them, and a headless run
// paints nothing to look at. So each `crossLine` mode is held by the rows it reports — the shell
// hands `nsh/base` the line's class and style without breaking hover — and the paint itself is
// left to the demos.
test("a plot reports the row under the pointer, with each cross line", async () => {
  const app = await open("./plot.fixture.tsx", { platform: "macos" });
  await app.hover("id:line");
  await app.waitUntil(() => !app.texts().includes("line=null"));
  // The middle row of three, under the middle of the plot.
  expect(app.texts()).toContain("line=1");
  // The pointer elsewhere clears the row it left.
  await app.hover("id:band");
  await app.waitUntil(() => !app.texts().includes("band=null"));
  expect(app.texts()).toContain("band=1");
  expect(app.texts()).toContain("line=null");
  // A plot with no cross line still follows the pointer.
  await app.hover("id:none");
  await app.waitUntil(() => !app.texts().includes("none=null"));
  expect(app.texts()).toContain("none=1");
});
