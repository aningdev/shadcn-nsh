import { expect, open, test } from "nsh/test";

import { fill } from "./kit";

type App = Awaited<ReturnType<typeof open>>;
const ink = (app: App, text: string) => app.spanStyle(`text:${text}`).color;

test("Apple's current menu row is solid accent, and its note and danger tone take its ink", async () => {
  const app = await open("./popup-accent.fixture.tsx", { platform: "macos" });
  for (const scheme of ["light", "dark"] as const) {
    await app.setColorScheme(scheme);
    const accent = fill(app, "id:primary");
    const onAccent = ink(app, "ink");
    await app.press("text:Open menu");
    await app.waitFor("text:Copy");
    await app.hover("text:Copy");
    await app.waitUntil(() => fill(app, "role:menuitem >> nth=0") === accent);
    expect(ink(app, "Copy")).toBe(onAccent);
    expect(ink(app, "Twice")).toBe(onAccent);
    const danger = ink(app, "Delete");
    expect(danger).not.toBe(onAccent);

    await app.hover("text:Delete");
    await app.waitUntil(() => fill(app, "role:menuitem >> nth=1") === accent);
    expect(ink(app, "Delete")).toBe(onAccent);
    expect(ink(app, "For good")).toBe(onAccent);
    // One row at a time is lit.
    expect(fill(app, "role:menuitem >> nth=0")).toBe("");

    // A disabled row under the pointer keeps its own ink: it has no fill to read on.
    const quiet = ink(app, "Empty");
    await app.hover("text:Paste");
    expect(fill(app, "role:menuitem >> nth=2")).toBe("");
    expect(ink(app, "Empty")).toBe(quiet);
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows("text:Copy"));
  }
});

test("Apple's current option is solid accent over the chosen row's wash, its note in its ink", async () => {
  const app = await open("./popup-accent.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  const accent = fill(app, "id:primary");
  const onAccent = ink(app, "ink");
  await app.press("id:select");
  await app.waitFor("role:option[Pear]");
  expect(fill(app, "role:option[Pear]")).toBe(accent);
  expect(ink(app, "pear note")).toBe(onAccent);
  await app.hover("role:option[Plum]");
  await app.waitUntil(() => fill(app, "role:option[Plum]") === accent);
  expect(ink(app, "plum note")).toBe(onAccent);
  expect(fill(app, "role:option[Pear]")).not.toBe("");
  expect(fill(app, "role:option[Pear]")).not.toBe(accent);
  expect(ink(app, "pear note")).not.toBe(onAccent);
});
