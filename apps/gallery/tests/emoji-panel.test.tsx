import { expect, open, test } from "nsh/test";

test("an EmojiPanel takes the test id and the name it is given", async () => {
  const app = await open("./emoji-panel.fixture.tsx");
  expect(app.count("id:emoji-panel")).toBe(1);
  expect(app.count("label:Pick an emoji")).toBe(1);
});

// The tabs are one row for the panel's life, and the group the grid reports is read where each tab
// draws its selected state, so scrolling to a group still moves the selection — and pressing a tab
// scrolls the grid there.
test("the tabs follow the group the grid is scrolled to", async () => {
  const app = await open("./emoji-panel.fixture.tsx", { platform: "macos" });
  await app.waitUntil(() => app.accessibility("label:Smileys & emotion")?.selected === true);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(true);

  await app.press("label:Animals & nature");
  await app.waitUntil(() => app.accessibility("label:Animals & nature")?.selected === true);
  expect(app.accessibility("label:Animals & nature")?.selected).toBe(true);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(false);

  await app.press("label:Smileys & emotion");
  await app.waitUntil(() => app.accessibility("label:Smileys & emotion")?.selected === true);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(true);
  expect(app.accessibility("label:Animals & nature")?.selected).toBe(false);

  // A far group: the tab jumps there instead of animating through every row between them.
  await app.press("label:Flags");
  await app.waitUntil(() => app.accessibility("label:Flags")?.selected === true);
  expect(app.accessibility("label:Flags")?.selected).toBe(true);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(false);
});

// The tabs read `groups` where they draw them (keyed by id), so a `recent` list that arrives after
// mount adds its tab instead of keeping the row it was built with.
test("a recent list that arrives after mount adds its tab", async () => {
  const app = await open("./emoji-panel.fixture.tsx", { platform: "macos" });
  await app.waitUntil(() => app.count("label:Frequently used") === 0);
  expect(app.count("label:Frequently used")).toBe(0);

  await app.press("text:Add recent");
  await app.waitUntil(() => app.count("label:Frequently used") === 1);
  expect(app.count("label:Frequently used")).toBe(1);
  // Pressing it moves the grid there, so the tab takes the selection.
  await app.press("label:Frequently used");
  await app.waitUntil(() => app.accessibility("label:Frequently used")?.selected === true);
  expect(app.accessibility("label:Frequently used")?.selected).toBe(true);
  // The tabs that were already there keep their row.
  expect(app.count("label:Smileys & emotion")).toBe(1);
});
