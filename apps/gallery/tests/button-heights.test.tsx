import { expect, open, test } from "nsh/test";

// Every variant at one size draws the same height, in every built-in theme: the size, not the
// variant, sets a button's height.
const themes = ["build-time", "nsh gallery", "shadcn", "solid glass", "apple", "material", "winui"];
const variants = ["default", "secondary", "outline", "ghost", "destructive"];
const sizes = ["sm", "default", "lg"];

test("every button variant at a size is the same height, in every theme", async () => {
  const app = await open("./button-heights.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    colorScheme: "light",
  });
  for (const mode of ["light", "dark"] as const) {
    await app.setColorScheme(mode);
    for (const theme of themes) {
      await app.press(`text:Theme ${theme}`);
      for (const size of sizes) {
        const heights = variants.map((variant) => app.layout(`id:${variant}-${size}`)?.height);
        expect(heights).toEqual(heights.map(() => heights[0]));
      }
    }
  }
});
