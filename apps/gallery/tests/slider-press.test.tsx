import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((text) => text.startsWith(prefix))?.slice(prefix.length);

test("a vertical slider swaps the touch thumb's axes, and the thumb presses on each alone", async () => {
  const app = await open("./slider-press.fixture.tsx", {
    platform: "ios",
    colorScheme: "light",
    width: 320,
    height: 320,
  });
  // Apple's touch thumb rests 37×24.
  expect(app.layout("label:Horizontal")).toMatchObject({ width: 37, height: 24 });
  // A vertical slider draws the thumb's height across, so the two axes swap with it.
  expect(app.layout("label:Vertical")).toMatchObject({ width: 24, height: 37 });
  // The press scales each axis from its own pressed size. Those sizes are the recipe's, and the
  // scales themselves are classes: a headless run drives no `active:` state to read them in.
  expect(find(app.texts(), "thumb=")).toBe("37x24|49x32");
});
