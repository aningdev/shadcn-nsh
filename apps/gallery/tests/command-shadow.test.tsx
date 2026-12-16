import { expect, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { openGallery } from "./kit";

const rgba = (value: unknown) => (typeof value === "string" ? parseCssColorToRgba(value) : null);

const sameColor = (a: unknown, b: unknown) => {
  const parsedA = rgba(a);
  const parsedB = rgba(b);
  return (
    parsedA !== null &&
    parsedB !== null &&
    parsedA.every((channel, index) => channel === parsedB[index])
  );
};

/**
 * An inline palette wears the overlay's body, not its elevation; the dialog that floats one keeps
 * its own shadow, so a palette has one shadow when floated and none on a page.
 */
test("an inline Command casts no shadow, and the dialog that floats one carries the only one", async () => {
  const app = await openGallery("./command-shadow.fixture.tsx", {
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
