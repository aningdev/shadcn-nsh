import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("an alphanumeric code keeps letters upper-cased and drops what is neither", async () => {
  const app = await open("./otp-input.fixture.tsx", desktop);
  await app.type("id:letters", "ab-1.c");
  await app.waitUntil(() => app.texts().includes("letters=AB1C"));
  expect(app.texts()).toContain("letters=AB1C");
});

test("the default code takes digits only", async () => {
  const app = await open("./otp-input.fixture.tsx", desktop);
  await app.type("id:digits", "a1b2");
  await app.waitUntil(() => app.texts().includes("digits=12"));
  expect(app.texts()).toContain("digits=12");
});
