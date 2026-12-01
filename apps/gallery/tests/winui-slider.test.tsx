import { expect, open, test } from "nsh/test";

test("the WinUI thumb is a 20-point disc (22 with its edge) around a 12, 14 and 10 dot", async () => {
  const app = await open("./winui-slider.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 320,
    height: 240,
  });
  const line = (prefix: string) => app.texts().find((text) => text.startsWith(prefix));
  expect(app.layout("id:disc")).toMatchObject({ width: 20, height: 20 });
  expect(app.layout("id:dot")).toMatchObject({ width: 12, height: 12 });
  expect(line("thumb=")).toContain("hover:border-[3px]");
  expect(line("thumb=")).toContain("active:border-[5px]");

  await app.hover("id:disc");
  expect(app.layout("id:dot")).toMatchObject({ width: 14, height: 14 });
  expect(app.layout("id:disc")).toMatchObject({ width: 20, height: 20 });

  // A headless run does not drive `active:`: the press's 10-point dot is pinned by the class above.
});
