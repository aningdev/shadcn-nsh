import { expect, open, test } from "nsh/test";

import { find } from "./kit";

const offset = (app: Awaited<ReturnType<typeof open>>) => Number(find(app.texts(), "offset="));

test("a message scroller opens at its newest message", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.waitUntil(() => offset(app) > 0);
  expect(offset(app)).toBeGreaterThan(0);
  expect(app.texts()).toContain("Turn 8");
});

test("a new message follows the end while the reader is there", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.press("role:button[Send]");
  await app.waitFor("text:turns=9");
  await app.waitUntil(() => app.texts().includes("Turn 9"));
  expect(app.texts()).toContain("Turn 9");
});

test("a new message leaves a reader who scrolled up where they were", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.scroll("label:Conversation", -240);
  const before = offset(app);
  expect(before).toBeLessThan(240);
  await app.press("role:button[Send]");
  await app.waitFor("text:turns=9");
  await app.waitUntil(() => offset(app) === before);
  expect(offset(app)).toBe(before);
  expect(app.texts()).not.toContain("Turn 9");
});

test("the button takes a reader back to the end", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.scroll("label:Conversation", -240);
  const up = offset(app);
  await app.press("label:Scroll to end");
  await app.waitUntil(() => offset(app) > up);
  expect(offset(app)).toBeGreaterThan(up);
  expect(app.texts()).toContain("Turn 8");
});

test("the button's label follows its direction", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.scroll("label:Conversation", -240);
  expect(app.accessibility("label:Scroll to end")).not.toBeNull();
  await app.press("role:button[Reverse]");
  await app.waitUntil(() => app.accessibility("label:Scroll to start") !== null);
  expect(app.accessibility("label:Scroll to end")).toBeNull();
});

test("a command scrolls to a message by its key", async () => {
  const app = await open("./message-scroller.fixture.tsx");
  await app.waitUntil(() => offset(app) > 240);
  expect(offset(app)).toBeGreaterThan(240);
  await app.press("role:button[Jump to 2]");
  await app.waitUntil(() => offset(app) < 240);
  expect(offset(app)).toBeLessThan(240);
  expect(app.texts()).toContain("Turn 1");
});
