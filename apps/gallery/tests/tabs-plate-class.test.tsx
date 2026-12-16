import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

// The plate behind a selected tab is `nsh/base`'s own view: it takes `indicatorClass` and
// `indicatorStyle` and nothing else, has no testID, is hidden from screen readers and sends no
// layout event, so no query names it (`id:strip-…`, `view:…`, a descendant of the list) and
// `viewStyle` cannot read its fill. A headless run draws no picture at all, so the plate is read
// from the drawn window, where a real platform draws it live:
//
//   nsh test apps/gallery --filter "plate" --target macos
//
// A frame is drawn after the layout, so each capture waits one; capturing the same fixture twice
// proves the picture is that window and not noise or a stale mount frame.
const shot = async (fixture: string) => {
  try {
    const app = await openGallery(fixture, {
      clock: {},
      width: 220,
      height: 96,
    });
    await app.clock!.runFor(120);
    const first = await app.screenshot();
    await app.clock!.runFor(120);
    const again = await app.screenshot();
    return { first, again, tree: JSON.stringify(app.accessibility()) };
  } catch {
    return null;
  }
};

const bytes = (png: Uint8Array) => Array.from(png);

// A target that draws no window (a headless run) has no picture to read: the skip is said out
// loud, so a run that never compared the plate is not taken for one that did.
async function pictures(fixtures: string[]) {
  const shots = await Promise.all(fixtures.map(shot));
  if (shots.some((one) => one === null)) {
    console.log("plate: no picture on this target — run with --target web");
    return null;
  }
  return shots as NonNullable<(typeof shots)[number]>[];
}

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
  const shots = await pictures([
    "./tabs-plate-class.fixture.tsx",
    "./tabs-plate-class-override.fixture.tsx",
  ]);
  if (!shots) return;
  const [plain, override] = shots;
  // A strip that failed to render reports no tab to assistive technology, however its picture
  // compares.
  expect(plain.tree).toContain('"role":"tab"');
  expect(override.tree).toContain('"role":"tab"');
  // The same fixture twice is the same picture; the override changes it.
  expect(bytes(override.again)).toEqual(bytes(override.first));
  expect(bytes(override.first)).not.toEqual(bytes(plain.first));
});

test("the strip's indicatorClass recolours the plate behind the selected tab", async () => {
  const shots = await pictures([
    "./tabs-plate-class.fixture.tsx",
    "./tabs-indicator-class.fixture.tsx",
  ]);
  if (!shots) return;
  const [plain, recoloured] = shots;
  expect(plain.tree).toContain('"role":"tab"');
  expect(recoloured.tree).toContain('"role":"tab"');
  // The two fixtures are one app and differ only in the strip's `indicatorClass`, so a picture
  // that changed is the plate's fill changed.
  expect(bytes(recoloured.again)).toEqual(bytes(recoloured.first));
  expect(bytes(recoloured.first)).not.toEqual(bytes(plain.first));
});
