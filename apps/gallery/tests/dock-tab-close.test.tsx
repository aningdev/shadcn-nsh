import { expect, open, test } from "nsh/test";

test("a DockTab with onClose draws a close button, and a tab without one has none", async () => {
  const app = await open("./dock-tab-close.fixture.tsx", { platform: "macos" });
  expect(app.shows("label:Close Readme")).toBe(true);
  expect(app.shows("label:Close Notes")).toBe(true);
  expect(app.shows("label:Close Guide")).toBe(false);
  await app.hover("id:tab-readme");
  await app.press("label:Close Readme");
  await app.waitUntil(() => app.texts().includes("closed=readme"));
  expect(app.texts()).toContain("closed=readme");
  expect(app.shows("id:tab-readme")).toBe(false);
});

test("a touch screen keeps a tab's close button on the shown tab", async () => {
  const app = await open("./dock-tab-close.fixture.tsx");
  expect(app.shows("label:Close Readme")).toBe(true);
  expect(app.shows("label:Close Notes")).toBe(false);
});

test("a tab's title and its close cross take the body role: 15 points on a touch screen", async () => {
  // A fixed 13 stayed 13 on a touch screen; the body role is 15 there.
  const app = await open("./dock-tab-close.fixture.tsx");
  expect(app.spanStyle("text:Readme").fontSize).toBe(15);
  expect(app.spanStyle("text:×").fontSize).toBe(15);
});
