import { expect, open, test } from "nsh/test";

test("a filled trigger keeps the secondary fill where the theme rests its picker as a button", async () => {
  const app = await open("./select-filled-button.fixture.tsx", {
    platform: "windows",
    reducedMotion: true,
  });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  // The theme rests a `default` trigger as its standard button (white at 70%); `filled` keeps the
  // secondary fill instead — no edge, no shade, which `viewStyle` does not report.
  expect(fill("button")).toBe("#ffffffb3");
  expect(fill("filled")).toBe("#fbfbfbff");
  // It still opens its list.
  await app.press("id:filled");
  await app.waitFor("text:Apple");
});
