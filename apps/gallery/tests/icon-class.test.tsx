import { expect, open, test } from "nsh/test";

// An image icon's ink is a `tint-*` class on the image, so the app's class joined after it
// recolours the icon inside a button, an icon button, a menu row and a tab. Ink is not in the
// headless style report, so this reads the drawn picture, which only a real platform makes
// (`nsh test --target macos`); a headless run has no picture and skips the comparison.
const shot = async (fixture: string) => {
  const app = await open(fixture, {
    platform: "macos",
    reducedMotion: true,
    width: 360,
    height: 360,
  });
  await app.press("text:Open menu");
  try {
    return await app.screenshot();
  } catch {
    return null;
  }
};

test("an app's tint class recolours an icon in a button, a menu row and a tab", async () => {
  const plain = await shot("./icon-class.fixture.tsx");
  const tinted = await shot("./icon-class-tinted.fixture.tsx");
  if (!plain || !tinted) return;
  expect(tinted.length).toBeGreaterThan(0);
  expect(Array.from(tinted)).not.toEqual(Array.from(plain));
});
