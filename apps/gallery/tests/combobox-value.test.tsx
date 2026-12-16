import { expect, open, test } from "nsh/test";

// A choice in the list and a chip's remove both change the value; each says which it was, so an app
// can tell a pick from a removal without keeping its own record.
test("a row pressed reports the choice, and the list stays open for the next", async () => {
  const app = await open("./combobox-value.fixture.tsx", { width: 420, height: 420 });
  expect(app.texts()).toContain("tags=apple");

  await app.press("id:tags-toggle");
  await app.waitFor("text:Pear");
  await app.press("text:Pear");
  await app.waitUntil(() => app.texts().includes("last=apple|pear itemPress pointer"));
  expect(app.texts()).toContain("tags=apple|pear");
});

test("a chip's remove reports the removal", async () => {
  const app = await open("./combobox-value.fixture.tsx", { width: 420, height: 420 });

  await app.press("role:button[Remove Apple]");
  await app.waitUntil(() => app.texts().includes("last=none removePress pointer"));
  expect(app.texts()).toContain("tags=none");
});

test("combobox trigger follows a string/element switch", async () => {
  const app = await open("./combobox-kind.fixture.tsx", {
    width: 420,
    height: 420,
    platform: "macos",
  });
  expect(app.shows("text:String combo")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element combo"));
  expect(app.shows("text:String combo")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String combo"));
  expect(app.shows("text:Element combo")).toBe(false);
});
