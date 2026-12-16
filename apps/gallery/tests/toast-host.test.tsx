import { expect, open, test } from "nsh/test";

test("toast raises, updates and dismisses", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {} });
  await app.press("Raise");
  await app.waitFor("text:Hello");
  expect(app.texts()).toContain("status=raised a");
  await app.press("Update");
  await app.waitFor("text:Updated");
  expect(app.texts()).toContain("status=updated");
  await app.press("Dismiss");
  await app.waitFor("text:status=dismissed imperative");
  expect(app.texts().some((line) => line === "Updated")).toBe(false);
});

test("an action dismisses with its label, and update misses an unknown id", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {} });
  await app.press("With undo");
  await app.waitFor("text:Gone");
  await app.press("Undo");
  await app.waitFor("text:status=dismissed action Undo");
  await app.press("Missing");
  await app.waitFor("text:status=no");
});

test("toast.update switches a loading toast from Spinner to its result icon", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {} });
  await app.press("Loading");
  await app.waitFor("text:Saving");
  expect(app.shows("id:load-spinner")).toBe(true);
  expect(app.shows("id:load-icon")).toBe(false);
  await app.press("Done");
  await app.waitFor("text:Saved");
  expect(app.shows("id:load-spinner")).toBe(false);
  expect(app.shows("id:load-icon")).toBe(true);
});

test("a close button says ui.close, and a locale argument replaces it", async () => {
  const en = await open("./toast-host.fixture.tsx", { clock: {} });
  await en.press("With close");
  await en.waitFor("text:Closable");
  expect(en.shows("label:Close")).toBe(true);
});

test("the close button's words follow the app's language, as it changes", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {} });
  await app.press("With close");
  await app.waitFor("text:Closable");
  await app.press("Chinese");
  await app.waitFor("label:关闭");
  expect(app.shows("label:Close")).toBe(false);
  await app.press("Device language");
  await app.waitFor("label:Close");
});

test("a close button's own label wins over ui.close", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {}, locale: "zh-CN" });
  await app.press("With label");
  await app.waitFor("text:Own words");
  expect(app.shows("label:Dismiss it")).toBe(true);
  expect(app.shows("label:关闭")).toBe(false);
});

test("a toast opened in Chinese says ui.close in Chinese", async () => {
  const app = await open("./toast-host.fixture.tsx", { clock: {}, locale: "zh-CN" });
  await app.press("With close");
  await app.waitFor("text:Closable");
  expect(app.shows("label:关闭")).toBe(true);
});

test("a regional tag resolves through its subtags: zh-Hant-TW, ja-JP", async () => {
  const traditional = await open("./toast-host.fixture.tsx", { clock: {}, locale: "zh-Hant-TW" });
  await traditional.press("With close");
  await traditional.waitFor("text:Closable");
  expect(traditional.shows("label:關閉")).toBe(true);

  const japanese = await open("./toast-host.fixture.tsx", { clock: {}, locale: "ja-JP" });
  await japanese.press("With close");
  await japanese.waitFor("text:Closable");
  expect(japanese.shows("label:閉じる")).toBe(true);
});
