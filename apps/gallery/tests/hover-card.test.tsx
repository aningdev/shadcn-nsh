import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, clock: {} };

test("a hover card opens after the pointer rests and closes on Escape", async () => {
  const app = await open("./hover-card.fixture.tsx", desktop);
  expect(app.shows("Body A")).toBe(false);
  await app.hover("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.accessibility("id:card-a")).toBeDefined();
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("Body A"));
  expect(app.shows("Body A")).toBe(false);
});

test("a hover card's custom trigger is a button that opens", async () => {
  const app = await open("./hover-card.fixture.tsx", desktop);
  // No view in between: one button carries the label the element gave.
  expect(app.count("role:button[Open B]")).toBe(1);
  await app.hover("text:Open B");
  await app.waitFor("text:Body B");
});

test("a disabled hover card trigger does not open", async () => {
  const app = await open("./hover-card.fixture.tsx", desktop);
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.hover("text:Open C");
  await app.waitUntil(() => !app.shows("Body C"));
  expect(app.shows("Body C")).toBe(false);
});

test("a hover card the app owns stays open until the app closes it", async () => {
  const app = await open("./hover-card.fixture.tsx", desktop);
  // No pointer near it: the app's flag alone shows the card.
  expect(app.shows("Body D")).toBe(false);
  await app.press("text:Pin");
  await app.waitFor("text:Body D");
  await app.press("text:Pin");
  await app.waitUntil(() => !app.shows("Body D"));
  expect(app.shows("Body D")).toBe(false);
});

test("a press still opens a popover beside a hover card", async () => {
  const app = await open("./hover-card.fixture.tsx", desktop);
  await app.press("text:Press E");
  await app.waitFor("text:Body E");
});

test("a touch screen opens a hover card on a press", async () => {
  const app = await open("./hover-card.fixture.tsx", { platform: "ios" });
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("last=true triggerPress pointer");
});
