import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const border = (app: Awaited<ReturnType<typeof openGallery>>) =>
  app.viewStyle("id:input")?.borderColors?.[0] ?? "";

test("an Apple field shows its hover step and translucent focus ring", async () => {
  const app = await openGallery("./apple-field-states.fixture.tsx");
  const rest = border(app);
  await app.hover("id:input");
  await app.wait(20);
  const hover = border(app);
  // The hover edge is a translucent foreground step over the resting edge, not near-black ink.
  expect(hover).not.toBe(rest);
  expect(hover.slice(-2)).toBe("4d");
  if (process.env.APPLE_FIELD_SHOTS) {
    await app.screenshot(`${process.env.APPLE_FIELD_SHOTS}-hover.png`);
  }
  await app.hover("text:Name");
  await app.keyboard.press("Tab");
  await app.wait(20);
  expect(app.viewStyle("id:input")?.borderColors?.[0]).toBe(rest);
  if (process.env.APPLE_FIELD_SHOTS) {
    await app.screenshot(`${process.env.APPLE_FIELD_SHOTS}-focus.png`);
  }
  app.dispose();
});
