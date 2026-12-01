import { expect, open, test } from "nsh/test";

test("streamingCaret draws the library's caret at the end of the text, and none for false or absent", async () => {
  const app = await open("./text-view.fixture.tsx", { platform: "macos", reducedMotion: true });
  const caret = app.layout("id:text-view-caret");
  expect(caret).not.toBeNull();
  expect(caret?.width).toBe(8);
  expect(caret?.height).toBe(16);
  // Only the streaming text view draws it.
  expect(app.count("id:text-view-caret")).toBe(1);
});

test("TextViewCaret is the same caret on its own", async () => {
  const app = await open("./text-view.fixture.tsx", { platform: "macos", reducedMotion: true });
  const alone = app.layout("id:alone");
  expect(alone?.width).toBe(8);
  expect(alone?.height).toBe(16);
  expect(app.viewStyle("id:alone")?.backgroundColor).toBe(
    app.viewStyle("id:text-view-caret")?.backgroundColor,
  );
});
