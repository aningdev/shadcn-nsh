import { expect, open, test } from "nsh/test";

import { defaultConfig, parseConfig, toSource } from "../lib/config";

const DESKTOP = { platform: "macos" as const, width: 1280, height: 860, clock: {} };

function storedConfig(app: Awaited<ReturnType<typeof open>>) {
  const raw = app.storage().config;
  return raw ? parseConfig(JSON.parse(raw)) : defaultConfig();
}

test("each inspector tab shows its settings and marks what changed", async () => {
  const app = await open("../App.tsx", DESKTOP);
  const tabs: [string, string[]][] = [
    ["colors", ["Primary", "Link light and dark"]],
    ["shape", ["Corner", "Radius", "Control height", "Border", "Border contrast", "Shadow"]],
    [
      "surfaces",
      [
        "Window frame",
        "Menus and popovers",
        "Dialogs and sheets",
        "Tooltips",
        "Controls over pictures",
      ],
    ],
    ["motion", ["Speed", "Duration", "Bounce", "Interaction"]],
    ["fonts", ["Sans", "Mono"]],
  ];
  for (const [tab, labels] of tabs) {
    await app.press(`id:tab-${tab}`);
    for (const label of labels) expect(app.texts()).toContain(label);
  }
  await app.press("id:tab-shape");
  expect(app.count("id:dot-tab-shape")).toBe(0);

  const before = app.viewStyle("id:compose-button")!.cornerRadii;
  await app.press("id:axis-corner-full");
  await app.waitFor("id:dot-Corner");
  expect(app.count("id:dot-tab-shape")).toBe(1);
  expect(app.viewStyle("id:compose-button")!.cornerRadii).not.toEqual(before);

  await app.press("label:Reset Corner");
  await app.waitUntil(() => app.count("id:dot-Corner") === 0);
  expect(app.count("id:dot-tab-shape")).toBe(0);
  expect(app.viewStyle("id:compose-button")!.cornerRadii).toEqual(before);
});

test("the surfaces category switches the preview and leaving restores it", async () => {
  const app = await open("../App.tsx", DESKTOP);
  await app.press("id:tab-surfaces");
  await app.waitFor("text:Over the page: layer and material");
  expect(app.texts()).toContain("In the page: role");

  await app.press("id:tab-shape");
  await app.waitFor("text:Q3 launch review");
  expect(app.texts()).not.toContain("In the page: role");

  // Choosing another preview keeps it when the category stops asking for Surfaces.
  await app.press("id:tab-surfaces");
  await app.waitFor("text:Over the page: layer and material");
  await app.press("id:preview-components");
  await app.waitFor("text:Overlays");
  await app.press("id:tab-shape");
  await app.waitFor("text:Overlays");
  expect(app.texts()).not.toContain("In the page: role");
});

test("primary source chooses the base, the platform accent or an override", async () => {
  const app = await open("../App.tsx", DESKTOP);
  await app.press("id:primary-source-custom");
  await app.waitFor("text:Custom color");
  expect(storedConfig(app).colors?.light?.primary).toBeDefined();

  await app.press("id:primary-source-system");
  await app.waitUntil(() => storedConfig(app).accent === "system");
  expect(storedConfig(app).colors?.light?.primary).toBeUndefined();
  expect(app.texts().includes("Custom color")).toBe(false);

  await app.press("id:primary-source-builtin");
  await app.waitUntil(() => storedConfig(app).accent === undefined);
  expect(storedConfig(app).colors?.light?.primary).toBeUndefined();
});

test("a low-contrast primary-foreground warns", async () => {
  const config = {
    v: 1,
    base: "nsh-gallery",
    linkModes: true,
    colors: {
      light: { primary: "#ffffff", "primary-foreground": "#ffffff" },
      dark: { primary: "#ffffff", "primary-foreground": "#ffffff" },
    },
  };
  const app = await open("../App.tsx", {
    ...DESKTOP,
    colorScheme: "light",
    storage: { config: JSON.stringify(config) },
  });
  await app.waitFor("text:Contrast warning");
  expect(app.texts().some((line) => line.includes("primary-foreground on primary"))).toBe(true);
});

test("copy code puts toSource() on the clipboard", async () => {
  const app = await open("../App.tsx", DESKTOP);
  await app.press("text:Copy code");
  await app.waitUntil(() => app.clipboard() !== null);
  expect(app.clipboard()).toBe(toSource(storedConfig(app)));
});

test("the narrow pane toggles between editing and the preview", async () => {
  const app = await open("../App.tsx", {
    platform: "macos",
    width: 390,
    height: 800,
    clock: {},
  });
  await app.waitFor("id:pane-edit");
  expect(app.texts()).toContain("Edit");
  expect(app.texts()).toContain("Preview");
  expect(app.texts()).toContain("Primary");
  expect(app.texts().includes("Q3 launch review")).toBe(false);

  await app.press("id:pane-preview");
  await app.waitFor("text:Q3 launch review");
  expect(app.texts().includes("Link light and dark")).toBe(false);

  await app.press("id:pane-edit");
  await app.waitFor("text:Link light and dark");
  expect(app.texts().includes("Q3 launch review")).toBe(false);
});
