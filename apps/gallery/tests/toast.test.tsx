import { expect, open, test } from "nsh/test";

test("a toast composes its parts: title, description, icon, bar, action and close", async () => {
  const app = await open("./toast.fixture.tsx", { clock: {} });
  expect(app.texts()).toContain("Pinned");
  expect(app.texts()).toContain("Stays");
  for (const id of ["title", "description", "icon", "progress", "action", "close"]) {
    expect(app.shows(`id:full-${id}`)).toBe(true);
  }
  expect(app.shows("id:full-spinner")).toBe(false);
});

test("a toast without a type keeps no icon column, and an app names its close button", async () => {
  const app = await open("./toast.fixture.tsx", { clock: {} });
  expect(app.shows("id:plain-title")).toBe(true);
  expect(app.shows("id:plain-icon")).toBe(false);
  expect(app.shows("id:bare-icon")).toBe(false);
  expect(app.shows("label:Dismiss")).toBe(true);
});

test("the default close button says ui.close", async () => {
  const app = await open("./toast.fixture.tsx", { clock: {} });
  expect(app.shows("label:Close")).toBe(true);
});
