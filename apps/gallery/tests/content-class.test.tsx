import { expect, test } from "nsh/test";

import { fill, openGallery } from "./kit";

// The content family's look is classes, so an app's `class` after ours restyles it where it is
// used, a state variant of the app's wins only in that state, and `style` wins over every class.
test("an app's class restyles a bubble's fill", async () => {
  const app = await openGallery("./content-class.fixture.tsx");
  const over = fill(app, "id:bubble-over");
  expect(over).toBe(fill(app, "id:ref-destructive"));
  expect(fill(app, "id:bubble-plain")).not.toBe(over);
});

test("an app's class restyles a tinted bubble's fill", async () => {
  const app = await openGallery("./content-class.fixture.tsx");
  const over = fill(app, "id:bubble-tinted-over");
  expect(over).toBe(fill(app, "id:ref-destructive"));
  expect(fill(app, "id:bubble-tinted")).not.toBe(over);
});

test("an app's ink class restyles a bubble's text", async () => {
  const app = await openGallery("./content-class.fixture.tsx");
  const over = app.spanStyle("text:App ink").color;
  expect(over).toBe(app.spanStyle("text:Ink").color);
  expect(app.spanStyle("text:Plain ink").color).not.toBe(over);
});

test("an app's aria-busy class wins only while a trace line is busy", async () => {
  const app = await openGallery("./content-class.fixture.tsx");
  const busy = fill(app, "id:ref-busy");
  expect(fill(app, "id:line-busy")).toBe(busy);
  expect(fill(app, "id:line-idle")).not.toBe(busy);
});

test("style still wins over an app's class", async () => {
  const app = await openGallery("./content-class.fixture.tsx");
  const styled = fill(app, "id:bubble-styled");
  expect(styled).toBe(fill(app, "id:bubble-styled-ref"));
  expect(styled).not.toBe(fill(app, "id:bubble-over"));
});
