import { expect, open, test } from "nsh/test";

// A tab strip's look is classes: the app's `class` after them wins, a state variant of the app's
// wins only in that state, and `style` wins over every class.
type App = Awaited<ReturnType<typeof open>>;

const fill = (app: App, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
const ink = (app: App, label: string) => app.spanStyle(`text:${label}`)?.color;

test("an app's class restyles a tab list's track", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(fill(app, "track-over")).toBe(fill(app, "ref-fill"));
  expect(fill(app, "track-over")).not.toBe(fill(app, "track"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./tabs-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 900,
    height: 760,
  });
  expect(fill(app, "track-styled")).toBe(fill(app, "track-accent"));
  expect(fill(app, "track-styled")).not.toBe(fill(app, "ref-fill"));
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
  expect(fill(app, "rule-over-rule")).toBe(fill(app, "ref-fill"));
  expect(fill(app, "rule-over-rule")).not.toBe(fill(app, "rule-rule"));
});
