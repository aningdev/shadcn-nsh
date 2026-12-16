// The Switch demo's Sizes card: every size is shown and stays controlled.
import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;

test("Switch: every size is shown and stays controlled", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Switch");
  await app.setViewport(1024, 2400);
  await app.waitFor("text:Sizes");
  const texts = app.texts();
  expect(texts).toContain("sm");
  expect(texts).toContain("default");
  expect(texts).toContain("lg");
  await app.press("label:Switch lg");
  await app.waitFor("text:Last event: Switch lg: off");
});
