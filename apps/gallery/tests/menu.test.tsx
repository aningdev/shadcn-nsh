import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("string trigger opens the menu and reports one change", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open M");
  await app.waitFor("text:Item A");
  expect(app.texts()).toContain("changes 1");
});

test("selecting an item runs onSelect and closes the menu", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open M");
  await app.press("text:Item A");
  await app.waitUntil(() => app.texts().includes("selected 1"));
  expect(app.texts()).toContain("selected 1");
  expect(app.shows("text:Item A")).toBe(false);
});

test("custom trigger is a button that opens", async () => {
  const app = await open("./menu.fixture.tsx");
  // No view in between: one button carries the label the element gave.
  expect(app.count("role:button[Open N]")).toBe(1);
  await app.press("text:Open N");
  await app.waitFor("text:Item N");
});

test("a string submenu trigger wears the style it is given", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open M");
  await app.waitFor("text:More");
  // The fixture's second submenu trigger is hidden by its own `style`.
  expect(app.shows("text:Gone")).toBe(false);
});

test("a radio group's style and a menu content's minWidth take effect", async () => {
  const app = await open("./menu.fixture.tsx", desktop);
  await app.press("text:Open K");
  await app.waitFor("text:Key A");
  expect(app.layout("id:sort-group")?.width).toBe(240);
  await app.keyboard.press("escape");
  await app.press("text:Open W");
  await app.waitFor("text:Wide item");
  const item = app.layout("role:menuitem[Wide item]");
  expect(item).not.toBeNull();
  expect(item?.width ?? 0).toBeGreaterThan(220);
});

test("a menu group is a group to screen readers", async () => {
  const app = await open("./menu.fixture.tsx");
  expect(app.count("role:group")).toBe(0);
  await app.press("text:Open K");
  await app.waitFor("text:Key A");
  // The `MenuGroup` and the `MenuRadioGroup` its radios sit in.
  expect(app.count("role:group")).toBe(2);
});

// A group divider is the theme's divider line, not a groove: the same colour and width a
// `Separator` outside a menu draws.
test("a group divider is the theme's line", async () => {
  const app = await open("./menu.fixture.tsx");
  const line = app.viewStyle("id:line-probe");
  const width = app.layout("id:line-probe")?.height;
  await app.press("text:Open K");
  await app.waitFor("text:Key A");
  expect(app.layout("id:group-rule")?.height).toBe(width);
  expect(app.viewStyle("id:group-rule")?.backgroundColor).toBe(line?.backgroundColor);
});

test("submenu opens from its trigger", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open M");
  await app.press("text:More");
  await app.waitFor("text:Sub item");
});

test("a disabled item is skipped and does not select", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open K");
  await app.waitFor("text:Key B");
  expect(app.enabled("text:Key B")).toBe(false);
  await expect(app.press("text:Key B")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  expect(app.texts()).toContain("picked none");
});

test("checkbox and radio items flip and close the menu", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open K");
  await app.press("text:Sidebar");
  await app.waitUntil(() => app.texts().includes("sidebar off"));
  expect(app.texts()).toContain("sidebar off");
  expect(app.texts()).toContain("why=itemPress pointer");
  await app.waitUntil(() => !app.shows("text:Sidebar"));
  await app.press("text:Open K");
  await app.press("text:By date");
  await app.waitUntil(() => app.texts().includes("sort Date"));
  expect(app.texts()).toContain("sort Date");
  expect(app.texts()).toContain("why=itemPress pointer");
  await app.waitUntil(() => !app.shows("text:By name"));
  await app.press("text:Open K");
  await app.press("text:By name");
  await app.waitUntil(() => app.texts().includes("sort Name"));
  expect(app.texts()).toContain("sort Name");
});

test("arrow keys move the highlight and skip a disabled item", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  // Open K is the first tab stop. Space opens it; Up and Down then move the
  // highlight and must not choose the disabled row.
  await app.keyboard.press("tab");
  await app.keyboard.press("space");
  await app.waitFor("text:Key A");
  await app.keyboard.press("down");
  await app.keyboard.press("down");
  await app.keyboard.press("up");
  expect(app.shows("text:Key A")).toBe(true);
  expect(app.shows("text:Key C")).toBe(true);
  expect(app.enabled("text:Key B")).toBe(false);
  expect(app.texts()).toContain("picked none");
});

test("disabled follows a signal on trigger and item", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open O"));
  expect(app.enabled("text:Open O")).toBe(false);
  await app.press("text:Open M");
  await app.waitFor("text:Item B");
  expect(app.enabled("text:Item B")).toBe(false);
});

test("a submenu trigger with element children keeps its label and its chevron", async () => {
  const app = await open("./menu.fixture.tsx");
  await app.press("text:Open M");
  await app.waitFor("text:Picked");
  // The row is the submenu's: its leading icon (`★`), the child's own text, and the chevron the shell draws
  // beside them — an element child no longer draws a bare frame without a way in.
  expect(app.texts()).toContain("★");
  await app.press("text:Picked");
  await app.waitFor("text:Picked item");
});

