import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((text) => text.startsWith(prefix))?.slice(prefix.length);

test("the WinUI thumb is a 20-point disc around a 12, 14 and 10 dot", async () => {
  const app = await open("./winui-slider.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 320,
    height: 240,
  });
  const disc = () => app.layout("label:Slider");
  expect(disc()).toMatchObject({ width: 20, height: 20 });
  // The dot is the fill the disc's border leaves open, so the thumb's own color is the dot's.
  const [sizes, color] = (find(app.texts(), "dot=") ?? "").split("|");
  expect(app.viewStyle("label:Slider")?.backgroundColor).toBe(color);
  // Pointer-over changes the border's width, so the dot grows inside a disc that stays put. A
  // border's width is not in the layout a headless test reads: the recipe's three sizes are what
  // those widths are cut from.
  await app.hover("label:Slider");
  expect(disc()).toMatchObject({ width: 20, height: 20 });
  expect(sizes).toBe("12/14/10");
});
