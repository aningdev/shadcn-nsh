import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const, width: 900, height: 900 };

/** A disabled control's fade, in hundredths: the harness reports a view's effective opacity. */
const fade = (app: Awaited<ReturnType<typeof open>>, selector: string) =>
  Math.round((app.viewStyle(selector)?.effectiveOpacity ?? 0) * 100);

test("disabled controls take each theme's contentOpacity", async () => {
  const app = await open("./feedback-focus.fixture.tsx", desktop);

  // The build-time NSH Gallery theme fades them to 50%.
  expect(fade(app, "label:Opacity slider")).toBe(50);
  expect(fade(app, "role:button[Previous]")).toBe(50);
  expect(fade(app, "text:16")).toBe(50);

  // Material states 38%, and its disabled controls keep no fixed 50%.
  await app.press("text:Material");
  await app.waitFor("text:theme:material");
  expect(fade(app, "label:Opacity slider")).toBe(38);
  expect(fade(app, "role:button[Previous]")).toBe(38);
  expect(fade(app, "text:16")).toBe(38);
  // WinUI states 36%.
  await app.press("text:WinUI");
  await app.waitFor("text:theme:winui");
  expect(fade(app, "label:Opacity slider")).toBe(36);
  expect(fade(app, "role:button[Previous]")).toBe(36);
  expect(fade(app, "text:16")).toBe(36);
});
