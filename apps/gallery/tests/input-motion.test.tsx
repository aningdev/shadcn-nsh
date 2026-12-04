import { expect, open, test } from "nsh/test";

test("a rejected field takes the rejection, and stays at rest", async () => {
  const app = await open("./input-motion.fixture.tsx");
  expect(app.texts()).toContain("reject=0 amount=10");
  await app.press("id:reject");
  await app.waitFor("text:/reject=1 amount=10/");
  expect(app.texts()).toContain("reject=1 amount=10");
});

test("less motion leaves a rejected field where it is", async () => {
  const app = await open("./input-motion.fixture.tsx", { reducedMotion: true });
  await app.press("id:reject");
  await app.waitFor("text:/reject=1 amount=10/");
  expect(app.texts()).toContain("reject=1 amount=10");
});

test("a figure rolls to its next value, in place with less motion", async () => {
  const app = await open("./input-motion.fixture.tsx");
  expect(app.texts()).toContain("10 €");
  await app.press("id:grow");
  expect(app.texts()).toContain("20 €");
  const calm = await open("./input-motion.fixture.tsx", { reducedMotion: true });
  await calm.press("id:grow");
  expect(calm.texts()).toContain("20 €");
});
