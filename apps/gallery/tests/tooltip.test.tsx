import { expect, open, test } from "nsh/test";

test("hovering a string trigger shows the tip", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Hover A");
  await app.waitFor("text:Tip A");
  expect(app.texts()).toContain("last=true hover programmatic");
});

test("hovering a custom trigger shows the tip", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Hover B");
  await app.waitFor("text:Tip B");
});

test("a shortcut tooltip shows the label and its key in one row", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Hover C");
  await app.waitFor("text:Delete forever");
  await app.waitFor("text:mod+k");
  const label = app.layout("text:Delete forever");
  const key = app.layout("text:mod+k");
  expect(key?.y).toBe(label?.y);
  expect(key?.x ?? 0).toBeGreaterThan(label?.x ?? 0);
  const texts = app.texts();
  expect(texts.indexOf("mod+k")).toBe(texts.indexOf("Delete forever") + 1);
});

test("a rich tooltip shows its title, a row per item and their notes", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Hover D");
  await app.waitFor("text:Approved by 3 reviewers");
  await app.waitFor("text:Alex Chen");
  await app.waitFor("text:2h ago");
  expect(app.layout("text:Alex Chen")?.y).toBe(app.layout("text:2h ago")?.y);
  expect(app.layout("text:Alex Chen")?.y ?? 0).toBeGreaterThan(
    app.layout("text:Approved by 3 reviewers")?.y ?? 0,
  );
});

test("a tooltip forwards its side, offset and style to the bubble", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.waitFor("text:Tip E");
  const trigger = app.layout("text:Hover E");
  const bubble = app.layout("id:tip-e");
  if (!trigger || !bubble) throw new Error("the trigger and the bubble are on screen");
  expect(bubble.width).toBe(120);
  expect(bubble.y).toBeGreaterThan(trigger.y + trigger.height + 18);
  expect(bubble.x).toBeGreaterThanOrEqual(0);
});

test("trigger follows a disabled that changes after mount", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Hover A"));
  expect(app.enabled("text:Hover A")).toBe(false);
});

test("a tooltip on a menu trigger shows the tip and keeps the press", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos", clock: {} });
  await app.hover("text:Actions");
  await app.waitFor("text:More actions");
  await app.press("text:Actions");
  await app.waitFor("text:Choose");
  await app.press("text:Choose");
  await app.waitFor("text:picked chosen");
});

test("tooltip trigger follows a string/element switch", async () => {
  const app = await open("./tooltip-kind.fixture.tsx", { platform: "macos", clock: {} });
  expect(app.shows("text:String hover")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element hover"));
  expect(app.shows("text:String hover")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String hover"));
  expect(app.shows("text:Element hover")).toBe(false);
});
