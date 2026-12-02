import { expect, open, test } from "nsh/test";

test("a bubble's variants render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./bubble.fixture.tsx", { platform });
    for (const line of ["On my way", "Tinted note", "Outline", "A full-width ghost"]) {
      expect(app.texts()).toContain(line);
    }
  }
});

test("a bubble's frame follows its variant, and its reactions are one named row", async () => {
  const app = await open("./bubble.fixture.tsx", { platform: "macos" });
  const framed = app.viewStyle("id:default-content")?.backgroundColor;
  expect(framed).not.toBe(app.viewStyle("id:ghost-content")?.backgroundColor);
  expect(app.accessibility("id:reactions")?.name).toBe("Two reactions");
  expect(app.accessibility("id:reactions")?.role).toBe("group");
});
