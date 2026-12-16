import { expect, open, test } from "nsh/test";

test("the default toaster centres in a narrow window, for both sides", async () => {
  const app = await open("./toast-placement.fixture.tsx", { clock: {}, width: 390, height: 844 });
  await app.press("Bottom");
  await app.waitFor("text:Bottom");
  const bottom = app.layout("id:bottom")!;
  expect(Math.abs(bottom.x + bottom.width / 2 - 195)).toBeLessThanOrEqual(1);
  await app.press("Top");
  await app.waitFor("text:Top");
  const top = app.layout("id:top")!;
  expect(Math.abs(top.x + top.width / 2 - 195)).toBeLessThanOrEqual(1);
});

test("the default toaster sits at the end in a wide window, for both sides", async () => {
  const app = await open("./toast-placement.fixture.tsx", { clock: {}, width: 900, height: 844 });
  await app.press("Bottom");
  await app.waitFor("text:Bottom");
  const bottom = app.layout("id:bottom")!;
  expect(Math.abs(bottom.x + bottom.width - (900 - 16))).toBeLessThanOrEqual(1);
  await app.press("Top");
  await app.waitFor("text:Top");
  const top = app.layout("id:top")!;
  expect(Math.abs(top.x + top.width - (900 - 16))).toBeLessThanOrEqual(1);
});

test("side=start puts the toaster at the top below the safe area", async () => {
  const app = await open("./toast-placement.fixture.tsx", { clock: {}, width: 390, height: 844 });
  await app.press("Top");
  await app.waitFor("text:Top");
  const box = app.layout("id:top")!;
  expect(box.y).toBeGreaterThanOrEqual(16);
  expect(box.y).toBeLessThan(844 / 2);
});
