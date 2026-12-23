import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const ids = [
  "SplitView.sidebar",
  "SplitView.detail",
  "AttachmentGroup",
  "Label",
  "Checkbox",
  "RadioGroupItem",
  "FieldDescription",
  "FieldError",
  "FieldSeparator",
  "ProgressLabel",
  "ProgressStep",
  "SegmentedControlItem",
  "Toggle",
  "MessageAvatar",
  "Button",
  "IconButton",
  "Action",
  "PageHeader.leading",
  "PageHeader.trailing",
  "TooltipTrigger",
  "PopoverTrigger",
  "PopoverContent",
  "MenuTrigger",
  "MenuContent",
  "SheetTrigger",
  "SheetTitle",
  "SheetDescription",
  "SheetContent",
  "DialogTrigger",
  "DialogHeader.action",
  "DialogTitle",
  "DialogDescription",
  "DialogContent",
  "SelectTrigger",
  "SelectContent",
  "ComboboxTrigger",
  "ComboboxContent",
  "InputGroupButton",
  "ToolbarOverflow",
  "AccordionTrigger",
  "DatePickerContent",
];

const count = (texts: string[], id: string) => {
  const line = texts.find((text) => text.startsWith("counts:"));
  const counts =
    line === undefined ? {} : (JSON.parse(line.slice("counts:".length)) as Record<string, number>);
  return counts[id] ?? 0;
};

test("element children build once through closed paths, opening, and host switches", async () => {
  const app = await openGallery("./children-once.fixture.tsx", { width: 1100, height: 1100 });
  const initial = app.texts();

  expect(initial).toContain("leading-checkbox=28");
  expect(initial).toContain("leading-radio=30");
  expect(initial).toContain("split-pane-sidebar=sidebar");
  expect(initial).toContain("split-pane-detail=detail");

  // The overlays that build lazily are closed here, so their parts have not built at all.
  for (const id of [
    "PopoverContent",
    "MenuContent",
    "SheetTitle",
    "SheetDescription",
    "SheetContent",
    "DialogHeader.action",
    "DialogTitle",
    "DialogDescription",
    "DialogContent",
  ]) {
    expect(count(initial, id)).toBe(0);
  }

  await app.press("role:button[Open popover]");
  await app.waitFor("text:Popover body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Popover body"));

  await app.press("role:button[Open menu]");
  await app.waitFor("text:Menu item");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Menu item"));

  await app.press("role:button[Open sheet]");
  await app.waitFor("text:built:SheetContent:1");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:built:SheetContent:1"));

  await app.press("role:button[Open dialog]");
  await app.waitFor("text:built:DialogContent:1");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:built:DialogContent:1"));

  await app.press("id:select-trigger");
  await app.waitFor("text:Apple");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Apple"));

  await app.press("role:button[Open combobox]");
  await app.waitFor("text:Apple");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Apple"));

  await app.press("id:toolbar-overflow");
  await app.waitFor("text:Extra item");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Extra item"));

  await app.press("id:date-trigger");
  await app.waitUntil(() => app.accessibility("id:date-trigger")?.expanded === true);
  await app.keyboard.press("escape");

  await app.hover("role:button[Open tooltip]");
  await app.waitFor("text:Tooltip body");

  expect(app.accessibility("id:reactive-checkbox")?.name).toBe("Draft");
  await app.press("role:button[Change word]");
  await app.waitUntil(() => app.shows("text:Sent"));
  expect(app.shows("text:Draft")).toBe(false);
  expect(app.accessibility("id:reactive-checkbox")?.name).toBe("Sent");

  const texts = app.texts();
  for (const id of ids) {
    expect(`${id}=${count(texts, id)}`).toBe(`${id}=1`);
  }
});
