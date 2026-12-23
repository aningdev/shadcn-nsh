import { expect, open, test } from "nsh/test";

test("a group draws the frame and the control in it draws nothing", async () => {
  const app = await open("./input-group.fixture.tsx");
  // The frame draws the field's fill across the room it is given.
  const frame = app.layout("id:group");
  const control = app.layout("id:search");
  expect(frame?.width).toBeGreaterThan(300);
  expect(app.viewStyle("id:group")?.backgroundColor).toBeDefined();
  // The control draws no fill of its own, and takes the room the addons leave.
  expect(app.viewStyle("id:search")?.backgroundColor).toBeUndefined();
  expect(control?.width).toBeGreaterThan(0);
  expect(control?.width).toBeLessThan(frame?.width ?? 0);
});

test("a block addon stands clear of the control's text", async () => {
  // A pointer's text keeps 7 points around it, so the addon adds 6; a touch screen's keeps 13.
  for (const [platform, gap] of [
    ["macos", 6],
    ["ios", 0],
  ] as const) {
    const app = await open("./input-group.fixture.tsx", { platform });
    const at = (id: string) => {
      const box = app.layout(`id:${id}`);
      if (!box) throw new Error(`${id} is not laid out`);
      return { top: box.y, bottom: box.y + box.height };
    };
    expect(Math.round(at("between").top - at("over-text").bottom)).toBe(gap);
    expect(Math.round(at("under-text").top - at("between").bottom)).toBe(gap);
  }
});

test("a disabled group dims what it holds", async () => {
  const app = await open("./input-group.fixture.tsx");
  expect(app.viewStyle("id:off")?.effectiveOpacity).toBe(0.5);
  expect(app.enabled("id:off")).toBe(false);
});

test("the frame takes its hover and focus states, the caller's over the look's", async () => {
  const app = await open("./input-group.fixture.tsx", { platform: "macos" });
  expect(app.viewStyle("id:lit")?.opacity).toBe(1);
  await app.type("id:lit-input", "a");
  expect(app.viewStyle("id:lit")?.opacity).toBe(0.5);
  const pointer = await open("./input-group.fixture.tsx", { platform: "macos" });
  await pointer.hover("id:lit");
  expect(pointer.viewStyle("id:lit")?.opacity).toBe(0.75);
});

test("a press on an addon puts the keys in the control", async () => {
  const app = await open("./input-group.fixture.tsx");
  await app.press("text:Q");
  // Nothing else could take the character (the keys are in the group's input).
  await app.keyboard.press("h");
  await app.waitFor("text:value=h");
});

test("the control in a group takes text, and InputClear shows, clears it and takes the keys back", async () => {
  const app = await open("./input-group.fixture.tsx", { platform: "macos" });
  // Nothing to clear: no button beside an empty control.
  expect(app.layout("id:clear")).toBeFalsy();
  await app.type("id:search", "hel");
  await app.waitFor("text:value=hel");
  await app.press("id:clear");
  await app.waitFor("text:value=—");
  expect(app.layout("id:clear")).toBeFalsy();
  // The press left the keys in the control, not on the button.
  await app.keyboard.press("q");
  await app.waitFor("text:value=q");
});

test("Escape clears a filled control that has an InputClear, once", async () => {
  const app = await open("./input-group.fixture.tsx", { platform: "macos" });
  await app.type("id:search", "hel");
  await app.waitFor("text:value=hel");
  await app.keyboard.press("escape");
  await app.waitFor("text:value=—");
  // An empty control keeps the key for whatever else wants it.
  await app.keyboard.press("escape");
  await app.waitFor("text:value=—");
});

test("a ref on a group's control focuses it from code", async () => {
  const app = await open("./input-group.fixture.tsx");
  await app.press("id:find");
  await app.keyboard.press("k");
  await app.waitFor("text:value=k");
  await app.press("id:compose");
  await app.keyboard.press("d");
  await app.waitFor("text:draft=d");
});

test("a readOnly or disabled field hides InputClear and keeps its text on Escape", async () => {
  const app = await open("./input-group.fixture.tsx", { clock: {}, platform: "macos" });
  expect(app.layout("id:readonly-clear")).toBeFalsy();
  expect(app.layout("id:disabled-clear")).toBeFalsy();
  expect(app.enabled("id:readonly-input")).toBe(false);
  await app.press("id:focus-locked");
  await app.keyboard.press("escape");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("locked=Ada");
});

test("Escape during an input method's composition leaves the text to the input method", async () => {
  const app = await open("./input-group.fixture.tsx", { clock: {}, platform: "macos" });
  await app.type("id:search", "hel");
  await app.waitFor("text:value=hel");
  await app.compose("id:search", "ni");
  await app.keyboard.press("escape");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("value=hel");
  expect(app.layout("id:clear")).toBeTruthy();
  await app.compose("id:search", "");
});

test("the clear part ends what an input method is composing", async () => {
  for (const platform of ["macos", "ios", "android", "windows", "web"] as const) {
    const app = await open("./input-group.fixture.tsx", { platform });
    await app.type("id:search", "abc");
    await app.compose("id:search", "ni");
    await app.waitFor("text:composing=ni");
    await app.press("id:clear");
    await app.waitFor("text:composing=");
    expect(app.value("id:search")).toBe("");
    await app.type("id:search", "x");
    expect(app.value("id:search")).toBe("x");
  }
});
