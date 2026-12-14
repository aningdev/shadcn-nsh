import { expect, open, test } from "nsh/test";

// The gallery has no `nsh-system-controls` (installing it would make every gallery run build Rust,
// on CI too), so these check the library control that stands in for the system's, under the
// same items/value/onChange contract, as this library's `SegmentedControl` off iOS. The system's own control is covered by hand on a machine
// with the module installed.
test("a segment reports its value, and the list follows it", async () => {
  for (const platform of ["macos", "windows"] as const) {
    const app = await open("./system-segmented-control.fixture.tsx", { platform });

    await app.press("role:radio[Day]");
    await app.waitUntil(() => app.texts().includes("section:day filter:all"));
    expect(app.texts()).toContain("section:day filter:all");

    await app.press("role:radio[Month]");
    await app.waitUntil(() => app.texts().includes("section:month filter:all"));
    expect(app.texts()).toContain("section:month filter:all");
  }
});

test("a disabled item takes no press, the ones beside it still do", async () => {
  const app = await open("./system-segmented-control.fixture.tsx", { platform: "macos" });

  await expect(app.press("role:radio[Documents]")).rejects.toThrow();
  expect(app.texts()).toContain("section:week filter:all");

  await app.press("role:radio[Photos]");
  await app.waitUntil(() => app.texts().includes("section:week filter:photos"));
  expect(app.texts()).toContain("section:week filter:photos");
});

test("a filled list shares its row between its items", async () => {
  const app = await open("./system-segmented-control.fixture.tsx", { platform: "macos" });
  const all = app.layout("role:radio[All]");
  const photos = app.layout("role:radio[Photos]");
  expect(all).not.toBeNull();
  expect(photos).not.toBeNull();
  // A filled row divides as evenly as whole device pixels allow (380 / 3 here), so a segment may
  // be one pixel wider than its neighbour.
  expect(Math.abs(all!.width - photos!.width)).toBeLessThanOrEqual(1);
});
