import { expect, open, test } from "nsh/test";

/** The tablists in the accessibility tree: a system control holds no drawn tabs inside it. */
const tablists = (app: Awaited<ReturnType<typeof open>>) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "tablist");

// The Apple theme asks iOS to draw suitable controls. A plain default TabsList becomes one system
// segment; a custom child, a count, a small size or the line variant stays drawn.
test("iOS apple draws only a plain default TabsList as a system control", async () => {
  const app = await open("./tabs-system.fixture.tsx");
  await app.wait(100);
  const lists = tablists(app);

  expect(lists.length).toBe(5);
  expect(lists[0]!.children).toEqual([]);
  for (const i of [1, 2, 3, 4]) {
    expect(lists[i]!.children?.length).toBeGreaterThan(0);
  }

  await app.press("role:tab[Line two]");
  expect(app.texts()).toContain("line:second");
});

test("the same lists are drawn on macOS, where Apple has no system segmented control", async () => {
  const app = await open("./tabs-system.fixture.tsx", { platform: "macos" });
  await app.wait(100);
  const lists = tablists(app);

  expect(lists[0]!.children?.some((node) => node.name === "Week")).toBe(true);
  await app.press("role:tab[Week]");
  expect(app.texts()).toContain("panel:week");
  expect(app.texts()).toContain("value:week");
});
