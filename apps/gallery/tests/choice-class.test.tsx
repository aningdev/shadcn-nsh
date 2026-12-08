import { expect, open, test } from "nsh/test";

// A choice control's look is classes: the app's `class` after them wins, a state variant of the
// app's wins only in that state, and `style` wins over every class.
type App = Awaited<ReturnType<typeof open>>;

const ink = (app: App, label: string) => app.spanStyle(`text:${label}`)?.color;

test("an app's class restyles a switch's and a checkbox's ink", async () => {
  const app = await open("./choice-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(ink(app, "Ink")).toBe(ink(app, "C ink"));
  expect(ink(app, "Ink")).not.toBe(ink(app, "Plain"));
});

test("an app's aria-invalid: class follows the control's invalid state", async () => {
  const app = await open("./choice-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(ink(app, "C invalid")).toBe(ink(app, "Ink"));
  expect(ink(app, "C valid")).toBe(ink(app, "C plain"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./choice-class.fixture.tsx", { platform: "macos", reducedMotion: true });
  const opacity = (id: string) => app.viewStyle(`id:${id}`)?.opacity;
  // The class paints a faded control; the app's own `style` paints an opaque one.
  expect(opacity("sw-faded")).toBeLessThan(0.5);
  expect(opacity("sw-styled")).toBe(1);
});
