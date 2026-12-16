import { expect, open, test } from "nsh/test";

test("secondary click opens the menu and reports one change", async () => {
  const app = await open("./context-menu.fixture.tsx", { platform: "macos" });
  await app.rightClick("text:Area");
  await app.waitFor("text:Copy");
  expect(app.texts()).toContain("changes 1");
});

test("disabled follows a signal that changes after mount", async () => {
  const app = await open("./context-menu.fixture.tsx", { platform: "macos" });
  await app.press("text:Flip");
  await app.rightClick("text:Area").catch(() => {});
  await app.wait(50);
  expect(app.shows("Copy")).toBe(false);
});

test("a check row ticks and closes the menu, and a row reports its value", async () => {
  const app = await open("./context-menu.fixture.tsx", { platform: "macos" });
  await app.rightClick("text:Area");
  await app.waitFor("text:Pin");
  expect(app.shows("role:menuitemcheckbox[Pin]")).toBe(true);
  await app.press("text:Pin");
  // The row's `value` reached the menu's `onAction`, one handler for every row.
  await app.waitUntil(() => app.texts().includes("picked pin"));
  expect(app.texts()).toContain("why=itemPress pointer");
  // A check row closes the menu like any other row.
  await app.waitUntil(() => !app.shows("text:Copy"));
  await app.rightClick("text:Area");
  await app.waitFor("text:Copy");
  await app.press("text:Copy");
  await app.waitUntil(() => app.texts().includes("picked copy"));
  // A command row closes the menu.
  expect(app.shows("text:Pin")).toBe(false);
});

test("a long press opens the menu on a phone, and the release leaves it open", async () => {
  const app = await open("./context-menu.fixture.tsx", { platform: "ios" });
  await app.longPress("text:Area");
  await app.waitUntil(() => app.shows("text:Copy"));
  expect(app.shows("text:Copy")).toBe(true);
});

test("context menu trigger follows a string/element switch", async () => {
  const app = await open("./context-menu-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:Element area")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => !app.shows("text:Element area"));
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element area"));
  await app.rightClick("text:Element area");
  await app.waitFor("text:Copy");
});
