import { expect, open, test } from "nsh/test";

const has = (texts: string[], line: string) => texts.includes(line);

test("a Meter is a named progress bar, and its label and value sit over it", async () => {
  const app = await open("./meter.fixture.tsx");
  const bar = app.accessibility("id:meter-bar");
  expect(bar?.role).toBe("progressbar");
  expect(bar?.name).toBe("Storage");
  expect(has(app.texts(), "Storage")).toBe(true);
  expect(has(app.texts(), "35%")).toBe(true);
  // The bar takes the width of the meter, and the theme's progress height (6 points).
  const root = app.layout("id:meter")!;
  expect(app.layout("id:meter-bar")).toMatchObject({ width: root.width, height: 6 });
  // A meter with no label is the bar alone: no header row above it.
  expect(app.layout("id:plain")!.height).toBe(6);
});

test("min and max map the reading to its share of the bar", async () => {
  const app = await open("./meter.fixture.tsx");
  // 50 of 0 to 200 is a quarter of the bar.
  expect(has(app.texts(), "25%")).toBe(true);
});

test("a reading past the ends of its range stays inside them", async () => {
  const app = await open("./meter.fixture.tsx");
  expect(has(app.texts(), "100%")).toBe(true);
  expect(has(app.texts(), "0%")).toBe(true);
});

test("the app's own children are the reading, and the height is its own", async () => {
  const app = await open("./meter.fixture.tsx");
  expect(has(app.texts(), "3 of 10 seats")).toBe(true);
  // A reading given as children is the whole text: the default share is not added.
  expect(has(app.texts(), "30%")).toBe(false);
  expect(app.layout("id:owned-bar")!.height).toBe(10);
});

test("a meter's reading and value follow a signal", async () => {
  const app = await open("./meter.fixture.tsx");
  expect(has(app.texts(), "35%")).toBe(true);
  await app.press("text:More");
  await app.waitUntil(() => has(app.texts(), "78%"));
  expect(has(app.texts(), "78%")).toBe(true);
  expect(has(app.texts(), "35%")).toBe(false);
});
