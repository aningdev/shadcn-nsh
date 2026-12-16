import { type App, expect, test } from "nsh/test";

import { openGallery } from "./kit";

/**
 * A button, an icon button and a field stand the same height at each size: all three read the
 * theme's `controlHeight`, so a row of them lines up whatever theme is selected.
 */
const sizes = ["sm", "default", "lg"] as const;
const themes = ["build-time", "shadcn", "apple", "material", "winui"] as const;

function height(app: App, part: string, size: string): number {
  const box = app.layout(`id:${part}-${size}`);
  expect(box).toBeDefined();
  return box?.height ?? -1;
}

async function eachTheme(app: App): Promise<void> {
  for (const theme of themes) {
    if (theme !== "build-time") {
      await app.press(`text:Theme ${theme}`);
    }
    const field = height(app, "input", "default");
    for (const size of sizes) {
      const button = height(app, "button", size);
      expect(height(app, "icon-size", size)).toBe(button);
      // A field has one size, the default button's.
      expect(field).toBe(height(app, "button", "default"));
    }
  }
}

test("a button, an icon button and a field match per size with a pointer", async () => {
  const app = await openGallery("./control-heights.fixture.tsx");
  await eachTheme(app);
});

test("a button, an icon button and a field match per size on a touch screen", async () => {
  const app = await openGallery("./control-heights.fixture.tsx", {
    platform: "ios",
  });
  await eachTheme(app);
});
