import { expect, open, test } from "nsh/test";

test("past maxVisible the oldest steps out of sight, its time running, and comes back", async () => {
  const app = await open("./toast-queue.fixture.tsx", { clock: {} });
  await app.press("Raise two");
  // The newer one shows at once; the older steps out of sight under the toaster's limit of one.
  await app.waitFor("text:Raised 2");
  expect(app.shows("text:Raised 1")).toBe(false);
  // The newer one's 500 runs out first, and the older one, still counting, comes back.
  await app.clock!.runFor(500);
  await app.waitFor("text:Raised 2", { state: "gone" });
  await app.waitFor("text:Raised 1");
  // Its 1000 started when it was raised, so 500 more ends it.
  await app.clock!.runFor(500);
  await app.waitFor("text:Raised 1", { state: "gone" });
  expect(app.texts()).toContain("events:r2:timeout | r1:timeout");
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

test("createToaster keeps its own toasts, and its side and align place it", async () => {
  const app = await open("./toast-queue.fixture.tsx", { clock: {} });
  await app.press("Drop here");
  await app.waitFor("text:Here");
  await app.press("Drop there");
  await app.waitFor("text:There");
  // Two toasters, two stacks: a toast shows in one stack, not in both.
  expect(app.count("text:Here")).toBe(1);
  expect(app.count("text:There")).toBe(1);
  const here = app.layout("id:here");
  const there = app.layout("id:there");
  if (!here || !there) throw new Error("both toasts should be on screen");
  expect(there.y).toBeLessThan(here.y);
  expect(there.x).toBeLessThan(here.x);
});
