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

test("a marker is named for screen readers, and a press on one that acts reports", async () => {
  const app = await open("./marker.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:status")?.name).toBe("Compacted");
  expect(app.accessibility("id:action")?.role).toBe("button");
  await app.press("id:action");
  await app.waitFor("text:pressed=1");
});
