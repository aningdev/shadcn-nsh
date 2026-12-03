import { expect, open, test } from "nsh/test";

test("streamingCaret draws the library's caret at the end of the text, and none for false or absent", async () => {
  const app = await open("./text-view.fixture.tsx", { platform: "macos", reducedMotion: true });
  const caret = app.layout("id:streaming-caret");
  expect(caret).not.toBeNull();
  expect(caret?.width).toBe(8);
  expect(caret?.height).toBe(16);
  // Only the text view that asks for it draws it.
  expect(app.layout("id:still-caret")).toBeNull();
  expect(app.layout("id:no-caret-caret")).toBeNull();
});

test("TextViewCaret is the same caret on its own", async () => {
  const app = await open("./text-view.fixture.tsx", { platform: "macos", reducedMotion: true });
  const alone = app.layout("id:alone");
  expect(alone?.width).toBe(8);
  expect(alone?.height).toBe(16);
  expect(app.viewStyle("id:alone")?.backgroundColor).toBe(
    app.viewStyle("id:streaming-caret")?.backgroundColor,
  );
});
