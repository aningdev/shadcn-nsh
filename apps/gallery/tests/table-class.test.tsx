import { expect, open, test } from "nsh/test";

// A table row's look is classes: the app's `class` after them wins, a state variant of the app's
// wins only while the row is selected, and the row says to accessibility which state it is in.
const desktop = { platform: "macos" as const, reducedMotion: true };

test("a selected row reports its state to accessibility, and an unselected one does not", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  expect(app.accessibility("id:selected")?.selected).toBe(true);
  expect(app.accessibility("id:plain")?.selected).toBe(false);
});

test("an app's selected: class wins over the look's selected fill, and only when selected", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("selected-over")).toBe(fill("destructive"));
  expect(fill("selected-over-off")).toBe(fill("plain"));
  expect(fill("selected-over-off")).not.toBe(fill("destructive"));
});

test("an app's plain class still wins at rest", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("bg-over")).toBe(fill("destructive"));
});

test("an app's own accessibilityState merges over the row's selected flag", async () => {
  const app = await open("./table-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(app.accessibility("id:app-state-wins")?.selected).toBe(false);
  expect(fill("app-state-wins")).toBe(fill("plain"));
});
