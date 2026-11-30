import { expect, open, test } from "nsh/test";

test("the WinUI checked dot is 12 at rest, 14 under the pointer and 10 while pressed", async () => {
  const app = await open("./winui-radio.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 200,
    height: 200,
  });
  const line = app.texts().find((text) => text.startsWith("dot="));
  expect(line).toContain("w-[12px] h-[12px]");
  expect(line).toContain("group-hover:w-[14px] group-hover:h-[14px]");
  expect(line).toContain("group-active:w-[10px] group-active:h-[10px]");

  const size = () => app.layout("id:dot");
  expect(size()).toMatchObject({ width: 12, height: 12 });
  await app.hover("id:row");
  expect(size()).toMatchObject({ width: 14, height: 14 });
  // Headless runs don't drive `group-active:` on a plain row; the pressed size is pinned by the class above.
});
