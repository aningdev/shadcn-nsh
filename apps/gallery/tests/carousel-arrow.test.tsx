import { expect, open, test } from "nsh/test";

test("a mounted arrow takes the diameter and the glass the app sets, without a new arrow", async () => {
  const app = await open("./carousel-arrow.fixture.tsx", { platform: "macos" });
  const raised = app.viewStyle("id:prev")?.backgroundColor;
  expect(app.layout("id:prev")?.width).toBe(38);
  await app.press("text:Small");
  await app.waitFor("glass off diameter 28");
  expect(app.layout("id:prev")?.width).toBe(28);
  await app.press("text:Glass");
  await app.waitFor("glass on diameter 28");
  expect(app.viewStyle("id:prev")?.backgroundColor).not.toBe(raised);
});

test("pagination items name their slide in the app's language", async () => {
  const app = await open("./carousel-arrow.fixture.tsx", {
    platform: "macos",
    locale: "zh-CN",
  });
  expect(app.accessibility("id:dot-0")?.name).toBe("幻灯片 1");
  expect(app.accessibility("id:dot-1")?.name).toBe("幻灯片 2");
});

test("an arrow with nowhere to go fades", async () => {
  const app = await open("./carousel-arrow.fixture.tsx", { platform: "macos" });
  expect(app.viewStyle("id:edge-prev")?.opacity ?? 1).toBeLessThan(1);
  expect(app.viewStyle("id:prev")?.opacity ?? 1).toBe(1);
});
