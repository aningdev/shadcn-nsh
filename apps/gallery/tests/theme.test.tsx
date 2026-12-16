import { expect, open, test } from "nsh/test";

import { MEDIA_GROUND, MEDIA_INK } from "../../../packages/theme";
import { css, parseColor } from "../../../packages/theme/relative-color";
import { nshGallery } from "../../../packages/theme/themes";
import { find } from "./kit";

test("surface colors come from the shadow tokens and follow the appearance", async () => {
  const light = await open("./theme.fixture.tsx", { colorScheme: "light" });
  const dark = await open("./theme.fixture.tsx", { colorScheme: "dark" });
  for (const prefix of ["raised=", "menu="]) {
    const a = find(light.texts(), prefix);
    const b = find(dark.texts(), prefix);
    expect(a).toBeTruthy();
    expect(a).not.toContain("undefined");
    expect(a).not.toBe(b);
  }
});

test("text and muted are stable color tokens", async () => {
  const app = await open("./theme.fixture.tsx");
  expect(find(app.texts(), "text=")).toMatch(/^#[0-9a-f]{6,8}$/i);
  expect(find(app.texts(), "muted=")).toMatch(/^#[0-9a-f]{6,8}$/i);
});

test("the theme-accent gallery theme keeps its own primary", async () => {
  expect(nshGallery.spec.accent).toBe("theme");
  const app = await open("./theme.fixture.tsx");
  const expected = css(parseColor(nshGallery.spec.tokens.light.primary)).toLowerCase();
  expect(find(app.texts(), "primary=").toLowerCase().slice(0, 7)).toBe(expected);
});

test("the media ink constant is white in both appearances", async () => {
  const light = await open("./theme.fixture.tsx", { colorScheme: "light" });
  const dark = await open("./theme.fixture.tsx", { colorScheme: "dark" });
  expect(find(light.texts(), "media-ink=")).toBe(MEDIA_INK);
  expect(find(dark.texts(), "media-ink=")).toBe(MEDIA_INK);
});

test("the media ground constant is the same near-black in both appearances", async () => {
  const light = await open("./theme.fixture.tsx", { colorScheme: "light" });
  const dark = await open("./theme.fixture.tsx", { colorScheme: "dark" });
  expect(find(light.texts(), "media-ground=")).toBe(MEDIA_GROUND);
  expect(find(dark.texts(), "media-ground=")).toBe(MEDIA_GROUND);
  expect(find(light.texts(), "media-ground=")).not.toBe(find(light.texts(), "text="));
});
