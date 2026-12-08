import { expect, open, test } from "nsh/test";

const line = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app.texts().find((text) => text.startsWith(prefix)) ?? "";

test("a theme with no stretch leaves the press flat, and Apple asks for the stretch", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  // The build-time theme (NSH Gallery) leaves both values at 0.
  await app.waitFor("text:owns:false");
  expect(line(app, "owns:")).toBe("owns:false");

  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  // Apple asks for the stretch: the animated transform carries the sink, so the look states none.
  expect(line(app, "owns:")).toBe("owns:true");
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

test("a Button the caller lays out puts its children where it says, with the stretch on or off", async () => {
  const app = await open("./press-stretch.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    clock: {},
  });
  await app.waitFor("text:theme:build-time");
  const boxes = () => ({
    button: app.layout("id:wide"),
    start: app.layout("id:wideStart"),
    fill: app.layout("id:wideFill"),
    end: app.layout("id:wideEnd"),
    short: app.layout("id:real"),
  });
  const before = boxes();
  // With no stretch the trailing child ends at the button's content edge: `flex: 1` took the rest.
  expect(before.end!.x).toBeGreaterThan(before.fill!.x + 200);

  await app.press("text:Apple");
  await app.waitFor("text:theme:apple");
  const after = boxes();

  // The same positions with the stretch on: the wrapper is transparent to the button's layout.
  expect(Math.abs(after.end!.x - before.end!.x)).toBeLessThan(0.5);
  expect(Math.abs(after.fill!.width - before.fill!.width)).toBeLessThan(0.5);
  expect(Math.abs(after.start!.x - before.start!.x)).toBeLessThan(0.5);
  // A content-sized button does not grow for the wrapper.
  expect(Math.abs(after.short!.width - before.short!.width)).toBeLessThan(0.5);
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
