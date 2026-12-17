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

test("an app's accessibilityState rides along while selected and disabled stay the list's", async () => {
  const app = await open("./listbox.fixture.tsx");
  const nearby = app.accessibility("id:held-nearby");
  expect(nearby?.busy).toBe(true);
  expect(nearby?.expanded).toBe(true);
  expect(nearby?.selected).toBe(true);
  const gap = app.accessibility("id:gap");
  expect(gap?.busy).toBe(true);
  expect(gap?.disabled).toBe(true);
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

test("the chosen row's indicator follows selection at once with reduced motion", async () => {
  const app = await open("./listbox.fixture.tsx", { reducedMotion: true, clock: {} });
  const opacity = (id: string) => app.viewStyle(`id:${id}`)?.opacity ?? 1;
  expect(opacity("held-nearby-check")).toBe(1);
  expect(opacity("held-recent-check")).toBe(0);
  app.clock!.pause();
  await app.press("id:held-recent");
  await app.waitFor("held=recent");
  expect(opacity("held-recent-check")).toBe(1);
  expect(opacity("held-nearby-check")).toBe(0);
});

test("a press chooses a row, and pressing the chosen one again changes nothing", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:held-recent");
  await app.waitFor("held=recent");
  expect(app.texts()).toContain("why=recent itemPress pointer");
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
  expect(app.texts()).toContain("why=recent itemPress keyboard");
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

test("Shift walks a range from the anchor row, reporting listNavigation", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:many-a");
  await app.waitFor("manySaid=[a]");
  await app.keyboard.press("shift+down");
  await app.waitFor("manySaid=[a,b]");
  expect(app.texts()).toContain("why=[a,b] listNavigation keyboard");
  await app.keyboard.press("shift+down");
  await app.waitFor("manySaid=[a,b,c]");
  // The range replaces itself from the anchor, so Shift+Home shrinks it back to the anchor.
  await app.keyboard.press("shift+home");
  await app.waitFor("manySaid=[a]");
  await app.keyboard.press("shift+end");
  await app.waitFor("manySaid=[a,b,c]");
});

test("Ctrl/Cmd+A selects every enabled row and toggles them off again", async () => {
  const app = await open("./listbox.fixture.tsx", { platform: "macos" });
  await app.press("id:many-a");
  await app.waitFor("manySaid=[a]");
  await app.keyboard.press("mod+a");
  await app.waitFor("manySaid=[a,b,c]");
  expect(app.texts()).toContain("why=[a,b,c] listNavigation keyboard");
  await app.keyboard.press("mod+a");
  await app.waitFor("manySaid=[]");
});

test("a sideways list lays its rows across, and walks them with the left and right arrows", async () => {
  const app = await open("./listbox.fixture.tsx", { platform: "macos" });
  const left = app.layout("id:left")!;
  const right = app.layout("id:right")!;
  expect(right.x).toBeGreaterThan(left.x + 1);
  expect(Math.abs(right.y - left.y)).toBeLessThan(1);
  await app.press("id:left");
  await app.waitFor("why=left itemPress pointer");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("why=right itemPress keyboard");
  expect(app.accessibility("id:right")?.selected).toBe(true);
});
test("typeahead matches labels, skips disabled rows, selects in an automatic list and resets after a pause", async () => {
  const app = await open("./listbox.fixture.tsx", { clock: {}, platform: "linux" });
  await app.press("id:type-apple");
  await app.waitFor("typeSaid=one");
  // `Blueberry` is disabled, so `b` lands on `Banana` (value `three`).
  await app.keyboard.press("b");
  await app.waitFor("typeSaid=three");
  expect(app.texts()).toContain("why=three listNavigation");
  expect(
    app.accessibility("id:type-list")?.children?.find((row) => row.label === "Banana")?.selected,
  ).toBe(true);
  // A second letter narrows the buffer still matching `Banana`.
  await app.keyboard.press("a");
  await app.waitFor("typeSaid=three");
  // After the pause the buffer starts over, so `c` lands on `Cherry` (value `five`).
  await app.clock!.runFor(600);
  await app.keyboard.press("c");
  await app.waitFor("typeSaid=five");
  expect(app.texts()).toContain("why=five listNavigation");
});
test("Page Down and Page Up move ten rows and stop at the ends", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:page-a");
  await app.waitFor("pagesSaid=[a]");
  await app.keyboard.press("pagedown");
  await app.keyboard.press("enter");
  await app.waitFor("pagesSaid=[a,k]");
  expect(app.texts()).toContain("why=[a,k] itemPress");
  await app.keyboard.press("end");
  await app.keyboard.press("pagedown");
  await app.keyboard.press("enter");
  await app.waitFor("pagesSaid=[a,k,l]");
  await app.keyboard.press("home");
  await app.keyboard.press("pageup");
  await app.keyboard.press("enter");
  await app.waitFor("pagesSaid=[k,l]");
});
test("Shift+Page Down extends a range in a multiple list without wrapping", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:page-a");
  await app.waitFor("pagesSaid=[a]");
  await app.keyboard.press("shift+pagedown");
  await app.waitFor("pagesSaid=[a,b,c,d,e,f,g,h,i,j,k]");
  expect(app.texts()).toContain("why=[a,b,c,d,e,f,g,h,i,j,k] listNavigation");
  await app.keyboard.press("shift+pagedown");
  await app.waitFor("pagesSaid=[a,b,c,d,e,f,g,h,i,j,k,l]");
  await app.keyboard.press("shift+pageup");
  await app.waitFor("pagesSaid=[a,b]");
});
test("a deselectable single list clears its chosen row when pressed again", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.setViewport(1400, 1200);
  expect(app.accessibility("id:deselect-one")?.selected).toBe(true);
  await app.press("id:deselect-one");
  await app.waitFor("deselectSaid=none");
  expect(app.texts()).toContain("why=none itemPress");
  expect(app.accessibility("id:deselect-one")?.selected).toBe(false);
  await app.press("id:deselect-two");
  await app.waitFor("deselectSaid=two");
  await app.press("id:deselect-two");
  await app.waitFor("deselectSaid=none");
});
test("a readOnly list takes focus and the keys but never changes its value", async () => {
  const app = await open("./listbox.fixture.tsx", { clock: {}, platform: "linux" });
  await app.setViewport(1400, 1200);
  await app.press("id:readonly-two");
  await app.keyboard.press("space");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.keyboard.press("c");
  await app.keyboard.press("space");
  expect(app.accessibility("id:readonly-one")?.selected).toBe(true);
  expect(app.accessibility("id:readonly-two")?.selected).toBe(false);
  expect(app.texts()).toContain("readonlySaid=none");
});
test("the arrows wrap by default and stop at the ends when loop is false", async () => {
  const wrapped = await open("./listbox.fixture.tsx");
  await wrapped.setViewport(1400, 1200);
  await wrapped.press("id:loop-a");
  await wrapped.keyboard.press("up");
  await wrapped.keyboard.press("enter");
  await wrapped.waitFor("loopSaid=b");
  const stopped = await open("./listbox.fixture.tsx");
  await stopped.setViewport(1400, 1200);
  await stopped.press("id:no-loop-b");
  await stopped.keyboard.press("down");
  await stopped.keyboard.press("enter");
  expect(stopped.texts()).toContain("loopSaid=b");
  expect(stopped.accessibility("id:no-loop-b")?.selected).toBe(true);
});
test("Shift extends with no wrap even when the arrows loop", async () => {
  const app = await open("./listbox.fixture.tsx");
  await app.press("id:many-b");
  await app.waitFor("manySaid=[b]");
  await app.keyboard.press("shift+end");
  await app.waitFor("manySaid=[b,c]");
  expect(app.texts()).toContain("why=[b,c] listNavigation keyboard");
  await app.keyboard.press("shift+down");
  expect(app.texts()).toContain("manySaid=[b,c]");
  expect(app.accessibility("id:many-a")?.selected).toBe(false);
});

test("a press moves the keys' highlight to the pressed row, and draws none until a key", async () => {
  const app = await open("./listbox.fixture.tsx", { platform: "macos" });
  const fillOf = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? "";
  await app.press("id:held-nearby");
  await app.keyboard.press("down");
  await app.waitUntil(() => fillOf("held-recent") !== "");
  // A press after the keys: the highlight leaves the row the keys were on.
  await app.press("id:held-far");
  await app.waitUntil(() => fillOf("held-recent") === "");
  // The keys go on from the pressed row.
  await app.keyboard.press("up");
  await app.waitUntil(() => fillOf("held-recent") !== "");
});
