import { expect, open, test } from "nsh/test";

// Theme fast/base timing (ms) on the shared NSH guide roles and Material/WinUI overrides.
type ThemeCase = { theme: string | null; fast: number; base: number };

const themes: ThemeCase[] = [
  { theme: null, fast: 180, base: 240 },
  { theme: "Apple", fast: 180, base: 240 },
  { theme: "Material", fast: 150, base: 200 },
  { theme: "WinUI", fast: 167, base: 167 },
];

const opacity = (app: Awaited<ReturnType<typeof open>>, id: string) =>
  app.viewStyle(`id:${id}`)?.effectiveOpacity;

const hasId = (app: Awaited<ReturnType<typeof open>>, id: string) => {
  let found = false;
  const walk = (nodes: ReturnType<typeof app.layoutTree>) => {
    for (const node of nodes) {
      if ((node as { testID?: string }).testID === id) found = true;
      walk(node.children as ReturnType<typeof app.layoutTree>);
    }
  };
  walk(app.layoutTree());
  return found;
};

for (const item of themes) {
  test(`${item.theme ?? "default"}: a mark swap keeps the old glyph through fast then unmounts it`, async () => {
    const app = await open("./motion-m3.fixture.tsx", {
      clock: {},
      platform: "macos",
    });
    if (item.theme) await app.press(`text:${item.theme}`);
    app.clock!.pause();

    // Checked -> unchecked: the old check glyph stays in the outgoing layer, then unmounts.
    await app.press("text:Mark");
    expect(hasId(app, "check-box-swap-out")).toBe(true);
    expect(hasId(app, "check-box-swap-in")).toBe(true);
    expect(opacity(app, "check-box-swap-out")).toBe(1);
    await app.clock!.runFor(item.fast - 1);
    expect(hasId(app, "check-box-swap-out")).toBe(true);
    await app.clock!.runFor(34);
    expect(hasId(app, "check-box-swap-out")).toBe(false);

    // Unchecked -> checked: the new check glyph is visible and the outgoing layer is gone.
    await app.press("text:Mark");
    expect(hasId(app, "check-box-swap-out")).toBe(true);
    await app.clock!.runFor(item.fast - 1);
    expect(hasId(app, "check-box-swap-out")).toBe(true);
    await app.clock!.runFor(34);
    expect(hasId(app, "check-box-swap-out")).toBe(false);
    expect(opacity(app, "check-box-swap-in")).toBe(1);
    expect(app.shows("id:check-box-swap-in")).toBe(true);
  });
}

test("a list's first rows show at once; rows added later enter within base", async () => {
  const app = await open("./motion-m3.fixture.tsx", {
    clock: {},
    platform: "macos",
  });
  app.clock!.pause();
  expect(opacity(app, "one")).toBe(1);

  await app.press("text:Add row");
  await app.press("text:Add row");
  expect(hasId(app, "row-2")).toBe(true);
  expect(hasId(app, "row-3")).toBe(true);
  await app.clock!.runFor(260);
  expect(opacity(app, "one")).toBe(1);
  expect(opacity(app, "row-2")).toBe(1);
  expect(opacity(app, "row-3")).toBe(1);
});

test("reduced motion swaps marks and shows list rows at once", async () => {
  const app = await open("./motion-m3.fixture.tsx", {
    clock: {},
    platform: "macos",
    reducedMotion: true,
  });
  app.clock!.pause();
  expect(opacity(app, "check-box-swap-in")).toBe(1);
  await app.press("text:Mark");
  expect(hasId(app, "check-box-swap-out")).toBe(false);
  await app.press("text:Mark");
  expect(hasId(app, "check-box-swap-out")).toBe(false);
  expect(opacity(app, "check-box-swap-in")).toBe(1);

  await app.press("text:Add row");
  expect(opacity(app, "row-2")).toBe(1);
  await app.clock!.runFor(1);
  expect(opacity(app, "row-2")).toBe(1);
});
