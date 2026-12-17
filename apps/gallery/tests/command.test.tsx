import { expect, test } from "nsh/test";

import { has, openGallery } from "./kit";

test("a Command filters as the user types and Return chooses the highlighted row", async () => {
  const app = await openGallery("./command.fixture.tsx");
  await app.type("Search commands", "tog");
  await app.waitFor("text:Toggle Theme");
  expect(app.texts().some((line) => line.includes("New File"))).toBe(false);
  expect(has(app.texts(), "query=tog")).toBe(true);
  await app.keyboard.press("enter");
  await app.waitUntil(() => has(app.texts(), "chosen=theme"));
  expect(has(app.texts(), "chosen=theme")).toBe(true);
});

test("a Command skips a disabled row with the keyboard", async () => {
  const app = await openGallery("./command.fixture.tsx");
  await app.waitFor("text:hi=new");
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.waitUntil(() => has(app.texts(), "hi=theme"));
  expect(has(app.texts(), "hi=theme")).toBe(true);
  await app.keyboard.press("enter");
  await app.waitUntil(() => has(app.texts(), "chosen=theme"));
  expect(has(app.texts(), "chosen=theme")).toBe(true);
});

test("Escape clears a Command query, then cancels", async () => {
  const app = await openGallery("./command.fixture.tsx");
  await app.type("Search commands", "x");
  await app.waitFor("text:query=x");
  await app.keyboard.press("escape");
  await app.waitUntil(() => has(app.texts(), "query="));
  expect(has(app.texts(), "query=")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => has(app.texts(), "cancel=1"));
  expect(has(app.texts(), "cancel=1")).toBe(true);
});

test("pressing a Command row moves the highlight to the selected row", async () => {
  const app = await openGallery("./command.fixture.tsx");
  await app.waitFor("text:hi=new");
  await app.press("text:Toggle Theme");
  await app.waitUntil(() => has(app.texts(), "chosen=theme"));
  expect(has(app.texts(), "chosen=theme")).toBe(true);
  expect(has(app.texts(), "hi=theme")).toBe(true);
});

/**
 * The row's fill the pointer puts on it is still there with reduced motion: the class look only
 * drops its fade (`motion-reduce:transition-none`), not the state.
 */
test("a disabled Command row takes no hover or press", async () => {
  const app = await openGallery("./command.fixture.tsx");
  await app.waitFor("text:hi=new");
  const row = "role:option[Open File]";
  const rest = app.viewStyle(row);
  expect(rest).toBeDefined();
  const restFill = rest?.backgroundColor;
  const restOpacity = rest?.effectiveOpacity;
  await app.hover(row);
  expect(app.viewStyle(row)?.backgroundColor).toBe(restFill);
  await app.dragAndHold(row, { x: 9 }, { hold: 80 }).catch(() => {});
  expect(app.viewStyle(row)?.backgroundColor).toBe(restFill);
  expect(app.viewStyle(row)?.effectiveOpacity).toBe(restOpacity);
  await app.drop().catch(() => {});
});

test("a Command row lights under the pointer with reduced motion", async () => {
  const app = await openGallery("./command.fixture.tsx");
  const row = "role:option[Toggle Theme]";
  await app.waitFor("text:hi=new");
  const rest = app.viewStyle(row)?.backgroundColor ?? "";
  await app.hover("text:Toggle Theme");
  const hovered = app.viewStyle(row)?.backgroundColor ?? "";
  expect(hovered).not.toBe("");
  expect(hovered).not.toBe(rest);
});
