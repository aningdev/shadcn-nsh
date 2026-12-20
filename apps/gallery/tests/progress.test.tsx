import { expect, open, test } from "nsh/test";

import { find, has } from "./kit";

// The fixture is taller than a phone's screen, and `texts()` reports only what is on screen
// (since nsh 0.5.1): a tall viewport keeps every row in view.
const tall = { height: 1600 };
const tallSweep = { height: 2000 };

test("a Progress draws a named progress bar on the theme's rail", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  const bar = app.accessibility("id:bar");
  expect(bar?.role).toBe("progressbar");
  expect(bar?.name).toBe("Upload");
  expect(app.layout("id:bar")).toMatchObject({ width: 200, height: 6 });
});

test("a ProgressValue's figure is drawn quieter than its label, as its dash is", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  const label = app.spanStyle("text:Uploaded")?.color;
  const value = app.spanStyle("text:10 of 100")?.color;
  expect(label).toBeTruthy();
  expect(value).toBeTruthy();
  expect(value).not.toBe(label);
});

test("ProgressLabel and ProgressValue head the bar and follow its value", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "Photos sent")).toBe(true);
  expect(has(app.texts(), "10%")).toBe(true);
  expect(has(app.texts(), "Uploaded")).toBe(true);
  expect(has(app.texts(), "10 of 100")).toBe(true);
  expect(app.accessibility("id:labeled")?.role).toBe("progressbar");
  expect(app.accessibility("id:labeled")?.name).toBe("Photos sent");
  await app.press("text:Add");
  await app.waitUntil(() => has(app.texts(), "35%"));
  expect(has(app.texts(), "35%")).toBe(true);
  expect(has(app.texts(), "35 of 100")).toBe(true);
  expect(has(app.texts(), "10%")).toBe(false);
  await app.press("text:Busy");
  await app.waitUntil(() => has(app.texts(), "—"));
  expect(has(app.texts(), "—")).toBe(true);
  expect(has(app.texts(), "35%")).toBe(false);
  expect(has(app.texts(), "35 of 100")).toBe(true);
  expect(app.accessibility("id:labeled")?.name).toBe("Photos sent");
});

test("a Slider reports a drag of its thumb, and disabled follows a signal", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "level=10")).toBe(true);
  expect(app.enabled("label:Locked")).toBe(true);
  await app.drag("label:Level", { x: 40 });
  await app.waitUntil(() => !has(app.texts(), "level=10"));
  expect(has(app.texts(), "level=10")).toBe(false);
  await app.press("text:Lock");
  await app.waitUntil(() => !app.enabled("label:Locked"));
  expect(app.enabled("label:Locked")).toBe(false);
});

test("a Slider's shown value follows a value set after mount", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "10")).toBe(true);
  await app.press("text:Bump");
  await app.waitUntil(() => has(app.texts(), "35"));
  expect(has(app.texts(), "35")).toBe(true);
  expect(has(app.texts(), "10")).toBe(false);
});

test("an Avatar follows a name set after mount, and a group counts the rest", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "AL")).toBe(true);
  expect(has(app.texts(), "+4")).toBe(true);
  await app.press("text:Rename");
  await app.waitUntil(() => has(app.texts(), "who=Grace Hopper"));
  expect(has(app.texts(), "who=Grace Hopper")).toBe(true);
  expect(has(app.texts(), "GH")).toBe(true);
});

test("a Table shows its cells", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "Paid")).toBe(true);
});

test("the thumb and avatar grow on a touch screen", async () => {
  const desktop = await open("./progress.fixture.tsx", { ...tall, platform: "macos" });
  const touch = await open("./progress.fixture.tsx", { ...tall, platform: "ios" });
  expect(find(desktop.texts(), "desktop=")).toBe("true");
  expect(find(touch.texts(), "desktop=")).toBe("false");
  // Thumb 14, rail 6, band 20, vertical run 128. Touch: 20, 8, 44, 144.
  expect(find(desktop.texts(), "thumb=")).toBe("14|6|20|128");
  expect(find(touch.texts(), "thumb=")).toBe("20|8|44|144");
  // Avatar side 32, initials 11. Touch: 40 and 14.
  expect(find(desktop.texts(), "avatar=")).toBe("32|11");
  expect(find(touch.texts(), "avatar=")).toBe("40|14");
});

