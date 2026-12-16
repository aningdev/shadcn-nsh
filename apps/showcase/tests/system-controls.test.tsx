// The showcase's system control wrappers: drawn off-mobile and under foreign themes, the system's
// under Apple on iOS and Material on Android, with the comparison cards sharing one value.
import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
const phone = { platform: "ios", clock: {} } as const;

async function appleMac(app: Awaited<ReturnType<typeof open>>) {
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme contract");
  await app.press("label:Theme Apple");
  await app.waitFor("text:Theme: Apple");
}

test("Switch, segmented and date pickers are drawn on macOS under Apple", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await appleMac(app);

  await app.press("label:Switch");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Notifications")).toBe(true);
  expect(app.shows("label:System on")).toBe(true);
  expect(app.shows("label:Drawn on")).toBe(true);
  expect(app.texts()).toContain("No system control here: the drawn one");

  // Both columns are bound to one value: either changes the other.
  await app.press("label:Drawn off");
  await app.waitUntil(() => app.accessibility("label:System off")?.checked === "true");
  expect(app.accessibility("label:System off")?.checked).toBe("true");
  await app.press("label:System on");
  await app.waitUntil(() => app.accessibility("label:Drawn on")?.checked === "false");
  expect(app.accessibility("label:Drawn on")?.checked).toBe("false");

  await app.press("label:System");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Status bar foreground")).toBe(true);
  expect(app.shows("label:System compare")).toBe(true);
  expect(app.shows("label:Drawn compare")).toBe(true);

  await app.press("label:DatePicker");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Sprint start")).toBe(true);
  expect(app.shows("label:System date")).toBe(true);
  expect(app.shows("label:Drawn date")).toBe(true);
});

test("Under a foreign theme on iOS the showcase draws its own controls", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme contract");
  await app.press("label:Theme shadcn neutral");
  await app.waitFor("text:Theme: shadcn neutral");
  await app.back();

  await app.waitFor("label:Switch");
  await app.press("label:Switch");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Notifications")).toBe(true);
  expect(app.shows("label:Drawn on")).toBe(true);
  expect(app.texts()).toContain("The system's control");

  await app.back();
  await app.waitFor("label:System");
  await app.press("label:System");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Status bar foreground")).toBe(true);
  expect(app.shows("label:Drawn compare")).toBe(true);

  await app.back();
  await app.waitFor("label:DatePicker");
  await app.press("label:DatePicker");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Sprint start")).toBe(true);
  expect(app.shows("label:Drawn date")).toBe(true);
});

test("Under Apple on iOS the wrappers choose the system branch for all three controls", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  await app.press("label:Theme Specimen");
  await app.waitFor("text:Theme contract");
  await app.press("label:Theme Apple");
  await app.waitFor("text:Theme: Apple");
  await app.back();

  await app.waitFor("label:Switch");
  await app.press("label:Switch");
  await app.waitFor("text:System and drawn");
  // The System* stand-in draws nothing off-device, so the wrapper's system branch is what is shown.
  expect(app.shows("label:Notifications")).toBe(false);
  expect(app.shows("label:Drawn on")).toBe(true);
  expect(app.texts()).toContain("The system's control");

  await app.back();
  await app.waitFor("label:System");
  await app.press("label:System");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Status bar foreground")).toBe(false);
  expect(app.shows("label:Drawn compare")).toBe(true);

  await app.back();
  await app.waitFor("label:DatePicker");
  await app.press("label:DatePicker");
  await app.waitFor("text:System and drawn");
  expect(app.shows("label:Sprint start")).toBe(false);
  expect(app.shows("label:Drawn date")).toBe(true);
});

test("Switching the theme back and forth swaps the wrappers live and keeps the values", async () => {
  const app = await open("./system-controls.fixture.tsx", phone);
  await app.setColorScheme("light");

  // Under the default theme on iOS the drawn wrappers show.
  expect(app.shows("label:Flag")).toBe(true);
  expect(app.shows("label:Seg")).toBe(true);
  expect(app.shows("label:Day")).toBe(true);
  await app.press("label:Flag");
  await app.waitUntil(() => app.texts().includes("flag:false"));
  await app.press("text:Two");
  await app.waitUntil(() => app.texts().includes("seg:Two"));
  await app.press("label:Day");
  await app.waitFor("role:button[2026-05-12]");
  await app.press("role:button[2026-05-12]");
  await app.waitUntil(() => app.texts().includes("day:2026-05-12"));

  await app.press("label:Theme Apple");
  await app.waitFor("text:theme:apple");
  expect(app.texts()).toContain("look:true");
  expect(app.shows("label:Flag")).toBe(false);
  expect(app.shows("label:Seg")).toBe(false);
  expect(app.shows("label:Day")).toBe(false);
  expect(app.texts()).toContain("flag:false");
  expect(app.texts()).toContain("seg:Two");
  expect(app.texts()).toContain("day:2026-05-12");

  await app.press("label:Theme Shadcn");
  await app.waitFor("text:theme:shadcn");
  expect(app.texts()).toContain("look:false");
  expect(app.shows("label:Flag")).toBe(true);
  expect(app.accessibility("label:Flag")?.checked).toBe("false");
  expect(app.texts()).toContain("seg:Two");
  expect(app.texts()).toContain("day:2026-05-12");
});
