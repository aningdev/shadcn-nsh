import { expect, open, test } from "nsh/test";

for (const platform of ["macos", "windows", "linux"] as const) {
  for (const [row, downs] of [
    ["Rename here", 1],
    ["Rename in a dialog", 2],
  ] as const) {
    test(`${row}, chosen with the keys, leaves them in the new field on ${platform}`, async () => {
      const app = await open("./menu-rename.fixture.tsx", { platform, reducedMotion: true });
      await app.keyboard.press("tab");
      await app.keyboard.press("enter");
      await app.waitFor(`text:${row}`);
      for (let i = 0; i < downs; i++) await app.keyboard.press("down");
      await app.keyboard.press("enter");
      // The menu gives the focus back as it goes, after the field is there.
      await app.waitUntil(() => app.count("id:field") === 1 && !app.shows(`text:${row}`));
      await app.keyboard.press("x");
      await app.waitUntil(() => app.value("id:field") === "x");
      expect(app.value("id:field")).toBe("x");
    });
  }
}
