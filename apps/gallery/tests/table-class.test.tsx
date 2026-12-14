import { expect, open, test } from "nsh/test";

// A table row's look is classes: the app's `class` after them wins, and a `Table` row carries no
// chosen state of its own — `DataTable` owns the selection.
const desktop = { platform: "macos" as const, reducedMotion: true };

test("a Table row states no chosen state of its own", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  expect(app.accessibility("id:plain")?.selected).toBe(false);
});

test("an app's class wins over the row's look at rest", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("bg-over")).toBe(fill("destructive"));
  expect(fill("tinted")).not.toBe(fill("plain"));
});
