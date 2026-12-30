import { expect, open, test } from "nsh/test";

const WINDOWS = [
  { platform: "macos" as const, width: 800, height: 600 },
  { platform: "ios" as const, width: 390, height: 844 },
];

// A header sits above the rows, in the popup and in the sheet alike.
test("a header part sits above the rows of every menu and list", async () => {
  for (const window of WINDOWS) {
    for (const part of ["menu", "select", "combobox", "context"]) {
      const app = await open("./popup-header.fixture.tsx", window);
      if (part !== "context") await app.press(`id:${part}`);
      else if (window.platform === "ios") await app.longPress("id:context");
      else await app.rightClick("id:context");
      await app.waitFor("text:Row 1");
      const header = app.layout(`id:${part}-header`)!;
      const row = app.layout("text:Row 1")!;
      expect(header.height).toBeGreaterThan(0);
      expect(header.y + header.height).toBeLessThanOrEqual(row.y);
      expect(app.texts()).toContain(part === "context" ? "Two files" : "Move to");
    }
  }
});

test("a header stays where it is while the rows scroll", async () => {
  for (const window of WINDOWS) {
    const app = await open("./popup-header.fixture.tsx", window);
    await app.press("id:menu");
    await app.waitFor("text:Row 1");
    const before = app.layout("id:menu-header")!;
    const row = app.layout("text:Row 1")!;
    await app.wheel("text:Row 3", { y: 120 });
    await app.waitUntil(() => (app.layout("text:Row 1")?.y ?? -1000) < row.y);
    expect(app.layout("id:menu-header")!.y).toBe(before.y);
  }
});

test("a header follows its text, and goes with its part", async () => {
  for (const part of ["menu", "select", "combobox"]) {
    const app = await open("./popup-header.fixture.tsx", WINDOWS[0]!);
    await app.press("id:rename");
    await app.press(`id:${part}`);
    await app.waitFor("text:Copy to");
  }
  for (const part of ["menu", "select", "combobox"]) {
    const app = await open("./popup-header.fixture.tsx", WINDOWS[0]!);
    await app.press("id:toggle");
    await app.press(`id:${part}`);
    await app.waitFor("text:Row 1");
    expect(app.layout(`id:${part}-header`)).toBe(null);
  }
});
