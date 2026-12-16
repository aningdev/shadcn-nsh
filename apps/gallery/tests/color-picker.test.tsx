import { expect, open, test } from "nsh/test";

/** The picker's color, the eight-digit value the fixture keeps. */
const value = (texts: string[]) => texts.find((text) => /^#[0-9a-f]{8}$/.test(text));

/** The format's text of the change the picker ended at. */
const ended = (texts: string[]) => texts.find((text) => /^#[0-9a-f]{6}$/.test(text));

test("a custom ColorArea and ColorSlider wear the look and report a color", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });

  // The parts wear the look: the area 160 high with a pointer, the sliders 16, and a caller's
  // style goes over it.
  expect(app.layout("id:area")?.height).toBe(160);
  expect(app.layout("id:hue")?.height).toBe(16);
  expect(app.layout("id:alpha")?.height).toBe(24);

  // A drag on the area picks a color and ends on the one it reports.
  const start = value(app.texts());
  await app.drag("id:area", { x: 40, y: -30 });
  const area = value(app.texts());
  expect(area).not.toBe(start);
  expect(ended(app.texts())).toBe(area?.slice(0, 7));

  // A drag on the hue slider changes the color, and its end is reported too.
  await app.drag("id:hue", { x: 60 });
  const hue = value(app.texts());
  expect(hue).not.toBe(area);
  expect(ended(app.texts())).toBe(hue?.slice(0, 7));
});

test("a ColorPanel reports the format its fields' menu picks, as an event", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });

  // The fields' menu names the panel's format, and picking one reports it as `{ format }`.
  await app.press("label:Fields format, HEX");
  await app.press("text:RGB");
  expect(app.texts()).toContain("rgb");
  // The panel now reads that format back on its trigger.
  expect(app.count("label:Fields format, RGB")).toBe(1);
});

test("a ColorFields format menu trigger is a Tab stop that opens from the keyboard and gets focus back on Escape", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  for (let i = 0; i < 7; i++) await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:RGB");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:RGB"));
  await app.keyboard.press("enter");
  await app.waitFor("text:RGB");
});

test("a ColorPopover trigger is a Tab stop that opens from the keyboard and gets focus back on Escape", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  for (let i = 0; i < 9; i++) await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("label:Accent format, HEX");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("label:Accent format, HEX"));
  await app.keyboard.press("enter");
  await app.waitFor("label:Accent format, HEX");
});
