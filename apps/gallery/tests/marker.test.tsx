import { expect, open, test } from "nsh/test";

test("a marker's three layouts render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./marker.fixture.tsx", { platform });
    for (const line of ["Compacted earlier", "Searching", "Today", "Retry"]) {
      expect(app.texts()).toContain(line);
    }
    expect(app.layout("id:separator")?.width ?? 0).toBeGreaterThan(200);
  }
});

test("an app's class overrides a marker's border", async () => {
  const app = await open("./marker.fixture.tsx", { platform: "macos" });
  const border = app.layout("id:border")?.height ?? 0;
  const override = app.layout("id:override")?.height ?? 0;
  expect(override - border).toBeGreaterThan(2);
});

test("a marker is named for screen readers, and a press on one that acts reports", async () => {
  const app = await open("./marker.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:status")?.name).toBe("Compacted");
  expect(app.accessibility("id:action")).toMatchObject({
    role: "button",
    name: "Retry",
    children: [],
  });
  await app.press("id:action");
  await app.waitFor("text:pressed=1");
});

test("an acting marker is a Tab stop and Enter activates it", async () => {
  const app = await open("./marker.fixture.tsx", { platform: "macos" });
  // Announced first, action second; a plain marker is not in the tab order.
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:Done");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:pressed=1");
});

// The headless app has no screen reader to hear `announce`; this covers the line it announces and
// that a changing status runs the announcement path without breaking the marker.
test("a marker with announce follows its line", async () => {
  const app = await open("./marker.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("Thinking…");
  await app.press("id:announced");
  await app.waitFor("text:Done");
});
