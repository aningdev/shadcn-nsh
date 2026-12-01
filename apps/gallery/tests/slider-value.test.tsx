import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((text) => text.startsWith(prefix))?.slice(prefix.length);

test("showValue prints the value, formats it, and takes a class, a style and a child", async () => {
  const app = await open("./slider-value.fixture.tsx", { platform: "macos" });
  const brand = find(app.texts(), "brand=");

  // `true` prints the value the app holds, and a function formats it.
  expect(app.texts()).toContain("40");
  expect(app.texts()).toContain("72%");
  // `valueClass` widens the column, and `valueStyle` colours the readout over its default.
  const wide = app.layout("text:60%")!;
  expect(wide.width).toBe(64);
  expect(app.spanStyle("text:60%").color).toBe(brand);
  expect(app.spanStyle("text:72%").color).not.toBe(brand);
  // A child stands in the readout's place, and the app's number is not printed twice.
  expect(app.texts()).toContain("Locked");
  expect(app.count("text:40")).toBe(1);
  // An uncontrolled slider's readout starts at `defaultValue` and follows the user from there.
  expect(app.texts()).toContain("own 30");
  await app.drag("label:Own", { x: 40 });
  const own = app.texts().find((text) => text.startsWith("own "));
  expect(own).toMatch(/^own \d+$/);
  expect(own).not.toBe("own 30");
  // Vertical, the readout goes above the rail: a column, not the horizontal row.
  const readout = app.layout("text:50%")!;
  expect(readout.width).toBeGreaterThan(0);
  expect(readout.y).toBeLessThan(app.layout("label:Vertical")!.y);
});
