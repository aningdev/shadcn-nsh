import { expect, open, test } from "nsh/test";

test("the WinUI checked dot is 12 at rest and 14 under the pointer, with a 1-point stroke inside", async () => {
  const app = await open("./winui-radio.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 200,
    height: 200,
  });
  // The radio's own dot, measured as it is drawn.
  const size = () => app.layout("id:dot");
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
  await app.hover("id:dot");
  expect(size()).toMatchObject({ width: 14, height: 14 });
});
