import { expect, open, test } from "nsh/test";

import { findRequired } from "./kit";

const material = (app: Awaited<ReturnType<typeof open>>, layer: string) =>
  JSON.parse(findRequired(app, `${layer}=`));

test("each layer keeps its macOS platform material", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 1100,
  });
  expect(material(app, "chrome")).toMatchObject({
    mode: "native",
    platformProps: {
      macos: { backdrop: { material: "sidebar", blending: "behindWindow" } },
    },
  });
  expect(material(app, "dock")).toMatchObject({ mode: "glass" });
  expect(material(app, "modal")).toMatchObject({
    mode: "native",
    platformProps: {
      macos: { backdrop: { material: "popover", blending: "withinWindow" } },
    },
  });
  expect(material(app, "popover")).toMatchObject({
    mode: "native",
    platformProps: {
      macos: {
        backdrop: { material: "menu", blending: "behindWindow", state: "active" },
      },
    },
  });
  expect(material(app, "toast")).toMatchObject({
    mode: "native",
    platformProps: {
      macos: { backdrop: { material: "popover", blending: "withinWindow" } },
    },
  });
  expect(material(app, "tooltip")).toMatchObject({
    mode: "native",
    platformProps: {
      macos: {
        backdrop: { material: "toolTip", blending: "behindWindow", state: "active" },
      },
    },
  });
  expect(findRequired(app, "order=")).toBe("modal:4,toast:6");
  expect(app.shows("id:layer-base")).toBe(true);
  expect(app.shows("text:Sticky header")).toBe(true);
  expect(app.shows("text:Sidebar layer")).toBe(true);
  expect(app.shows("id:layer-chrome")).toBe(true);
});

test("Escape closes only the topmost layer and Tab stays inside the dialog", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 1100,
  });
  await app.press("id:open-dialog");
  await app.waitFor("text:Layers");

  for (let i = 0; i < 12; i++) await app.keyboard.press("tab");
  for (let i = 0; i < 3; i++) await app.keyboard.press("z");
  expect(app.value("id:outside-field")).toBe("");
  expect(app.shows("text:Layers")).toBe(true);

  await app.press("id:menu-trigger");
  await app.waitFor("text:Menu item");
  await app.keyboard.press("escape");
  await app.waitFor("text:Menu item", { state: "gone" });
  expect(app.shows("text:Layers")).toBe(true);

  await app.keyboard.press("escape");
  await app.waitFor("text:Layers", { state: "gone" });
});

test("on Windows the first Escape in a dialog's field closes the dialog", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "windows",
    width: 480,
    height: 1100,
  });
  await app.press("id:open-dialog");
  await app.waitFor("text:Layers");
  await app.type("id:dialog-field", "draft");
  await app.keyboard.press("escape");
  await app.waitFor("text:Layers", { state: "gone" });
});

test("Menu and Popover stay above the dialog, Tooltip stays above the popover, and a toast does not take focus", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 1100,
  });
  await app.press("id:open-dialog");
  await app.waitFor("text:Layers");

  await app.press("id:menu-trigger");
  await app.waitFor("text:Menu item");
  await app.press("text:Menu item");
  await app.waitFor("text:events:menu");
  expect(app.shows("text:Layers")).toBe(true);

  await app.press("id:popover-trigger");
  await app.waitFor("text:Popover action");
  await app.hover("text:Hover in popover");
  await app.waitFor("text:Popover tip");
  await app.press("id:popover-action");
  await app.waitUntil(() => app.shows("text:events:menu,popover"));
  expect(app.shows("text:Popover tip")).toBe(true);
  expect(app.shows("text:Layers")).toBe(true);

  await app.keyboard.press("escape");
  await app.waitFor("text:Popover action", { state: "gone" });
  expect(app.shows("text:Layers")).toBe(true);

  await app.type("id:dialog-field", "a");
  await app.waitFor("text:Toast over dialog");
  // Typing the next character after the toast appears still reaches the focused field.
  await app.keyboard.press("b");
  await app.waitUntil(() => app.value("id:dialog-field") === "ab");
  expect(app.shows("text:Layers")).toBe(true);
});

test("a toast sits above an open dialog and its action can undo", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 1100,
  });
  await app.press("id:open-dialog");
  await app.waitFor("text:Layers");
  await app.type("id:dialog-field", "a");
  await app.waitFor("text:Toast over dialog");
  expect(app.shows("id:dialog-toast")).toBe(true);
  expect(app.shows("text:Undo")).toBe(true);
  await app.press("text:Undo");
  await app.waitUntil(() => app.shows("text:events:undone"));
  expect(app.shows("text:Layers")).toBe(true);
});
