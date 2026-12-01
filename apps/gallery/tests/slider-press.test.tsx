import { expect, open, test } from "nsh/test";

test("a non-uniform pressed knob scales each axis, and a vertical one swaps them", async () => {
  const app = await open("./slider-press.fixture.tsx", {
    platform: "ios",
    colorScheme: "light",
    width: 320,
    height: 320,
  });
  const line = (prefix: string) => app.texts().find((text) => text.startsWith(prefix));
  // Apple's touch knob rests 37×24 and presses to 49×32.
  expect(app.layout("id:horizontal")).toMatchObject({ width: 37, height: 24 });
  expect(line("horizontal=")).toContain("active:scale-x-[1.3243]");
  expect(line("horizontal=")).toContain("active:scale-y-[1.3333]");

  // A vertical slider draws the knob's height across, so the two axes swap with it.
  expect(app.layout("id:vertical")).toMatchObject({ width: 24, height: 37 });
  expect(line("vertical=")).toContain("active:scale-x-[1.3333]");
  expect(line("vertical=")).toContain("active:scale-y-[1.3243]");
});
