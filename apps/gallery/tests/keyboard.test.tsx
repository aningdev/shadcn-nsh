import { expect, test } from "nsh/test";

import { type App, openGallery } from "./kit";

const WIDTH = 390;
const HEIGHT = 844;
const KEYBOARD = 300;
const VISIBLE_BOTTOM = HEIGHT - KEYBOARD;

function assertAboveKeyboard(app: App, testID: string) {
  const bounds = app.layout(`id:${testID}`);
  if (!bounds) throw new Error(`no layout for ${testID}`);
  expect({ testID, hidden: bounds.hidden, clipped: bounds.clipped }).toEqual({
    testID,
    hidden: false,
    clipped: false,
  });
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(VISIBLE_BOTTOM + 0.5);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(WIDTH + 0.5);
}

test("a focused field and textarea stay above the raised keyboard", async () => {
  const app = await openGallery("./keyboard.fixture.tsx", {
    platform: "ios",
    width: WIDTH,
    height: HEIGHT,
  });

  await app.type("id:form-input", "Ada");
  await app.setKeyboardHeight(KEYBOARD);
  assertAboveKeyboard(app, "form-input");

  await app.type("id:form-textarea", "Hello");
  assertAboveKeyboard(app, "form-textarea");
});

test("fields in a bottom sheet stay above the keyboard", async () => {
  const app = await openGallery("./keyboard.fixture.tsx", {
    platform: "ios",
    width: WIDTH,
    height: HEIGHT,
  });

  await app.press("id:open-sheet");
  await app.type("id:sheet-input", "Hi");
  await app.setKeyboardHeight(KEYBOARD);
  assertAboveKeyboard(app, "sheet-input");

  await app.type("id:sheet-textarea", "Hello");
  assertAboveKeyboard(app, "sheet-textarea");

  // Putting the keyboard away returns the field to the full viewport.
  await app.setKeyboardHeight(0);
  const restored = app.layout("id:sheet-textarea");
  if (!restored) throw new Error("no layout for sheet-textarea");
  expect(restored.hidden).toBe(false);
  expect(restored.clipped).toBe(false);
  expect(restored.y + restored.height).toBeLessThanOrEqual(HEIGHT + 0.5);
  expect(restored.y + restored.height).toBeGreaterThan(VISIBLE_BOTTOM);
});
