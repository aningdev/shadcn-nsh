import { expect, open, test } from "nsh/test";

test("a rating is a radio group, its stars named for their place in it", async () => {
  const app = await open("./rating.fixture.tsx", { clock: {}, platform: "macos" });
  // The score is a choice among stars, not a slider: a reader hears a set of radios.
  expect(app.accessibility("id:one")?.role).toBe("radiogroup");
  expect(app.accessibility("id:one")?.label).toBe("One");
  expect(app.accessibility("id:one-star-1")?.role).toBe("radio");
  expect(app.accessibility("id:one-star-5")?.label).toBe("Star 5 of 5");
  // No star is chosen at first: `value` is `null`.
  expect(app.texts()).toContain("controlled=none");
  expect(app.accessibility("id:one-star-1")?.checked).toBe("false");
  expect(app.accessibility("id:one-star-3")?.checked).toBe("false");
  await app.press("id:one-star-3");
  await app.waitFor("controlled=3");
  expect(app.accessibility("id:one-star-3")?.checked).toBe("true");
  expect(app.accessibility("id:one-star-2")?.checked).toBe("false");
  // Pressing the star the score already is keeps it: a radio does not uncheck itself.
  await app.press("id:one-star-3");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("controlled=3");
  // A hover previews the score a press would take and takes nothing itself.
  await app.hover("id:one-star-5");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("controlled=3");
  expect(app.accessibility("id:one-star-3")?.checked).toBe("true");
});

test("a rating with a default holds it, and its callback may refuse a press", async () => {
  const app = await open("./rating.fixture.tsx");
  // Nothing has reported a change yet, so the fixture's own text says `none`.
  expect(app.texts()).toContain("default=none");
  expect(app.accessibility("id:held-star-2")?.checked).toBe("true");
  await app.press("id:held-star-5");
  await app.waitFor("default=5");
  expect(app.accessibility("id:held-star-5")?.checked).toBe("true");
  expect(app.accessibility("id:held-star-2")?.checked).toBe("false");
  await app.press("id:keep-star-4");
  // The callback saw the score the press asked for and cancelled: the rating holds its `2`.
  await app.waitFor("asked=4");
  expect(app.accessibility("id:keep-star-2")?.checked).toBe("true");
  expect(app.accessibility("id:keep-star-4")?.checked).toBe("false");
});

test("the arrow keys move the score of the set the keyboard is on", async () => {
  const app = await open("./rating.fixture.tsx", { clock: {}, platform: "macos" });
  // The set takes one tab stop and lands on the star the score is, and the arrows walk it from
  // there: the whole rating is one stop in the tab order.
  await app.press("id:one-star-3");
  await app.waitFor("controlled=3");
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.waitFor("controlled=4");
  expect(app.accessibility("id:one-star-4")?.checked).toBe("true");
  await app.keyboard.press("left");
  await app.waitFor("controlled=3");
  expect(app.accessibility("id:one-star-3")?.checked).toBe("true");
  // Space on the star the score already is keeps it and does not land on none.
  await app.keyboard.press("space");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("controlled=3");
});

test("a readOnly rating shows its score and takes none", async () => {
  const app = await open("./rating.fixture.tsx");
  // A score shown is a picture, not a set of radios: no star is a control, and the score is what a
  // reader hears.
  expect(app.accessibility("id:average")?.label).toBe("Average");
  expect(app.accessibility("id:average")?.value).toBe("4 of 5");
  expect(app.accessibility("id:average")?.role).toBe("image");
  // No star is a control of its own: a press on one takes nothing.
  expect(app.accessibility("id:average-star-4")?.label ?? null).toBeNull();
  expect(app.accessibility("id:average-star-4")?.role ?? null).toBeNull();
  expect(app.layout("id:average-star-4")).not.toBeNull();
  // A shown score in a field takes the field's description, as the control would.
  expect(app.accessibility("id:described")?.description).toBe("Said by people who walked it.");
  expect(app.accessibility("id:described")?.value).toBe("4 of 5");
  // Nothing under a shown score takes a press: there is no pressable view to press.
  await expect(app.press("id:average-star-2")).rejects.toThrow(/no pressable view/);
});

test("a disabled rating takes no press", async () => {
  const app = await open("./rating.fixture.tsx", { clock: {} });
  expect(app.accessibility("id:off-star-3")?.disabled).toBe(true);
  expect(app.enabled("id:off-star-1")).toBe(false);
  await expect(app.press("id:off-star-1")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("disabled=none");
  expect(app.accessibility("id:off-star-3")?.checked).toBe("true");
});

test("max counts the stars, and a small rating draws them smaller", async () => {
  const app = await open("./rating.fixture.tsx", { platform: "macos" });
  // Three stars, not five: the set ends at its last.
  expect(app.accessibility("id:short-star-3")?.label).toBe("Star 3 of 3");
  expect(app.layout("id:short-star-4")).toBeNull();
  // A score above the stars the rating has is all of them.
  expect(app.accessibility("id:clamped-star-3")?.checked).toBe("true");
  expect(app.accessibility("id:clamped-star-4") ?? null).toBeNull();
  // A `max` with nothing to count falls back to five.
  expect(app.accessibility("id:zero-star-5")?.label).toBe("Star 5 of 5");
  // Both sizes are as tall as they are wide, and `sm` is the smaller one.
  const small = app.layout("id:small-star-1")!;
  const regular = app.layout("id:short-star-1")!;
  expect(Math.abs(small.width - small.height)).toBeLessThan(1);
  expect(Math.abs(regular.width - regular.height)).toBeLessThan(1);
  expect(small.width).toBeLessThan(regular.width);
});

test("a size the app changes redraws the stars at it", async () => {
  const app = await open("./rating.fixture.tsx", { platform: "macos" });
  const regular = app.layout("id:live-star-1")!.width;
  // The score the driver takes to three makes the rating small, and one makes it `default` again.
  await app.press("id:driver-star-3");
  await app.waitUntil(() => app.layout("id:live-star-1")!.width < regular);
  expect(app.layout("id:live-star-1")!.width).toBeLessThan(regular);
  await app.press("id:driver-star-1");
  await app.waitUntil(() => app.layout("id:live-star-1")!.width === regular);
  expect(app.layout("id:live-star-1")!.width).toBe(regular);
});
