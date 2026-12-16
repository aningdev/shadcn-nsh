import { expect, open, test } from "nsh/test";

test("a tile checkbox is the card: its whole surface takes the value and a press anywhere in it", async () => {
  const app = await open("./checkbox-tile.fixture.tsx", { platform: "macos" });

  // The tile is a card, the plain checkbox a row as tall as its box and label.
  const tile = app.layout("id:tile-on");
  const plain = app.layout("id:plain");
  expect(tile?.width ?? 0).toBeGreaterThan(100);
  expect(tile?.height ?? 0).toBeGreaterThan((plain?.height ?? 0) + 20);
  // The box sits at the card's end, so the content starts at the padding, not after the box.
  expect((app.layout("text:Photos")?.x ?? 0) - (tile?.x ?? 0)).toBeLessThan(30);

  // Its fill is the theme's tile recipe, and the card's own surface takes the value: a press on it
  // anywhere changes the fill to the checked one.
  const checkedFill = app.viewStyle("id:tile-on")?.backgroundColor;
  const restFill = app.viewStyle("id:tile-off")?.backgroundColor;
  expect(checkedFill).toBeDefined();
  expect(restFill).toBeDefined();
  expect(checkedFill).not.toBe(restFill);

  await app.press("id:tile-off");
  await app.waitFor("text:on=true");
  expect(app.viewStyle("id:tile-off")?.backgroundColor).toBe(checkedFill);
});

test("checkbox label follows a string/element switch", async () => {
  const app = await open("./checkbox-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String checkbox")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element checkbox"));
  expect(app.shows("text:String checkbox")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String checkbox"));
  expect(app.shows("text:Element checkbox")).toBe(false);
});
