import { expect, open, test } from "nsh/test";

/** The tablists in the accessibility tree: a system control holds no drawn tabs inside it. */
const tablists = (app: Awaited<ReturnType<typeof open>>) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "tablist");

// The Apple theme asks iOS to draw suitable controls. A plain default TabsList becomes one system
// segment; a custom child or the line variant has no system counterpart and stays drawn.
test("iOS apple draws a plain default TabsList as a system segmented control", async () => {
  const app = await open("./tabs-system.fixture.tsx");
  await app.wait(100);
  const lists = tablists(app);

  expect(lists.length).toBe(3);
  expect(lists[0]!.children).toEqual([]);
  expect(app.texts()).toContain("decision:true|Day:false,Month:true");
  expect(lists[1]!.children?.some((node) => node.name === "Custom label")).toBe(true);

  await app.press("role:tab[Line two]");
  expect(app.texts()).toContain("line:second");
});

test("the same list is drawn on macOS, where Apple has no system segmented control", async () => {
  const app = await open("./tabs-system.fixture.tsx", { platform: "macos" });
  await app.wait(100);
  const lists = tablists(app);

  expect(lists[0]!.children?.some((node) => node.name === "Week")).toBe(true);
  expect(app.texts()).toContain("decision:false|Day:false,Month:true");

  await app.press("role:tab[Week]");
  expect(app.texts()).toContain("panel:week");
  expect(app.texts()).toContain("value:week");
});
