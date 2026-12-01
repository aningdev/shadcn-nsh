import { expect, open, test } from "nsh/test";

/** What the probe page rendered, by the `key:value` line each reading is. */
const read = (texts: string[], key: string) =>
  texts.find((text) => text.startsWith(`${key}:`))?.slice(key.length + 1) ?? "";

/**
 * A control rounded by a style (`buttonLook`) reads the theme's `radius-md` token as a number.
 * `selectTheme` swaps the tokens, and the control moves with them; a class-rounded control names
 * the same token (`rounded-(--radius-md)`), which `check:ui` keeps in place of a fixed step.
 */
test("a style-rounded control's corners follow the theme", async () => {
  const app = await open("./theme-radii.fixture.tsx", { colorScheme: "light" });

  const before = {
    token: read(app.texts(), "token"),
    style: read(app.texts(), "style"),
    theme: read(app.texts(), "theme"),
  };
  expect(before.theme).toBe("build-time");
  // The build-time theme's control tier is 8 points, read by the style.
  expect(before.token).toBe("8");
  expect(before.style).toBe("8");

  await app.press("text:Solid Glass");

  const after = {
    token: read(app.texts(), "token"),
    style: read(app.texts(), "style"),
    theme: read(app.texts(), "theme"),
  };
  expect(after.theme).toBe("solid-glass");
  // Solid Glass draws rounder controls (11 points), and the style side moved with them.
  expect(after.token).toBe("11");
  expect(after.style).toBe("11");
  expect(after.token).not.toBe(before.token);

  await app.press("text:Build-time");

  expect(read(app.texts(), "token")).toBe(before.token);
  expect(read(app.texts(), "style")).toBe(before.style);
  expect(read(app.texts(), "theme")).toBe("build-time");
});
