// State priority, executable, matching docs/baseline.md:
// P1 disabled — "disabled outranks invalid in a Field and its Input...",
//   "disabled outranks pressed on Button...", "disabled outranks pressed and selected on Toggle...",
//   "a disabled invalid Switch is checked...", "a disabled selected ListboxItem...",
//   "disabled selected SegmentedControl items...", "a disabled Select uses the shared disabled class...",
//   "a disabled rows trigger takes no hover or press"
// P2 loading — state-matrix.test.tsx "loading reports busy" and "Button pending keeps its label and its height, and is disabled"
// P3 invalid — "disabled outranks invalid in a Field and its Input..." and "invalid outranks pressed on a tile choice"
// P4 pressed — "disabled outranks pressed on Button...", "invalid outranks pressed on a tile choice",
//   "a disabled rows trigger takes no hover or press", command.test.tsx "a disabled Command row takes no press"
// P5 keyboard focus — state-matrix.test.tsx "keyboard focus shows focus-visible on a selected Toggle; pointer press does not"
//   and "pointer press does not show focus-visible"
// P6 selected — disabled selected Toggle/ListboxItem/SegmentedControl tests and "selected outranks hover..."
// P7 hover — "selected outranks hover..." (selected keeps its own stronger selectedHover wash),
//   "a disabled rows trigger takes no hover or press",
//   state-matrix.test.tsx "disabled beats hover and press, and takes no press"

import { expect, open, test } from "nsh/test";

const tall = { height: 2400, width: 900 } as const;

const valueOf = (app: Awaited<ReturnType<typeof open>>, prefix: string) =>
  app
    .texts()
    .find((text) => text.startsWith(prefix))
    ?.slice(prefix.length);

const opacity = (app: Awaited<ReturnType<typeof open>>, selector: string) =>
  app.viewStyle(selector)?.effectiveOpacity;

const fill = (app: Awaited<ReturnType<typeof open>>, selector: string) =>
  app.viewStyle(selector)?.backgroundColor;

const dim = (value: number | undefined) => Math.round((value ?? 0) * 100) / 100;

test("disabled outranks invalid in a Field and its Input, and invalid alone still reaches the control", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  const danger = valueOf(app, "danger=");
  const foreground = valueOf(app, "foreground=");
  expect(danger).toBeTruthy();
  expect(foreground).toBeTruthy();

  expect(app.spanStyle("text:Invalid label").color).toBe(danger);
  expect(app.spanStyle("text:Invalid disabled label").color).toBe(foreground);
  expect(app.spanStyle("text:Invalid disabled label").color).not.toBe(danger);

  const invalidFill = fill(app, "id:input-invalid");
  const disabledFill = fill(app, "id:input-disabled");
  const bothFill = fill(app, "id:input-invalid-disabled");
  expect(bothFill).toBe(disabledFill);
  expect(opacity(app, "id:input-invalid")).toBe(1);
  expect(dim(opacity(app, "id:input-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:input-invalid-disabled"))).toBe(0.5);
  expect(app.enabled("id:input-invalid")).toBe(true);
  expect(app.enabled("id:input-invalid-disabled")).toBe(false);

  // The app's own `disabled:` class wins over the look's fade (and an invalid field does not stop it).
  expect(dim(opacity(app, "id:input-invalid-disabled-override"))).toBe(0.2);
  expect(invalidFill).toBeTruthy();

  // An invalid field still takes focus and the keys.
  await app.type("id:input-invalid", "!");
  await app.waitUntil(() => app.value("id:input-invalid") === "Ada!");
  expect(app.value("id:input-invalid")).toBe("Ada!");
});

test("disabled outranks pressed on Button, and an app's disabled class can override its fade", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  const enabledFill = fill(app, "id:button-enabled");
  const disabledFill = fill(app, "id:button-disabled");
  expect(disabledFill).toBe(enabledFill);
  expect(opacity(app, "id:button-enabled")).toBe(1);
  expect(dim(opacity(app, "id:button-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:button-disabled-override"))).toBe(0.2);

  // Press and hold the enabled button: it takes the press on release.
  await app.dragAndHold("id:button-enabled", { x: 9 }, { hold: 80 });
  await app.drop();
  await app.waitUntil(() => app.texts().includes("presses=1"));
  expect(fill(app, "id:button-enabled")).toBe(enabledFill);

  // A disabled button takes no press, and its held look does not move either.
  await app.press("id:button-disabled").catch(() => {});
  await app.dragAndHold("id:button-disabled", { x: 9 }, { hold: 80 }).catch(() => {});
  expect(fill(app, "id:button-disabled")).toBe(disabledFill);
  expect(dim(opacity(app, "id:button-disabled"))).toBe(0.5);
  expect(app.texts()).toContain("presses=1");
  await app.drop().catch(() => {});
  expect(app.texts()).toContain("presses=1");
  expect(dim(opacity(app, "id:button-disabled-override"))).toBe(0.2);
});

test("disabled outranks pressed and selected on Toggle, and disabled ink replaces selected ink", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  const disabledInk = valueOf(app, "disabledInk=");
  const onFill = fill(app, "id:toggle-on");
  const offFill = fill(app, "id:toggle-off");
  expect(onFill).not.toBe(offFill);

  // A disabled toggle keeps its chosen fill as a marker but fades; its ink is the disabled ink.
  expect(fill(app, "id:toggle-disabled")).toBe(onFill);
  expect(fill(app, "id:toggle-disabled-off")).toBe(offFill);
  expect(opacity(app, "id:toggle-on")).toBe(1);
  expect(dim(opacity(app, "id:toggle-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:toggle-disabled-off"))).toBe(0.5);
  expect(app.spanStyle("text:Held toggle on").color).toBe(disabledInk);
  expect(app.spanStyle("text:Held toggle off").color).toBe(disabledInk);

  await app.dragAndHold("id:toggle-disabled", { x: 9 }, { hold: 80 }).catch(() => {});
  expect(fill(app, "id:toggle-disabled")).toBe(onFill);
  expect(dim(opacity(app, "id:toggle-disabled"))).toBe(0.5);
  await app.drop().catch(() => {});

  expect(dim(opacity(app, "id:toggle-disabled-override"))).toBe(0.2);
});

