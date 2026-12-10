import { expect, open, test } from "nsh/test";

// A chosen ghost button sits on the pressed ground like a chosen secondary one, so both take the
// pressed ink, not the page's foreground a ghost wears at rest.
test("a chosen ghost button's label takes the pressed ground's ink", async () => {
  const app = await open("./button-selected-ink.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("text:WinUI");
  await app.wait(100);
  const ink = (text: string) => app.spanStyle(`text:${text}`)?.color;
  const pressed = ink("Secondary on");
  expect(pressed).not.toBe(ink("Ghost off"));
  expect(ink("Ghost on")).toBe(pressed);
});
