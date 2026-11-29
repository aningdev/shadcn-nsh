import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("string trigger opens the popover and reports one change", async () => {
  const app = await open("./popover.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
});

test("an element trigger is the button itself and keeps its own press", async () => {
  const app = await open("./popover.fixture.tsx");
  // No view in between: one button carries the label the element gave.
  expect(app.count("role:button[Open B]")).toBe(1);
  await app.press("text:Open B");
  await app.waitFor("text:Body B");
  await app.waitFor("text:custom pressed 1");
});

test("trigger follows a disabled that changes after mount", async () => {
  const app = await open("./popover.fixture.tsx");
  await app.press("text:Flip");
  await app.wait(100);
  expect(app.enabled("text:Open C")).toBe(false);
});

test("a disabled trigger does not open, string or custom", async () => {
  const app = await open("./popover.fixture.tsx");
  await app.press("text:Flip");
  await app.wait(100);
  await app.press("text:Open C").catch(() => {});
  await app.press("text:Open D").catch(() => {});
  await app.wait(100);
  expect(app.shows("Body C")).toBe(false);
  expect(app.shows("Body D")).toBe(false);
});

test("a string trigger keeps its open fill and reports expanded until it closes", async () => {
  const app = await open("./popover.fixture.tsx", desktop);
  await app.hover("text:after");
  const resting = app.viewStyle("role:button[Open A]")?.backgroundColor ?? null;
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  await app.hover("text:after");
  expect(app.accessibility("role:button[Open A]")?.expanded).toBe(true);
  const expanded = app.viewStyle("role:button[Open A]")?.backgroundColor ?? null;
  expect(expanded).not.toBe(null);
  expect(expanded).not.toBe(resting);
  await app.keyboard.press("escape");
  await app.wait(400);
  expect(app.shows("Body A")).toBe(false);
  expect(app.accessibility("role:button[Open A]")?.expanded).toBe(false);
  expect(app.viewStyle("role:button[Open A]")?.backgroundColor ?? null).toBe(resting);
});

test("an element trigger receives the open state from the popover itself", async () => {
  const app = await open("./popover.fixture.tsx", desktop);
  await app.hover("text:after");
  const resting = app.viewStyle("role:button[Open B]")?.backgroundColor ?? null;
  await app.press("text:Open B");
  await app.waitFor("text:Body B");
  await app.hover("text:after");
  expect(app.accessibility("role:button[Open B]")?.expanded).toBe(true);
  const expanded = app.viewStyle("role:button[Open B]")?.backgroundColor ?? null;
  expect(expanded).not.toBe(null);
  expect(expanded).not.toBe(resting);
  await app.keyboard.press("escape");
  await app.wait(400);
  expect(app.viewStyle("role:button[Open B]")?.backgroundColor ?? null).toBe(resting);
});
