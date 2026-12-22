import { expect, open, test } from "nsh/test";

import { fill } from "./kit";

/** A Tree row's fill as a color, or the empty string when it has none. */
const treeFill = (app: Awaited<ReturnType<typeof open>>) =>
  app.viewStyle("role:treeitem[src]")?.backgroundColor ?? "";

/** Waits until the selected Tree row and the row `other` names wear the same fill. */
const sameFill = (app: Awaited<ReturnType<typeof open>>, other: () => string) =>
  app.waitUntil(() => {
    const rowFill = treeFill(app);
    return rowFill !== "" && rowFill === other();
  });

/** A selected Listbox row's fill, the persistent list selection. */
const listFill = (app: Awaited<ReturnType<typeof open>>) =>
  app.viewStyle("id:list-selected")?.backgroundColor ?? "";

/** The Tree frame's fill as a color, or the empty string when it has none. */
const frameFill = (app: Awaited<ReturnType<typeof open>>) =>
  app.viewStyle("id:tree")?.backgroundColor ?? "";

/** A plain Card's fill, which is the card surface's own. */
const cardFill = (app: Awaited<ReturnType<typeof open>>) =>
  app.viewStyle("id:card-probe")?.backgroundColor ?? "";

/** Waits until the Tree frame wears the card surface's fill. */
const frameFollowsCard = (app: Awaited<ReturnType<typeof open>>) =>
  app.waitUntil(() => frameFill(app) !== "" && frameFill(app) === cardFill(app));
test("a highlighted Command row takes each palette's own accent", async () => {
  const app = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:hi=one");
  const gallery = fill(app, "role:option[First command]");
  expect(gallery).not.toBe("");
  await app.press("text:Apple palette");
  const apple = fill(app, "role:option[First command]");
  expect(apple).not.toBe(gallery);
  await app.press("text:Gallery palette");
  await app.waitUntil(() => fill(app, "role:option[First command]") === gallery);
  expect(fill(app, "role:option[First command]")).toBe(gallery);

  // The same recipe paints a list's option row, so a Combobox follows the switch too.
  await app.press("id:combo");
  await app.waitFor("text:React");
  const comboGallery = fill(app, "role:option[React]");
  // A Command row is drawn as an option is: the same highlight tint.
  expect(comboGallery).toBe(gallery);
  await app.press("text:Apple palette");
  await app.waitUntil(() => fill(app, "role:option[React]") !== comboGallery);
  expect(fill(app, "role:option[React]")).not.toBe(comboGallery);
});

test("a selected Tree row takes the list's selected fill, not transient highlight, in each theme", async () => {
  const app = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:hi=one");
  await frameFollowsCard(app);
  const gallery = fill(app, "role:option[First command]");
  expect(gallery).not.toBe("");
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));
  // The selection is the neutral foreground state layer in every palette; nsh-gallery's popup
  // option is its brand tint.
  expect(treeFill(app)).not.toBe(gallery);
  expect(app.viewStyle("role:treeitem[notes.txt]")?.backgroundColor ?? "").toBe("");

  // The combo's highlighted option is transient: in nsh-gallery its brand tint differs from the
  // tree's neutral selection.
  await app.press("id:combo");
  await app.waitFor("text:React");
  expect(fill(app, "role:option[React]")).not.toBe("");
  expect(treeFill(app)).not.toBe(fill(app, "role:option[React]"));
  expect(treeFill(app)).toBe(listFill(app));
  await app.keyboard.press("escape");

  await app.press("text:Apple palette");
  await app.waitUntil(() => fill(app, "role:option[First command]") !== gallery);
  await frameFollowsCard(app);
  // On macOS the system's selection material stands in for the fill of the rows the library draws.
  await app.waitUntil(() => treeFill(app) === "" && listFill(app) === "");
  // A row the app draws itself carries no material, so it keeps the neutral fill: never none, and
  // never the popup option's solid accent.
  const own = app.viewStyle("role:treeitem[own row]")?.backgroundColor ?? "";
  expect(own).not.toBe("");
  expect(own).not.toBe(fill(app, "role:option[First command]"));

  await app.press("text:Gallery palette");
  await app.waitUntil(() => fill(app, "role:option[First command]") === gallery);
  await frameFollowsCard(app);
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));
});

test("a touch Combobox does not paint its initial highlight", async () => {
  const touch = await open("./list-highlight.fixture.tsx", { platform: "ios", width: 390 });
  await touch.press("id:combo");
  await touch.waitFor("text:React");
  expect(fill(touch, "role:option[React]")).toBe("");
  expect(fill(touch, "role:option[Vue]")).toBe("");

  const pointer = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await pointer.press("id:combo");
  await pointer.waitFor("text:React");
  expect(fill(pointer, "role:option[React]")).not.toBe("");
});

test("a touch Select's sheet shows the chosen row by its check alone", async () => {
  const touch = await open("./list-highlight.fixture.tsx", { platform: "ios", width: 390 });
  await touch.press("id:select");
  await touch.waitFor("role:option[Pear]");
  expect(fill(touch, "role:option[Pear]")).toBe("");
  expect(fill(touch, "role:option[Plum]")).toBe("");

  const pointer = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await pointer.press("id:select");
  await pointer.waitFor("role:option[Pear]");
  expect(fill(pointer, "role:option[Pear]")).not.toBe("");
});

test("a popup's current row is stronger than its chosen row, and both are visible", async () => {
  const app = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  for (const palette of ["Gallery palette", "Apple palette"]) {
    await app.press(`text:${palette}`);
    await app.press("id:select");
    await app.waitFor("role:option[Pear]");
    // The chosen row opens as the current one: the highlight wins over the chosen wash.
    const current = fill(app, "role:option[Pear]");
    await app.hover("role:option[Plum]");
    await app.waitUntil(() => fill(app, "role:option[Plum]") === current);
    const chosen = fill(app, "role:option[Pear]");
    expect(chosen).not.toBe("");
    expect(chosen).not.toBe(current);
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows("role:option[Pear]"));
  }
});

test("a card dialog centers itself with the app's own margins on a phone", async () => {
  const app = await open("./list-highlight.fixture.tsx", { platform: "ios", width: 390 });
  await app.press("text:Open palette dialog");
  await app.waitFor("text:Dialog body");
  const probe = app.layout("id:dialog-probe");
  // The card is 318 wide inside its 12-point margins, so its body starts 36 points from the
  // window's edge — the 12-point caller margin plus the 24 points of centering space.
  expect(probe?.x).toBe(36);
  expect((probe?.width ?? 0) + 2 * (probe?.x ?? 0)).toBe(390);
});
