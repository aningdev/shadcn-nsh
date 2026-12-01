import { expect, open, test } from "nsh/test";

test("a step opens its route, and a disabled step does not", async () => {
  const app = await open("./breadcrumb.fixture.tsx");
  await app.press("text:Home");
  await app.waitFor("text:opened=/");
  await app.press("text:Components");
  await app.waitFor("text:opened=/components");
  await expect(app.press("text:Archive")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  expect(app.texts()).toContain("opened=/components");
});

test("a step's ink is the muted one until the pointer rests on it", async () => {
  const app = await open("./breadcrumb.fixture.tsx", { platform: "macos" });
  const away = app.spanStyle("text:Home").color;
  const page = app.spanStyle("text:Breadcrumb").color;
  expect(away).not.toBe(page);
  await app.hover("text:Home");
  expect(app.spanStyle("text:Home").color).toBe(page);
});

test("the trail is compact with a pointer and roomier on a touch screen", async () => {
  const desktop = await open("./breadcrumb.fixture.tsx", { platform: "macos" });
  const touch = await open("./breadcrumb.fixture.tsx", { platform: "ios" });
  expect(desktop.spanStyle("text:Home").fontSize).toBe(13);
  expect(touch.spanStyle("text:Home").fontSize).toBe(15);
});
