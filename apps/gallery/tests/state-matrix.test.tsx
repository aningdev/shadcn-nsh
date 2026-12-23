import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const viewport = { width: 2300, height: 3400 } as const;

const fill = (app: Awaited<ReturnType<typeof openGallery>>, selector: string) =>
  app.viewStyle(selector)?.backgroundColor;

const dim = (value: number | undefined) => Math.round((value ?? 0) * 100) / 100;

test("the state board renders every control family and its static states", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  const rows = [
    "button-primary",
    "button-secondary",
    "button-outline",
    "button-ghost",
    "button-destructive",
    "icon-button",
    "toggle",
    "input",
    "select-trigger",
    "combobox",
    "number-input",
    "checkbox",
    "radio-group",
    "switch",
    "slider",
    "segmented-control",
    "tabs",
    "listbox-item",
    "menu-item",
  ];
  for (const row of rows) {
    expect(app.shows(`id:state-${row}-rest`)).toBe(true);
    expect(app.shows(`id:state-${row}-disabled`)).toBe(true);
  }

  // Unsupported cells are em dashes, not fake controls.
  expect(app.texts().filter((text) => text === "—").length).toBeGreaterThan(10);
  expect(app.shows("id:state-toggle-error")).toBe(true);
  expect(app.shows("id:state-button-primary-selected")).toBe(true);

  // Static selected states.
  expect(app.accessibility("id:state-toggle-selected")?.pressed).toBe("true");
  expect(app.accessibility("id:state-checkbox-selected")?.checked).toBe("true");
  expect(app.accessibility("id:state-radio-group-selected")?.checked).toBe("true");
  expect(app.accessibility("id:state-switch-selected")?.checked).toBe("true");
  expect(app.accessibility("id:state-segmented-control-selected")?.checked).toBe("true");
  expect(app.accessibility("id:state-tabs-selected")?.selected).toBe(true);
  expect(app.accessibility("id:state-listbox-item-selected")?.selected).toBe(true);

  // Loading is busy; loading + disabled reports both.
  expect(app.accessibility("id:state-button-primary-loading")?.busy).toBe(true);
  expect(app.accessibility("id:state-icon-button-loading")?.busy).toBe(true);
  expect(app.accessibility("id:state-button-primary-loading-disabled")?.busy).toBe(true);
  expect(app.accessibility("id:state-button-primary-loading-disabled")?.disabled).toBe(true);

  // Disabled beats selected: the selected fill stays as a marker, dimmed once.
  const toggleOn = fill(app, "id:state-toggle-selected");
  const toggleOff = fill(app, "id:state-toggle-rest");
  expect(toggleOn).not.toBe(toggleOff);
  expect(fill(app, "id:state-toggle-disabled-selected")).toBe(toggleOn);
  expect(dim(app.viewStyle("id:state-toggle-disabled-selected")?.effectiveOpacity)).toBe(0.5);
  expect(app.accessibility("id:state-toggle-disabled-selected")?.pressed).toBe("true");
  expect(app.accessibility("id:state-toggle-disabled-selected")?.disabled).toBe(true);
});

test("error reaches the control as invalid and disabled beats error", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  const opacity = (selector: string) => dim(app.viewStyle(selector)?.effectiveOpacity);
  expect(opacity("id:invalid-rest-probe")).toBe(1);
  expect(opacity("id:invalid-error-probe")).toBe(0.5);
  // A disabled invalid probe still shows the one disabled fade, not a second invalid dim.
  expect(opacity("id:invalid-disabled-probe")).toBe(0.5);
  expect(app.enabled("id:invalid-disabled-probe")).toBe(false);

  // NumberInput, SelectTrigger, Checkbox and Combobox reach their own control with aria-invalid.
  for (const id of [
    "number-error-probe",
    "select-error-probe",
    "checkbox-error-probe",
    "combobox-error-probe",
  ]) {
    expect(opacity(`id:${id}`)).toBe(0.5);
  }

  // The board's disabled + error cell is disabled and looks like the disabled cell.
  const disabledFill = fill(app, "id:state-input-disabled");
  expect(fill(app, "id:state-input-disabled-error")).toBe(disabledFill);
  expect(dim(app.viewStyle("id:state-input-disabled-error")?.effectiveOpacity)).toBe(0.5);
  expect(app.enabled("id:state-input-disabled-error")).toBe(false);
});