test("an icon trigger is a button whose fill follows the open menu", async () => {
  const app = await open("./menu.fixture.tsx", desktop);
  await app.hover("text:after");
  const resting = app.viewStyle("id:more-trigger")?.backgroundColor ?? null;
  await app.press("id:more-trigger");
  await app.waitFor("text:More item");
  await app.hover("text:after");
  expect(app.accessibility("id:more-trigger")?.expanded).toBe(true);
  const expanded = app.viewStyle("id:more-trigger")?.backgroundColor ?? null;
  expect(expanded).not.toBe(null);
  expect(expanded).not.toBe(resting);
  await app.keyboard.press("escape");
  await app.waitUntil(
    () => (app.viewStyle("id:more-trigger")?.backgroundColor ?? null) === resting,
  );
  expect(app.viewStyle("id:more-trigger")?.backgroundColor ?? null).toBe(resting);
});

test("MenuButton is the platform's own menu, with the items it is given", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:Arrange")).toBe(true);
  await app.press("text:Arrange");
  const menu = app.menu();
  expect(menu?.map((entry) => entry.label)).toEqual(["By name", "By date", "Share > Mail", "None"]);
  expect(menu?.find((entry) => entry.label === "None")?.disabled).toBe(true);
  expect(menu?.find((entry) => entry.label === "By name")?.checked).toBe(true);
});

test("a string trigger keeps its open fill and reports expanded until it closes", async () => {
  const app = await open("./menu.fixture.tsx", desktop);
  await app.hover("text:after");
  const resting = app.viewStyle("role:button[Open M]")?.backgroundColor ?? null;
  await app.press("text:Open M");
  await app.waitFor("text:Item A");
  await app.hover("text:after");
  expect(app.accessibility("role:button[Open M]")?.expanded).toBe(true);
  const expanded = app.viewStyle("role:button[Open M]")?.backgroundColor ?? null;
  expect(expanded).not.toBe(null);
  expect(expanded).not.toBe(resting);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("Item A"));
  expect(app.shows("Item A")).toBe(false);
  expect(app.accessibility("role:button[Open M]")?.expanded).toBe(false);
  expect(app.viewStyle("role:button[Open M]")?.backgroundColor ?? null).toBe(resting);
});

test("an element trigger receives the open state from the menu itself", async () => {
  const app = await open("./menu.fixture.tsx", desktop);
  await app.hover("text:after");
  const resting = app.viewStyle("role:button[Open N]")?.backgroundColor ?? null;
  await app.press("text:Open N");
  await app.waitFor("text:Item N");
  await app.hover("text:after");
  expect(app.accessibility("role:button[Open N]")?.expanded).toBe(true);
  const expanded = app.viewStyle("role:button[Open N]")?.backgroundColor ?? null;
  expect(expanded).not.toBe(null);
  expect(expanded).not.toBe(resting);
  await app.keyboard.press("escape");
  await app.waitUntil(
    () => (app.viewStyle("role:button[Open N]")?.backgroundColor ?? null) === resting,
  );
  expect(app.viewStyle("role:button[Open N]")?.backgroundColor ?? null).toBe(resting);
});

test("a destructive row is a plain menuitem with the danger ink", async () => {
  const app = await open("./menu.fixture.tsx", desktop);
  const danger = app.spanStyle("text:danger tone").color;
  await app.press("text:Open M");
  await app.waitFor("text:Erase");
  // The ink is the theme's danger tone, on the row base describes as destructive.
  expect(app.spanStyle("text:Erase").color).toBe(danger);
  expect(app.spanStyle("text:Erase").color).not.toBe(app.spanStyle("text:Item A").color);
  // The role stays base's own: no extra one for the flag.
  expect(app.count("role:menuitem[Erase]")).toBe(1);
});

test("a trigger follows a later size, variant and icon", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });

  // `lg` with a string child: the label's button, in the secondary fill.
  const wide = app.layout("id:shape-trigger")!;
  const quiet = app.viewStyle("id:shape-trigger")?.backgroundColor;

  await app.press("text:Resize");
  const square = app.layout("id:shape-trigger")!;
  expect(square.width).toBeLessThan(wide.width);
  // The square button still opens the menu, and is still named by the label's text.
  await app.press("id:shape-trigger");
  await app.waitFor("text:Shape item");
  await app.keyboard.press("escape");

  await app.press("text:Retone");
  await app.waitUntil(() => app.viewStyle("id:shape-trigger")?.backgroundColor !== quiet);
  expect(app.viewStyle("id:shape-trigger")?.backgroundColor).not.toBe(quiet);

  // No child and no icon: the trigger is the empty element itself, with nothing to draw.
  expect(app.layout("id:bare-trigger")).toBeNull();
  await app.press("text:Icon");
  expect(app.layout("id:bare-trigger")!.height).toBeGreaterThan(0);
});
