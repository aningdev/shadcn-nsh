import { expect, open, test } from "nsh/test";

import { fill, ink } from "./kit";

// A tab strip's look is classes: the app's `class` after them wins, a state variant of the app's
// wins only in that state, and `style` wins over every class.

test("an app's class restyles a tab list's track", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(fill(app, "id:track-over")).toBe(fill(app, "id:ref-fill"));
  expect(fill(app, "id:track-over")).not.toBe(fill(app, "id:track"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(fill(app, "id:track-styled")).toBe(fill(app, "id:track-accent"));
  expect(fill(app, "id:track-styled")).not.toBe(fill(app, "id:ref-fill"));
});

test("an app's class restyles a tab's ink", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(ink(app, "Label ink")).toBe(ink(app, "reference"));
  expect(ink(app, "Label ink")).not.toBe(ink(app, "Label plain"));
});

test("an app's selected: class restyles the selected tab's ink, and only that one", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(ink(app, "Label on")).toBe(ink(app, "reference"));
  expect(ink(app, "Label off")).toBe(ink(app, "Label plain"));
});

test("a trigger's words stay its label beside an app's Badge", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  // The words are drawn as the tab's label (13 pt), and the Badge after them keeps its own look.
  expect(app.spanStyle("text:Count").fontSize).toBe(13);
  expect(ink(app, "7")).toBe(ink(app, "reference"));
});

test("an app's ruleClass restyles an underlined strip's hairline", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(fill(app, "id:rule-over-rule")).toBe(fill(app, "id:ref-fill"));
  expect(fill(app, "id:rule-over-rule")).not.toBe(fill(app, "id:rule-rule"));
});