test("a disabled invalid Switch is checked, dimmed and not invalid; an app class overrides the dim", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  expect(app.accessibility("id:switch-on")?.checked).toBe("true");
  expect(app.accessibility("id:switch-off")?.checked).toBe("false");
  expect(app.accessibility("id:switch-invalid-disabled")?.checked).toBe("true");
  expect(app.accessibility("id:switch-invalid-disabled")?.disabled).toBe(true);
  expect(app.enabled("id:switch-invalid-disabled")).toBe(false);
  expect(dim(opacity(app, "id:switch-invalid-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:switch-disabled-override"))).toBe(0.2);
});

test("a disabled selected ListboxItem keeps its selected fill and check while dimmed", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  const selectedFill = fill(app, "id:list-item-on");
  const unselectedFill = fill(app, "id:list-item-off");
  expect(selectedFill).not.toBe(unselectedFill);

  expect(fill(app, "id:list-item-disabled")).toBe(selectedFill);
  expect(fill(app, "id:list-item-disabled-off")).toBe(unselectedFill);
  expect(dim(opacity(app, "id:list-item-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:list-item-disabled-off"))).toBe(0.5);
  expect(app.accessibility("id:list-item-disabled")?.selected).toBe(true);
  expect(app.accessibility("id:list-item-disabled")?.disabled).toBe(true);
  expect(app.viewStyle("id:list-check-on")?.opacity).toBe(1);
  expect(app.viewStyle("id:list-check-off")?.opacity).toBe(0);
  expect(app.viewStyle("id:list-check-disabled")?.opacity).toBe(1);
  expect(app.viewStyle("id:list-check-disabled-off")?.opacity).toBe(0);
  expect(dim(opacity(app, "id:list-item-disabled-override"))).toBe(0.2);
});

test("a disabled Select uses the shared disabled class; an app class can override its fade", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  expect(dim(opacity(app, "id:select-disabled"))).toBe(0.5);
  expect(dim(opacity(app, "id:select-disabled-override"))).toBe(0.2);
});

test("invalid outranks pressed on a tile choice: its danger edge stays while held", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  const danger = valueOf(app, "danger=");
  const edge = () => app.viewStyle("id:tile-invalid")?.borderColors?.[0];
  expect(edge()).toBe(danger);
  await app.dragAndHold("id:tile-invalid", { x: 9 }, { hold: 80 });
  expect(edge()).toBe(danger);
  await app.drop();
});

test("selected outranks hover on Listbox and takes selectedHover under the pointer", async () => {
  const app = await open("./state-priority.fixture.tsx", { ...tall, platform: "macos" });
  const selectedFill = fill(app, "id:list-item-on");
  const unselectedFill = fill(app, "id:list-item-off");
  await app.hover("id:list-item-off");
  const hoverFill = fill(app, "id:list-item-off");
  expect(hoverFill).not.toBe(unselectedFill);
  await app.hover("id:list-item-on");
  const selectedHoverFill = fill(app, "id:list-item-on");
  expect(selectedHoverFill).not.toBe(selectedFill);
  expect(selectedHoverFill).not.toBe(hoverFill);
});

test("a disabled rows trigger takes no hover or press", async () => {
  const app = await open("./state-priority.fixture.tsx", { ...tall, platform: "macos" });
  const enabledRest = fill(app, "id:row-enabled");
  await app.hover("id:row-enabled");
  expect(fill(app, "id:row-enabled")).not.toBe(enabledRest);

  const rest = app.viewStyle("id:row-disabled");
  const disabledFill = rest?.backgroundColor;
  expect(dim(rest?.effectiveOpacity)).toBe(0.5);
  await app.hover("id:row-disabled");
  expect(fill(app, "id:row-disabled")).toBe(disabledFill);
  await app.dragAndHold("id:row-disabled", { x: 9 }, { hold: 80 }).catch(() => {});
  expect(fill(app, "id:row-disabled")).toBe(disabledFill);
  expect(dim(opacity(app, "id:row-disabled"))).toBe(0.5);
  await app.drop().catch(() => {});
});

test("disabled selected SegmentedControl items keep their checked ink and plate while dimmed", async () => {
  const app = await open("./state-priority.fixture.tsx", tall);
  expect(app.spanStyle("text:Segment One").color).not.toBe(app.spanStyle("text:Segment Two").color);
  expect(app.spanStyle("text:Dim One").color).toBe(app.spanStyle("text:Segment One").color);
  expect(app.spanStyle("text:Dim Two").color).toBe(app.spanStyle("text:Segment Two").color);
  expect(fill(app, "id:seg-disabled-plate")).toBe(fill(app, "id:seg-on-plate"));
  expect(opacity(app, "id:seg-a")).toBe(1);
  expect(dim(opacity(app, "id:seg-disabled-a"))).toBe(0.5);
  expect(dim(opacity(app, "id:seg-disabled-b"))).toBe(0.5);

  await app.dragAndHold("id:seg-disabled-a", { x: 9 }, { hold: 80 }).catch(() => {});
  expect(dim(opacity(app, "id:seg-disabled-a"))).toBe(0.5);
  await app.drop().catch(() => {});
  expect(dim(opacity(app, "id:seg-override-a"))).toBe(0.2);
});
