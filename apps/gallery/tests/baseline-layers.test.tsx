import { expect, open, test } from "nsh/test";

test("Escape closes only the topmost layer and Tab stays inside the dialog", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 800,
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

test("Menu and Popover stay above the dialog, Tooltip stays above the popover, and a toast does not take focus", async () => {
  const app = await open("./baseline-layers.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 800,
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

// Known failure: Toast is an Overlay in the app root while Dialog is a BaseDialog in its own layer
// above that root, so the toast is drawn under the dialog and its action press goes to the dialog.
// Fixing the stack means moving or mirroring the toast layer into the dialog root in toast.tsx and
// dialog.tsx, which is more than the small fix this batch allows; tracked as unresolved.
test.todo("a toast sits above an open dialog and its action can undo");
