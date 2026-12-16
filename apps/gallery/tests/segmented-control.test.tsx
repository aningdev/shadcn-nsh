import { expect, open, test } from "nsh/test";

test("one press replaces the chosen segment, and a radio says which is chosen", async () => {
  const app = await open("./segmented-control.fixture.tsx");
  expect(app.texts()).toContain("controlled=day");
  // The set is a radio group, not a tab strip with no panel behind it.
  expect(app.accessibility("id:plate")?.role).toBe("radiogroup");
  expect(app.accessibility("id:one-day")?.role).toBe("radio");
  expect(app.accessibility("id:one-day")?.checked).toBe("true");
  expect(app.accessibility("id:one-week")?.checked).toBe("false");
  await app.press("id:one-week");
  await app.waitFor("controlled=week");
  expect(app.accessibility("id:one-day")?.checked).toBe("false");
  expect(app.accessibility("id:one-week")?.checked).toBe("true");
});

test("the plate is the chosen segment's own box, and takes the next one's", async () => {
  const app = await open("./segmented-control.fixture.tsx", { clock: {}, platform: "macos" });
  // Without `fill` a pointer's control is as wide as its labels, so no two segments are alike.
  const day = app.layout("id:one-day")!;
  const week = app.layout("id:one-week")!;
  const month = app.layout("id:one-month")!;
  expect(Math.abs(day.width - week.width)).toBeGreaterThan(1);
  // The plate is the chosen segment's box: exactly over it, at its width, so a pointer's hover
  // paints the segment the plate covers.
  const plate = app.layout("id:plate-plate")!;
  expect(Math.abs(plate.x - day.x)).toBeLessThan(1);
  expect(Math.abs(plate.width - day.width)).toBeLessThan(1);
  expect(Math.abs(plate.height - day.height)).toBeLessThan(1);
  await app.press("id:one-month");
  await app.waitFor("controlled=month");
  await app.clock!.runFor(400);
  // The plate followed the choice: it is the month segment's width, not the day's.
  const moved = app.layout("id:plate-plate")!;
  expect(Math.abs(moved.width - month.width)).toBeLessThan(1);
  expect(Math.abs(moved.width - day.width)).toBeGreaterThan(1);
});

test("a control with a default holds it, and its callback may refuse a press", async () => {
  const app = await open("./segmented-control.fixture.tsx");
  // Nothing has reported a change yet, so the fixture's own text says `none`; the control holds
  // `defaultValue` all the same.
  expect(app.texts()).toContain("default=none");
  expect(app.accessibility("id:held-week")?.checked).toBe("true");
  expect(app.accessibility("id:held-day")?.checked).toBe("false");
  await app.press("id:held-day");
  await app.waitFor("default=day");
  expect(app.accessibility("id:held-day")?.checked).toBe("true");
  expect(app.texts()).toContain("asked=none");
  await app.press("id:keep-month");
  // The callback saw the requested value and cancelled: the control still holds `day`. Its reason
  // is the base change's `none`, like every other control that reports no reason of its own.
  await app.waitFor("asked=month");
  expect(app.texts()).toContain("why=none");
  expect(app.accessibility("id:keep-day")?.checked).toBe("true");
  expect(app.accessibility("id:keep-month")?.checked).toBe("false");
});

test("an icon-only segment is a square as tall as the plate", async () => {
  const app = await open("./segmented-control.fixture.tsx", { platform: "macos" });
  const list = app.layout("id:figure-list")!;
  const grid = app.layout("id:figure-grid")!;
  expect(Math.abs(list.width - list.height)).toBeLessThan(1);
  expect(Math.abs(grid.width - grid.height)).toBeLessThan(1);
  expect(Math.abs(list.width - grid.width)).toBeLessThan(1);
  // Its name is its `accessibilityLabel`, and a press on the icon alone still chooses it.
  expect(app.accessibility("label:Figure List")?.checked).toBe("true");
  await app.press("id:figure-grid");
  expect(app.accessibility("label:Figure Grid")?.checked).toBe("true");
});

test("a small control shares its width between its segments", async () => {
  const app = await open("./segmented-control.fixture.tsx", { platform: "macos" });
  const track = app.layout("id:spread")!;
  const left = app.layout("id:small-left")!;
  const middle = app.layout("id:small-middle")!;
  const right = app.layout("id:small-right")!;
  // `fill`: the three segments divide the track's inside, so no two differ and the last ends at the
  // track's padding, not at the track's edge. Each is a whole point, so the thirds differ by one.
  expect(Math.abs(left.width - middle.width)).toBeLessThan(2);
  expect(Math.abs(left.width - right.width)).toBeLessThan(2);
  expect(Math.abs(left.width + middle.width + right.width - (track.width - 8))).toBeLessThan(2);
  expect(Math.abs(right.x + right.width - (track.x + track.width - 2))).toBeLessThan(2);
  expect(app.texts()).toContain("small=left");
  await app.press("id:small-middle");
  await app.waitFor("small=middle");
});

test("a touch screen shares the width between its segments without `fill`", async () => {
  const app = await open("./segmented-control.fixture.tsx", { platform: "ios" });
  const one = app.layout("id:one-day")!;
  const other = app.layout("id:one-month")!;
  expect(Math.abs(one.width - other.width)).toBeLessThan(1);
  await app.press("id:one-week");
  await app.waitFor("controlled=week");
});

test("a live size and fill restyle the track", async () => {
  const app = await open("./segmented-control.fixture.tsx", { clock: {}, platform: "macos" });
  const track = app.layout("id:live")!;
  const item = app.layout("id:live-a")!;
  // Without `fill`, two short labels take less than half the track's width.
  expect(item.width).toBeLessThan(track.width * 0.6);
  await app.press("id:live-size");
  await app.waitFor("live=sm/false");
  await app.clock!.runFor(50);
  const smaller = app.layout("id:live")!;
  expect(smaller.height).toBeLessThan(track.height);
  await app.press("id:live-fill");
  await app.waitFor("live=sm/true");
  await app.clock!.runFor(50);
  const filled = app.layout("id:live-a")!;
  expect(filled.width).toBeGreaterThan(item.width);
});

test("a disabled control takes no press", async () => {
  const app = await open("./segmented-control.fixture.tsx", { clock: {} });
  expect(app.accessibility("id:off-day")?.disabled).toBe(true);
  expect(app.enabled("id:off-week")).toBe(false);
  await expect(app.press("id:off-week")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("disabled=none");
  expect(app.accessibility("id:off-day")?.checked).toBe("true");
});

test("segment label follows a string/element switch", async () => {
  const app = await open("./segmented-control-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String segment")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element segment"));
  expect(app.shows("text:String segment")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String segment"));
  expect(app.shows("text:Element segment")).toBe(false);
});
