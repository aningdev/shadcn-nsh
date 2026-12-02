import { expect, open, test } from "nsh/test";

test("keys draw in a row on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./kbd.fixture.tsx", { platform });
    expect(app.layout("id:shortcut")).toBeDefined();
    for (const key of ["⌘", "K", "Esc"]) expect(app.texts()).toContain(key);
  }
});

test("a key is named for screen readers", async () => {
  const app = await open("./kbd.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:escape")?.name).toBe("Escape");
  expect(app.layout("id:escape")?.height).toBe(app.layout("id:shortcut")?.height);
});
