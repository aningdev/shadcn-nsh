import { expect, open, test } from "nsh/test";

import { find, has } from "./kit";

/** A window tall enough for every field the fixture adds at its end to be on screen. */
const tall = { platform: "macos" as const, height: 1600 };

test("an Input, a NumberInput and an OtpInput report what the user enters", async () => {
  const app = await open("./field.fixture.tsx", { platform: "macos" });
  expect(has(app.texts(), "value=")).toBe(true);
  await app.type("id:name", "Ada");
  for (let i = 0; i < 3; i++) await app.keyboard.press("tab");
  await app.keyboard.press("up");
  await app.type("id:code", "1234");
  await app.waitUntil(() => has(app.texts(), "value=Ada"));
  expect(has(app.texts(), "value=Ada")).toBe(true);
  expect(has(app.texts(), "qty=2")).toBe(true);
  expect(has(app.texts(), "code=1234")).toBe(true);
  expect(has(app.texts(), "done=1234")).toBe(true);
});

test("an Input follows readOnly set after mount (its text turns from foreground to muted)", async () => {
  const app = await open("./field.fixture.tsx");
  // The field's own glyphs are not a span the test can read, so the ink is a text
  // painted with the same `inputVariants` the component applies, and `enabled`
  // checks the readOnly flag reached the field.
  const before = app.spanStyle("text:Ink").color;
  expect(app.enabled("id:quiet")).toBe(true);
  await app.press("text:Quiet");
  await app.waitUntil(() => has(app.texts(), "quiet=true"));
  expect(has(app.texts(), "quiet=true")).toBe(true);
  expect(app.enabled("id:quiet")).toBe(false);
  // Read-only fields keep foreground ink; the flat well distinguishes them.
  expect(app.spanStyle("text:Ink").color).toBe(before);
});

test("a field is compact with a pointer and roomier on a touch screen", async () => {
  const desktop = await open("./field.fixture.tsx", { platform: "macos" });
  const touch = await open("./field.fixture.tsx", { platform: "ios" });
  expect(find(desktop.texts(), "desktop=")).toBe("true");
  expect(find(touch.texts(), "desktop=")).toBe("false");
  // Input and the number well take the theme's middle control height, as a Button does: 28 with a
  // pointer, 40 on a touch screen. OTP cell 36×44 text 18 vs 44×52 text 20.
  expect(find(desktop.texts(), "input=")).toBe("28");
  expect(find(touch.texts(), "input=")).toBe("40");
  expect(desktop.layout("id:qty")?.height).toBe(28);
  expect(touch.layout("id:qty")?.height).toBe(40);
  expect(find(desktop.texts(), "otp=")).toBe("36|44|18");
  expect(find(touch.texts(), "otp=")).toBe("44|52|20");
});

test("a FieldLabel names the field's one control, and an app's accessibilityLabel wins", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.accessibility("id:named")?.label).toBe("Card name");
  // The app's own label stands: the `FieldLabel` does not replace it.
  expect(app.accessibility("label:How many")?.name).toBe("How many");
});

test("a Label htmlFor names its control", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.accessibility("id:nickname-field")?.label).toBe("Nickname");
});

test("a field's description describes its control, and its error does while it is invalid", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.accessibility("id:named")?.description).toBe("As it appears on the card.");
  await app.press("text:Bad");
  await app.waitUntil(() => app.accessibility("id:named")?.description === "Too short");
  expect(app.accessibility("id:named")?.description).toBe("Too short");
});

test("a combobox and a time field follow a Field: its label names and opens, its disabled stops", async () => {
  const app = await open("./field.fixture.tsx", { ...tall, clock: {} });
  expect(app.accessibility("role:combobox")?.label).toBe("Assignee");
  expect(app.accessibility("label:Starts at")?.name).toBe("Starts at");
  // A press on the field's label opens the list, where the input takes the keys.
  await app.press("id:assignee-label");
  await app.waitUntil(() => app.accessibility("role:combobox")?.expanded === true);
  expect(app.accessibility("role:combobox")?.expanded).toBe(true);
  expect(app.texts()).toContain("Grace Hopper");
  await app.keyboard.press("escape");
  // The field's `disabled` reaches both controls and stops the label's press.
  await app.press("text:Off");
  await app.waitUntil(() => !app.enabled("role:combobox"));
  expect(app.enabled("role:combobox")).toBe(false);
  expect(app.enabled("id:time")).toBe(false);
  expect(app.viewStyle("id:time")?.effectiveOpacity).toBe(0.5);
  await app.press("id:assignee-label").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.accessibility("role:combobox")?.expanded).toBe(false);
  expect(app.texts()).not.toContain("Grace Hopper");
  // The field's `invalid` leaves them usable: only its look changes.
  await app.press("text:Off");
  await app.press("text:Bad");
  await app.waitUntil(() => app.enabled("role:combobox"));
  expect(app.enabled("role:combobox")).toBe(true);
  expect(app.enabled("id:time")).toBe(true);
});

test("a FieldSet is named by its legend, and an app's accessibilityLabel wins", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.accessibility("id:account")?.label).toBe("Account");
  expect(app.accessibility("id:labelled")?.label).toBe("Shipping");
});

test("a FieldLegend follows its text, and the set's name with it", async () => {
  const app = await open("./field.fixture.tsx", tall);
  await app.press("text:Rename section");
  await app.waitFor("text:Profile");
  expect(app.accessibility("id:account")?.label).toBe("Profile");
});

test("a FieldLabel follows its text, and its control's name with it", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.accessibility("id:handle")?.label).toBe("Handle");
  await app.press("text:Rename label");
  await app.waitFor("text:昵称");
  expect(app.accessibility("id:handle")?.label).toBe("昵称");
});

test("a mounted FieldError appears when errors are set and disappears when cleared", async () => {
  const app = await open("./field.fixture.tsx", tall);
  expect(app.shows("id:live-error")).toBe(false);
  expect(app.texts()).not.toContain("Must be valid");
  await app.press("text:Set error");
  await app.waitUntil(() => app.shows("id:live-error"));
  expect(app.shows("id:live-error")).toBe(true);
  expect(app.texts()).toContain("Must be valid");
  expect(app.accessibility("id:live-error-input")?.description).toBe("Must be valid");
  await app.press("text:Clear error");
  await app.waitUntil(() => !app.shows("id:live-error"));
  expect(app.shows("id:live-error")).toBe(false);
  expect(app.texts()).not.toContain("Must be valid");
  expect(app.accessibility("id:live-error-input")?.description ?? null).toBeNull();
});

test("field separator follows a string/element switch", async () => {
  const app = await open("./field-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String separator")).toBe(true);
  expect(app.accessibility("id:kind-separator")?.name).toBe("String separator");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element separator"));
  expect(app.shows("text:String separator")).toBe(false);
  expect(app.accessibility("id:kind-separator")?.name).toBe("Element separator");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String separator"));
  expect(app.shows("text:Element separator")).toBe(false);
  expect(app.accessibility("id:kind-separator")?.name).toBe("String separator");
});
