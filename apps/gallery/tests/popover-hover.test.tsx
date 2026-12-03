import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, clock: {} };

test("a hover popover opens after the pointer rests and closes on Escape", async () => {
  const app = await open("./popover-hover.fixture.tsx", desktop);
  await app.hover("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("Body A"));
  expect(app.shows("Body A")).toBe(false);
});

test("a hover popover's custom trigger is a button that opens", async () => {
  const app = await open("./popover-hover.fixture.tsx", desktop);
  // No view in between: one button carries the label the element gave.
  expect(app.count("role:button[Open B]")).toBe(1);
  await app.hover("text:Open B");
  await app.waitFor("text:Body B");
});

test("a disabled hover popover trigger does not open", async () => {
  const app = await open("./popover-hover.fixture.tsx", desktop);
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.hover("text:Open C");
  await app.waitUntil(() => !app.shows("Body C"));
  expect(app.shows("Body C")).toBe(false);
});

test("a popover without openOnHover still opens on press", async () => {
  const app = await open("./popover-hover.fixture.tsx", desktop);
  await app.press("text:Press D");
  await app.waitFor("text:Body D");
});
