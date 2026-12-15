import { expect, open, test } from "nsh/test";

test("string children and labels read in a component body follow a signal", async () => {
  const app = await open("./reactive-children-audit.fixture.tsx", { platform: "macos" });
  await app.waitUntil(() => app.texts().includes("label:Beta"));
  expect(app.texts()).toContain("label:Beta");
  expect(app.texts()).not.toContain("Alpha");
  expect(app.shows("text:Beta")).toBe(true);
});
