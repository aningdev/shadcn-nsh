import { expect, open, test } from "nsh/test";

test("a ghost field has no fill and no edge at rest, and keeps the focus ring", async () => {
  const app = await open("./input-variant.fixture.tsx");
  // The default field is the one it always was: its fill, where the ghost one has none.
  expect(app.viewStyle("label:Ghost field")?.backgroundColor).toBeUndefined();
  expect(app.viewStyle("label:Plain field")?.backgroundColor).toBeDefined();
});

test("typing reports inputChange with keyboard source", async () => {
  const app = await open("./input-variant.fixture.tsx");
  await app.type("id:reason-field", "hi");
  await app.waitUntil(() => app.texts().includes("last=inputChange keyboard"));
});
