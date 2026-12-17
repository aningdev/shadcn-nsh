import { expect, open, test } from "nsh/test";

// `nsh/base`'s steppers never take the focus. With a pointer this library focuses the field on a
// step, as a desktop number box does, so the well shows its focus edge; on touch it stays unfocused
// so no keyboard comes up.
test("with a pointer, a step press focuses the field", async () => {
  const app = await open("./number-step-focus.fixture.tsx", { platform: "macos" });
  await app.press("text:Up");
  await app.waitFor("value 4 focused true");
  app.dispose();
});

test("on touch, a step press leaves the field unfocused", async () => {
  const app = await open("./number-step-focus.fixture.tsx", { platform: "ios", width: 360 });
  await app.press("text:Up");
  await app.waitFor("value 4 focused false");
  expect(app.texts().some((t) => t.includes("focused true"))).toBe(false);
  app.dispose();
});
