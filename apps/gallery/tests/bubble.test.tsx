import { expect, open, test } from "nsh/test";

test("a bubble's variants render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./bubble.fixture.tsx", { platform });
    for (const line of [
      "On my way",
      "Tinted note",
      "Outline",
      "A full-width ghost",
      "A tail",
      "I forgot my password",
      "The tide table",
    ]) {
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

test("a bubble that acts is a button, in the bubble's own fill", async () => {
  const app = await open("./bubble.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:reply-button")?.role).toBe("button");
  expect(app.accessibility("id:reply-button")?.name).toBe("Reply: I forgot my password");
  expect(app.accessibility("id:link-button")?.role).toBe("link");
  // The turn's text fills the frame, as a plain bubble of the same variant does.
  expect(app.viewStyle("id:reply-button")?.backgroundColor).toBe(
    app.viewStyle("id:tail-content")?.backgroundColor,
  );
  await app.press("id:reply-button");
  await app.waitFor("text:pressed=1");
  expect(app.texts()).toContain("pressed=1");
});
