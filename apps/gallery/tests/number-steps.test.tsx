import { expect, open, test } from "nsh/test";

// `nsh/base` reads the step layout once, so another one is another field; this library holds the
// number, so the field it starts over keeps what the user typed rather than the `defaultValue`.
test("changing steps puts the steppers where they belong, and keeps the number typed", async () => {
  const app = await open("./number-steps.fixture.tsx", { platform: "macos" });
  await app.clear("id:qty");
  await app.type("id:qty", "42");
  expect(app.value("id:qty")).toBe("42");
  await app.press("text:Rearrange");
  await app.waitFor("steps split");
  expect(app.value("id:qty")).toBe("42");
});
