import { expect, open, test } from "nsh/test";

import { has, openGallery } from "./kit";

test("a Tree expands from a press, skips a disabled row, and acts on a leaf", async () => {
  const app = await openGallery("./tree.fixture.tsx");
  expect(has(app.texts(), "expanded=")).toBe(true);
  await app.press("text:src");
  await app.waitFor("text:main.rs");
  expect(has(app.texts(), "expanded=src")).toBe(true);
  expect(has(app.texts(), "selected=src")).toBe(true);
  await app.keyboard.press("down");
  await app.waitUntil(() => has(app.texts(), "selected=main"));
  expect(has(app.texts(), "selected=main")).toBe(true);
  await app.keyboard.press("down");
  await app.waitUntil(() => has(app.texts(), "selected=lib"));
  expect(has(app.texts(), "selected=lib")).toBe(true);
  await app.keyboard.press("enter");
  await app.waitUntil(() => has(app.texts(), "action=lib"));
  expect(has(app.texts(), "action=lib")).toBe(true);
});

test("Right expands a Tree folder, and a disabled Tree takes no press", async () => {
  const app = await openGallery("./tree.fixture.tsx");
  await app.press("text:notes.txt");
  await app.waitUntil(() => has(app.texts(), "selected=notes"));
  expect(has(app.texts(), "selected=notes")).toBe(true);
  await app.keyboard.press("up");
  await app.keyboard.press("right");
  await app.waitUntil(() => has(app.texts(), "expanded=src"));
  expect(has(app.texts(), "expanded=src")).toBe(true);
  expect(has(app.texts(), "selected=src")).toBe(true);
  await expect(app.press("text:Locked folder")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(has(app.texts(), "selected=src")).toBe(true);
});

test("a tree row is one step under the tallest height on either tier", async () => {
  const desktop = await open("./tree.fixture.tsx", { platform: "macos" });
  expect(desktop.layout("id:row")?.height).toBe(28);
  const phone = await open("./tree.fixture.tsx", { platform: "ios" });
  expect(phone.layout("id:row")?.height).toBe(48);
});

test("a Tree reports one press on an enabled row, and keyboard moves report none", async () => {
  const app = await openGallery("./tree.fixture.tsx");
  await app.press("text:notes.txt");
  await app.waitUntil(() => has(app.texts(), "press=notes:1:none:function"));
  expect(has(app.texts(), "press=notes:1:none:function")).toBe(true);
  await app.keyboard.press("up");
  await app.waitUntil(() => has(app.texts(), "selected=src"));
  expect(has(app.texts(), "press=notes:1:none:function")).toBe(true);
});
