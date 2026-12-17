import { expect, open, test } from "nsh/test";

// Reduced motion: each control below reaches its state at once, with no transition to wait for.
const reduced = { platform: "macos" as const, reducedMotion: true, clock: {} };

const line = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app
    .texts()
    .find((text) => text.startsWith(prefix))
    ?.slice(prefix.length) ?? "";

test("reduced motion closes a toast at once and reports the close reason", async () => {
  const app = await open("./motion-m4.fixture.tsx", reduced);
  await app.press("id:m4-raise");
  await app.waitFor("text:Notice");
  expect(app.shows("id:m4-toast")).toBe(true);
  app.clock!.pause();
  await app.press("id:m4-toast-close");
  expect(app.viewStyle("id:m4-toast")?.effectiveOpacity ?? 0).toBe(0);
  await app.clock!.runFor(300);
  expect(app.shows("id:m4-toast")).toBe(false);
  expect(app.texts()).toContain("toast=close-press");
});

test("reduced motion presses Button, Toggle and Pressable with their state at once", async () => {
  const app = await open("./motion-m4.fixture.tsx", reduced);
  await app.dragAndHold("id:m4-button", { x: 5 }, { hold: 180 });
  expect(line(app, "button=")).toBe("down/0");
  await app.drop();
  await app.waitUntil(() => line(app, "button=") === "up/1");
  expect(line(app, "button=")).toBe("up/1");

  await app.press("id:m4-toggle");
  expect(line(app, "toggle=")).toBe("true");

  await app.dragAndHold("id:m4-pressable", { x: 5 }, { hold: 180 });
  expect(line(app, "pressable=")).toBe("down/0");
  await app.drop();
  await app.waitUntil(() => line(app, "pressable=") === "up/1");
  expect(line(app, "pressable=")).toBe("up/1");
});

test("reduced motion moves the SegmentedControl plate at once", async () => {
  const app = await open("./motion-m4.fixture.tsx", reduced);
  const alpha = app.layout("id:m4-seg-a")!;
  const beta = app.layout("id:m4-seg-b")!;
  const plate = () => app.layout("id:m4-seg-plate")!;
  expect(Math.abs(plate().x - alpha.x)).toBeLessThan(1);
  app.clock!.pause();
  await app.press("id:m4-seg-b");
  await app.clock!.runFor(1);
  expect(line(app, "segment=")).toBe("b");
  expect(app.accessibility("id:m4-seg-b")?.checked).toBe("true");
  expect(Math.abs(plate().width - beta.width)).toBeLessThan(1);
});

test("reduced motion switches Tabs and their panel at once", async () => {
  const app = await open("./motion-m4.fixture.tsx", reduced);
  expect(app.shows("id:m4-panel-one")).toBe(true);
  expect(app.shows("id:m4-panel-two")).toBe(false);
  app.clock!.pause();
  await app.press("role:tab[Two]");
  expect(line(app, "tab=")).toBe("two");
  expect(app.shows("id:m4-panel-one")).toBe(false);
  expect(app.shows("id:m4-panel-two")).toBe(true);
});

test("reduced motion moves a Carousel and fades its arrows at once", async () => {
  const app = await open("./motion-m4.fixture.tsx", reduced);
  const opacity = (id: string) => app.viewStyle(`id:${id}`)?.opacity ?? 1;
  expect(opacity("m4-prev")).toBeLessThan(1);
  expect(opacity("m4-next")).toBe(1);
  app.clock!.pause();
  await app.press("id:m4-next");
  await app.waitUntil(() => line(app, "slide=") === "1");
  expect(opacity("m4-prev")).toBe(1);
  expect(opacity("m4-next")).toBeLessThan(1);
});