test("a ProgressLabel swaps between a string and an element while running", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "Element label")).toBe(true);
  await app.press("text:Swap Label");
  await app.waitUntil(() => has(app.texts(), "String label"));
  expect(has(app.texts(), "Element label")).toBe(false);
  expect(app.accessibility("id:reactive")?.name).toBe("Reactive");
  await app.press("text:Swap Label");
  await app.waitUntil(() => has(app.texts(), "Element label"));
  expect(has(app.texts(), "String label")).toBe(false);
});

test("a ProgressStep swaps between a string and an element while running", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "Step element")).toBe(true);
  await app.press("text:Swap Step");
  await app.waitUntil(() => has(app.texts(), "Step string"));
  expect(has(app.texts(), "Step element")).toBe(false);
  expect(app.count("label:Step string, current")).toBe(1);
  await app.press("text:Swap Step");
  await app.waitUntil(() => has(app.texts(), "Step element"));
  expect(has(app.texts(), "Step string")).toBe(false);
});

test("a ProgressValue crosses over between its value and dash", async () => {
  const app = await open("./progress.fixture.tsx", { clock: {}, ...tall });
  expect(has(app.texts(), "10%")).toBe(true);
  app.clock!.pause();
  await app.press("text:Busy");
  expect(has(app.texts(), "—")).toBe(true);
  expect(has(app.texts(), "10%")).toBe(true);
  await app.clock!.runFor(220);
  expect(has(app.texts(), "—")).toBe(true);
  expect(has(app.texts(), "10%")).toBe(false);
  await app.press("text:Settle");
  expect(has(app.texts(), "—")).toBe(true);
  expect(has(app.texts(), "10%")).toBe(true);
  await app.clock!.runFor(220);
  expect(has(app.texts(), "10%")).toBe(true);
  expect(has(app.texts(), "—")).toBe(false);
});

test("a step is named with where it stands, and follows a signal", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(app.count("label:One, current")).toBe(1);
  expect(app.count("label:Two, upcoming")).toBe(1);
  await app.press("text:Next");
  await app.waitUntil(() => app.count("label:One, done") === 1);
  expect(app.count("label:One, done")).toBe(1);
  expect(app.count("label:Two, current")).toBe(1);
  expect(app.count("label:Three, upcoming")).toBe(1);
});

// A headless run draws an animated transform but reports only the values the app set, so these
// cover the state and layout around the bars; packages/ui/tests/progress.test.ts checks the
// sweep's keyframes, stop and reduced-motion rest directly.
test("a single indeterminate bar needs no shared sweep", async () => {
  const app = await open("./progress.fixture.tsx", {
    clock: {},
    ...tallSweep,
    reducedMotion: false,
  });
  expect(app.accessibility("id:solo")?.role).toBe("progressbar");
  expect(app.accessibility("id:solo")?.name).toBe("Solo");
  await app.clock!.runFor(120);
  expect(app.count("id:solo")).toBe(1);
});

test("indeterminate settling to determinate keeps its child nodes mounted", async () => {
  const app = await open("./progress.fixture.tsx", tallSweep);
  const probe = () => find(app.texts(), "probe=").split("/").map(Number);
  expect(probe()[1]).toBe(0);
  const before = probe()[0];
  expect(app.accessibility("id:stable")?.name).toBe("Stable");
  await app.press("text:Busy");
  await app.waitUntil(() => has(app.texts(), "—"));
  expect(probe()[1]).toBe(0);
  expect(app.accessibility("id:stable")?.name).toBe("Stable");
  await app.press("text:Settle");
  await app.waitUntil(() => has(app.texts(), "10%"));
  expect(probe()).toEqual([before, 0]);
  expect(has(app.texts(), "—")).toBe(false);
  expect(app.accessibility("id:stable")?.name).toBe("Stable");
  expect(app.count("id:stable")).toBe(1);
});

test("onLayout reaches both the caller and the sweep", async () => {
  const app = await open("./progress.fixture.tsx", tallSweep);
  const [own, sweep] = find(app.texts(), "layouts=").split("|").map(Number);
  expect(own).toBeGreaterThan(0);
  expect(sweep).toBe(own);
});

test("reduced motion still draws the indeterminate bars", async () => {
  const app = await open("./progress.fixture.tsx", {
    clock: {},
    ...tallSweep,
    reducedMotion: true,
  });
  expect(find(app.texts(), "motion=")).toBe("true");
  expect(app.accessibility("id:solo")?.role).toBe("progressbar");
  expect(app.accessibility("id:shared")?.role).toBe("progressbar");
  await app.clock!.runFor(120);
  expect(app.count("id:solo")).toBe(1);
});