test("disabled beats hover and press, and takes no press", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  const disabledFill = fill(app, "id:state-button-primary-disabled");
  const disabledOpacity = dim(app.viewStyle("id:state-button-primary-disabled")?.effectiveOpacity);
  expect(disabledOpacity).toBe(0.5);

  await app.hover("id:state-button-primary-disabled");
  expect(fill(app, "id:state-button-primary-disabled")).toBe(disabledFill);
  expect(dim(app.viewStyle("id:state-button-primary-disabled")?.effectiveOpacity)).toBe(
    disabledOpacity,
  );
  await app.press("id:state-button-primary-disabled").catch(() => {});
  await app.dragAndHold("id:state-button-primary-disabled", { x: 9 }, { hold: 80 }).catch(() => {});
  expect(fill(app, "id:state-button-primary-disabled")).toBe(disabledFill);
  expect(dim(app.viewStyle("id:state-button-primary-disabled")?.effectiveOpacity)).toBe(
    disabledOpacity,
  );
  await app.drop().catch(() => {});

  // A live hover cell is an ordinary control: hover changes its fill.
  const hoverBefore = fill(app, "id:state-button-secondary-hover");
  await app.hover("id:state-button-secondary-hover");
  expect(fill(app, "id:state-button-secondary-hover")).not.toBe(hoverBefore);
});

test("keyboard focus shows focus-visible on a selected Toggle; pointer press does not", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  expect(app.accessibility("id:focus-selected-probe")?.pressed).toBe("true");
  const restOpacity = dim(app.viewStyle("id:focus-selected-probe")?.effectiveOpacity);
  expect(restOpacity).toBe(1);
  await app.keyboard.press("tab");
  const focusedOpacity = dim(app.viewStyle("id:focus-selected-probe")?.effectiveOpacity);
  expect(focusedOpacity).toBe(0.2);
  // Selected stays visible alongside focus.
  expect(app.accessibility("id:focus-selected-probe")?.pressed).toBe("true");
});

test("pointer press does not show focus-visible", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  await app.press("id:pointer-focus-probe");
  expect(dim(app.viewStyle("id:pointer-focus-probe")?.effectiveOpacity)).toBe(1);
});

// nsh/base's Radio and Switch set their own accessibility state (checked, selected) and take no
// `accessibilityState` prop, so this layer cannot add `invalid` to them: a capability gap of
// nsh/base, not of these components.
test.todo(
  "RadioGroupItem reports error as invalid: nsh/base's Radio takes no accessibilityState, so aria-invalid never reaches it",
);
test.todo(
  "Switch reports error as invalid: nsh/base's Switch takes no accessibilityState, so aria-invalid never reaches it",
);

test("the platform theme keeps the state board's disabled priority", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  const feedback = (): number => {
    const line = app.texts().find((text) => text.startsWith("feedback:"));
    return Number(line?.slice("feedback:".length) ?? NaN);
  };
  const disabledOpacity = () =>
    dim(app.viewStyle("id:state-toggle-disabled-selected")?.effectiveOpacity);
  expect(disabledOpacity()).toBe(feedback());

  await app.press("text:Theme apple");
  await app.waitUntil(() =>
    app.texts().some((text) => text.startsWith("theme:") && text !== "theme:build-time"),
  );
  expect(app.texts().some((text) => text.startsWith("theme:"))).toBe(true);
  expect(disabledOpacity()).toBe(feedback());
  expect(app.accessibility("id:state-toggle-disabled-selected")?.pressed).toBe("true");
  expect(app.accessibility("id:state-toggle-disabled-selected")?.disabled).toBe(true);
});

test("loading reports busy", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  expect(app.accessibility("id:loading-pending")?.busy).toBe(true);
});

test("Button pending keeps its label and its height, and is disabled", async () => {
  const app = await openGallery("./state-matrix.fixture.tsx", viewport);
  const rest = app.layout("id:loading-rest");
  const pending = app.layout("id:loading-pending");
  expect(rest).toBeDefined();
  expect(pending).toBeDefined();
  // The spinner stands before the label, so the button is wider by its room, never the label hidden.
  expect(pending!.width).toBeGreaterThan(rest!.width);
  expect(pending?.height).toBe(rest?.height);
  expect(app.accessibility("id:loading-pending")?.disabled).toBe(true);
});
