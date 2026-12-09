import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length);

// A desktop group lays its panels a point (`HANDLE_SIZE` in `nsh/base`) apart, room for its handle's
// line; `nsh-testing` has laid them out that way since 0.9 (0.8.1 had no gap on a desktop).
const HANDLE_SIZE = 1;

// `app.layout` around a group names the handle's band, the whole hit area, never the hairline
// inside it: the line the group draws is read from a view wearing the theme's hairline, and where the
// handle sits is read from the band.
test("a Separator and a line drawn elsewhere are the theme's hairline, in its color", async () => {
  const app = await open("./divider.fixture.tsx");
  const rule = app.layout("id:rule")?.height;
  expect(rule).toBe(3);
  expect(find(app.texts(), "across=")).toBe(String(rule));
  expect(find(app.texts(), "along=")).toBe(String(rule));
  expect(find(app.texts(), "dock=")).toBe(String(rule));
  expect(app.viewStyle("id:across")?.backgroundColor).toBe(
    app.viewStyle("id:rule")?.backgroundColor,
  );
});

test("a Resizable handle's band sits on the seam between its panels", async () => {
  const app = await open("./divider.fixture.tsx");
  // Across: a band as tall as its group, centred on the columns' seam.
  const across = app.layout("label:Resize columns");
  const left = app.layout("id:left-pane");
  const right = app.layout("id:right-pane");
  expect(across?.height).toBe(60);
  expect(across?.width ?? 0).toBeLessThan(60);
  expect(
    Math.abs((across?.x ?? 0) + (across?.width ?? 0) / 2 - ((left?.x ?? 0) + (left?.width ?? 0))),
  ).toBeLessThanOrEqual(1);
  expect(right?.x).toBe((left?.x ?? 0) + (left?.width ?? 0) + HANDLE_SIZE);
  // Along: the same, turned a quarter.
  const along = app.layout("label:Resize rows");
  const top = app.layout("id:top-pane");
  const bottom = app.layout("id:bottom-pane");
  expect(along?.width).toBe(300);
  expect(along?.height ?? 0).toBeLessThan(300);
  expect(
    Math.abs((along?.y ?? 0) + (along?.height ?? 0) / 2 - ((top?.y ?? 0) + (top?.height ?? 0))),
  ).toBeLessThanOrEqual(1);
  expect(bottom?.y).toBe((top?.y ?? 0) + (top?.height ?? 0) + HANDLE_SIZE);
});
