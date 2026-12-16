import { expect, open, test } from "nsh/test";

const windows = { platform: "windows" as const };

test("a menubar item with command takes its shortcut from the keymap", async () => {
  const app = await open("./menubar-command.fixture.tsx", windows);
  await app.press("text:File");
  await app.waitFor("text:New Window");
  expect(app.texts()).toContain("Ctrl+N");
  // An explicit shortcut wins over the command's keystroke.
  expect(app.texts()).toContain("Ctrl+S");
  expect(app.texts()).not.toContain("Ctrl+B");
});

test("a menubar item with command still runs its own action", async () => {
  const app = await open("./menubar-command.fixture.tsx", windows);
  await app.press("text:File");
  await app.press("text:New Window");
  await app.waitUntil(() => app.texts().includes("picked new"));
});
