import { expect, test } from "nsh/test";

import { openGallery, read } from "./kit";

test("a slider's step keeps the fraction of a large value", async () => {
  const app = await openGallery("./slider-fraction.fixture.tsx");
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitUntil(() => read(app.texts(), "value") !== "1700000000.25");
  expect(read(app.texts(), "value")).toBe("1700000001.25");
});
