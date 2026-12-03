import { expect, open, test } from "nsh/test";

/** One sampled line of the fixture's transform readout. */
const readout = (app: Awaited<ReturnType<typeof open>>) => {
  const text = app.texts().find((line) => line.startsWith("d="));
  const number = (key: string) => Number(text?.match(new RegExp(`${key}=(-?[\\d.]+)`))?.[1]);
  return {
    travel: number("travel"),
    tx: number("tx"),
    ty: number("ty"),
    sx: number("sx"),
    sy: number("sy"),
    inverse: number("inverse"),
  };
};

const line = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app.texts().find((text) => text.startsWith(prefix)) ?? "";

test("a mouse press stretches along the drag and follows the pointer", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");

  await app.press("text:Simulate 9");
  await app.waitUntil(() => readout(app).tx > 1);
  const held = readout(app);
  expect(held.tx).toBeGreaterThan(1);
  expect(held.travel).toBeGreaterThan(1);
  // The surface grows along the drag past its resting size: the press sink plus the stretch.
  expect(held.sx).toBeGreaterThan(1);
  // The label's counter-scale is the inverse of the surface's: the text keeps its size.
  expect(Math.abs(held.inverse - 1)).toBeLessThan(0.01);

  // Spring back when the press ends.
  await app.press("text:Release");
  await app.waitUntil(() => Math.abs(readout(app).travel) < 0.05);
  const released = readout(app);
  expect(Math.abs(released.travel)).toBeLessThan(0.05);
  expect(Math.abs(released.sx - 1)).toBeLessThan(0.005);
  expect(Math.abs(released.sy - 1)).toBeLessThan(0.005);
});

test("a mouse press that ends springs back on its own", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");

  // Move 9 points, then end the press without another mouse event: every value returns to rest.
  await app.press("text:Simulate then release");
  // Wait for the move to be sampled before the spring back: at rest the readout already says no
  // travel, so looking for travel alone would read the press's own sample.
  await app.waitUntil(() => readout(app).travel > 1);
  await app.waitUntil(() => Math.abs(readout(app).travel) < 0.05);
  const released = readout(app);
  expect(Math.abs(released.travel)).toBeLessThan(0.05);
  expect(Math.abs(released.sx - 1)).toBeLessThan(0.005);
});

test("a touch press takes the theme's sink and does not follow", async () => {
  // No `platform`: the headless engine takes a finger, not a mouse.
  const app = await open("./press-stretch.fixture.tsx", { clock: {} });
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");

  await app.dragAndHold("id:stretchTarget", { x: 9 }, { hold: 300 });
  await app.waitUntil(() => Math.abs(readout(app).sx - 0.97) < 0.005);
  const held = readout(app);
  // No pointer position: the press is the plain sink, not a stretch or a travel.
  expect(held.travel).toBe(0);
  expect(Math.abs(held.sx - 0.97)).toBeLessThan(0.005);
  await app.drop();
});

test("a theme with no stretch keeps the look's own press transform", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  // The build-time theme (NSH Gallery) leaves both values at 0.
  await app.waitFor("text:owns:false");
  expect(line(app, "look:")).toBe('look:[{"scale":0.97}]');

  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  // Apple asks for the stretch: the animated transform carries the sink, so the look states none.
  expect(line(app, "owns:")).toBe("owns:true");
  expect(line(app, "look:")).toBe("look:null");
});

test("the Button shell feeds the stretch from its press, and gives the press back", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");

  await app.dragAndHold("id:real", { x: 9 }, { hold: 300 });
  await app.waitUntil(() => line(app, "down") !== "");
  expect(line(app, "down")).not.toBe("");
  await app.drop();
  await app.waitUntil(() => line(app, "down,up") === "down,up");
  expect(line(app, "down,up")).toBe("down,up");
});

test("a Button with flex:1 keeps its box under Apple, with no wrapper around it", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.waitFor("text:theme:build-time");
  const before = {
    row: app.layout("id:rowFlex"),
    a: app.layout("id:flexA"),
    b: app.layout("id:flexB"),
  };

  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  const after = {
    row: app.layout("id:rowFlex"),
    a: app.layout("id:flexA"),
    b: app.layout("id:flexB"),
  };

  // The same boxes: the control itself is the flex item in both themes.
  expect(after).toEqual(before);
  // Both halves fill the row equally.
  expect(Math.abs(before.a!.width - before.b!.width)).toBeLessThan(0.5);
  expect(before.a!.width).toBe(150);
  expect(before.b!.x - before.a!.x).toBe(150);
});

// The stretch's transform stands in for the look's press transform, so the theme's vertical press
// travel (`feedback.press.translateY`) has to survive in it — for a mouse press and, with no
// pointer at all, for a touch press too.
test("a theme that states a press lift keeps it in the stretch's travel", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.press("text:Lift & stretch");
  await app.waitFor("text:theme:lift-stretch");

  await app.press("text:Simulate 9");
  await app.waitUntil(() => readout(app).sx > 1);
  const held = readout(app);
  expect(held.sx).toBeGreaterThan(1);
  expect(Math.abs(held.ty + 3)).toBeLessThan(0.2);
  await app.press("text:Release");
  await app.waitUntil(() => Math.abs(readout(app).travel) < 0.05);

  // No pointer: the sink keeps the lift on its own.
  await app.dragAndHold("id:stretchTarget", { x: 9 }, { hold: 300 });
  await app.waitUntil(() => Math.abs(readout(app).sx - 0.97) < 0.005);
  const touched = readout(app);
  expect(Math.abs(touched.ty + 3)).toBeLessThan(0.2);
  expect(Math.abs(touched.sx - 0.97)).toBeLessThan(0.005);
  await app.drop();
});

test("a Pressable laid out as a row, by style or by class, keeps its row under Apple", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.waitFor("text:theme:build-time");
  const boxes = () => ({
    start: app.layout("id:rowStart"),
    fill: app.layout("id:rowFill"),
    end: app.layout("id:rowEnd"),
    classStart: app.layout("id:classStart"),
    classFill: app.layout("id:classFill"),
    classEnd: app.layout("id:classEnd"),
  });
  const before = boxes();

  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  const after = boxes();

  // One line, in order, the middle child taking the room the others leave.
  expect(after.start!.y).toBe(after.end!.y);
  expect(after.fill!.x).toBeGreaterThan(after.start!.x);
  expect(after.end!.x).toBeGreaterThan(after.fill!.x + 200);
  // The same row laid out by classes.
  expect(after.classStart!.y).toBe(after.classEnd!.y);
  expect(after.classEnd!.x).toBeGreaterThan(after.classFill!.x + 200);
  // The same boxes as with no stretch: the wrapper adds no layout of its own.
  expect(after).toEqual(before);
});
