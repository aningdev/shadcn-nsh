import { expect, open, test } from "nsh/test";

test("Menu items resolve command shortcuts through keymap and keep explicit shortcuts", async () => {
  const app = await open("./menu-command.fixture.tsx", { platform: "macos" });
  await app.press("id:menu-trigger");
  await app.waitFor("text:Clear Logs");
  expect(app.shows("text:⇧⌘K")).toBe(true);
  expect(app.shows("text:⌘X")).toBe(true);
  expect(app.shows("text:Missing command")).toBe(true);
  await app.press("id:clear-item");
  await app.waitUntil(() => app.texts().includes("ran=item"));
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Clear Logs"));
});

test("Menu and ContextMenu keep closeOnPressOutside default true and honor false", async () => {
  const app = await open("./menu-command.fixture.tsx", { platform: "macos" });
  await app.press("id:stays-trigger");
  await app.waitFor("text:Stays row");
  await app.press("id:outside");
  expect(app.shows("text:Stays row")).toBe(true);
  await app.press("id:stays-trigger");
  await app.waitUntil(() => !app.shows("text:Stays row"));

  await app.press("id:closes-trigger");
  await app.waitFor("text:Closes row");
  await app.press("id:outside");
  await app.waitUntil(() => !app.shows("text:Closes row"));

  await app.rightClick("id:ctx-area");
  await app.waitFor("text:Context stays");
  await app.press("id:outside");
  expect(app.shows("text:Context stays")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Context stays"));
});
