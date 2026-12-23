import { expect, open, test } from "nsh/test";

const transparent = (color: string) => color === "transparent" || /^#([0-9a-f]{6})00$/i.test(color);
const drawnEdges = (colors: string[] | null | undefined) =>
  (colors ?? []).filter((color) => !transparent(color));

test("a ShortcutInput renders on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./shortcut-input.fixture.tsx", { platform });
    expect(app.accessibility("id:plain")).toBeDefined();
  }
});

test("ShortcutInput records a shortcut, ignores a lone modifier and clears with Backspace", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  await app.press("id:plain");
  await app.waitFor("text:Press keys…");
  await app.keyboard.down("shift");
  await app.keyboard.up("shift");
  expect(app.texts()).toContain("recorded=none");
  await app.keyboard.press("mod+k");
  await app.waitFor("text:recorded=ctrl+k");
  await app.keyboard.press("backspace");
  await app.waitUntil(() => app.texts().includes("recorded=none"));
});

test("ShortcutInput Escape keeps the shortcut and blurs the field", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  await app.press("id:escape");
  await app.waitFor("text:escape=ctrl+t|true");
  await app.keyboard.press("escape");
  await app.waitFor("text:escape=ctrl+t|false");
  await app.keyboard.press("mod+k");
  expect(app.texts()).toContain("escape=ctrl+t|false");
});

test("ShortcutInput controlled field reports the change and keeps its value", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  await app.press("id:controlled");
  await app.keyboard.press("mod+k");
  await app.waitFor("text:controlled-event=ctrl+k");
  expect(app.texts()).toContain("Ctrl+J");
  expect(app.texts()).not.toContain("Ctrl+K");
});

test("ShortcutInput details.cancel() refuses the change", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  await app.press("id:refused");
  await app.keyboard.press("mod+k");
  await app.waitFor("text:refused=ctrl+k");
  expect(app.texts()).not.toContain("Ctrl+K");
});

test("ShortcutInput disabled field does not record", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  expect(app.enabled("id:disabled")).toBe(false);
  await expect(app.press("id:disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  await app.keyboard.press("mod+k");
  expect(app.texts()).toContain("disabled-event=none");
  expect(app.texts()).toContain("Ctrl+T");
});

test("ShortcutInput placeholder switches to the recording prompt and back", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  expect(app.texts()).toContain("Record shortcut");
  await app.press("id:plain");
  await app.waitFor("text:Press keys…");
  expect(app.texts()).toContain("Press a shortcut");
  await app.press("id:custom");
  await app.waitUntil(() => !app.texts().includes("Press a shortcut"));
  expect(app.texts()).toContain("Press keys…");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts().includes("Press a shortcut"));
  expect(app.texts()).not.toContain("Press keys…");
});

test("ShortcutInput Label and Field name the field, and an invalid Field marks it", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  expect(app.accessibility("id:nickname-field")?.label).toBe("Nickname");
  await app.press("id:nickname-label");
  await app.waitFor("text:Press keys…");
  await app.keyboard.press("escape");

  expect(app.accessibility("id:tab")?.label).toBe("New Tab");
  await app.press("id:tab-label");
  await app.waitFor("text:Press keys…");
  await app.keyboard.press("escape");

  const rest = app.viewStyle("id:tab");
  expect(drawnEdges(rest?.borderColors).length).toBe(4);
  await app.press("id:bad-toggle");
  await app.waitFor("text:Already used by Close Tab");
  expect(app.accessibility("id:tab")?.description).toBe("Already used by Close Tab");
  const invalid = app.viewStyle("id:tab");
  expect(drawnEdges(invalid?.borderColors).length).toBe(4);
  expect(invalid?.borderColors?.[0]).not.toBe(rest?.borderColors?.[0]);

  await app.press("id:off-toggle");
  await app.waitUntil(() => app.enabled("id:tab") === false);
  expect(app.viewStyle("id:tab")?.effectiveOpacity).toBe(0.5);
});

test("ShortcutInput keeps one line in a narrow field", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  expect(app.layout("id:narrow")?.width).toBe(70);
  expect(app.layout("id:narrow")?.height).toBe(app.layout("id:plain")?.height);
});
