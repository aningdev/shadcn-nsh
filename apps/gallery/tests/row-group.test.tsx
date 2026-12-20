import { expect, open, test } from "nsh/test";

test("rows in a group abut inside a parent that lays out a gap", async () => {
  const app = await open("./row-group.fixture.tsx");
  const a = app.layout("id:row-a");
  const b = app.layout("id:row-b");
  expect(a).toBeDefined();
  expect(b?.y).toBe((a?.y ?? 0) + (a?.height ?? 0));
});
