import { expect, open, test } from "nsh/test";

// A select's and a combobox's look is classes: the app's `class` after them wins, a state variant
// of the app's wins only in that state, and `style` wins over every class.
const desktop = { platform: "macos" as const };

test("an app's class restyles a select's fill, its ink, and style still wins", async () => {
  const app = await open("./select-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const ink = (id: string, text: string) => app.spanStyle(`id:${id} >> text:${text}`)?.color;

  // Its own `class` after the field's look: the fill, and the ink the title reads off it.
  expect(fill("over")).not.toBe(fill("plain"));
  expect(ink("ink", "Banana")).not.toBe(ink("plain", "Apple"));

  // A state variant of the app's, in its state only.
  expect(fill("invalid-on")).toBe(fill("over"));
  expect(fill("invalid-off")).toBe(fill("plain"));

  // `style` wins over the app's class, as it does over the look.
  expect(fill("styled")).toBe(fill("styled-ref"));
  expect(fill("styled")).not.toBe(fill("over"));
});

test("an app's class restyles a combobox's chips and its field", async () => {
  const app = await open("./select-class.fixture.tsx", desktop);
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;

  expect(fill("chip-over-ada")).not.toBe(fill("chip-ada"));
  expect(fill("combo-over")).not.toBe(fill("combo-plain"));
});

test("an app's itemClass restyles a list's rows, and its selected: only the chosen one", async () => {
  const app = await open("./select-class.fixture.tsx", desktop);
  const ink = (text: string) => app.spanStyle(`text:${text}`)?.color;

  // The row of a chosen value takes the app's `selected:` ink; the others keep the look's.
  await app.press("label:Team");
  await app.waitFor("text:Bo");
  const chosen = ink("Ada");
  const other = ink("Bo");
  expect(chosen).not.toBe(other);
  await app.press("label:Team");

  // An `itemClass` with no state ink restyles every row, chosen or not.
  await app.press("label:Red team");
  await app.waitFor("text:Bo");
  expect(ink("Bo")).toBe(chosen);
});
