import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("string trigger opens the popover and reports one change", async () => {
  const app = await open("./popover.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
  expect(app.texts()).toContain("last=true triggerPress pointer");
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
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
});

test("a disabled trigger does not open, string or custom", async () => {
  const app = await open("./popover.fixture.tsx", { clock: {} });
  await app.press("text:Flip");
  await app.press("text:Open C").catch(() => {});
  await app.press("text:Open D").catch(() => {});
  await app.clock!.runFor(50);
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
  await app.waitUntil(() => !app.shows("Body A"));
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
  await app.waitUntil(
    () => (app.viewStyle("role:button[Open B]")?.backgroundColor ?? null) === resting,
  );
  expect(app.viewStyle("role:button[Open B]")?.backgroundColor ?? null).toBe(resting);
});

// The trigger follows an icon and a variant that arrive after mount: the square button, the label's
// button and the element are each an `If` host, so a later `icon` no longer reaches the label's
// button (which threw in its hit slop).
test("a trigger follows a later size and variant", async () => {
  const app = await open("./popover.fixture.tsx", desktop);

  const wide = app.layout("id:shape-trigger")!;
  const quiet = app.viewStyle("id:shape-trigger")?.backgroundColor;

  await app.press("text:Resize");
  const square = app.layout("id:shape-trigger")!;
  expect(square.width).toBeLessThan(wide.width);
  // The square button is still named by the string child, and still opens the popover.
  expect(app.accessibility("id:shape-trigger")?.label).toBe("Shapes");
  await app.press("id:shape-trigger");
  await app.waitFor("text:Shape body");
  await app.keyboard.press("escape");

  await app.press("text:Retone");
  await app.waitUntil(() => app.viewStyle("id:shape-trigger")?.backgroundColor !== quiet);
  expect(app.viewStyle("id:shape-trigger")?.backgroundColor).not.toBe(quiet);
});
