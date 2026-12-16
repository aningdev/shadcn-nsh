import { expect, open, test } from "nsh/test";

const controls = [
  "id:input",
  "id:number",
  "id:otp",
  "id:check",
  "id:switch",
  "id:radio-a",
  "id:slider",
  "id:select",
  "id:toggle-bold",
];

/** A window tall enough for the field's controls and the values they print to be on screen. */
const tall = { platform: "macos" as const, height: 1600 };

/** The color picker's trigger, named by its label and carrying its value: `Color, #ff0000`. */
const colorTrigger = "label:Color, #ff0000";

/** The combobox's input, named by the `Label` pointing at its root's `id`. */
const combobox = "label:Combo label";

/** The theme's danger tone, as the fixture prints it. */
const danger = (texts: string[]) =>
  texts.find((t) => t.startsWith("danger="))?.slice("danger=".length);

test("a Field's invalid state colours its label and description in the danger tone", async () => {
  const app = await open("./field-state.fixture.tsx");
  const tone = danger(app.texts());
  expect(app.spanStyle("text:Name").color).not.toBe(tone);
  await app.press("text:Invalid");
  await app.waitUntil(() => app.spanStyle("text:Name").color === tone);
  expect(app.spanStyle("text:Name").color).toBe(tone);
  expect(app.spanStyle("text:As it appears on the card.").color).toBe(tone);
  for (const id of controls) expect(app.enabled(id)).toBe(true);
});

test("a Field's disabled state disables every control in it, and they ignore presses", async () => {
  const app = await open("./field-state.fixture.tsx", { ...tall, clock: {} });
  await app.press("text:Disabled");
  for (const id of controls) expect(app.enabled(id)).toBe(false);
  expect(app.enabled(colorTrigger)).toBe(false);
  expect(app.accessibility(combobox)?.disabled).toBe(true);
  // A disabled control refuses the press itself.
  await app.press("id:check").catch(() => {});
  await app.press("id:switch").catch(() => {});
  await app.press("id:radio-b").catch(() => {});
  await app.press("id:slider").catch(() => {});
  await app.press("id:toggle-bold").catch(() => {});
  await app.press("id:select").catch(() => {});
  await app.press(combobox).catch(() => {});
  await app.press(colorTrigger).catch(() => {});
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("checked=false");
  expect(app.texts()).toContain("wifi=false");
  expect(app.texts()).toContain("option=a");
  expect(app.texts()).toContain("level=20");
  expect(app.texts()).toContain("fruit=—");
  expect(app.texts()).toContain("choice=—");
  expect(app.texts()).toContain("bold=false");
  expect(app.texts()).toContain("color=#ff0000ff");

  await app.press("text:Plain");
  for (const id of controls) expect(app.enabled(id)).toBe(true);
  expect(app.enabled(colorTrigger)).toBe(true);
  await app.press("id:check");
  await app.waitUntil(() => app.texts().includes("checked=true"));
  expect(app.texts()).toContain("checked=true");
});

test("a Select's trigger takes the field's description, and its error while the field is invalid", async () => {
  const app = await open("./field-state.fixture.tsx", tall);
  expect(app.accessibility("id:select")?.description).toBe("As it appears on the card.");
  await app.press("text:Invalid");
  await app.waitUntil(() => app.accessibility("id:select")?.description === "Enter a valid name.");
  expect(app.accessibility("id:select")?.description).toBe("Enter a valid name.");
});

test("every field control takes the field's description, and its error while invalid", async () => {
  const app = await open("./field-state.fixture.tsx", tall);
  const described = [
    "id:input",
    "label:Quantity",
    "label:Code",
    "id:switch",
    "role:radio[Option A]",
    "role:adjustable",
    "id:select",
    combobox,
  ];
  expect(
    described.filter((id) => app.accessibility(id)?.description !== "As it appears on the card."),
  ).toEqual([]);
  await app.press("text:Invalid");
  expect(
    described.filter((id) => app.accessibility(id)?.description !== "Enter a valid name."),
  ).toEqual([]);
});

test("a Label htmlFor presses a Combobox with that id open", async () => {
  const app = await open("./field-state.fixture.tsx", tall);
  expect(app.accessibility(combobox)?.expanded).toBe(false);
  await app.press("id:combo-label");
  await app.waitUntil(() => app.accessibility(combobox)?.expanded === true);
  expect(app.accessibility(combobox)?.expanded).toBe(true);
});

/**
 * A rejected field's controls say so themselves, not only the frame around them: an `aria-invalid`
 * class the app gave each control dims while its field is invalid. (The accessibility tree reports
 * `disabled`, `selected`, `expanded` but not `invalid`, so this is how a test sees the state land on
 * the control.)
 */
const rejected: readonly (readonly [string, number])[] = [
  ["id:input", 0.5],
  ["id:number", 0.25],
  ["id:otp", 0.75],
  ["id:select", 0.4],
  ["id:group-input", 0.6],
];

test("a Field's invalid state reaches each control itself, and the app's own state wins", async () => {
  const app = await open("./field-state.fixture.tsx", tall);
  const opacity = (id: string) => app.viewStyle(id)?.opacity;
  expect(rejected.map(([id]) => opacity(id))).toEqual(rejected.map(() => 1));

  await app.press("text:Invalid");
  expect(rejected.map(([id]) => Math.round((opacity(id) ?? 0) * 100) / 100)).toEqual(
    rejected.map(([, dim]) => dim),
  );
  // The one that says it is not invalid stays as it says, whatever the field does.
  expect(opacity("id:pinned")).toBe(1);

  await app.press("text:Plain");
  expect(rejected.map(([id]) => opacity(id))).toEqual(rejected.map(() => 1));
});
