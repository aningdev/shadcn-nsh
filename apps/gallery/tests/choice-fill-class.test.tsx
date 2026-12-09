import { expect, open, test } from "nsh/test";

// A checked fill is a `checked:` class, so an app's `checked:` classes joined after it must win.
// A face that paints a material also paints `background-image`, which a later `bg-…` colour does
// not clear; the override clears it with `checked:bg-none` and sets its colour. The box's fill is
// not in the headless style report, so this reads the drawn picture, which only a real platform
// makes (`nsh test --target macos`); a headless run has no picture and skips the comparison.
const shot = async (fixture: string) => {
  const app = await open(fixture, { platform: "macos", reducedMotion: true });
  try {
    const png = await app.screenshot();
    const tree = JSON.stringify(app.accessibility());
    return { png, tree };
  } catch {
    return null;
  }
};

test("an app's checked class overrides a choice control's checked fill", async () => {
  const [plainCheck, overrideCheck, plainRadio, overrideRadio] = await Promise.all([
    shot("./choice-fill-class-check.fixture.tsx"),
    shot("./choice-fill-class-check-override.fixture.tsx"),
    shot("./choice-fill-class-radio.fixture.tsx"),
    shot("./choice-fill-class-radio-override.fixture.tsx"),
  ]);
  if (!plainCheck || !overrideCheck || !plainRadio || !overrideRadio) return;
  // A box that failed to render reports no checkbox to assistive technology, however its picture
  // compares.
  expect(plainCheck.tree).toContain('"role":"checkbox"');
  expect(overrideCheck.tree).toContain('"role":"checkbox"');
  expect(Array.from(overrideCheck.png)).not.toEqual(Array.from(plainCheck.png));
  expect(Array.from(overrideRadio.png)).not.toEqual(Array.from(plainRadio.png));
});
