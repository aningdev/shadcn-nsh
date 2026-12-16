import { expect, open, test } from "nsh/test";

// A swipe row slides aside to reveal its actions; a swipe past the threshold opens its side, a
// full swipe runs the first action, one row of a list is open at a time, and the row offers the
// actions to assistive technologies.

test("a swipe past the threshold opens the trailing actions, and pressing one runs it", async () => {
  const app = await open("./swipe-actions.fixture.tsx", { platform: "ios" });
  await app.drag("id:controlled-row", { x: -120 });
  await app.waitFor("controlled=trailing");
  expect(app.texts()).toContain("why=swipe");
  expect(app.accessibility("id:delete-action")?.role).toBe("button");
  await app.press("id:delete-action");
  await app.waitFor("controlled=closed");
  expect(app.texts()).toContain("why=action");
  expect(app.texts()).toContain("archives=0 deletes=1 pins=0");
});

test("a full swipe runs the first action on its side", async () => {
  const app = await open("./swipe-actions.fixture.tsx", { platform: "ios" });
  await app.drag("id:controlled-row", { x: -240 });
  await app.waitFor("archives=0 deletes=1 pins=0");
  expect(app.texts()).toContain("controlled=closed");
  expect(app.texts()).toContain("why=fullSwipe");
});

test("opening one row of a list closes the row open before it", async () => {
  const app = await open("./swipe-actions.fixture.tsx", { platform: "ios" });
  await app.drag("id:row-a", { x: -100 });
  await app.waitFor("rowA=trailing swipe");
  await app.drag("id:row-b", { x: -100 });
  await app.waitFor("rowB=trailing swipe");
  await app.waitFor("rowA=closed group");
});

test("on a touch screen a row takes keyboard focus without opening on focus", async () => {
  const app = await open("./swipe-actions-keyboard.fixture.tsx", { platform: "ios" });
  await app.waitFor("ready=true");
  expect(app.texts()).toContain("side=closed");
  expect(app.texts()).toContain("why=none");
});

test("with a keyboard a row opens and closes with the arrow keys and Escape", async () => {
  // Headless Linux is the engine that delivers arrow and Escape keys to a view; the same
  // handlers run on every platform, including the touch platforms.
  const app = await open("./swipe-actions-keyboard.fixture.tsx", { platform: "linux" });
  await app.waitFor("ready=false");
  await app.keyboard.press("tab");
  await app.waitFor("side=trailing");
  expect(app.texts()).toContain("why=keyboard");
  await app.keyboard.press("escape");
  await app.waitFor("side=closed");
  await app.keyboard.press("right");
  await app.waitFor("side=leading");
  await app.keyboard.press("right");
  await app.waitFor("side=closed");
  await app.keyboard.press("left");
  await app.waitFor("side=trailing");
  await app.keyboard.press("escape");
  await app.waitFor("side=closed");
});

test("on a desktop the actions show on hover and are buttons to assistive technologies", async () => {
  const app = await open("./swipe-actions.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:controlled-row")?.role).toBe("group");
  await app.hover("id:controlled-row");
  await app.waitFor("controlled=trailing");
  expect(app.texts()).toContain("why=hover");
  expect(app.accessibility("id:delete-action")?.role).toBe("button");
  expect(app.accessibility("id:delete-action")?.label).toBe("Delete");
  await app.hover("id:swipe-list");
  await app.waitFor("controlled=closed");
});
