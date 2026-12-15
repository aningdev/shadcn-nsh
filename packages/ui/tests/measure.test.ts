// The one geometry writer: a box's size and page position as signals that stay undefined until a
// layout or a view reports them, written only when the value changes, and one read of a view.

import { expect, mock, test } from "bun:test";

let writes = 0;

await mock.module("nsh", () => ({
  inputModality: () => null,
  signal: (value: unknown) => {
    let current = value;
    const read = () => current;
    read.set = (next: unknown) => {
      writes += 1;
      current = next;
    };
    read.get = () => current;
    return read;
  },
}));

const { createMeasure } = await import("../lib/measure");
import type { ViewRef } from "nsh";

const viewWith = (box: unknown) => ({ measure: async () => box }) as unknown as ViewRef;

const box = (width: number, height: number, x = 0, y = 0) => ({
  bounds: { size: { width, height } },
  pagePosition: { x, y },
});

test("createMeasure starts undefined and records a layout box", () => {
  const measure = createMeasure();
  expect([measure.width(), measure.height(), measure.pageX(), measure.pageY()]).toEqual([
    undefined,
    undefined,
    undefined,
    undefined,
  ]);
  measure.set({ width: 40, height: 24, pagePosition: { x: 2, y: 3 } });
  expect([measure.width(), measure.height(), measure.pageX(), measure.pageY()]).toEqual([
    40, 24, 2, 3,
  ]);
});

test("createMeasure writes only what changed, and nothing for no box", () => {
  const measure = createMeasure();
  measure.set({ width: 10, height: 5, pagePosition: { x: 1, y: 1 } });
  writes = 0;
  measure.set({ width: 10, height: 5, pagePosition: { x: 1, y: 1 } });
  expect(writes).toBe(0);
  measure.set({ width: 10, height: 6, pagePosition: { x: 1, y: 1 } });
  expect(writes).toBe(1);
  measure.set(null);
  measure.set(undefined);
  expect(writes).toBe(1);
});

test("createMeasure leaves the page position alone when a layout reports only a size", () => {
  const measure = createMeasure();
  measure.set({ width: 10, height: 5, pagePosition: { x: 7, y: 8 } });
  measure.set({ width: 12, height: 5 });
  expect([measure.width(), measure.pageX(), measure.pageY()]).toEqual([12, 7, 8]);
});

test("measure reads a view once, normalizes its box and records it", async () => {
  const measure = createMeasure();
  writes = 0;
  const reported = await measure.measure(viewWith(box(30, 20, 4, 5)));
  expect(reported).toEqual({ width: 30, height: 20, pagePosition: { x: 4, y: 5 } });
  expect([measure.width(), measure.height(), measure.pageX(), measure.pageY()]).toEqual([
    30, 20, 4, 5,
  ]);
  expect(writes).toBe(4);
  await measure.measure(viewWith(box(30, 20, 4, 5)));
  expect(writes).toBe(4);
});

test("measure reports nothing for a view with no box and for no view", async () => {
  const measure = createMeasure();
  expect(await measure.measure(undefined)).toBeUndefined();
  expect(await measure.measure(null)).toBeUndefined();
  expect(await measure.measure(viewWith(undefined))).toBeUndefined();
  expect(measure.width()).toBeUndefined();
});
