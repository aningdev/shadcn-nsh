import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length);

/** Every motion role is a timing: out-cubic (a resolved curve object) at 150, 250 and 350 ms. */
const timed = "150|object|250|object|350|object";

test("the theme's motion roles, and a slider's parts fading with its state", async () => {
  const app = await open("./motion.fixture.tsx", { platform: "macos" });
  expect(find(app.texts(), "motion=")).toBe(`false|${timed}`);
  // The drawn button: one row with the pointer the test opens on macOS, through the motion.
  expect(app.layout("id:motion-button")?.height).toBe(28);
  // A slider's state fades its parts: disabled, the track dims and the thumb inside it with it.
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(1);
  await app.press("text:Dim");
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(0.5);
});

test("reduced motion is reported, and drops the fade without dropping the state", async () => {
  const app = await open("./motion.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(find(app.texts(), "motion=")).toBe(`true|${timed}`);
  // The parts are dimmed at once.
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(1);
  await app.press("text:Dim");
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(0.5);
});
