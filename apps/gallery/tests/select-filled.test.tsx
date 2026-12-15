import { expect, open, test } from "nsh/test";

test("a SelectTrigger's filled variant rests on the secondary fill alone, and still opens its list", async () => {
  const app = await open("./select-filled.fixture.tsx", {
    platform: "macos",
    width: 520,
    height: 560,
  });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  // The fill alone: the secondary face, not the field's own well (and no edge or shade; the look
  // states neither, which `viewStyle` does not report).
  expect(fill("filled")).toBe(fill("secondary"));
  expect(fill("filled")).not.toBe(fill("default"));
  await app.press("id:filled");
  await app.waitFor("text:Banana");
  await app.press("text:Banana");
  expect(app.texts()).toContain("pick=banana");
  // A press on a row is a choice; the clear button is its own reason.
  expect(app.texts()).toContain("pick banana itemPress pointer");
  await app.press("role:button[Clear the fruit]");
  await app.waitUntil(() => app.texts().includes("pick none clearPress pointer"));
  expect(app.texts()).toContain("pick=null");
});
