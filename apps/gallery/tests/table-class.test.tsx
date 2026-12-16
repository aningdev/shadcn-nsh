import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// A table row's look is classes: the app's `class` after them wins, and a `Table` row carries no
// chosen state of its own — `DataTable` owns the selection.

test("a Table row states no chosen state of its own", async () => {
  const app = await openGallery("./table-class.fixture.tsx");
  expect(app.accessibility("id:plain")?.selected).toBe(false);
});

test("an app's class wins over the row's look at rest", async () => {
  const app = await openGallery("./table-class.fixture.tsx");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("bg-over")).toBe(fill("destructive"));
  expect(fill("tinted")).not.toBe(fill("plain"));
});
