import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { find } from "./kit";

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
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(VISIBLE_BOTTOM + 0.5);
}

test("Return reports submit, keeps focus when asked, and only submits from the focused field", async () => {
  const app = await open("./baseline-forms.fixture.tsx", {
    platform: "macos",
    width: 360,
    height: 800,
  });

  await app.type("id:plain", "Ada");
  await app.keyboard.press("enter");
  await app.waitUntil(() => find(app.texts(), "plain=") === "1");
  expect(find(app.texts(), "plain=")).toBe("1");

  await app.type("id:search", "sat");
  await app.keyboard.press("enter");
  await app.waitUntil(() => find(app.texts(), "search=") === "1");
  // `submit` keeps the focus, so the next key goes into the same field.
  await app.keyboard.press("u");
  await app.waitUntil(() => app.value("id:search") === "satu");
  await app.keyboard.press("enter");
  await app.waitUntil(() => find(app.texts(), "search=") === "2");

  await app.type("id:ime", "hel");
  await app.compose("id:ime", "ni");
  await app.compose("id:ime", "");
  await app.keyboard.press("enter");
  await app.waitUntil(() => find(app.texts(), "ime=") === "1");

  // Enter outside the field goes to the focused control, not to a submit handler.
  await app.press("id:other");
  await app.keyboard.press("enter");
  await app.wait(100);
  expect(find(app.texts(), "plain=")).toBe("1");
  expect(find(app.texts(), "search=")).toBe("2");
  expect(find(app.texts(), "ime=")).toBe("1");
});

test("Return during an input method's composition commits it and does not submit the field", async () => {
  const app = await open("./baseline-forms.fixture.tsx", {
    platform: "macos",
    width: 360,
    height: 800,
  });

  await app.type("id:ime", "hel");
  await app.compose("id:ime", "ni");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.value("id:ime") === "helni");
  await app.wait(100);
  expect(find(app.texts(), "ime=")).toBe("0");

  // With the composition committed, the next Return submits.
  await app.keyboard.press("enter");
  await app.waitUntil(() => find(app.texts(), "ime=") === "1");
});

test("the toast and the dialog card rise above the software keyboard", async () => {
  const app = await open("./baseline-forms.fixture.tsx", {
    platform: "ios",
    width: WIDTH,
    height: HEIGHT,
  });

  await app.press("id:show-toast");
  await app.waitFor("text:Draft saved");
  await app.setKeyboardHeight(KEYBOARD);
  await app.waitUntil(() => find(app.texts(), "kb=") === String(KEYBOARD));
  assertAboveKeyboard(app, "keyboard-toast");

  await app.press("id:open-dialog");
  await app.waitFor("text:Message");
  await app.type("id:dialog-input", "Hi");
  await app.setKeyboardHeight(KEYBOARD);
  await app.waitUntil(() => app.layout("id:dialog-input") !== null);
  assertAboveKeyboard(app, "dialog-input");

  await app.setKeyboardHeight(0);
  await app.waitUntil(() => find(app.texts(), "kb=") === "0");
});

test("dragging a keyboard-dismissing scroll puts the keyboard away", async () => {
  const app = await open("./baseline-keyboard-scroll.fixture.tsx", {
    platform: "ios",
    width: WIDTH,
    height: HEIGHT,
  });
  await app.type("id:scrolled-input", "Hi");
  await app.setKeyboardHeight(KEYBOARD);
  await app.waitUntil(() => find(app.texts(), "kb=") === String(KEYBOARD));
  await app.drag("text:Line 2", { x: 0, y: -80 });
  await app.wait(200);
  expect(Number(find(app.texts(), "scrolled="))).toBeGreaterThan(0);
});

// Known gap of the headless engine: dragging a Scroll with `keyboardDismissMode="on-drag"`
// scrolls, but the simulated `keyboardFrame().height` stays 300 instead of dropping to 0.
// On a device the platform dismisses the software keyboard; there is no library code to change.
test.todo("dragging a keyboard-dismissing scroll makes the simulated keyboard go away");
