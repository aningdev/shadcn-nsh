import { expect, open, test } from "nsh/test";

/** The row's fill as a color, or the empty string when it has none. */
const fill = (app: Awaited<ReturnType<typeof open>>, id: string) =>
  app.viewStyle(`role:option[${id}]`)?.backgroundColor ?? "";

/** A Tree row's fill as a color, or the empty string when it has none. */
const treeFill = (app: Awaited<ReturnType<typeof open>>) =>
  app.viewStyle("role:treeitem[src]")?.backgroundColor ?? "";

/** Waits until the selected Tree row and the row `other` names wear the same fill. */
const sameFill = (app: Awaited<ReturnType<typeof open>>, other: () => string) =>
  app.waitUntil(() => {
    const fill = treeFill(app);
    return fill !== "" && fill === other();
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
  const gallery = fill(app, "First command");
  expect(gallery).not.toBe("");
  await app.press("text:Apple palette");
  const apple = fill(app, "First command");
  expect(apple).not.toBe(gallery);
  await app.press("text:Gallery palette");
  await app.waitUntil(() => fill(app, "First command") === gallery);
  expect(fill(app, "First command")).toBe(gallery);

  // The same recipe paints a list's option row, so a Combobox follows the switch too.
  await app.press("id:combo");
  await app.waitFor("text:React");
  const comboGallery = fill(app, "React");
  // A Command row is drawn as an option is: the same highlight tint.
  expect(comboGallery).toBe(gallery);
  await app.press("text:Apple palette");
  await app.waitUntil(() => fill(app, "React") !== comboGallery);
  expect(fill(app, "React")).not.toBe(comboGallery);
});

test("a selected Tree row takes the list's selected fill, not transient highlight, in each theme", async () => {
  const app = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:hi=one");
  await frameFollowsCard(app);
  const gallery = fill(app, "First command");
  expect(gallery).not.toBe("");
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));
  // In nsh-gallery the selected tint and the popup option's brand tint both resolve to
  // `tint: primary`; the Apple palette below keeps its selected tint and neutral option wash apart.
  expect(treeFill(app)).toBe(gallery);
  expect(app.viewStyle("role:treeitem[notes.txt]")?.backgroundColor ?? "").toBe("");

  // The combo's highlighted option is transient, but in nsh-gallery it resolves to the same
  // `tint: primary` as the tree's persistent selection (the edge is what differs).
  await app.press("id:combo");
  await app.waitFor("text:React");
  expect(fill(app, "React")).not.toBe("");
  expect(treeFill(app)).toBe(fill(app, "React"));
  expect(treeFill(app)).toBe(listFill(app));
  await app.keyboard.press("escape");

  await app.press("text:Apple palette");
  await app.waitUntil(() => fill(app, "First command") !== gallery);
  await frameFollowsCard(app);
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));
  expect(treeFill(app)).not.toBe(fill(app, "First command"));

  await app.press("text:Gallery palette");
  await app.waitUntil(() => fill(app, "First command") === gallery);
  await frameFollowsCard(app);
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));

  // A palette whose card is not white proves the frame repainted with it, not just once.
  await app.press("text:Glass palette");
  await app.waitUntil(() => fill(app, "First command") !== gallery);
  await frameFollowsCard(app);
  expect(frameFill(app)).not.toBe(gallery);
  await sameFill(app, () => listFill(app));
  expect(treeFill(app)).toBe(listFill(app));
});

test("a touch Combobox does not paint its initial highlight", async () => {
  const touch = await open("./list-highlight.fixture.tsx", { platform: "ios", width: 390 });
  await touch.press("id:combo");
  await touch.waitFor("text:React");
  expect(fill(touch, "React")).toBe("");
  expect(fill(touch, "Vue")).toBe("");

  const pointer = await open("./list-highlight.fixture.tsx", { platform: "macos" });
  await pointer.press("id:combo");
  await pointer.waitFor("text:React");
  expect(fill(pointer, "React")).not.toBe("");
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
