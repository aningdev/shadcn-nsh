import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

// The gallery's platform is iOS, where only the Apple theme hands a list to the system; this
// fixture keeps the build-time theme, so its strip is drawn. A press reports the chosen value
// once, and a trigger that `If` brings back is still registered.
test("a drawn tab reports its value, change and press", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:tab[Week]");
  await app.waitUntil(() => app.texts().includes("value:week"));
  expect(app.texts()).toContain("value:week");
  expect(app.texts()).toContain("change:week");
  expect(app.texts()).toContain("press:week");
});

// With a pointer a strip is as wide as its tabs; `fill` spans the row and shares it between them.
test("a filled list shares its row between its tabs", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "macos" });
  const a = app.layout("id:fill-a");
  const b = app.layout("id:fill-b");
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(Math.abs(a!.width - b!.width)).toBeLessThan(1);
});

test("a tab added by If can be chosen through the same list", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:button[Toggle month]");
  await app.press("role:tab[Month]");
  await app.waitUntil(() => app.texts().includes("value:month"));
  expect(app.texts()).toContain("value:month");
  expect(app.texts()).toContain("press:month");
});

// A list keeps one variant for its life only if the variant cannot change; `variant` is a getter,
// so the rule above the strip has to follow it.
test("a list that switches to line after mount gets its rule, and loses it again", async () => {
  const app = await open("./tabs.fixture.tsx");

  expect(app.layout("id:switched-rule")).toBeNull();
  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:line"));
  expect(app.layout("id:switched-rule")).not.toBeNull();

  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:default"));
  expect(app.layout("id:switched-rule")).toBeNull();
});

test("short labels in an inline pill TabsList stay at least as wide as their segment height", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "ios" });
  const a = app.layout("id:inline-10");
  const b = app.layout("id:inline-25");
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(a!.width).toBeGreaterThanOrEqual(a!.height);
  expect(b!.width).toBeGreaterThanOrEqual(b!.height);
});

// An icon and no children is the whole segment: no label and nothing to pad it, so the box is the
// plate's, the same for any icon; an icon before a label keeps the label's room.
test("an icon with no children is a segment without a label's room", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "macos" });
  const only = app.layout("id:icon-day");
  const other = app.layout("id:icon-hour");
  const labelled = app.layout("id:icon-week");
  expect(only).not.toBeNull();
  expect(other).not.toBeNull();
  expect(labelled).not.toBeNull();
  expect(Math.abs(only!.width - other!.width)).toBeLessThan(1);
  expect(only!.width).toBeLessThan(labelled!.width);
});

// A label's weight is the tab's, as a class: the app's `selected:font-bold` under it wins, and
// only while the tab is selected.
test("an app's selected: class restyles a tab's label weight", async () => {
  const app = await openGallery("./tabs.fixture.tsx");
  const weight = (label: string) => app.spanStyle(`text:${label}`).fontWeight;
  expect(weight("Yearly")).toBe(weight("bold"));
  expect(weight("Yearly")).not.toBe(weight("Monthly"));
});

test("a tab label that changes with its signal updates the text and accessible name", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("Day");
  await app.press("role:button[Relabel tab]");
  await app.waitUntil(() => app.texts().includes("Dia"));
  expect(app.texts()).toContain("Dia");
  expect(app.texts()).not.toContain("Day");
  // Relabeling alone leaves the selected value and change report alone.
  expect(app.texts()).toContain("value:day");
  expect(app.texts()).toContain("change:none");
  // The new text is the tab's accessible name.
  await app.press("role:tab[Dia]");
  await app.waitUntil(() => app.texts().includes("press:day"));
  expect(app.texts()).toContain("press:day");
  // A press on the already selected tab leaves the value alone.
  expect(app.texts()).toContain("value:day");
});

// A change the app refuses is reported all the same, and the root keeps the value it had.
test("a cancelled tab change is reported and not applied", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:tab[Refuse week]");
  await app.waitUntil(() => app.texts().includes("refused:week:itemPress"));
  expect(app.texts()).toContain("refused:week:itemPress");
  expect(app.shows("id:refused-day")).toBe(true);
  expect(app.shows("id:refused-week")).toBe(false);
});

test("a mounted tab follows changes to its string label", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "windows" });
  await app.press("role:tab[Week]");
  await app.press("role:button[Rename week]");
  await app.waitFor("role:tab[Semana]");
  expect(app.shows("role:tab[Week]")).toBe(false);
  expect(app.texts()).toContain("value:week");
});

test("a hidden panel is out of the accessibility tree", async () => {
  const app = await open("./tabs.fixture.tsx");
  expect(app.accessibility("id:refused-day")).not.toBeNull();
  expect(app.accessibility("id:refused-week")).toBeNull();
});
