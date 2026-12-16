import { expect, open, test } from "nsh/test";

test("a toaster's maxVisible queues the rest, and their time starts when they enter", async () => {
  const app = await open("./toast-queue.fixture.tsx", { clock: {} });
  await app.press("Queue two");
  await app.waitFor("text:Queued 1");
  expect(app.shows("text:Queued 2")).toBe(false);
  // The first one's time runs out (the toaster's 500), and only then does the second enter.
  await app.clock!.runFor(500);
  await app.waitFor("text:Queued 1", { state: "gone" });
  await app.waitFor("text:Queued 2");
  expect(app.shows("text:Queued 2")).toBe(true);
  await app.clock!.runFor(500);
  await app.waitFor("text:Queued 2", { state: "gone" });
  expect(app.texts()).toContain("events:q1:timeout | q2:timeout");
});

test("onDismiss hears why a toast went, with the action's label", async () => {
  const app = await open("./toast-queue.fixture.tsx", { clock: {} });
  await app.press("Goes by time");
  await app.clock!.runFor(500);
  await app.waitFor("text:Time ran out", { state: "gone" });
  expect(app.texts()).toContain("events:t:timeout");

  await app.press("Closed");
  await app.waitFor("text:Closable");
  await app.press("id:c-close");
  await app.waitFor("text:Closable", { state: "gone" });
  expect(app.texts()).toContain("events:t:timeout | c:close-press");

  await app.press("Undone");
  await app.waitFor("text:Deleted");
  await app.press("text:Undo");
  await app.waitFor("text:Deleted", { state: "gone" });
  expect(app.texts()).toContain("events:t:timeout | c:close-press | a:action:Undo");

  await app.press("Dismiss one");
  await app.waitFor("text:Imperative");
  await app.press("Dismiss it");
  await app.waitFor("text:Imperative", { state: "gone" });
  expect(app.texts()).toContain("events:t:timeout | c:close-press | a:action:Undo | i:imperative");
});

test("createToaster keeps its own queue, and its side and align place it", async () => {
  const app = await open("./toast-queue.fixture.tsx", { clock: {} });
  await app.press("Drop here");
  await app.waitFor("text:Here");
  await app.press("Drop there");
  await app.waitFor("text:There");
  // Two toasters, two queues: a toast shows in one stack, not in both.
  expect(app.count("text:Here")).toBe(1);
  expect(app.count("text:There")).toBe(1);
  const here = app.layout("id:here");
  const there = app.layout("id:there");
  if (!here || !there) throw new Error("both toasts should be on screen");
  expect(there.y).toBeLessThan(here.y);
  expect(there.x).toBeLessThan(here.x);
});
