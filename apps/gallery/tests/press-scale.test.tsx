import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, width: 900, height: 900 };

/** The transform a ghost icon button's press would apply, as the look resolves it. */
const press = (app: Awaited<ReturnType<typeof open>>) =>
  app
    .texts()
    .find((line) => line.startsWith("press:"))
    ?.slice("press:".length) ?? "";

test("a ghost icon button sinks under Apple and stays still under shadcn/ui", async () => {
  const app = await open("./press-scale.fixture.tsx", desktop);

  // shadcn/ui states `press.scale: 1`: its flat surfaces do not shrink, and its compact scale
  // does not override that.
  await app.press("text:shadcn/ui");
  await app.waitFor("text:theme:shadcn");
  expect(press(app)).toBe("null");

  // Apple presses: the icon button takes the shared compact depth.
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  expect(press(app)).toBe('[{"scale":0.9}]');
});
