import { expect, open, test } from "nsh/test";

const FIXTURE = "./choice-row.fixture.tsx";

test("a choice's label sits beside its box or ring, centered on it", async () => {
  const app = await open(FIXTURE);
  for (const [mark, label] of [
    ["id:check-box", "text:Weekly digest"],
    ["id:radio-ring", "text:Team plan"],
  ] as const) {
    const box = app.layout(mark)!;
    const text = app.layout(label)!;
    expect(text.x).toBeGreaterThan(box.x + box.width);
    expect(Math.abs(text.y + text.height / 2 - (box.y + box.height / 2))).toBeLessThan(1.5);
  }
});

test("a switch's label sits beside its track, centered in the row", async () => {
  const app = await open(FIXTURE);
  const row = app.layout("id:switch")!;
  const text = app.layout("text:Automatic updates")!;
  expect(text.x).toBeGreaterThan(row.x + 20);
  expect(Math.abs(text.y + text.height / 2 - (row.y + row.height / 2))).toBeLessThan(1.5);
});

test("a long label wraps beside the box, inside the row", async () => {
  const app = await open(FIXTURE);
  const row = app.layout("id:long")!;
  const box = app.layout("id:long-box")!;
  const text = app.layout(
    "text:A label long enough to need more than one line in a narrow column of settings",
  )!;
  expect(box.width).toBe(app.layout("id:check-box")!.width);
  expect(text.x).toBeGreaterThan(box.x + box.width);
  expect(text.x + text.width).toBeLessThanOrEqual(row.x + row.width + 0.5);
  expect(text.height).toBeGreaterThan(app.layout("text:Weekly digest")!.height);
});

test("the app's style still lays the row out its own way", async () => {
  const app = await open(FIXTURE);
  const box = app.layout("id:column-box")!;
  expect(app.layout("text:Under its box")!.y).toBeGreaterThanOrEqual(box.y + box.height);
});
