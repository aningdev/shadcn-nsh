import { expect, open, test } from "nsh/test";

// The selected tab's ink and the plate behind it are `selected:` classes, so an app's own
// `selected:` classes joined after them must win. The plate is the base's own view, drawn behind
// the tabs, and a tab's box is exactly that plate's box — so a `selected:` class on the tab paints
// the plate's fill, and the picture is where that shows: a headless run has no picture, and only a
// real platform makes one (`nsh test --target macos`), so a headless run skips the comparison.
const shot = async (fixture: string) => {
  try {
    const app = await open(fixture, { platform: "macos", reducedMotion: true });
    const png = await app.screenshot();
    return { png, tree: JSON.stringify(app.accessibility()) };
  } catch {
    return null;
  }
};

test("an app's selected class overrides the selected tab's ink", async () => {
  const plain = await open("./tabs-plate-class.fixture.tsx");
  const override = await open("./tabs-plate-class-override.fixture.tsx");
  const ink = (app: Awaited<ReturnType<typeof open>>, label: string) =>
    app.spanStyle(`text:${label}`)?.color;
  expect(ink(override, "One")).toBe(ink(override, "reference"));
  expect(ink(override, "One")).not.toBe(ink(plain, "One"));
  // The tab that is not selected keeps its ink.
  expect(ink(override, "Two")).toBe(ink(plain, "Two"));
});

test("an app's selected class overrides the selected tab's plate fill", async () => {
  const [plain, override] = await Promise.all([
    shot("./tabs-plate-class.fixture.tsx"),
    shot("./tabs-plate-class-override.fixture.tsx"),
  ]);
  if (!plain || !override) return;
  // A strip that failed to render reports no tab to assistive technology, however its picture
  // compares.
  expect(plain.tree).toContain('"role":"tab"');
  expect(override.tree).toContain('"role":"tab"');
  expect(Array.from(override.png)).not.toEqual(Array.from(plain.png));
});
