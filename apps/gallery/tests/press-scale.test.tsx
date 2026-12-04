import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, width: 900, height: 900 };

const line = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app
    .texts()
    .find((text) => text.startsWith(prefix))
    ?.slice(prefix.length) ?? "";

test("a ghost icon button's press is the theme's sink, animated by the stretch when it has one", async () => {
  const app = await open("./press-scale.fixture.tsx", desktop);

  // shadcn/ui states `press.scale: 1`: its flat surfaces do not shrink, and its compact scale
  // does not override that.
  await app.press("text:shadcn/ui");
  await app.waitFor("text:theme:shadcn");
  expect(line(app, "sink:")).toBe("1");
  expect(line(app, "owns:")).toBe("false");

  // Apple presses at the shared compact depth, and asks for the stretch, which carries the sink.
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  expect(line(app, "sink:")).toBe("0.97");
  expect(line(app, "compact:")).toBe("0.9");
  expect(line(app, "owns:")).toBe("true");
  expect(line(app, "depth:")).toBe("0.9");
});
