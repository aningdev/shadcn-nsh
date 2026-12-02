import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, width: 900, height: 900 };

/** The transform a ghost icon button's press would apply, as the look resolves it. */
const line = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app.texts().find((text) => text.startsWith(prefix)) ?? "";

const press = (app: Awaited<ReturnType<typeof open>>) =>
  app
    .texts()
    .find((line) => line.startsWith("press:"))
    ?.slice("press:".length) ?? "";

test("a ghost icon button's press is the theme's sink, animated by the stretch when it has one", async () => {
  const app = await open("./press-scale.fixture.tsx", desktop);

  // shadcn/ui states `press.scale: 1`: its flat surfaces do not shrink, and its compact scale
  // does not override that.
  await app.press("text:shadcn/ui");
  await app.waitFor("text:theme:shadcn");
  expect(press(app)).toBe("null");
  expect(line(app, "owns:")).toBe("owns:false");

  // Apple presses at the shared compact depth, and asks for the stretch: the animated transform
  // carries the sink, so the look itself states none.
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  expect(press(app)).toBe("null");
  expect(line(app, "owns:")).toBe("owns:true");
  expect(line(app, "depth:")).toBe("depth:0.9");
});
