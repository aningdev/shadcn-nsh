import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** The tablists in the accessibility tree: a system control holds no drawn tabs inside it. */
const tablists = (app: App) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "tablist");

/** One segment as the system's control is given it. */
type SystemSegment = { title: string; disabled?: boolean };

/** The props the system's segmented control is given, as the stub sees them. */
type SystemSegmentedProps = {
  items?: SystemSegment[];
  selectedIndex?: number;
  testID?: string;
};

/** The system's segmented control, stubbed: a test can tell it from the drawn strip and choose. */
function systemSegmented(extra: Record<string, unknown> = {}) {
  const seen: SystemSegmentedProps[] = [];
  return {
    seen,
    options: {
      modules: {
        "nsh/mobile": {
          ...extra,
          SegmentedControl: (props: SystemSegmentedProps) => {
            seen.push(props);
            return "system";
          },
        },
      },
    },
  };
}

// The Apple theme asks iOS to draw suitable controls. A plain default TabsList becomes one system
// segment; a custom child, a count, a small size, a label, a style, the line variant or a vertical
// list stays drawn.
test("iOS apple draws only a plain horizontal TabsList as a system control", async () => {
  const app = await open("./tabs-system.fixture.tsx");
  await app.wait(100);
  const lists = tablists(app);

  expect(lists.length).toBe(8);
  expect(lists[0]!.children).toEqual([]);
  for (const i of [1, 2, 3, 4, 5, 6, 7]) {
    expect(lists[i]!.children?.length).toBeGreaterThan(0);
  }

  await app.press("role:tab[Line two]");
  expect(app.texts()).toContain("line:second");
  await app.press("role:tab[Custom label]");
  expect(app.texts()).toContain("custom:panel");
});

test("a vertical list stacks its tabs and stays drawn on iOS", async () => {
  const app = await open("./tabs-system.fixture.tsx");
  await app.wait(100);

  const vertical = app.layout("id:vertical-list")!;
  expect(vertical.hidden).toBe(false);
  expect(vertical.height).toBeGreaterThan(vertical.width);
  const list = tablists(app)[7]!;
  expect(list.children?.map((node) => node.name)).toEqual(["Overview", "Activity", "Settings"]);

  await app.press("role:tab[Activity]");
  await app.wait(50);
  expect(app.texts()).toContain("vertical:activity");
  expect(app.texts()).toContain("value:day|press:activity");
});

test("the system control is given the plain list's segments and test id", async () => {
  const haptics: number[] = [];
  const { seen, options } = systemSegmented({
    isAvailable: true,
    "Haptics.selection": () => haptics.push(1),
  });
  const app = await open("./tabs-system.fixture.tsx", options);
  await app.wait(100);

  // One system control, for the plain list alone: when the system path is ever skipped, this is
  // zero and the test fails.
  expect(seen.length).toBe(1);
  expect(seen[0]!.items).toEqual([
    { title: "Day", disabled: false },
    { title: "Week", disabled: false },
    { title: "Month", disabled: true },
  ]);
  expect(seen[0]!.selectedIndex).toBe(0);
  expect(seen[0]!.testID).toBe("plain-list");

  // The drawn strip still ticks on a user change.
  await app.press("role:tab[Line two]");
  expect(haptics.length).toBe(1);
});

test("the same lists are drawn on macOS, where Apple has no system segmented control", async () => {
  const app = await open("./tabs-system.fixture.tsx", { platform: "macos" });
  await app.wait(100);

  const lists = tablists(app);
  expect(lists.length).toBe(8);
  for (const node of lists) expect(node.children?.length).toBeGreaterThan(0);

  await app.press("role:tab[Week]");
  expect(app.texts()).toContain("panel:week");
  expect(app.texts()).toContain("value:week|press:week");
});

test("leaving the Apple theme draws the system list; coming back hands it over again", async () => {
  const app = await open("./tabs-system.fixture.tsx");
  await app.wait(100);
  expect(tablists(app)[0]!.children).toEqual([]);

  await app.press("id:theme");
  await app.wait(100);
  expect(tablists(app)[0]!.children?.length).toBeGreaterThan(0);
  await app.press("role:tab[Week]");
  expect(app.texts()).toContain("value:week|press:week");

  await app.press("id:theme");
  await app.wait(100);
  expect(tablists(app)[0]!.children).toEqual([]);
});
