import { expect, open, test } from "nsh/test";

/** What the probe page rendered, by the `key:value` line each reading is. */
const read = (texts: string[], key: string) =>
  texts.find((text) => text.startsWith(`${key}:`))?.slice(key.length + 1) ?? "";

/**
 * A control's corners come from the theme's `radius-md` token (`rounded-(--radius-md)` in a class,
 * the token's number in a style), which `check:ui` keeps in place of a fixed step. `app.viewStyle`
 * reports no corner radius, so the test reads the token beside a drawn `Button`; `selectTheme`
 * swaps the tokens, which the fixed Tailwind steps never did.
 */
test("the control radius token follows the theme, beside a drawn button", async () => {
  const app = await open("./theme-radii.fixture.tsx", { colorScheme: "light" });

  expect(app.layout("id:button")).not.toBeNull();
  const before = {
    token: read(app.texts(), "token"),
    theme: read(app.texts(), "theme"),
  };
  expect(before.theme).toBe("build-time");
  // The build-time theme's control tier is 8 points.
  expect(before.token).toBe("8");

  await app.press("text:Solid Glass");

  const after = {
    token: read(app.texts(), "token"),
    theme: read(app.texts(), "theme"),
  };
  expect(after.theme).toBe("solid-glass");
  // Solid Glass draws rounder controls (11 points).
  expect(after.token).toBe("11");
  expect(after.token).not.toBe(before.token);

  await app.press("text:Build-time");

  expect(read(app.texts(), "token")).toBe(before.token);
  expect(read(app.texts(), "theme")).toBe("build-time");
});
