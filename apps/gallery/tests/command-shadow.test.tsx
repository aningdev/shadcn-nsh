import { expect, open, test } from "nsh/test";

const channels = (value: unknown) => {
  if (typeof value !== "string") return null;
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(value);
  if (hex) {
    return [
      parseInt(hex[1], 16),
      parseInt(hex[2], 16),
      parseInt(hex[3], 16),
      hex[4] ? parseInt(hex[4], 16) / 255 : 1,
    ];
  }
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(value);
  return rgba ? [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Number(rgba[4])] : null;
};

const sameColor = (a: unknown, b: unknown) =>
  channels(a) !== null && JSON.stringify(channels(a)) === JSON.stringify(channels(b));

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

  // The dialog that floats a palette keeps its own frame.
  expect(read("dialog-frame")).not.toBeNull();

  // Both palette roots wear that body: the overlay's fill, not a card of their own.
  expect(app.viewStyle("id:inline-palette")?.backgroundColor).toBe(read("body-fill"));

  // Material states its overlay's elevation for Android; neither palette's body carries it.
  expect(read("inline-elevation")).toBeNull();
  await app.press("text:Material");
  expect(read("inline-elevation")).toBeNull();
  expect(read("overlay-elevation")).toEqual({ elevation: 3 });
  const bodyFill = read("body-fill");
  expect(sameColor(app.viewStyle("id:inline-palette")?.backgroundColor, bodyFill)).toBe(true);

  // The dialog-hosted palette wears the same body, so it adds no shadow of its own.
  await app.press("text:Open palette");
  await app.waitFor("id:dialog-palette");
  expect(sameColor(app.viewStyle("id:dialog-palette")?.backgroundColor, bodyFill)).toBe(true);
});
