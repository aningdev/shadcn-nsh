import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The controls family's look is classes: the app's `class` after them wins, a state variant of the
// app's wins only in that state, and `style` wins over every class.
test("an app's class restyles a key's fill, and style still wins over it", async () => {
  const app = await openGallery("./controls-class.fixture.tsx", { width: 700, height: 700 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("kbd-over")).not.toBe(fill("kbd"));
  expect(fill("kbd-styled")).toBe(fill("kbd-styled-ref"));
  expect(fill("kbd-styled")).not.toBe(fill("kbd-over"));
});

test("an app's text class restyles a label's and a link's ink", async () => {
  const app = await openGallery("./controls-class.fixture.tsx", { width: 700, height: 700 });
  expect(app.spanStyle("text:Tint").color).not.toBe(app.spanStyle("text:Note").color);
  expect(app.spanStyle("text:There").color).not.toBe(app.spanStyle("text:Here").color);
  expect(app.spanStyle("text:Tint").color).toBe(app.spanStyle("text:There").color);
});

test("an app's aria-pressed: class wins over the look's on fill, and only when pressed", async () => {
  const app = await openGallery("./controls-class.fixture.tsx", { width: 700, height: 700 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  // An app's plain class fills an off toggle, which has none of its own.
  expect(fill("toggle-over")).not.toBe(fill("toggle"));
  // Pressed: the app's state class takes the ground the look would paint.
  expect(fill("toggle-on-over")).toBe(fill("toggle-over"));
  expect(fill("toggle-on-over")).not.toBe(fill("toggle-on"));
  // Not pressed: the same state class leaves the off toggle alone.
  expect(fill("toggle-idle-over")).toBe(fill("toggle"));
});

test("style still wins over an app's class on a toggle", async () => {
  const app = await openGallery("./controls-class.fixture.tsx", { width: 700, height: 700 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("toggle-styled")).toBe(fill("toggle-styled-ref"));
  expect(fill("toggle-styled")).not.toBe(fill("toggle-over"));
});

test("an app's class restyles a toolbar's track and a toggle group's track", async () => {
  const app = await openGallery("./controls-class.fixture.tsx", { width: 700, height: 700 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("bar")).toBeTruthy();
  expect(fill("bar-over")).not.toBe(fill("bar"));
  expect(fill("group-over")).not.toBe(fill("group"));
});
