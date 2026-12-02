import { expect, open, test } from "nsh/test";

test("changing steps puts the steppers where they belong: nsh/base read them once, so the field starts over", async () => {
  const app = await open("./number-steps.fixture.tsx", { platform: "macos" });
  await app.clear("id:qty");
  await app.type("id:qty", "42");
  expect(app.value("id:qty")).toBe("42");
  await app.press("text:Rearrange");
  await app.waitFor("steps split");
  expect(app.value("id:qty")).toBe("3");
});
