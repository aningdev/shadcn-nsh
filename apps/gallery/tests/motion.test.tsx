import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length);

/** Every motion role is a timing: out-cubic (a resolved curve object) at 150, 250 and 350 ms. */
const timed = "150|object|250|object|350|object";

/** The theme's state motion, which the press, the toast's close and every part's class ease over. */
const stateMs = 120;
const eased = "background-color, transform";

test("press, hover, the parts' classes and the progress loop use the documented motion", async () => {
  const app = await open("./motion.fixture.tsx", { platform: "macos" });
  expect(find(app.texts(), "motion=")).toBe(`false|${timed}`);
  expect(find(app.texts(), "press=")).toBe(`${eased}|${stateMs}|sink`);
  // The drawn button: one row with the pointer the test opens on macOS, through the motion.
  expect(app.layout("id:motion-button")?.height).toBe(28);
  // A slider's state fades its parts: disabled, the track dims and the thumb inside it with it.
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(1);
  await app.press("text:Dim");
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(0.5);
  // A popup comes in on the theme's `popoverEnter` role; the toast's close eases its colour and sink.
  expect(find(app.texts(), "popup=")).toBe("opacity, transform|150");
  expect(find(app.texts(), "toast=")).toBe(`${eased}|${stateMs}`);
  // The classes the parts build are the theme's state motion, off under reduced motion; an
  // accordion's chevron follows its trigger's state, a menu's mark its item's.
  const classes = find(app.texts(), "classes=") ?? "";
  const parts = classes.split(" || ");
  expect(parts.length).toBe(5);
  expect(parts.every((part) => part.includes(`duration-[${stateMs}ms]`))).toBe(true);
  expect(parts.every((part) => part.includes("motion-reduce:transition-none"))).toBe(true);
  expect(classes).toContain("group-aria-expanded:rotate-180");
  expect(classes).toContain("group-checked:scale-100");
  // An indeterminate bar crosses two thirds of its track each way every 800 ms.
  expect(find(app.texts(), "sweep=")).toBe("800|infinite|alternate");
});

test("reduced motion zeroes durations and keeps motion-reduce classes", async () => {
  const app = await open("./motion.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(find(app.texts(), "motion=")).toBe(`true|${timed}`);
  expect(find(app.texts(), "press=")).toBe(`${eased}|${stateMs}|still`);
  // Reduced motion drops the fade, not the state: the parts are dimmed at once.
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(1);
  await app.press("text:Dim");
  expect(app.viewStyle("label:Motion")?.effectiveOpacity).toBe(0.5);
  // A popup lands at once; a toast's close keeps the theme's state for its colour and sink.
  expect(find(app.texts(), "popup=")).toBe("|0");
  expect(find(app.texts(), "toast=")).toBe(`${eased}|${stateMs}`);
  const parts = (find(app.texts(), "classes=") ?? "").split(" || ");
  expect(parts.length).toBe(5);
  expect(parts.every((part) => part.includes("motion-reduce:transition-none"))).toBe(true);
  expect(find(app.texts(), "sweep=")).toBe("800|infinite|alternate");
});
