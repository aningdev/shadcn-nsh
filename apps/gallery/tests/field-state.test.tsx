import { expect, open, test } from "nsh/test";

const controls = ["id:input", "id:number", "id:otp", "id:check", "id:switch", "id:radio-a"];

/** The theme's danger tone, as the fixture prints it. */
const danger = (texts: string[]) =>
  texts.find((t) => t.startsWith("danger="))?.slice("danger=".length);

test("a Field's invalid state colours its label and description in the danger tone", async () => {
  const app = await open("./field-state.fixture.tsx");
  const tone = danger(app.texts());
  expect(app.spanStyle("text:Name").color).not.toBe(tone);
  await app.press("text:Invalid");
  await app.wait(50);
  expect(app.spanStyle("text:Name").color).toBe(tone);
  expect(app.spanStyle("text:As it appears on the card.").color).toBe(tone);
  for (const id of controls) expect(app.enabled(id)).toBe(true);
});

test("a Field's disabled state disables every control in it, and they ignore presses", async () => {
  const app = await open("./field-state.fixture.tsx");
  await app.press("text:Disabled");
  await app.wait(50);
  for (const id of controls) expect(app.enabled(id)).toBe(false);
  // A disabled control refuses the press itself.
  await app.press("id:check").catch(() => {});
  await app.press("id:switch").catch(() => {});
  await app.press("id:radio-b").catch(() => {});
  await app.wait(50);
  expect(app.texts()).toContain("checked=false");
  expect(app.texts()).toContain("wifi=false");
  expect(app.texts()).toContain("option=a");

  await app.press("text:Plain");
  await app.wait(50);
  for (const id of controls) expect(app.enabled(id)).toBe(true);
  await app.press("id:check");
  await app.wait(50);
  expect(app.texts()).toContain("checked=true");
});
