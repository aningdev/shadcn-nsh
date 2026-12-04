import { expect, open, test } from "nsh/test";

test("a static toast shows title and description", async () => {
  const app = await open("./toast.fixture.tsx");
  expect(app.texts()).toContain("Pinned");
  expect(app.texts()).toContain("Stays");
  expect(app.texts()).toContain("Hello");
  expect(app.texts()).toContain("There");
});
