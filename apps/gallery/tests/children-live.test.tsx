import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const open = () => openGallery("./children-live.fixture.tsx", { width: 1000, height: 800 });

test("a column's header and children read its pane", async () => {
  const app = await open();
  expect(app.texts().filter((t) => t.startsWith("pane="))).toEqual(["pane=detail"]);
});
test("a sheet's content follows a signal while it is open, and stays after it reopens", async () => {
  const app = await open();
  await app.press("text:Sheet");
  await app.waitFor("text:made s1");
  await app.press("text:Swap sheet");
  await app.waitFor("text:made s2");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:made s2"));
  await app.press("text:Sheet");
  await app.waitFor("text:made s2");
  expect(app.shows("text:Head")).toBe(true);
});
test("a sheet's only child follows a signal while it is open", async () => {
  const app = await open();
  await app.press("text:Lone");
  await app.waitFor("text:Swap lone");
  await app.press("text:Swap lone");
  await app.waitFor("text:made l2");
});
test("a dialog's only child follows a signal while it is open", async () => {
  const app = await open();
  await app.press("text:Dialog");
  await app.waitFor("text:Swap dialog");
  await app.press("text:Swap dialog");
  await app.waitFor("text:made d2");
});
test("a popup root's only child follows a signal", async () => {
  const app = await open();
  expect(app.shows("text:made r1")).toBe(true);
  await app.press("text:Swap root");
  await app.waitFor("text:made r2");
  expect(app.shows("text:made r1")).toBe(false);
});
test("a toolbar's own overflow items work on every opening", async () => {
  const app = await open();
  for (const n of [1, 2, 3]) {
    await app.press("id:more");
    await app.waitFor("text:Extra");
    await app.press("text:Extra");
    await app.waitUntil(() => app.shows(`text:picked ${n}`));
    await app.waitUntil(() => !app.shows("text:Extra"));
  }
});

test("a string error is drawn", async () => {
  const app = await open();
  expect(app.shows("text:Enter a name")).toBe(true);
});
