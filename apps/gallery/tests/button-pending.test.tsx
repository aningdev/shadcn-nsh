import { expect, open, test } from "nsh/test";

test("an async onPress makes Button pending until it settles and drops repeat presses", async () => {
  const app = await open("./button-pending.fixture.tsx");
  await app.press("text:Save");
  await app.waitFor("text:save busy true");
  expect(app.accessibility("role:button[Save]")?.busy).toBe(true);
  await app.press("role:button[Save]");
  expect(app.texts()).toContain("save presses 1");
  await app.press("text:Finish save");
  await app.waitFor("text:save done true");
  await app.waitFor("text:save busy false");
  expect(app.accessibility("role:button[Save]")?.busy).toBe(false);
  await app.press("role:button[Save]");
  await app.waitFor("text:save presses 2");
});

test("an explicit pending={false} wins over a Promise onPress", async () => {
  const app = await open("./button-pending.fixture.tsx");
  await app.press("role:button[Forced]");
  await app.waitFor("text:forced presses 1");
  expect(app.accessibility("role:button[Forced]")?.busy).toBe(false);
  await app.press("role:button[Forced]");
  await app.waitFor("text:forced presses 2");
  expect(app.accessibility("role:button[Forced]")?.busy).toBe(false);
  await app.press("text:Finish forced");
});

test("a rejected onPress ends pending and allows the next press", async () => {
  const app = await open("./button-pending.fixture.tsx");
  await app.press("role:button[Fail]");
  await app.waitFor("text:fail pending 1");
  expect(app.accessibility("role:button[Fail]")?.busy).toBe(true);
  await app.press("role:button[Fail]");
  expect(app.texts()).toContain("fail pending 1");
  await app.press("text:Reject fail");
  await app.waitFor("text:fail rejected 1");
  await app.waitUntil(() => app.accessibility("role:button[Fail]")?.busy === false);
  expect(app.accessibility("role:button[Fail]")?.busy).toBe(false);
  await app.press("role:button[Fail]");
  await app.waitFor("text:fail pending 2");
});

test("IconButton and RoundButton show pending for an async onPress", async () => {
  const app = await open("./button-pending.fixture.tsx");
  await app.press("role:button[Sync]");
  await app.waitFor("text:sync presses 1");
  expect(app.accessibility("role:button[Sync]")?.busy).toBe(true);
  await app.press("role:button[Sync]");
  expect(app.texts()).toContain("sync presses 1");
  await app.press("role:button[Play]");
  await app.waitFor("text:play presses 1");
  expect(app.accessibility("role:button[Play]")?.busy).toBe(true);
  await app.press("role:button[Play]");
  expect(app.texts()).toContain("play presses 1");
  await app.press("text:Finish sync");
  await app.waitUntil(() => app.accessibility("role:button[Sync]")?.busy === false);
  await app.press("text:Finish play");
  await app.waitUntil(() => app.accessibility("role:button[Play]")?.busy === false);
});

test("pending keeps a Button's width with and without a leading icon, and an IconButton's box", async () => {
  const app = await open("./button-pending.fixture.tsx");
  const pairs = [
    ["pending-icon-rest", "pending-icon-pending"],
    ["pending-iconbutton-rest", "pending-iconbutton-pending"],
  ] as const;
  for (const [restId, pendingId] of pairs) {
    const rest = app.layout(`id:${restId}`);
    const pending = app.layout(`id:${pendingId}`);
    expect(rest).toBeDefined();
    expect(pending).toBeDefined();
    expect(pending?.width).toBe(rest?.width);
    expect(pending?.height).toBe(rest?.height);
  }
});
