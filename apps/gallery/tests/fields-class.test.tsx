import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The field family's look is classes: the app's `class` after them wins, a state variant of the
// app's wins only in that state, and `style` wins over every class.
test("an app's class restyles a field's fill and its ink", async () => {
  const app = await openGallery("./fields-class.fixture.tsx", { width: 700, height: 1400 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  // The look's ground, the app's class over it, `style` over both.
  expect(fill("input-over")).not.toBe(fill("input"));
  expect(fill("input-styled")).toBe(fill("input-styled-ref"));
  // A ghost field has no fill at rest, and the app's class still gives it one.
  expect(fill("ghost")).not.toBe(fill("input"));
  // The group's well, and the control inside it (transparent, so the group's fill shows).
  expect(fill("group-over")).not.toBe(fill("group"));
  expect(fill("group-over-input")).toBeUndefined();
  // A number field's input (its accessible node), and a time field's trigger.
  expect(app.viewStyle("label:Amount")?.backgroundColor).not.toBe(
    app.viewStyle("label:Quantity")?.backgroundColor,
  );
  expect(fill("time-over")).not.toBe(fill("time"));
  // A field's ink: the look's, the app's class over it.
  expect(app.spanStyle("text:Too").color).not.toBe(app.spanStyle("text:Label").color);
  expect(app.spanStyle("text:Something else").color).not.toBe(app.spanStyle("text:Message").color);
});

test("an app's state class wins only in that state", async () => {
  const app = await openGallery("./fields-class.fixture.tsx", { width: 700, height: 1400 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  // `aria-invalid:` applies to the invalid field alone.
  expect(fill("invalid-over")).toBe(fill("primary-ref"));
  expect(fill("invalid-over-idle")).toBe(fill("input"));
  // The field's own invalid ink is no colour the app's class made.
  expect(app.spanStyle("text:Bad").color).toBe(app.spanStyle("text:Message").color);
  // `disabled:` applies to the disabled field alone.
  expect(fill("off-over")).toBe(fill("primary-ref"));
  expect(fill("off-over-on")).toBe(fill("input"));
});

test("style still wins over an app's class", async () => {
  const app = await openGallery("./fields-class.fixture.tsx", { width: 700, height: 1400 });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("input-styled")).toBe(fill("input-styled-ref"));
  expect(fill("input-styled")).not.toBe(fill("input-over"));
});
