import { expect, open, test } from "nsh/test";

// The fixture is taller than a phone's screen, and `texts()` reports only what is on screen
// (since nsh 0.5.1): a tall viewport keeps every row in view.
const tall = { height: 1600 };

const has = (texts: string[], line: string) => texts.includes(line);
const find = (texts: string[], prefix: string) =>
  texts.find((t) => t.startsWith(prefix))?.slice(prefix.length);

test("a limit stands on the bar as a hairline past the rail, clamped to it", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  const bar = app.layout("id:limit")!;
  // 85% of a 200-point bar: the hairline is 2 wide and stands 12 tall past a 6-point rail.
  const limit = app.layout("id:limit-marker")!;
  expect({ width: limit.width, height: limit.height }).toEqual({ width: 2, height: 12 });
  expect(Math.round(limit.x - bar.x)).toBe(170);
  // Past the end it clamps to the bar's right edge, before its start to the left.
  expect(Math.round(app.layout("id:over-marker")!.x - bar.x)).toBe(200);
  expect(Math.round(app.layout("id:under-marker")!.x - bar.x)).toBe(0);
});

test("a Progress draws a named progress bar on the theme's rail", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  const bar = app.accessibility("id:bar");
  expect(bar?.role).toBe("progressbar");
  expect(bar?.name).toBe("Upload");
  expect(app.layout("id:bar")).toMatchObject({ width: 200, height: 6 });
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

test("a Table shows its cells, and a row's selected flag follows a signal", async () => {
  const app = await open("./progress.fixture.tsx", tall);
  expect(has(app.texts(), "Paid")).toBe(true);
  expect(has(app.texts(), "picked=")).toBe(true);
  await app.press("text:Select");
  await app.waitUntil(() => has(app.texts(), "picked=INV1"));
  expect(has(app.texts(), "picked=INV1")).toBe(true);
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
