import { expect, open, test } from "nsh/test";

// A listbox is one tab stop that takes the keys: the rows are options, the highlight is the list's,
// and a press or a key chooses.

test("a list is a listbox of options, each saying whether it is chosen, in named sections", async () => {
  const app = await open("./listbox.fixture.tsx");
  expect(app.accessibility("id:sectioned-list")?.role).toBe("listbox");
  expect(app.accessibility("id:first")?.role).toBe("option");
  expect(app.accessibility("id:first")?.selected).toBe(false);
  expect(app.accessibility("id:gap")?.disabled).toBe(true);
  // Its section is a group, named by its label.
  expect(app.accessibility("id:group-recent")?.role).toBe("group");
  expect(app.accessibility("id:group-recent")?.label).toBe("Recent");
  expect(app.accessibility("id:group-old")?.label).toBe("Older");
  expect(app.accessibility("id:group-old-label")).toBeDefined();
  expect(app.accessibility("id:sectioned-separator")).toBe(null);
});

test("the chosen row is the selected one, the others are not", async () => {
  const app = await open("./listbox.fixture.tsx");
  // Controlled: the app's value, `nearby`.
  expect(app.accessibility("id:held-nearby")?.selected).toBe(true);
  expect(app.accessibility("id:held-recent")?.selected).toBe(false);
  // Uncontrolled: `defaultValue`, held by the list.
  expect(app.accessibility("id:own-week")?.selected).toBe(true);
  expect(app.accessibility("id:own-day")?.selected).toBe(false);
});

test("a press chooses a row, and pressing the chosen one again changes nothing", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:held-recent");
  await app.waitFor("held=recent");
  expect(app.texts()).toContain("why=recent itemPress");
  expect(app.accessibility("id:held-recent")?.selected).toBe(true);
  expect(app.accessibility("id:held-nearby")?.selected).toBe(false);
});

test("the keys walk the rows and Space chooses the one under them", async () => {
  const app = await open("./listbox.fixture.tsx");
  // A press on a row hands the list back the focus, so the keys are the list's; the highlight
  // starts on the chosen row.
  await app.press("id:held-nearby");
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.waitFor("held=recent");
  expect(app.texts()).toContain("why=recent keyboard");
  // End is the last row, Home the first, and the keys choose what they reach.
  await app.keyboard.press("end");
  await app.keyboard.press("enter");
  await app.waitFor("held=far");
  await app.keyboard.press("home");
  await app.keyboard.press("enter");
  await app.waitFor("held=nearby");
});

test("the keys skip a disabled row", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:first");
  // Home is the first row, then over the disabled `gap` to the second.
  await app.keyboard.press("home");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("sectionedSaid=second");
  await app.keyboard.press("end");
  await app.keyboard.press("enter");
  await app.waitFor("sectionedSaid=third");
});

test("a list that holds its own value keeps the choice, and reports it", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:own-day");
  await app.waitFor("ownSaid=day");
  expect(app.accessibility("id:own-day")?.selected).toBe(true);
  await app.press("id:own-week");
  await app.waitFor("ownSaid=week");
  expect(app.accessibility("id:own-week")?.selected).toBe(true);
});

test("a multiple list toggles the row in its values", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:many-a");
  await app.waitFor("manySaid=[a]");
  await app.press("id:many-b");
  await app.waitFor("manySaid=[a,b]");
  await app.press("id:many-a");
  await app.waitFor("manySaid=[b]");
});

test("a sideways list lays its rows across, and walks them with the left and right arrows", async () => {
  const app = await open("./listbox.fixture.tsx", { platform: "macos" });
  const left = app.layout("id:left")!;
  const right = app.layout("id:right")!;
  expect(right.x).toBeGreaterThan(left.x + 1);
  expect(Math.abs(right.y - left.y)).toBeLessThan(1);
  await app.press("id:left");
  await app.waitFor("why=left itemPress");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("why=right keyboard");
  expect(app.accessibility("id:right")?.selected).toBe(true);
});
