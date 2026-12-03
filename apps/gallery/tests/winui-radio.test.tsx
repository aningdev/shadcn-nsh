import { expect, open, test } from "nsh/test";

test("the WinUI checked dot is 12 at rest and 14 under the pointer, with a 1-point stroke inside", async () => {
  const app = await open("./winui-radio.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 200,
    height: 200,
  });
  // The radio's own dot, measured as it is drawn.
  const size = () => app.layout("id:radio-ring-dot");
  expect(size()).toMatchObject({ width: 12, height: 12 });

  // CheckGlyph's elevation border: 1 point inside the dot, one color all round, the size unchanged.
  const edge = JSON.parse(
    app
      .texts()
      .find((text) => text.startsWith("edge="))
      ?.slice("edge=".length) ?? "{}",
  ) as Record<string, unknown>;
  expect(edge.borderWidth).toBe(1);
  expect(typeof edge.borderColor).toBe("string");
  expect(edge.borderBottomColor).toBeUndefined();
  await app.hover("id:radio");
  expect(size()).toMatchObject({ width: 14, height: 14 });
});

test("on a touch screen the WinUI checked dot is 14 inside the 24-point ring", async () => {
  const app = await open("./winui-radio.fixture.tsx", {
    platform: "ios",
    colorScheme: "light",
    width: 200,
    height: 200,
  });
  // The same 5 / 4 / 6 ring the slider's 26-point disc takes, inside the radio's 24-point ring.
  expect(app.layout("id:radio-ring-dot")).toMatchObject({ width: 14, height: 14 });
});
