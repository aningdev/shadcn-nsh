import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((text) => text.startsWith(prefix))?.slice(prefix.length);

/** The ring, the dot it leaves in the disc, and the dot's colour, as the page states them. */
const dotParts = (texts: string[]) => {
  const [rings, sizes, color] = (find(texts, "dot=") ?? "").split("|");
  return { rings, sizes, color };
};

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
  const { rings, sizes, color } = dotParts(app.texts());
  expect(app.viewStyle("label:Slider")?.backgroundColor).toBe(color);
  // Pointer-over changes the border's width, so the dot grows inside a disc that stays put. A
  // border's width is not in the layout a headless test reads: the ring's three widths and the
  // dot they leave are what those borders are cut from.
  await app.hover("label:Slider");
  expect(disc()).toMatchObject({ width: 20, height: 20 });
  expect(rings).toBe("4/3/5");
  expect(sizes).toBe("12/14/10");
});

test("on a touch screen the WinUI thumb is a 26-point disc around a 16, 18 and 14 dot", async () => {
  const app = await open("./winui-slider.fixture.tsx", {
    platform: "ios",
    colorScheme: "light",
    width: 320,
    height: 240,
  });
  expect(app.layout("label:Slider")).toMatchObject({ width: 26, height: 26 });
  // The shared ring is 5 / 4 / 6 on a touch screen, so the same 26-point disc leaves the dot
  // WinUI's slider had before the radio's 12-point ladder took over: 16 / 18 / 14.
  const { rings, sizes, color } = dotParts(app.texts());
  expect(app.viewStyle("label:Slider")?.backgroundColor).toBe(color);
  expect(rings).toBe("5/4/6");
  expect(sizes).toBe("16/18/14");
});
