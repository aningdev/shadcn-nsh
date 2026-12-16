import { expect, open, test } from "nsh/test";

test("a toast's action label reads in the primary's foreground on its fill", async () => {
  for (const colorScheme of ["light", "dark"] as const) {
    const app = await open("./toast-action.fixture.tsx", { clock: {}, colorScheme });
    await app.waitFor("text:Undo");
    const label = app.spanStyle("text:Undo").color;
    expect(label).toBe(app.spanStyle("text:On primary").color);
    expect(label).not.toBe(app.spanStyle("text:Primary").color);
  }
});

test("a toast with an action draws the action button, and presses it", async () => {
  const app = await open("./toast-action.fixture.tsx", { clock: {}, colorScheme: "light" });
  await app.waitFor("text:Undo");
  expect(app.enabled("text:Undo")).toBe(true);

  await app.press("text:Undo");

  // The button ran the toast's action, and the toast left with that label as its reason.
  expect(app.texts()).toContain("events:undone");
  await app.waitFor("text:Undo", { state: "gone" });
  expect(app.texts().some((line) => line === "events:undone,dismissed:action:Undo")).toBe(true);
});
