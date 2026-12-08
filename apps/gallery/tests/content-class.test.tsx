import { expect, open, test } from "nsh/test";

// The content family's look is classes, so an app's `class` after ours restyles it where it is
// used, a state variant of the app's wins only in that state, and `style` wins over every class.
const openFixture = () =>
  open("./content-class.fixture.tsx", { platform: "macos", reducedMotion: true });

const fill = (app: Awaited<ReturnType<typeof openFixture>>, id: string) =>
  app.viewStyle(`id:${id}`)?.backgroundColor;

test("an app's class restyles a bubble's fill", async () => {
  const app = await openFixture();
  const over = fill(app, "bubble-over");
  expect(over).toBe(fill(app, "ref-destructive"));
  expect(fill(app, "bubble-plain")).not.toBe(over);
});

test("an app's class restyles a tinted bubble's fill", async () => {
  const app = await openFixture();
  const over = fill(app, "bubble-tinted-over");
  expect(over).toBe(fill(app, "ref-destructive"));
  expect(fill(app, "bubble-tinted")).not.toBe(over);
});

test("an app's ink class restyles a bubble's text", async () => {
  const app = await openFixture();
  const over = app.spanStyle("text:App ink").color;
  expect(over).toBe(app.spanStyle("text:Ink").color);
  expect(app.spanStyle("text:Plain ink").color).not.toBe(over);
});

test("an app's aria-busy class wins only while a trace line is busy", async () => {
  const app = await openFixture();
  const busy = fill(app, "ref-busy");
  expect(fill(app, "line-busy")).toBe(busy);
  expect(fill(app, "line-idle")).not.toBe(busy);
});

test("style still wins over an app's class", async () => {
  const app = await openFixture();
  const styled = fill(app, "bubble-styled");
  expect(styled).toBe(fill(app, "bubble-styled-ref"));
  expect(styled).not.toBe(fill(app, "bubble-over"));
});
