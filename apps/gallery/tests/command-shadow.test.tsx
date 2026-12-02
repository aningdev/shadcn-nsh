import { expect, open, test } from "nsh/test";

/**
 * An inline palette wears the overlay's body, not its elevation; the dialog that floats one keeps
 * its own shadow, so a palette has one shadow when floated and none on a page.
 */
test("an inline Command casts no shadow, and the dialog that floats one carries the only one", async () => {
  const app = await open("./command-shadow.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    colorScheme: "light",
  });
  const read = (key: string) => {
    const line = app.texts().find((text) => text.startsWith(`${key}=`));
    if (line === undefined) throw new Error(`missing ${key}`);
    return JSON.parse(line.slice(key.length + 1)) as unknown;
  };

  // The inline frame has no elevation; the floating overlay and the dialog each have theirs.
  expect(read("inline-frame")).toBeNull();
  expect(read("floating-frame")).not.toBeNull();
  expect(read("dialog-frame")).not.toBeNull();

  // Both palette roots wear that body: the overlay's fill, not a card of their own.
  expect(app.viewStyle("id:inline-palette")?.backgroundColor).toBe(read("body-fill"));

  // Material states its overlay's elevation for Android; neither palette's body carries it.
  expect(read("inline-elevation")).toBeNull();
  await app.press("text:Material");
  expect(read("inline-elevation")).toBeNull();
  expect(read("overlay-elevation")).toEqual({ elevation: 3 });
  const bodyFill = read("body-fill");
  expect(app.viewStyle("id:inline-palette")?.backgroundColor).toBe(bodyFill);

  // The dialog-hosted palette wears the same body, so it adds no shadow of its own.
  await app.press("text:Open palette");
  await app.waitFor("id:dialog-palette");
  expect(app.viewStyle("id:dialog-palette")?.backgroundColor).toBe(bodyFill);
});
