import { expect, open, test } from "nsh/test";

// The display family's look is classes: an app's `class` after it restyles the ground where the
// component is used, and `style` still wins over both.
const grounds: [plain: string, over: string][] = [
  ["card", "card-over"],
  ["skeleton", "skeleton-over"],
  ["item", "item-over"],
  ["alert", "alert-over"],
  ["badge", "badge-over"],
  ["empty-media", "empty-media-over"],
  ["progress-plain", "progress"],
];

test("an app's class restyles a display part's ground", async () => {
  const app = await open("./display-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const over = fill("card-over");
  expect(over).toBeDefined();
  for (const [plain, restyled] of grounds) {
    expect(fill(plain)).not.toBe(over);
    expect(fill(restyled)).toBe(over);
  }
});

test("style still wins over an app's class", async () => {
  const app = await open("./display-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("card-styled")).toBe(fill("card-accent"));
  expect(fill("card-styled")).not.toBe(fill("card-over"));
});

test("an app state class restyles only in that state", async () => {
  const app = await open("./display-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("item-state-on")).toBeDefined();
  expect(fill("item-state-off")).toBeUndefined();
});

test("an app's ink class restyles a part's text", async () => {
  const app = await open("./display-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const ink = app.spanStyle("text:Ink")?.color;
  expect(ink).toBeDefined();
  expect(ink).toBe(app.viewStyle("id:badge-over")?.backgroundColor);
});
