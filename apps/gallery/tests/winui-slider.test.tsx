import { expect, open, test } from "nsh/test";

test("the WinUI thumb is an 18-point disc around a 12, 14 and 10 dot", async () => {
  const app = await open("./winui-slider.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 320,
    height: 240,
  });
  const line = (prefix: string) => app.texts().find((text) => text.startsWith(prefix));
  expect(app.layout("id:disc")).toMatchObject({ width: 18, height: 18 });
  expect(app.layout("id:dot")).toMatchObject({ width: 12, height: 12 });
  expect(line("disc=")).toBe("disc=18");
  expect(line("thumb=")).toContain("hover:border-[2px]");
  expect(line("thumb=")).toContain("active:border-[4px]");

  await app.hover("id:disc");
  expect(app.layout("id:dot")).toMatchObject({ width: 14, height: 14 });
  expect(app.layout("id:disc")).toMatchObject({ width: 18, height: 18 });

  await app.dragAndHold("id:disc", { x: 0, y: 0 });
  expect(app.layout("id:dot")).toMatchObject({ width: 10, height: 10 });
  expect(app.layout("id:disc")).toMatchObject({ width: 18, height: 18 });
  await app.drop();
});
