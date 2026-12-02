import { expect, open, test } from "nsh/test";

const WINDOW = { platform: "ios" as const, width: 390, height: 844 };

/** How far a row's box is from the window's bottom edge. */
const fromBottom = (app: Awaited<ReturnType<typeof open>>) => {
  const item = app.layout("text:Sheet item")!;
  return WINDOW.height - (item.y + item.height);
};

// A touch screen's menu is a sheet from the bottom of the window: its rows keep clear of the home
// indicator by the safe area's inset, and 8 points above it — not a fixed 34 every screen pays for.
test("a touch sheet keeps its rows above the home indicator by the inset", async () => {
  const flat = await open("./menu-sheet.fixture.tsx", { ...WINDOW, safeArea: { bottom: 0 } });
  await flat.press("id:sheet-trigger");
  await flat.waitFor("text:Sheet item");
  const noInset = fromBottom(flat);

  const inset = await open("./menu-sheet.fixture.tsx", { ...WINDOW, safeArea: { bottom: 34 } });
  await inset.press("id:sheet-trigger");
  await inset.waitFor("text:Sheet item");
  const withInset = fromBottom(inset);

  // A screen with no home indicator pays no room for one: the sheet's own 8 points, and the row's.
  expect(noInset).toBeLessThan(34);
  // With one, the rows move up by its inset and no more.
  expect(withInset - noInset).toBe(34);
});
