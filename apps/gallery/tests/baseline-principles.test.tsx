import { expect, open, test } from "nsh/test";

import { find } from "./kit";

test("a Select picks a value with a pointer, the keyboard and a touch screen", async () => {
  const desktop = await open("./baseline-principles.fixture.tsx", { platform: "macos" });

  // Pointer: open the list and press an item.
  await desktop.press("id:pointer");
  await desktop.waitFor("text:Banana");
  await desktop.press("text:Banana");
  await desktop.waitUntil(() => find(desktop.texts(), "pointer=") === "banana");
  expect(find(desktop.texts(), "pointer=")).toBe("banana");

  // Keyboard: open the list with Down, walk the items and choose one with Return.
  await desktop.keyboard.press("tab");
  await desktop.keyboard.press("tab");
  await desktop.keyboard.press("down");
  await desktop.waitFor("text:Apple");
  await desktop.keyboard.press("down");
  await desktop.keyboard.press("down");
  await desktop.keyboard.press("enter");
  await desktop.waitUntil(() => find(desktop.texts(), "keyboard=") === "cherry");
  expect(find(desktop.texts(), "keyboard=")).toBe("cherry");

  // Touch: tap the trigger and an item.
  const phone = await open("./baseline-principles.fixture.tsx", { platform: "ios" });
  await phone.press("id:touch");
  await phone.waitFor("text:Apple");
  await phone.press("text:Apple");
  await phone.waitUntil(() => find(phone.texts(), "touch=") === "apple");
  expect(find(phone.texts(), "touch=")).toBe("apple");
});
