import { expect, open, test } from "nsh/test";

const tall = { platform: "macos", viewport: { width: 520, height: 1600 } } as const;

test("a Badge follows a variant and a size set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  expect(app.layout("id:badge")?.height).toBe(20);
  expect(app.viewStyle("id:badge")?.backgroundColor).toBeTruthy();
  await app.press("text:Toggle outline");
  await app.press("text:Toggle small");
  await app.waitUntil(() => app.layout("id:badge")?.height === 18);
  expect(app.layout("id:badge")?.height).toBe(18);
  expect(app.viewStyle("id:badge")?.backgroundColor).toBeFalsy();
});

test("an IconButton and a RoundButton follow a variant and a diameter set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  expect(app.viewStyle("id:icon")?.backgroundColor).toBeFalsy();
  const accent = app.viewStyle("id:round")?.backgroundColor;
  expect(accent).toBeTruthy();
  expect(app.layout("id:round")?.width).toBe(24);

  await app.press("text:Toggle raised");
  await app.press("text:Toggle round");
  await app.press("text:Toggle wide");
  await app.waitUntil(() => Boolean(app.viewStyle("id:icon")?.backgroundColor));

  expect(app.viewStyle("id:icon")?.backgroundColor).toBeTruthy();
  const raised = app.viewStyle("id:round")?.backgroundColor;
  expect(raised).toBeTruthy();
  expect(raised).not.toBe(accent);
  expect(app.layout("id:round")?.width).toBe(40);
});

test("a Checkbox and a RadioGroupItem follow a size and a tile variant set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  const checkSmall = app.layout("id:check")?.height ?? 0;
  const radioSmall = app.layout("id:radio")?.height ?? 0;
  const checkRow = app.layout("id:check-tile")?.height ?? 0;
  const radioRow = app.layout("id:radio-tile")?.height ?? 0;
  expect(app.viewStyle("id:check-tile")?.backgroundColor).toBeFalsy();
  expect(app.viewStyle("id:radio-tile")?.backgroundColor).toBeFalsy();

  await app.press("text:Toggle big");
  await app.press("text:Toggle tile");
  await app.waitUntil(() => (app.layout("id:check")?.height ?? 0) > checkSmall);

  expect(app.layout("id:check")?.height ?? 0).toBeGreaterThan(checkSmall);
  expect(app.layout("id:radio")?.height ?? 0).toBeGreaterThan(radioSmall);
  // A tile card pads its content and draws its own face; the plain row does neither.
  expect(app.layout("id:check-tile")?.height ?? 0).toBeGreaterThan(checkRow + 8);
  expect(app.layout("id:radio-tile")?.height ?? 0).toBeGreaterThan(radioRow + 8);
  expect(app.viewStyle("id:check-tile")?.backgroundColor).toBeTruthy();
  expect(app.viewStyle("id:radio-tile")?.backgroundColor).toBeTruthy();
});

test("a Separator follows decorative set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  expect(app.shows("role:group")).toBe(false);
  await app.press("text:Toggle off");
  await app.waitUntil(() => app.shows("role:group"));
  expect(app.shows("role:group")).toBe(true);
});

test("a SelectItem renamed after mount reaches the list", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  await app.press("text:Toggle select title");
  await app.press("id:select-trigger");
  await app.waitFor("text:Beta");
});

test("a SelectItem disabled after mount reaches the list", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  await app.press("text:Toggle item off");
  await app.press("id:select-trigger");
  await app.waitFor("text:Other");
  expect(app.enabled("text:Other")).toBe(false);
});

test("a SelectTrigger follows a variant set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  const before = app.viewStyle("id:select-trigger");
  expect(before?.backgroundColor).toBeTruthy();
  await app.press("text:Toggle trigger variant");
  await app.waitUntil(
    () => app.viewStyle("id:select-trigger")?.backgroundColor !== before?.backgroundColor,
  );
  const after = app.viewStyle("id:select-trigger");
  // The soft variant keeps the field's no-edge resting form over the theme's soft face.
  expect(after?.borderWidths).toEqual(before?.borderWidths);
  expect(after?.borderColors?.[0]).toBe("#00000000");
  expect(after?.backgroundColor).not.toBe(before?.backgroundColor);
});

test("a ComboboxItem renamed after mount reaches the list", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  await app.press("text:Toggle combo title");
  await app.press("id:combo-trigger");
  await app.waitFor("text:Renamed one");
});

test("a ComboboxTrigger follows a disabled set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  expect(app.viewStyle("id:combo-trigger")?.effectiveOpacity).toBe(1);
  await app.press("text:Toggle off");
  await app.waitUntil(() => app.viewStyle("id:combo-trigger")?.effectiveOpacity === 0.5);
  expect(app.viewStyle("id:combo-trigger")?.effectiveOpacity).toBe(0.5);
});

test("an alert shows the title and the action label set after mount", async () => {
  const app = await open("./props-after-mount.fixture.tsx", tall);
  app.onDialog((dialog) => dialog.buttons[0] ?? null);
  await app.press("id:dialog-open");
  expect(app.dialogs()[0]?.title).toBe("First title");
  expect(app.dialogs()[0]?.buttons).toEqual(["Keep", "Go"]);

  await app.press("text:Toggle dialog title");
  await app.press("text:Toggle dialog action");
  await app.press("id:dialog-open");
  expect(app.dialogs()[1]?.title).toBe("Second title");
  expect(app.dialogs()[1]?.buttons).toEqual(["Later", "Go"]);
});
