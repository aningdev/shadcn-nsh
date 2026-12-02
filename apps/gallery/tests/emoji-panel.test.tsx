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
  await app.wait(100);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(true);

  await app.press("label:Animals & nature");
  await app.wait(300);
  expect(app.accessibility("label:Animals & nature")?.selected).toBe(true);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(false);

  await app.press("label:Smileys & emotion");
  await app.wait(300);
  expect(app.accessibility("label:Smileys & emotion")?.selected).toBe(true);
  expect(app.accessibility("label:Animals & nature")?.selected).toBe(false);
});
