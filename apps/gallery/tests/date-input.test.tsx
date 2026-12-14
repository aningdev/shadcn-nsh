import { expect, open, test } from "nsh/test";

const options = { platform: "macos" } as const;

test("segments follow the locale's order", async () => {
  for (const [locale, order] of [
    ["en-US", ["month", "day", "year"]],
    ["es-ES", ["day", "month", "year"]],
  ] as const) {
    const app = await open("./date-input.fixture.tsx", { ...options, locale });
    const xs = order.map((type) => app.layout(`id:day-${type}`)?.x ?? 0);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);
  }
});

test("the arrows step one segment and leave the others", async () => {
  const app = await open("./date-input.fixture.tsx", options);
  await app.press("id:day-year");
  await app.keyboard.press("up");
  expect(app.texts()).toContain("2027-12-14");
});

test("typing a complete segment moves to the next one", async () => {
  const app = await open("./date-input.fixture.tsx", options);
  await app.press("id:day-month");
  await app.keyboard.press("0");
  await app.keyboard.press("7");
  await app.keyboard.press("0");
  await app.keyboard.press("5");
  expect(app.texts()).toContain("2026-07-05");
});

test("an empty segment leaves the value null", async () => {
  const app = await open("./date-input.fixture.tsx", options);
  await app.press("id:day-day");
  await app.keyboard.press("backspace");
  expect(app.texts()).toContain("null");
});

test("a value outside min/max is marked invalid", async () => {
  const app = await open("./date-input.fixture.tsx", options);
  expect(app.viewStyle("id:invalid")?.opacity).toBe(0.5);
});

test("a 24-hour locale types the time to the minute", async () => {
  const app = await open("./date-input.fixture.tsx", { ...options, locale: "en-GB" });
  await app.press("id:minute-hour");
  await app.keyboard.press("1");
  await app.keyboard.press("1");
  await app.keyboard.press("3");
  await app.keyboard.press("0");
  expect(app.texts()).toContain("2026-12-14T11:30");
});
