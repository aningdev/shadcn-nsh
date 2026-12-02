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
