import { expect, open, test } from "nsh/test";

test("an alert is a notice on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./alert.fixture.tsx", { platform });
    const notice = app.accessibility("id:notice");
    expect(notice?.role).toBe("alert");
    expect(notice?.name).toBe("Heads up");
    expect(app.texts()).toContain("Your session ends in five minutes.");
  }
});

test("a destructive alert says so in its title's ink", async () => {
  const app = await open("./alert.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:failure")?.role).toBe("alert");
  expect(app.spanStyle("text:Save failed").color).not.toBe(app.spanStyle("text:Heads up").color);
});

test("an icon takes a column of its own, and without one the text takes the width", async () => {
  const app = await open("./alert.fixture.tsx", { platform: "macos" });
  // The hairline edge, 16 points of padding, the 16-point icon, then 12 between it and the text.
  const notice = app.layout("id:notice")!;
  expect(Math.round(app.layout("id:notice-title")!.x - notice.x)).toBe(1 + 16 + 16 + 12);
  // No icon column: the title starts at the padding.
  const plain = app.layout("id:plain")!;
  expect(Math.round(app.layout("id:plain-title")!.x - plain.x)).toBe(1 + 16);
});
