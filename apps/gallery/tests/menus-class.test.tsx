import { expect, open, test } from "nsh/test";

// A menu's, a context menu's and a command's look is classes: the app's `class` after them wins,
// a state variant of the app's wins only in that state, and `style` wins over every class.
const desktop = { platform: "macos" as const, reducedMotion: true };

test("an app's class restyles a menu row's, separator's and label's fill", async () => {
  const app = await open("./menus-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("item-over")).not.toBe(fill("item-plain"));
  expect(fill("item-over")).toBe(fill("sep-over"));
  expect(fill("sep-plain")).not.toBe(fill("sep-over"));
});

test("an app's class restyles a menu label's and a row's ink", async () => {
  const app = await open("./menus-class.fixture.tsx", desktop);
  const ink = (selector: string) => app.spanStyle(selector).color;
  expect(ink("text:Ink row")).toBe(ink("text:Reference ink"));
  expect(ink("text:Ink row")).not.toBe(ink("text:Plain row"));
  expect(ink("text:Over label")).toBe(ink("text:Reference ink"));
  expect(ink("text:Over label")).not.toBe(ink("text:Plain label"));
});

test("an app's checked: class wins over the look's, and only while checked", async () => {
  const app = await open("./menus-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("check-on")).toBe(fill("item-over"));
  expect(fill("check-off")).toBe(fill("check-plain"));
  expect(fill("check-on")).not.toBe(fill("check-off"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./menus-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("item-style")).toBe(fill("item-style-ref"));
  expect(fill("item-style")).not.toBe(fill("item-over"));
});

test("an app's class restyles a command's fill and its rows' ink", async () => {
  const app = await open("./menus-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const ink = (selector: string) => app.spanStyle(selector).color;
  expect(fill("palette")).not.toBe(fill("palette-plain"));
  expect(ink("text:Styled File")).toBe(ink("text:Reference ink"));
  expect(ink("text:Styled File")).not.toBe(ink("text:New File"));
});

test("an app's class restyles a context menu row's fill", async () => {
  const app = await open("./menus-class-context.fixture.tsx", desktop);
  await app.rightClick("id:area");
  await app.waitFor("id:ctx-over");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("ctx-over")).not.toBe(fill("ctx-plain"));
});
