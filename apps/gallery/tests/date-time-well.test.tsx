import { expect, open, test } from "nsh/test";

// `nsh/base`'s DatePicker takes the well's ground as `timeFieldStyle`: the theme's field ground a `TimeField`
// rests on, not a token class (`bg-card dark:bg-input/30`).
for (const colorScheme of ["light", "dark"] as const) {
  test(`Dates: the date picker's time well wears the theme's field ground, ${colorScheme}`, async () => {
    const app = await open("./date-time-well.fixture.tsx", {
      platform: "macos",
      colorScheme,
      reducedMotion: true,
    });
    const field = app.viewStyle("id:alone")?.backgroundColor;
    expect(field).toBeDefined();
    expect(app.viewStyle("id:probe")?.backgroundColor).toBe(field);
    // The popup still opens with its time row.
    await app.press("id:stamp-date");
    await app.waitFor("label:Stamp time");
  });
}
